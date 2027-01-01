#!/usr/bin/env node
/**
 * Build a v19 Studio project JSON from MCP capture + design (same helpers as the editor).
 * stdin: JSON { title, platform, design, frames: [{ name, headline, subtitle, image_url }], mcp_set_id?, mcp_project_id? }
 * stdout: project JSON
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { createV19Context } from '../packages/renderer/scripts/v19-node-context.mjs';
import { STUDIO_DESIGN_HELPERS } from './studio_design.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  const raw = fs.readFileSync(0, 'utf8');
  const input = JSON.parse(raw);
  const ctx = await createV19Context();
  const script = `${STUDIO_DESIGN_HELPERS}
(() => {
  const title = ${JSON.stringify(String(input.title || 'Store screenshots'))};
  const platform = ${JSON.stringify(String(input.platform || 'iphone'))};
  const design = ${JSON.stringify(input.design || {})};
  const frames = ${JSON.stringify(input.frames || [])};
  const primaryLocale = String(design.locale || 'en-US');
  const land = Boolean(design.landscape);
  const devId = mcpResolveDev(platform, design);
  const styleId = Number(design.style_id ?? design.theme_id ?? 32);
  const localeSet = new Set([primaryLocale]);
  frames.forEach((_, i) => {
    const m = mcpScreenDesign(design, i);
    if (m.locale) localeSet.add(String(m.locale));
  });
  const p = project(title);
  p.os = mcpOsForDev(devId);
  p.langs = [...localeSet];
  p.lang = primaryLocale;
  p.mcpProject = true;
  p.mcpProjectId = ${JSON.stringify(input.mcp_project_id || '')};
  p.mcpSetId = ${JSON.stringify(input.mcp_set_id || '')};
  const set = p.lists[0].sets[p.os];
  set.dev = devId;
  set.land = land;
  set.shots = frames.map((fr, i) => {
    const merged = mcpScreenDesign(design, i);
    const sid = Number(merged.style_id ?? merged.theme_id ?? styleId);
    const s = shot(i);
    mcpApplyStyle(s, sid, i);
    s.title = String(fr.headline || fr.name || 'Your headline');
    if (fr.subtitle) s.subtitle = String(fr.subtitle);
    s.img = mcpAssetPath(fr.image_url || '');
    delete s.demo;
    delete s.example;
    mcpAssignVisuals(s, merged);
    const slotLocale = merged.locale ? String(merged.locale) : primaryLocale;
    if (slotLocale !== primaryLocale) {
      s.local = s.local || {};
      s.local[slotLocale] = {
        title: s.title,
        subtitle: s.subtitle || '',
      };
    }
    return s;
  });
  return JSON.stringify(p);
})()`;
  const json = vm.runInContext(script, ctx);
  if (!json) {
    process.stderr.write('Empty project JSON\n');
    process.exit(3);
  }
  process.stdout.write(json);
}

main().catch((err) => {
  process.stderr.write(String(err?.stack || err) + '\n');
  process.exit(1);
});