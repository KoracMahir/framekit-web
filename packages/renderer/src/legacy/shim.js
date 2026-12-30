export const clamp = (x, min, max) => Math.max(min, Math.min(x, max));

export function bestInk(v) {
  const [r, g, b] = v.slice(1).match(/../g).map((x) => parseInt(x, 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 159 ? '#141320' : '#ffffff';
}