#!/usr/bin/env node
/**
 * Studio-quality store PNG export for MCP (same render() pipeline as the browser editor).
 * stdin: JSON { platform, style_id, headline, subtitle, image_rel, slot_index, design, locale }
 * stdout: raw PNG bytes
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { createV19Context } from '../packages/renderer/scripts/v19-node-context.mjs';
import { STUDIO_DESIGN_HELPERS } from './studio_design.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const PLATFORM_OS = {
  iphone: 0,
  ipad: 0,
  android_phone: 1,
  android_tablet: 1,
};

async function main() {
  const raw = fs.readFileSync(0, 'utf8');
  const input = JSON.parse(raw);
  const platform = String(input.platform || 'iphone');
  if (!Object.prototype.hasOwnProperty.call(PLATFORM_OS, platform)) {
    process.stderr.write('Unknown platform: ' + platform + '\n');
    process.exit(2);
  }
  const slot = Number(input.slot_index ?? 0);
  const headline = String(input.headline || 'Your headline');
  const subtitle = String(input.subtitle || '');
  const imageRel = String(input.image_rel || '');
  const design = input.design && typeof input.design === 'object' ? input.design : {};
  const styleId = Number(design.style_id ?? design.theme_id ?? input.style_id ?? input.theme_id ?? 32);

  const ctx = await createV19Context();
  const script = `${STUDIO_DESIGN_HELPERS}
(async () => {
  await ready;
  const platform = ${JSON.stringify(platform)};
  const design = ${JSON.stringify(design)};
  const merged = mcpScreenDesign(design, ${slot});
  const locale = String(merged.locale || design.locale || ${JSON.stringify(String(input.locale || 'en-US'))});
  const styleId = Number(merged.style_id ?? merged.theme_id ?? ${styleId});
  const land = Boolean(merged.landscape ?? ${JSON.stringify(Boolean(design.landscape))});
  const devId = mcpResolveDev(platform, merged);
  const p = project('MCP');
  p.os = mcpOsForDev(devId);
  p.lang = locale;
  p.langs = [locale];
  const d = p.lists[0].sets[p.os];
  d.dev = devId;
  d.land = land;
  const s = shot(${slot});
  mcpApplyStyle(s, styleId, ${slot});
  s.title = ${JSON.stringify(headline)};
  if (${JSON.stringify(subtitle)}) s.subtitle = ${JSON.stringify(subtitle)};
  s.img = ${JSON.stringify(imageRel)};
  delete s.demo;
  delete s.example;
  mcpAssignVisuals(s, merged);
  d.shots = [s];
  state.projects = [p];
  state.pi = 0;
  sync();
  const cv = document.createElement('canvas');
  await render(cv, view(s), {...d, slot: 0, lang: locale}, false);
  return cv.toBuffer('image/png');
})()`;
  const png = await vm.runInContext(script, ctx);
  if (!png || !png.length) {
    process.stderr.write('Render returned empty PNG\n');
    process.exit(3);
  }
  process.stdout.write(png);
}

main().catch((err) => {
  process.stderr.write(String(err?.stack || err) + '\n');
  process.exit(1);
});