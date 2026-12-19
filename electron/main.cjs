const { app, BrowserWindow, net, protocol, shell } = require('electron');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const APP_SCHEME = 'app';
const APP_HOST = 'hamcobonla';
const MANIFEST_NAME = 'patch-manifest.json';

const CHECK_TIMEOUT_MS = 4500;
const FILE_TIMEOUT_MS = 30000;
const DOWNLOAD_CONCURRENCY = 4;

// Active live-patch directory (resolved after app is ready)
let PATCH_DIR = null;
let STAGING_DIR = null;
let activePatchFiles = new Set();

function readUpdateConfig() {
  const defaults = { repo: 'vanh6-7/LuckyClover', branch: 'patch' };
  try {
    const cfgPath = path.join(__dirname, 'update-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      return {
        repo:
          process.env.GH_PATCH_REPO ||
          (typeof parsed.repo === 'string' && parsed.repo.trim()) ||
          defaults.repo,
        branch:
          process.env.GH_PATCH_BRANCH ||
          (typeof parsed.branch === 'string' && parsed.branch.trim()) ||
          defaults.branch,
      };
    }
  } catch {
    // Use defaults
  }
  return defaults;
}

function getRawBaseUrl(config) {
  return `https://raw.githubusercontent.com/${config.repo}/${config.branch}`;
}

function encodePosixPath(relPosix) {
  return relPosix
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function parseTimestamp(iso) {
  const ms = Date.parse(iso || '');
  return Number.isFinite(ms) ? ms : 0;
}

function isSafeRelativePath(relPosix) {
  if (typeof relPosix !== 'string' || !relPosix) return false;
  if (relPosix.includes('\0') || relPosix.includes('\\')) return false;
  if (relPosix.startsWith('/')) return false;
  const segments = relPosix.split('/');
  return segments.every((s) => s !== '' && s !== '.' && s !== '..');
}

function safeJoin(baseDir, relPosix) {
  if (!isSafeRelativePath(relPosix)) return null;
  const resolved = path.resolve(baseDir, ...relPosix.split('/'));
  if (resolved !== baseDir && !resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

function sha256File(filePath) {
  try {
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) return null;
    const hash = crypto.createHash('sha256');
    hash.update(fs.readFileSync(filePath));
    return hash.digest('hex');
  } catch {
    return null;
  }
}

function removeEmptyDirs(dir, rootDir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      removeEmptyDirs(path.join(dir, entry.name), rootDir);
    }
  }
  if (dir !== rootDir && fs.readdirSync(dir).length === 0) {
    try {
      fs.rmdirSync(dir);
    } catch {
      // Ignore cleanup errors
    }
  }
}

function isValidManifest(manifest) {
  return (
    manifest &&
    typeof manifest === 'object' &&
    typeof manifest.version === 'string' &&
    Array.isArray(manifest.files) &&
    manifest.files.length > 0 &&
    manifest.files.every(
      (f) =>
        f &&
        isSafeRelativePath(f.path) &&
        typeof f.sha256 === 'string' &&
        /^[a-f0-9]{64}$/i.test(f.sha256) &&
        typeof f.size === 'number' &&
        f.size >= 0,
    )
  );
}

function initializePatchState() {
  PATCH_DIR = path.join(app.getPath('userData'), 'live-patch');
  STAGING_DIR = path.join(app.getPath('userData'), 'live-patch-staging');
  activePatchFiles = new Set();

  const bundled = readJsonSafe(path.join(DIST_DIR, MANIFEST_NAME));
  const localPatch = readJsonSafe(path.join(PATCH_DIR, MANIFEST_NAME));

  if (!isValidManifest(localPatch)) {
    return { bundled, active: bundled };
  }

  // If the user installed/downloaded a newer full EXE, clear the older patch cache
  if (
    isValidManifest(bundled) &&
    parseTimestamp(bundled.builtAt) >= parseTimestamp(localPatch.builtAt)
  ) {
    try {
      fs.rmSync(PATCH_DIR, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
    return { bundled, active: bundled };
  }

  for (const file of localPatch.files) {
    const filePath = safeJoin(PATCH_DIR, file.path);
    if (filePath && fs.existsSync(filePath)) {
      activePatchFiles.add(file.path);
    }
  }

  return { bundled, active: localPatch };
}

function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return net
    .fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'User-Agent': 'HamCoBonLa-Desktop-Updater',
        'Cache-Control': 'no-cache',
      },
    })
    .finally(() => clearTimeout(timer));
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function createUpdaterWindow() {
  const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%; height: 100%;
    background: #070B11;
    color: #E2F1F8;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    overflow: hidden;
    user-select: none;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(34, 211, 238, 0.35);
    border-radius: 12px;
  }
  .card {
    width: 100%;
    padding: 26px 28px;
    text-align: center;
  }
  .badge {
    display: inline-block;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: #22D3EE;
    text-transform: uppercase;
    margin-bottom: 8px;
  }
  h1 {
    font-size: 19px;
    font-weight: 700;
    color: #F8FAFC;
    margin-bottom: 6px;
  }
  #status {
    font-size: 13px;
    color: #94A3B8;
    margin-bottom: 18px;
    min-height: 18px;
  }
  .track {
    width: 100%;
    height: 8px;
    background: #0F172A;
    border-radius: 999px;
    overflow: hidden;
    border: 1px solid rgba(148, 163, 184, 0.18);
  }
  #bar {
    height: 100%;
    width: 4%;
    background: linear-gradient(90deg, #10B981, #22D3EE);
    border-radius: 999px;
    transition: width 160ms ease-out;
  }
  #meta {
    margin-top: 10px;
    font-size: 12px;
    color: #64748B;
    font-variant-numeric: tabular-nums;
  }
</style>
</head>
<body>
  <div class="card">
    <div class="badge">Hầm Cỏ Bốn Lá</div>
    <h1>Đang tải bản vá mới từ GitHub</h1>
    <div id="status">Đang chuẩn bị dữ liệu...</div>
    <div class="track"><div id="bar"></div></div>
    <div id="meta">0%</div>
  </div>
</body>
</html>`;

  const win = new BrowserWindow({
    width: 420,
    height: 200,
    frame: false,
    resizable: false,
    maximizable: false,
    minimizable: false,
    center: true,
    backgroundColor: '#070B11',
    alwaysOnTop: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
  return win;
}

function updateSplash(win, status, percent, meta) {
  if (!win || win.isDestroyed()) return;
  const clamped = Math.max(2, Math.min(100, Math.round(percent)));
  const js = `(() => {
    const s = document.getElementById('status');
    const b = document.getElementById('bar');
    const m = document.getElementById('meta');
    if (s) s.textContent = ${JSON.stringify(status)};
    if (b) b.style.width = '${clamped}%';
    if (m) m.textContent = ${JSON.stringify(meta)};
  })();`;
  win.webContents.executeJavaScript(js).catch(() => {});
}

async function runWithConcurrency(items, limit, worker) {
  let index = 0;
  async function next() {
    while (index < items.length) {
      const current = index++;
      await worker(items[current], current);
    }
  }
  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    () => next(),
  );
  await Promise.all(workers);
}

async function checkAndApplyPatch() {
  const { bundled, active } = initializePatchState();
  const config = readUpdateConfig();
  const baseUrl = getRawBaseUrl(config);

  let remote;
  try {
    const manifestUrl = `${baseUrl}/${MANIFEST_NAME}?t=${Date.now()}`;
    const res = await fetchWithTimeout(manifestUrl, CHECK_TIMEOUT_MS);
    if (!res.ok) return;
    remote = await res.json();
  } catch {
    // Offline, timeout, or patch branch not published yet -> boot right away
    return;
  }

  if (!isValidManifest(remote)) return;

  // Skip if already on the exact same commit/version or local build is newer
  if (active) {
    if (active.commit && remote.commit && active.commit === remote.commit) {
      return;
    }
    const activeTime = parseTimestamp(active.builtAt);
    const remoteTime = parseTimestamp(remote.builtAt);
    if (activeTime && remoteTime && remoteTime <= activeTime) {
      return;
    }
  }

  // Build hash lookup for bundled dist/ and existing live-patch/
  const bundledHashes = new Map();
  if (isValidManifest(bundled)) {
    for (const f of bundled.files) bundledHashes.set(f.path, f.sha256);
  }
  const patchHashes = new Map();
  if (active && active !== bundled && isValidManifest(active)) {
    for (const f of active.files) patchHashes.set(f.path, f.sha256);
  }

  // Determine which files truly need to be downloaded (delta update)
  const filesToDownload = [];
  for (const file of remote.files) {
    const targetSha = file.sha256.toLowerCase();
    const bundledPath = safeJoin(DIST_DIR, file.path);
    const patchPath = safeJoin(PATCH_DIR, file.path);

    if (
      bundledHashes.get(file.path)?.toLowerCase() === targetSha &&
      bundledPath &&
      fs.existsSync(bundledPath)
    ) {
      continue;
    }
    if (
      patchHashes.get(file.path)?.toLowerCase() === targetSha &&
      patchPath &&
      fs.existsSync(patchPath)
    ) {
      continue;
    }
    filesToDownload.push(file);
  }

  const totalBytes = filesToDownload.reduce((sum, f) => sum + f.size, 0);
  let splash = null;

  try {
    // Only show updater popup when there are actual bytes to download
    if (filesToDownload.length > 0) {
      splash = createUpdaterWindow();
      updateSplash(
        splash,
        `Phiên bản ${remote.version} (${filesToDownload.length} tệp thay đổi)`,
        6,
        `0 / ${formatBytes(totalBytes)}`,
      );

      fs.rmSync(STAGING_DIR, { recursive: true, force: true });
      fs.mkdirSync(STAGING_DIR, { recursive: true });

      let downloadedBytes = 0;
      let doneCount = 0;

      await runWithConcurrency(
        filesToDownload,
        DOWNLOAD_CONCURRENCY,
        async (file) => {
          const fileUrl = `${baseUrl}/${encodePosixPath(file.path)}?v=${encodeURIComponent(file.sha256.slice(0, 12))}`;
          const res = await fetchWithTimeout(fileUrl, FILE_TIMEOUT_MS);
          if (!res.ok) {
            throw new Error(`HTTP ${res.status} for ${file.path}`);
          }
          const arrayBuf = await res.arrayBuffer();
          const buf = Buffer.from(arrayBuf);
          const actualSha = crypto
            .createHash('sha256')
            .update(buf)
            .digest('hex');
          if (actualSha !== file.sha256.toLowerCase()) {
            throw new Error(`SHA-256 mismatch for ${file.path}`);
          }

          const dest = safeJoin(STAGING_DIR, file.path);
          if (!dest) throw new Error(`Invalid path ${file.path}`);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.writeFileSync(dest, buf);

          downloadedBytes += buf.length;
          doneCount += 1;
          const pct =
            totalBytes > 0
              ? 6 + (downloadedBytes / totalBytes) * 86
              : 6 + (doneCount / filesToDownload.length) * 86;
          updateSplash(
            splash,
            `Đang tải (${doneCount}/${filesToDownload.length}) · ${path.basename(file.path)}`,
            pct,
            `${Math.min(100, Math.round(pct))}% · ${formatBytes(downloadedBytes)} / ${formatBytes(totalBytes)}`,
          );
        },
      );

      updateSplash(splash, 'Đang áp dụng bản vá...', 95, '95%');

      // Commit staged files atomically into PATCH_DIR
      fs.mkdirSync(PATCH_DIR, { recursive: true });
      for (const file of filesToDownload) {
        const src = safeJoin(STAGING_DIR, file.path);
        const dest = safeJoin(PATCH_DIR, file.path);
        if (!src || !dest) continue;
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(src, dest);
      }
      fs.rmSync(STAGING_DIR, { recursive: true, force: true });
    } else {
      fs.mkdirSync(PATCH_DIR, { recursive: true });
    }

    // Write new manifest last so partial downloads never corrupt the active game
    const validPatchSet = new Set();
    const keepPaths = new Set([MANIFEST_NAME]);
    for (const file of remote.files) {
      const targetSha = file.sha256.toLowerCase();
      const patchPath = safeJoin(PATCH_DIR, file.path);
      if (patchPath && fs.existsSync(patchPath)) {
        const matchesBundled =
          bundledHashes.get(file.path)?.toLowerCase() === targetSha &&
          fs.existsSync(safeJoin(DIST_DIR, file.path) || '');
        if (matchesBundled) {
          // Remove redundant duplicate already inside bundled dist/
          try {
            fs.unlinkSync(patchPath);
          } catch {
            // Ignore cleanup errors
          }
        } else {
          validPatchSet.add(file.path);
          keepPaths.add(file.path);
        }
      }
    }

    // Prune obsolete files from previous patches
    pruneObsoleteFiles(PATCH_DIR, PATCH_DIR, keepPaths);
    removeEmptyDirs(PATCH_DIR, PATCH_DIR);

    fs.writeFileSync(
      path.join(PATCH_DIR, MANIFEST_NAME),
      JSON.stringify(remote, null, 2) + '\n',
      'utf8',
    );
    activePatchFiles = validPatchSet;

    if (splash) {
      updateSplash(splash, 'Cập nhật hoàn tất! Đang mở game...', 100, '100%');
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
  } catch {
    // Clean up failed staging folder and continue with existing valid version
    try {
      if (STAGING_DIR) fs.rmSync(STAGING_DIR, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
  } finally {
    if (splash && !splash.isDestroyed()) {
      splash.close();
    }
  }
}

function pruneObsoleteFiles(dir, rootDir, keepPaths) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      pruneObsoleteFiles(fullPath, rootDir, keepPaths);
    } else if (entry.isFile()) {
      const relPosix = path.relative(rootDir, fullPath).split(path.sep).join('/');
      if (!keepPaths.has(relPosix)) {
        try {
          fs.unlinkSync(fullPath);
        } catch {
          // Ignore cleanup errors
        }
      }
    }
  }
}

// Register secure, standard scheme so localStorage and Web Audio work persistently offline
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

function resolveGameFile(requestUrl) {
  const url = new URL(requestUrl);
  let pathname = decodeURIComponent(url.pathname || '/');
  if (pathname === '/' || pathname === '') {
    pathname = '/index.html';
  }
  const normalizedRel = pathname.replace(/^\/+/, '');

  // Check live-patch overlay first
  if (PATCH_DIR && activePatchFiles.has(normalizedRel)) {
    const patchedCandidate = safeJoin(PATCH_DIR, normalizedRel);
    if (
      patchedCandidate &&
      fs.existsSync(patchedCandidate) &&
      fs.statSync(patchedCandidate).isFile()
    ) {
      return patchedCandidate;
    }
  }

  // Fallback to bundled dist/
  const candidate = path.resolve(DIST_DIR, normalizedRel);
  if (candidate !== DIST_DIR && !candidate.startsWith(DIST_DIR + path.sep)) {
    return resolveIndexFallback();
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }

  // SPA fallback only for extension-less routes
  if (!path.extname(candidate)) {
    return resolveIndexFallback();
  }

  return null;
}

function resolveIndexFallback() {
  if (PATCH_DIR && activePatchFiles.has('index.html')) {
    const patchedIndex = safeJoin(PATCH_DIR, 'index.html');
    if (patchedIndex && fs.existsSync(patchedIndex)) {
      return patchedIndex;
    }
  }
  return path.join(DIST_DIR, 'index.html');
}

function createWindow() {
  const iconPath =
    process.platform === 'win32'
      ? path.join(__dirname, 'icon.ico')
      : path.join(__dirname, '..', 'public', 'pwa-512x512.png');

  const win = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 1024,
    minHeight: 680,
    center: true,
    show: false,
    title: 'Hầm Cỏ Bốn Lá',
    backgroundColor: '#070B11',
    autoHideMenuBar: true,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  win.setMenuBarVisibility(false);

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url).catch(() => {});
    }
    return { action: 'deny' };
  });

  win.once('ready-to-show', () => {
    win.show();
  });

  win.loadURL(`${APP_SCHEME}://${APP_HOST}/index.html`);
}

app.whenReady().then(async () => {
  protocol.handle(APP_SCHEME, (request) => {
    const url = new URL(request.url);
    const pathname = decodeURIComponent(url.pathname || '/');
    // Disable browser Service Worker inside Electron so live patches always take effect immediately
    if (
      pathname === '/sw.js' ||
      pathname === '/registerSW.js' ||
      /^\/workbox-[^/]+\.js$/i.test(pathname)
    ) {
      return new Response('/* disabled in desktop app */', {
        status: 200,
        headers: { 'Content-Type': 'application/javascript; charset=utf-8' },
      });
    }

    const filePath = resolveGameFile(request.url);
    if (!filePath) {
      return new Response('Not Found', { status: 404 });
    }
    return net.fetch(pathToFileURL(filePath).toString());
  });

  await checkAndApplyPatch();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
