import { deviceGeometry, devices, naturalText } from './legacy/geometry.mjs';
import { surface, validSurface } from './legacy/surfaces.mjs';
import { bestInk } from './legacy/shim.js';
import type { PilotRenderOptions, PilotScreen, SchemaBackground } from './types.js';

export const RENDERER_VERSION = 'pilot-1';

const DEFAULTS: Record<string, Partial<SchemaBackground>> = {
  Tracks: { scale: 100, angle: -14, grain: 9, power: 78 },
  Pools: { scale: 100, angle: 0, grain: 10, power: 85 },
  Groove: { scale: 100, angle: 12, grain: 8, power: 80 },
};

export function normalizeBackground(bg: SchemaBackground, slot = 0) {
  const base = DEFAULTS[bg.kind] ?? { scale: 100, angle: 0, grain: 8, power: 78 };
  return {
    ...base,
    ...bg,
    seed: bg.seed ?? slot + 1,
    spread: true,
  };
}

export function renderPilotScreen(
  canvas: HTMLCanvasElement,
  screen: PilotScreen,
  options: PilotRenderOptions = {},
) {
  const dev = options.deviceIndex ?? 0;
  const land = false;
  const bottom = options.layoutBottom ?? true;
  const slot = options.slot ?? screen.position - 1;
  const [W, H] = devices[dev].slice(1) as [number, number];
  const max = options.previewMax ?? 500;
  const k = Math.min(1, max / Math.max(W, H));
  const w = 500;
  const h = land ? 500 : (500 * H) / W;

  canvas.width = Math.round(W * k);
  canvas.height = Math.round(H * k);
  const c = canvas.getContext('2d', { alpha: false });
  if (!c) throw new Error('Canvas 2D unavailable');
  c.scale(canvas.width / w, canvas.height / h);

  const bg = normalizeBackground(screen.background, slot);
  if (validSurface(bg)) {
    surface(c, w, h, bg, slot, bottom, land);
  } else {
    c.fillStyle = bg.colors?.[0] ?? '#3549CC';
    c.fillRect(0, 0, w, h);
  }

  const { a, b, ratio, r, t } = deviceGeometry(dev, land, false);
  const pw = Math.min(404, (h * 0.818) / ratio) * 0.91;
  const ph = pw * ratio;
  const X = bottom ? w * 0.317 : w / 2;
  const Y = bottom ? h * 0.04 + ph / 2 : h * 0.279 + ph / 2;

  c.save();
  c.translate(X, Y);
  c.fillStyle = '#f6f6fa';
  c.beginPath();
  c.roundRect(-pw / 2, -ph / 2, pw, ph, r);
  c.fill();
  c.fillStyle = '#070709';
  c.beginPath();
  c.roundRect(-pw / 2 + t, -ph / 2 + t, a, b, Math.max(0, r - t));
  c.fill();
  c.restore();

  const ink = bestInk(bg.colors[0]);
  const titleY = bottom ? h * 0.88 : h * 0.92;
  c.font = 'bold 52px "DM Sans", "Inter", sans-serif';
  c.fillStyle = ink;
  c.textAlign = 'center';
  naturalText(c, screen.title, w / 2, titleY, w * 0.86);

  return { width: canvas.width, height: canvas.height, rendererVersion: RENDERER_VERSION };
}

export function renderSurfaceProof(
  canvas: HTMLCanvasElement,
  background: SchemaBackground,
  slot = 0,
) {
  const w = 500;
  const h = 1088;
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d', { alpha: false });
  if (!c) throw new Error('Canvas 2D unavailable');
  const bg = normalizeBackground(background, slot);
  surface(c, w, h, bg, slot, true, false);
  return { width: w, height: h };
}