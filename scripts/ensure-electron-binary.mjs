import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function findElectronDirs() {
  const dirs = new Set();
  const direct = path.join(root, 'node_modules/electron');
  if (fs.existsSync(direct)) dirs.add(direct);
  const pnpmGlob = path.join(root, 'node_modules/.pnpm');
  if (fs.existsSync(pnpmGlob)) {
    for (const name of fs.readdirSync(pnpmGlob)) {
      if (!name.startsWith('electron@')) continue;
      const p = path.join(pnpmGlob, name, 'node_modules/electron');
      if (fs.existsSync(p)) dirs.add(p);
    }
  }
  return [...dirs];
}

function electronReady(dir) {
  try {
    const platformPath = fs.readFileSync(path.join(dir, 'path.txt'), 'utf8').trim();
    return fs.existsSync(path.join(dir, 'dist', platformPath));
  } catch {
    return false;
  }
}

function installOne(dir) {
  if (electronReady(dir)) return;
  console.log('FrameKit: installing Electron binary in', dir);
  execSync('node install.js', { cwd: dir, stdio: 'inherit' });
  if (!electronReady(dir)) {
    console.warn('FrameKit: Electron postinstall did not lay down a binary; run unzip on the cached zip if needed.');
  }
}

for (const dir of findElectronDirs()) installOne(dir);