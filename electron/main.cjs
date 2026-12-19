const { app, BrowserWindow, net, protocol, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const APP_SCHEME = 'app';
const APP_HOST = 'hamcobonla';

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

function resolveDistFile(requestUrl) {
  const url = new URL(requestUrl);
  let pathname = decodeURIComponent(url.pathname || '/');
  if (pathname === '/' || pathname === '') {
    pathname = '/index.html';
  }
  const normalizedRel = pathname.replace(/^\/+/, '');
  const candidate = path.resolve(DIST_DIR, normalizedRel);

  // Prevent directory traversal outside dist/
  if (
    candidate !== DIST_DIR &&
    !candidate.startsWith(DIST_DIR + path.sep)
  ) {
    return path.join(DIST_DIR, 'index.html');
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }

  // SPA fallback only for extension-less routes
  if (!path.extname(candidate)) {
    return path.join(DIST_DIR, 'index.html');
  }

  return null;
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

app.whenReady().then(() => {
  protocol.handle(APP_SCHEME, (request) => {
    const filePath = resolveDistFile(request.url);
    if (!filePath) {
      return new Response('Not Found', { status: 404 });
    }
    return net.fetch(pathToFileURL(filePath).toString());
  });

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
