/**
 * VM-injected helpers for MCP render/build (same style + visual field rules as Studio).
 */
export const STUDIO_DESIGN_HELPERS = `
function mcpAssetPath(url) {
  if (!url) return '';
  const text = String(url);
  const hit = text.match(/\\/api\\/mcp\\/assets\\/[A-Za-z0-9_-]+/);
  return hit ? hit[0] : text;
}
function mcpResolveDev(platform, design) {
  const devMap = { iphone: 0, ipad: 3, android_phone: 4, android_tablet: 6 };
  const d = design && typeof design === 'object' ? design : {};
  if (d.device_id != null && Number.isFinite(+d.device_id)) {
    const id = Math.round(+d.device_id);
    if (id >= 0 && id < devices.length) return id;
  }
  return devMap[platform] ?? 0;
}
function mcpOsForDev(devId) {
  return devId >= 4 ? 1 : 0;
}
function mcpApplyStyle(shot, styleId, slotIndex) {
  const id = +styleId;
  shot.theme = id;
  if (typeof directionStart !== 'undefined' && id >= directionStart) arrange(shot, id, slotIndex);
  else if (typeof studioStart !== 'undefined' && id >= studioStart && typeof applyStudio === 'function') applyStudio(shot, id, slotIndex);
  else Object.assign(shot, themeValues(id));
}
const mcpVisualKeys = [
  'frame','effect','fit','layout','composition','angle','font','color','accent','highlight','fg',
  'badge','badgeStyle','x','y','scale','panX','panY','shade','tone','align','tracking','leading',
  'copyX','copyY','size','subfont','subsize','dim','sequence','styleSlot','subcolor','cropZoom'
];
function mcpAssignVisuals(shot, src) {
  if (!src || typeof src !== 'object') return;
  if (src.headline != null) shot.title = String(src.headline);
  if (src.title != null) shot.title = String(src.title);
  if (src.subtitle != null) shot.subtitle = String(src.subtitle);
  if (src.titleRuns != null) shot.titleRuns = src.titleRuns;
  if (src.subtitleRuns != null) shot.subtitleRuns = src.subtitleRuns;
  if (src.scene != null && typeof applyLook === 'function') applyLook(shot, +src.scene);
  else if (src.scene != null) shot.scene = +src.scene;
  if (src.surface != null && typeof copy === 'function' && typeof validSurface === 'function' && validSurface(src.surface)) {
    shot.surface = copy(src.surface);
    delete shot.previousArt;
  }
  if (src.bg != null) shot.bg = mcpAssetPath(src.bg);
  if (src.img != null) shot.img = mcpAssetPath(src.img);
  for (const k of mcpVisualKeys) {
    if (Object.prototype.hasOwnProperty.call(src, k) && src[k] != null && src[k] !== '') shot[k] = src[k];
  }
  if (src.fg) shot.manualFg = true;
}
function mcpScreenDesign(design, slotIndex) {
  const base = design && typeof design === 'object' ? {...design} : {};
  const screens = Array.isArray(base.screens) ? base.screens : null;
  delete base.screens;
  let merged = base;
  if (screens && screens[slotIndex] && typeof screens[slotIndex] === 'object') {
    merged = {...base, ...screens[slotIndex]};
  }
  return merged;
}
`;