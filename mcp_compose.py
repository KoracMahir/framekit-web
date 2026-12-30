"""Compose App Store and Google Play screenshots from raw device captures."""
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent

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


def compose_store_png(screenshot, headline, platform, subtitle=''):
    platform = normalize_platform(platform)
    spec = PLATFORMS[platform]
    shot = _open_image(screenshot)
    bg1, bg2, ink, muted, accent = _palette(shot)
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
    frame = (14, 16, 20, 255) if spec['kind'] == 'phone' else (22, 24, 28, 255)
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


def preview_png(png_bytes, max_edge=900):
    im = Image.open(BytesIO(png_bytes)).convert('RGB')
    im.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
    out = BytesIO()
    im.save(out, format='PNG', optimize=True)
    return out.getvalue()
