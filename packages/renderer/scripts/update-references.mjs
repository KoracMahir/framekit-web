import fs from 'node:fs';
import path from 'node:path';
import {
  createV19Context,
  setupRivaProject,
  renderRivaScreen,
  setupFreeEditionScreens,
  renderFreeEditionScreen,
} from './v19-node-context.mjs';

const outDir = path.resolve(import.meta.dirname, '../../fixtures/references');
fs.mkdirSync(outDir, { recursive: true });

const ctx = await createV19Context();
setupRivaProject(ctx);
for (let i = 0; i < 5; i++) {
  const { png } = await renderRivaScreen(ctx, i, 3);
  fs.writeFileSync(path.join(outDir, `riva-${i}.png`), png);
}

setupFreeEditionScreens(ctx);
for (let e = 0; e < 3; e++) {
  for (let s = 0; s < 5; s++) {
    const { png, width, height } = await renderFreeEditionScreen(ctx, e, s, 3);
    fs.writeFileSync(path.join(outDir, `free-${e}-${s}.png`), png);
    if (width < 50 || height < 50) throw new Error(`bad dimensions ${e}-${s}`);
  }
}

console.log('Wrote reference PNGs to', outDir);