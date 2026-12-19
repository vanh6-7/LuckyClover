import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const MANIFEST_NAME = 'patch-manifest.json';

function parseArgs(argv) {
  const args = {
    stageDir: null,
    repo: process.env.GITHUB_REPOSITORY || readDefaultConfig().repo,
    branch: process.env.PATCH_BRANCH || readDefaultConfig().branch,
  };

  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--stage' && argv[i + 1]) {
      args.stageDir = path.resolve(ROOT_DIR, argv[++i]);
    } else if (argv[i] === '--repo' && argv[i + 1]) {
      args.repo = argv[++i];
    } else if (argv[i] === '--branch' && argv[i + 1]) {
      args.branch = argv[++i];
    }
  }

  return args;
}

function readDefaultConfig() {
  try {
    const raw = fs.readFileSync(
      path.join(ROOT_DIR, 'electron', 'update-config.json'),
      'utf8',
    );
    const parsed = JSON.parse(raw);
    return {
      repo: parsed.repo || 'vanh6-7/LuckyClover',
      branch: parsed.branch || 'patch',
    };
  } catch {
    return { repo: 'vanh6-7/LuckyClover', branch: 'patch' };
  }
}

function getCommitSha() {
  if (process.env.GITHUB_SHA) {
    return process.env.GITHUB_SHA.slice(0, 12);
  }
  try {
    return execSync('git rev-parse --short=12 HEAD', {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
  } catch {
    return 'local';
  }
}

function getPackageVersion() {
  try {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'),
    );
    return pkg.version || '1.0.0';
  } catch {
    return '1.0.0';
  }
}

function shouldExclude(relPosix) {
  if (!relPosix) return true;
  if (relPosix === MANIFEST_NAME) return true;
  if (relPosix.endsWith('.map')) return true;
  // Exclude service worker files so Electron never fights the live patch updater
  if (relPosix === 'sw.js' || relPosix === 'registerSW.js') return true;
  if (/^workbox-[^/]+\.js$/i.test(relPosix)) return true;
  // Exclude AI Studio chat attachment screenshots copied from public/
  if (/^assets\/aistudio\/image_[^/]+\.png$/i.test(relPosix)) return true;
  return false;
}

function collectFiles(dir, baseDir = dir, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, baseDir, results);
    } else if (entry.isFile()) {
      const relPosix = path
        .relative(baseDir, fullPath)
        .split(path.sep)
        .join('/');
      if (!shouldExclude(relPosix)) {
        results.push({ fullPath, relPosix });
      }
    }
  }
  return results;
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('[patch] dist/ not found. Run "npm run build" first.');
    process.exit(1);
  }

  const { stageDir, repo, branch } = parseArgs(process.argv.slice(2));
  const commit = getCommitSha();
  const runNumber = process.env.GITHUB_RUN_NUMBER;
  const baseVersion = getPackageVersion();
  const version = runNumber
    ? `build-${runNumber}-${commit.slice(0, 7)}`
    : `${baseVersion}-${commit.slice(0, 7)}`;
  const builtAt = new Date().toISOString();

  const fileEntries = collectFiles(DIST_DIR).sort((a, b) =>
    a.relPosix.localeCompare(b.relPosix),
  );

  const files = fileEntries.map(({ fullPath, relPosix }) => ({
    path: relPosix,
    sha256: sha256File(fullPath),
    size: fs.statSync(fullPath).size,
  }));

  const totalBytes = files.reduce((sum, f) => sum + f.size, 0);

  const manifest = {
    schemaVersion: 1,
    version,
    commit,
    builtAt,
    repo,
    branch,
    totalBytes,
    files,
  };

  const manifestJson = JSON.stringify(manifest, null, 2) + '\n';
  fs.writeFileSync(path.join(DIST_DIR, MANIFEST_NAME), manifestJson, 'utf8');

  if (stageDir) {
    fs.rmSync(stageDir, { recursive: true, force: true });
    fs.mkdirSync(stageDir, { recursive: true });
    for (const { fullPath, relPosix } of fileEntries) {
      const destPath = path.join(stageDir, ...relPosix.split('/'));
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(fullPath, destPath);
    }
    fs.writeFileSync(path.join(stageDir, MANIFEST_NAME), manifestJson, 'utf8');
    // Prevent GitHub from mangling line endings or running Jekyll on raw files
    fs.writeFileSync(path.join(stageDir, '.nojekyll'), '', 'utf8');
  }

  const mb = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(
    `[patch] Generated ${MANIFEST_NAME} (${version}, ${files.length} files, ${mb} MB)${stageDir ? ` -> staged at ${stageDir}` : ''}`,
  );
}

main();
