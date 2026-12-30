import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import {
  createV19Context,
  setupRivaProject,
  renderRivaScreen,
  setupFreeEditionScreens,
  renderFreeEditionScreen,
} from '../scripts/v19-node-context.mjs';

const refDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../fixtures/references');
const MAX_DIFF_RATIO = 0.02;
const platform = process.platform;

function comparePng(actualBuf, refName) {
  const refPath = path.join(refDir, refName);
  if (!fs.existsSync(refPath)) {
    throw new Error(`Missing reference ${refName}. Run: pnpm exec node packages/renderer/scripts/update-references.mjs`);
  }
  const ref = PNG.sync.read(fs.readFileSync(refPath));
  const act = PNG.sync.read(actualBuf);
  expect(act.width).toBe(ref.width);
  expect(act.height).toBe(ref.height);
  const diff = new PNG({ width: ref.width, height: ref.height });
  const mismatched = pixelmatch(ref.data, act.data, diff.data, ref.width, ref.height, { threshold: 0.15 });
  const ratio = mismatched / (ref.width * ref.height);
  if (ratio > MAX_DIFF_RATIO) {
    const diffPath = path.join(refDir, `${platform}-${refName.replace('.png', '')}-diff.png`);
    fs.writeFileSync(diffPath, PNG.sync.write(diff));
  }
  expect(ratio).toBeLessThanOrEqual(MAX_DIFF_RATIO);
}

describe(`v19 visual regression (${platform})`, () => {
  it('matches Riva five-screen references', async () => {
    const ctx = await createV19Context();
    setupRivaProject(ctx);
    for (let i = 0; i < 5; i++) {
      const { png } = await renderRivaScreen(ctx, i, 3);
      comparePng(png, `riva-${i}.png`);
    }
  }, 120_000);

  it('matches 15 Free edition screen references', async () => {
    const ctx = await createV19Context();
    setupFreeEditionScreens(ctx);
    for (let e = 0; e < 3; e++) {
      for (let s = 0; s < 5; s++) {
        const { png } = await renderFreeEditionScreen(ctx, e, s, 3);
        comparePng(png, `free-${e}-${s}.png`);
      }
    }
  }, 180_000);
});