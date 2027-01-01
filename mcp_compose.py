"""Compose App Store and Google Play screenshots from raw device captures."""
import json
import os
import secrets
import shutil
import subprocess
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from mcp_studio_catalog import normalize_design, style_by_id

ROOT = Path(__file__).resolve().parent
MCP_CACHE = ROOT / 'studio' / '.mcp_cache'
RENDER_SCRIPT = ROOT / 'mcp' / 'render_studio.mjs'
BUILD_PROJECT_SCRIPT = ROOT / 'mcp' / 'build_studio_project.mjs'

PLATFORMS = {
    'iphone': {'width': 1320, 'height': 2868, 'kind': 'phone', 'store': 'App Store', 'label': 'iPhone'},
    'ipad': {'width': 2064, 'height': 2752, 'kind': 'tablet', 'store': 'App Store', 'label': 'iPad'},
    'android_phone': {'width': 1080, 'height': 1920, 'kind': 'phone', 'store': 'Google Play', 'label': 'Android phone'},
    'android_tablet': {'width': 1600, 'height': 2560, 'kind': 'tablet', 'store': 'Google Play', 'label': 'Android tablet'},
}

PLATFORM_ALIASES = {
    'ios': 'iphone',
    'iphone': 'iphone',
    'ios_phone': 'iphone',
    'ipad': 'ipad',
    'ios_tablet': 'ipad',
    'android': 'android_phone',
    'android_phone': 'android_phone',
    'play': 'android_phone',
    'android_tablet': 'android_tablet',
    'tablet': 'android_tablet',
}


def normalize_platform(name):
    key = str(name or '').strip().lower().replace('-', '_').replace(' ', '_')
    if key not in PLATFORM_ALIASES:
        raise ValueError('Unknown platform: ' + str(name))
    return PLATFORM_ALIASES[key]


def _font(size, bold=True):
    candidates = [
        ROOT / 'studio' / ('DMSans_700Bold.ttf' if bold else 'Inter_400Regular.ttf'),
        ROOT / 'studio' / ('Inter_700Bold.ttf' if bold else 'Inter_400Regular.ttf'),
    ]
    for path in candidates:
        if path.is_file():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def _open_image(data):
    im = Image.open(BytesIO(data) if isinstance(data, (bytes, bytearray)) else data)
    im = im.convert('RGBA')
    return im


def _palette(im):
    sample = im.convert('RGB').resize((48, 48), Image.Resampling.BOX)
    colors = sample.getcolors(48 * 48) or []
    colors.sort(key=lambda item: item[0], reverse=True)
    top = [c[1] for c in colors[:8]] or [(22, 28, 36)]
    avg = tuple(sum(c[i] for c in top) // len(top) for i in range(3))
    lum = 0.2126 * avg[0] + 0.7152 * avg[1] + 0.0722 * avg[2]
    if lum > 168:
        bg1 = tuple(max(18, int(c * 0.22)) for c in avg)
        bg2 = tuple(max(10, int(c * 0.12)) for c in avg)
        ink = (248, 246, 241)
        muted = (214, 210, 202)
    else:
        bg1 = tuple(min(245, int(c * 0.35 + 168)) for c in avg)
        bg2 = tuple(min(236, int(c * 0.22 + 142)) for c in avg)
        ink = (18, 22, 24)
        muted = (62, 68, 72)
    accent = top[0]
    return bg1, bg2, ink, muted, accent


def _gradient(size, c1, c2):
    w, h = size
    base = Image.new('RGB', size, c1)
    overlay = Image.new('RGB', size, c2)
    mask = Image.linear_gradient('L').resize((w, h))
    return Image.composite(overlay, base, mask)


def _orbs(size, accent, ink_lum):
    w, h = size
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    spots = [
        (int(w * 0.82), int(h * 0.12), int(w * 0.42), accent + (70,)),
        (int(w * -0.05), int(h * 0.55), int(w * 0.55), accent + (45,)),
        (int(w * 0.55), int(h * 0.88), int(w * 0.35), (255, 255, 255, 28 if ink_lum < 140 else 18)),
    ]
    for cx, cy, radius, fill in spots:
        draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=fill)
    return layer.filter(ImageFilter.GaussianBlur(42))


def _fit_cover(im, box):
    bw, bh = box
    scale = max(bw / im.width, bh / im.height)
    nw, nh = max(1, int(im.width * scale)), max(1, int(im.height * scale))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = max(0, (nw - bw) // 2)
    top = max(0, (nh - bh) // 2)
    return resized.crop((left, top, left + bw, top + bh))


def _round_mask(size, radius):
    mask = Image.new('L', size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=255)
    return mask


def _wrap(draw, text, font, max_width):
    words = str(text or '').split()
    if not words:
        return ['']
    lines, current = [], words[0]
    for word in words[1:]:
        trial = current + ' ' + word
        if draw.textlength(trial, font=font) <= max_width:
            current = trial
        else:
            lines.append(current)
            current = word
    lines.append(current)
    return lines[:3]


def _hex_rgb(hex_color):
    h = str(hex_color or '#161720').lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def _studio_palette(style_id):
    meta = style_by_id(style_id)
    if meta and meta.get('colors'):
        cols = [_hex_rgb(c) for c in meta['colors']]
    elif meta and meta.get('dark'):
        cols = [(12, 19, 39), (34, 60, 117), (158, 152, 255)]
    else:
        cols = [(242, 240, 235), (255, 167, 133), (18, 28, 55)]
    base, accent, high = cols[0], cols[1] if len(cols) > 1 else cols[0], cols[2] if len(cols) > 2 else cols[1]
    dark = bool(meta.get('dark')) if meta else base[0] + base[1] + base[2] < 380
    ink = (248, 246, 241) if dark else (18, 22, 24)
    muted = (214, 210, 202) if dark else (62, 68, 72)
    bg1 = tuple(max(0, int(c * 0.92)) for c in base)
    bg2 = tuple(max(0, int(c * 0.72)) for c in high)
    return bg1, bg2, ink, muted, accent


def _node_binary():
    custom = os.getenv('FRAMEKIT_NODE', '').strip()
    for cand in (custom, '/Users/mahirkorac/.nvm/versions/node/v22.23.5/bin/node'):
        if cand and Path(cand).is_file():
            return cand
    return shutil.which('node')


def _node_module_paths():
    paths = []
    for rel in ('node_modules', 'packages/renderer/node_modules'):
        path = ROOT / rel
        if path.is_dir():
            paths.append(str(path))
    return paths


def _node_env():
    env = os.environ.copy()
    paths = _node_module_paths()
    if paths:
        env['NODE_PATH'] = os.pathsep.join(paths)
    return env


def run_node_script(script_path, payload, timeout=120, binary_stdout=False):
    node = _node_binary()
    if not node or not Path(script_path).is_file():
        return None
    try:
        proc = subprocess.run(
            [node, str(script_path)],
            input=json.dumps(payload).encode(),
            cwd=str(ROOT),
            env=_node_env(),
            capture_output=True,
            timeout=timeout,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    if proc.returncode != 0 or not proc.stdout:
        return None
    return proc.stdout if binary_stdout else proc.stdout.decode()


def _write_mcp_cache_image(data):
    MCP_CACHE.mkdir(parents=True, exist_ok=True)
    name = secrets.token_hex(12) + '.png'
    path = MCP_CACHE / name
    path.write_bytes(data)
    return '.mcp_cache/' + name


_MCP_EXTRA_DESIGN_KEYS = (
    'device_id',
    'screens',
    'locale',
    'scene',
    'surface',
    'bg',
    'badge',
    'badgeStyle',
    'headline',
    'titleRuns',
    'subtitleRuns',
    'x',
    'y',
    'scale',
    'panX',
    'panY',
    'shade',
    'tone',
    'align',
    'tracking',
    'leading',
    'copyX',
    'copyY',
    'platform',
)


def _preserve_extra_design(normalized, raw):
    """Keep visual keys catalog normalize_design may not yet merge."""
    if not isinstance(raw, dict):
        return normalized
    out = dict(normalized)
    for key in _MCP_EXTRA_DESIGN_KEYS:
        if key in raw and raw[key] is not None:
            out[key] = raw[key]
    return out


def _merge_screen_design(design, slot_index):
    """Apply design.screens[slot] overrides for per-screen MCP compose."""
    design = dict(design or {})
    screens = design.pop('screens', None)
    if isinstance(screens, list) and slot_index < len(screens):
        override = screens[slot_index]
        if isinstance(override, dict):
            for key, val in override.items():
                if val is not None:
                    design[key] = val
    return design


def _compose_via_studio_node(screenshot, headline, platform, subtitle, design, slot_index):
    node = _node_binary()
    if not node or not RENDER_SCRIPT.is_file():
        return None
    raw_design = design if isinstance(design, dict) else {}
    design = _preserve_extra_design(normalize_design(design), raw_design)
    design = _merge_screen_design(design, slot_index)
    image_rel = _write_mcp_cache_image(screenshot)
    locale = design.pop('locale', None) or 'en-US'
    payload = {
        'platform': normalize_platform(platform),
        'style_id': design['style_id'],
        'headline': headline,
        'subtitle': subtitle,
        'image_rel': image_rel,
        'slot_index': slot_index,
        'design': design,
        'locale': locale,
    }
    out = run_node_script(RENDER_SCRIPT, payload, binary_stdout=True)
    if not out:
        return None
    try:
        im = Image.open(BytesIO(out))
        return out, im.width, im.height
    except OSError:
        spec = PLATFORMS[normalize_platform(platform)]
        return out, spec['width'], spec['height']


def _compose_store_png_pil(screenshot, headline, platform, subtitle='', design=None):
    platform = normalize_platform(platform)
    spec = PLATFORMS[platform]
    shot = _open_image(screenshot)
    design = normalize_design(design)
    if design.get('style_id') is not None:
        bg1, bg2, ink, muted, accent = _studio_palette(design['style_id'])
    else:
        bg1, bg2, ink, muted, accent = _palette(shot)
    if design.get('color'):
        tint = _hex_rgb(design['color'])
        bg1, bg2 = tint, tuple(max(0, int(c * 0.72)) for c in tint)
    if design.get('accent'):
        accent = _hex_rgb(design['accent'])
    if design.get('fg'):
        ink = _hex_rgb(design['fg'])
    w, h = spec['width'], spec['height']
    ink_lum = 0.2126 * ink[0] + 0.7152 * ink[1] + 0.0722 * ink[2]
    canvas = _gradient((w, h), bg1, bg2).convert('RGBA')
    canvas = Image.alpha_composite(canvas, _orbs((w, h), accent, ink_lum))
    draw = ImageDraw.Draw(canvas)
    pad = int(w * 0.08)
    title_size = max(52, int(w * (0.082 if spec['kind'] == 'phone' else 0.065)))
    sub_size = max(26, int(title_size * 0.4))
    title_font = _font(title_size, True)
    sub_font = _font(sub_size, False)
    title_lines = _wrap(draw, headline or spec['label'], title_font, w - pad * 2)
    y = int(h * 0.06)
    badge_h = max(8, int(h * 0.008))
    draw.rounded_rectangle(
        (pad, int(h * 0.048), pad + int(w * 0.22), int(h * 0.048) + badge_h),
        radius=badge_h // 2,
        fill=accent + (220,),
    )
    for line in title_lines:
        draw.text((pad + 2, y + 2), line, font=title_font, fill=(0, 0, 0, 45))
        draw.text((pad, y), line, font=title_font, fill=ink)
        y += int(title_size * 1.1)
    if subtitle:
        y += int(sub_size * 0.2)
        for line in _wrap(draw, subtitle, sub_font, w - pad * 2)[:2]:
            draw.text((pad, y), line, font=sub_font, fill=muted)
            y += int(sub_size * 1.15)
    else:
        y += int(sub_size * 0.35)

    device_top = max(y + int(h * 0.02), int(h * 0.22))
    device_bottom = int(h * 0.96)
    avail_h = device_bottom - device_top
    aspect = 0.49 if spec['kind'] == 'phone' else 0.72
    device_h = avail_h
    device_w = int(device_h * aspect)
    max_w = int(w * (0.78 if spec['kind'] == 'phone' else 0.84))
    if device_w > max_w:
        device_w = max_w
        device_h = int(device_w / aspect)
        device_top = device_bottom - device_h
    device_x = (w - device_w) // 2
    radius = int(device_w * (0.12 if spec['kind'] == 'phone' else 0.045))
    bezel = max(10, int(device_w * 0.028))

    shadow = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle(
        (device_x + 14, device_top + 22, device_x + device_w + 14, device_top + device_h + 22),
        radius=radius,
        fill=(0, 0, 0, 110),
    )
    canvas = Image.alpha_composite(canvas, shadow.filter(ImageFilter.GaussianBlur(22)))
    draw = ImageDraw.Draw(canvas)
    frame_name = (design or {}).get('frame', 'Titanium')
    if frame_name == 'Gold':
        frame = (133, 105, 81, 255)
        bezel_edge = (254, 225, 172, 255)
    elif frame_name == 'Black':
        frame = (26, 27, 28, 255)
        bezel_edge = (102, 102, 102, 255)
    else:
        frame = (88, 88, 88, 255) if spec['kind'] == 'phone' else (22, 24, 28, 255)
        bezel_edge = tuple(min(255, c + 36) for c in frame[:3]) + (255,)
    draw.rounded_rectangle(
        (device_x, device_top, device_x + device_w, device_top + device_h),
        radius=radius,
        fill=frame,
    )
    draw.rounded_rectangle(
        (device_x + 2, device_top + 2, device_x + device_w - 2, device_top + int(device_h * 0.15)),
        radius=radius,
        fill=bezel_edge,
    )
    inner = (
        device_x + bezel,
        device_top + bezel,
        device_x + device_w - bezel,
        device_top + device_h - bezel,
    )
    inner_w, inner_h = inner[2] - inner[0], inner[3] - inner[1]
    fitted = _fit_cover(shot, (inner_w, inner_h))
    mask = _round_mask((inner_w, inner_h), max(8, radius - bezel))
    canvas.paste(fitted, (inner[0], inner[1]), mask)
    if spec['kind'] == 'phone':
        notch_w, notch_h = int(device_w * 0.28), max(10, int(device_h * 0.018))
        nx = device_x + (device_w - notch_w) // 2
        ny = device_top + bezel + 8
        draw.rounded_rectangle((nx, ny, nx + notch_w, ny + notch_h), radius=notch_h // 2, fill=(12, 12, 14, 230))
    out = BytesIO()
    canvas.convert('RGB').save(out, format='PNG', optimize=True)
    return out.getvalue(), spec['width'], spec['height']


def studio_render_available():
    node = _node_binary()
    if not node or not RENDER_SCRIPT.is_file():
        return False
    paths = _node_module_paths()
    return bool(paths or shutil.which('node'))


def compose_store_png(screenshot, headline, platform, subtitle='', design=None, slot_index=0):
    """Studio render when Node canvas is available; themed PIL fallback otherwise."""
    raw_design = design if isinstance(design, dict) else {}
    design = _preserve_extra_design(normalize_design(design), raw_design)
    design = _merge_screen_design(design, slot_index)
    rendered = _compose_via_studio_node(screenshot, headline, platform, subtitle, design, slot_index)
    if rendered:
        return rendered + ('studio',)
    out = _compose_store_png_pil(screenshot, headline, platform, subtitle, design)
    return out + ('pil',)


def compose_store_png_legacy_tuple(result):
    """Accept 3- or 4-tuples from compose_store_png."""
    if len(result) == 4:
        return result[0], result[1], result[2], result[3]
    return result[0], result[1], result[2], 'pil'


def preview_png(png_bytes, max_edge=900):
    im = Image.open(BytesIO(png_bytes)).convert('RGB')
    im.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
    out = BytesIO()
    im.save(out, format='PNG', optimize=True)
    return out.getvalue()
