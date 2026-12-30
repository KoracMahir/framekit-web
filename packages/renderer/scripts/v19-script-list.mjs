import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../../../');
const html = fs.readFileSync(path.join(root, 'studio/index.html'), 'utf8');

export const v19StudioScripts = [...html.matchAll(/<script src="([^"]+)"/g)]
  .map((m) => {
    const src = m[1];
    if (src.startsWith('../')) return src.slice(3);
    return `studio/${src}`;
  })
  .filter((rel) => !rel.endsWith('studio/board.js'));

export const repoRoot = root;