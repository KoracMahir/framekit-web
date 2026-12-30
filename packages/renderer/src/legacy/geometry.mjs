const bodies = [
  [77.6, 163, 2868 / 1320, 67],
  [76.7, 159.9, 2796 / 1290, 64],
  [78.1, 160.8, 2778 / 1284, 60],
  [215.5, 281.6, 2752 / 2064, 22],
  [72, 152.8, 2856 / 1280, 62],
  [79, 162.3, 3120 / 1440, 12],
  [165.8, 254.3, 1.6, 20],
];

export const devices = [
  ['iPhone 16 Pro Max', 1320, 2868],
  ['iPhone 15 Pro Max', 1290, 2796],
  ['iPhone 14 Plus', 1284, 2778],
  ['iPad Pro 13″', 2064, 2752],
  ['Pixel 9 Pro', 1080, 1920],
  ['Galaxy S24 Ultra', 1440, 2560],
  ['Galaxy Tab S9', 1600, 2560],
];

export function deviceGeometry(dev, land, bare) {
  const [mmW, mmH, panel, radius] = bodies[dev];
  const ratio = bare ? panel : mmH / mmW;
  const a = 426;
  const b = land ? a / ratio : a * ratio;
  const t = bare ? 0 : (panel * Math.min(a, b) - Math.max(a, b)) / (2 * (panel - 1));
  return { a, b, ratio, t, r: bare ? 0 : radius / (land ? ratio : 1) };
}

export function imagePlacement(iw, ih, w, h, contain) {
  const scale = (contain ? Math.min : Math.max)(w / iw, h / ih);
  const width = iw * scale;
  const height = ih * scale;
  return { x: (w - width) / 2, y: (h - height) / 2, width, height };
}

export function naturalText(c, str, x, y, limit) {
  const scale = Math.min(1, limit / Math.max(1, c.measureText(str).width));
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.fillText(str, 0, 0);
  c.restore();
}