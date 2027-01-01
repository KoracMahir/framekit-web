"""Studio design surface exposed for MCP (mirrors studio/draw.js, collections.js, studio-styles.js, directions.js)."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIRECTION_START = 50  # themes 0–9 base, 10–21 collections, 22–49 studio styles, then hub directions

PLATFORM_SPECS = {
    'iphone': {'label': 'iPhone', 'store': 'App Store', 'width': 1320, 'height': 2868},
    'ipad': {'label': 'iPad', 'store': 'App Store', 'width': 2064, 'height': 2752},
    'android_phone': {'label': 'Android phone', 'store': 'Google Play', 'width': 1080, 'height': 1920},
    'android_tablet': {'label': 'Android tablet', 'store': 'Google Play', 'width': 1600, 'height': 2560},
}

BASE_THEMES = [
    {'id': 0, 'name': 'Sorbet', 'colors': ['#b8a3ff', '#ffb17d', '#70dbbf', '#f9a5c9'], 'dark': False},
    {'id': 1, 'name': 'Glacier', 'colors': ['#83bdff', '#a7dcff', '#8aabff', '#94ebf3'], 'dark': False},
    {'id': 2, 'name': 'Noir', 'colors': ['#171725', '#35333b', '#151a23', '#383041'], 'dark': True},
    {'id': 3, 'name': 'Sunrise', 'colors': ['#ffcd51', '#ff926a', '#fda396', '#ffc693'], 'dark': False},
    {'id': 4, 'name': 'Botanical', 'colors': ['#285543', '#487e67', '#37635f', '#445846'], 'dark': True},
    {'id': 5, 'name': 'Paper', 'colors': ['#f5f2eb', '#f3ede6', '#f6f6ed', '#eeeae3'], 'dark': False},
    {'id': 6, 'name': 'Electric', 'colors': ['#4a36ed', '#274cdb', '#7828d1', '#3431ba'], 'dark': True},
    {'id': 7, 'name': 'Lagoon', 'colors': ['#32d7df', '#78ecd0', '#85ceed', '#80ecea'], 'dark': False},
    {'id': 8, 'name': 'Candy', 'colors': ['#ffa9db', '#dbadff', '#ffb5ae', '#ff9bbb'], 'dark': False},
    {'id': 9, 'name': 'Gallery', 'colors': ['#eeeeef', '#eeeeef', '#eeeeef', '#eeeeef'], 'dark': False},
]

COLLECTION_THEME_COLORS = {
    10: ['#622aeb', '#ed4528', '#007d83', '#ba1fc5'],
    11: ['#1166ae', '#c05439', '#167578', '#584ca6'],
    12: ['#131327', '#1b1631', '#071d28', '#1a1426'],
    13: ['#f8e7cf', '#e8d2de', '#d6e7d5', '#e7dbbe'],
    14: ['#dfef4c', '#ff7548', '#9c8bf8', '#52dcbb'],
    15: ['#dce3f1', '#fbe4db', '#d6edea', '#ece4ff'],
    16: ['#ffbd48', '#ffa693', '#ffdb78', '#f4ad81'],
    17: ['#191128', '#141831', '#161d28', '#210c2a'],
    18: ['#054837', '#104751', '#3c5633', '#19384b'],
    19: ['#ffecda', '#d0deff', '#ffdde7', '#d8ffd8'],
    20: ['#3c1040', '#510d28', '#101e50', '#052e44'],
    21: ['#efedf2', '#e6eaee', '#eee7e3', '#deded9'],
}

COLLECTION_THEMES = [
    {'id': 10, 'name': 'Prism', 'dark': True},
    {'id': 11, 'name': 'Voyage', 'dark': True},
    {'id': 12, 'name': 'Midnight', 'dark': True},
    {'id': 13, 'name': 'Atelier', 'dark': False},
    {'id': 14, 'name': 'Flux', 'dark': False},
    {'id': 15, 'name': 'Porcelain', 'dark': False},
    {'id': 16, 'name': 'Solar', 'dark': False},
    {'id': 17, 'name': 'Spectrum', 'dark': True},
    {'id': 18, 'name': 'Botanica', 'dark': True},
    {'id': 19, 'name': 'Kinetic', 'dark': False},
    {'id': 20, 'name': 'Velvet', 'dark': True},
    {'id': 21, 'name': 'Studio', 'dark': False},
]
for row in COLLECTION_THEMES:
    row['colors'] = COLLECTION_THEME_COLORS[row['id']]

STUDIO_START = 22


def _style_row(sid, name, tags, pal, font, art, composition):
    base, accent, high, ink = (('#' + c) for c in pal.split())
    return {
        'id': sid,
        'name': name,
        'tags': tags,
        'font': font,
        'composition': composition,
        'art': art,
        'palette': [base, accent, high, ink],
        'colors': [base, accent, high, ink],
        'dark': ink.lower() in ('#ffffff', '#fff', '#fffffe'),
    }


STUDIO_STYLES = [
    _style_row(22, 'Quiet Minimal', 'Minimalist', 'f4f3ef e6e2da 252923 18221d', 'Manrope', 'quiet', 'hero'),
    _style_row(23, 'Modern Editorial', 'Modern', 'f2f0eb ffa785 121c37 151c2e', 'Fraunces', 'editorial', 'editorial'),
    _style_row(24, 'Dimensional Stage', '3D', '17172b 9487ff 5654df ffffff', 'Space', 'stage', 'duo'),
    _style_row(25, 'Pixel Arcade', 'Pixel Art', '15243f f4dc51 67d4c7 ffffff', 'Space', 'pixel', 'hero'),
    _style_row(26, 'Handmade Notes', 'Hand-drawn', 'f7ead5 f9c455 3b624f 262c22', 'Caveat', 'sketch', 'stack'),
    _style_row(27, 'Watercolor Wash', 'Watercolor', 'fce9e6 b0c9ea f4aeac 382c48', 'Playfair', 'wash', 'hero'),
    _style_row(28, 'Function First', 'Functional', 'f2f5f8 d7e3ec 496a85 162c3b', 'Inter', 'functional', 'detail'),
    _style_row(29, 'Flat Illustrations', '2D · Flat Design', 'f9d556 13684f ff8f61 1c2820', 'Poppins', 'flat', 'hero'),
    _style_row(30, 'Comic Panels', 'Comic', 'ffec72 284fea f2758b 202a39', 'Barlow', 'comic', 'detail'),
    _style_row(31, 'Retro Print', 'Retro', 'f9dcc4 d24d3f 24524d 382627', 'Oswald', 'retro', 'editorial'),
    _style_row(32, 'After Hours', 'Dark Mode', '0c1327 223c75 9e98ff ffffff', 'Space', 'dark', 'hero'),
    _style_row(33, 'Swiss Brutal', 'Brutalist · Edgy', 'f4f2e9 f14638 243bff 171818', 'Oswald', 'brutal', 'editorial'),
    _style_row(34, 'Colour Carnival', 'Maximalism · Colorful', '462cd4 ff9d50 ffe554 ffffff', 'Poppins', 'max', 'duo'),
    _style_row(35, 'Soft Play', 'Whimsical · Cartoon', 'e8e4ff af9af8 fffc8c0 342451', 'Nunito', 'cartoon', 'hero'),
    _style_row(36, 'Statement Type', 'Bold', '162a27 caff4c 275d48 ffffff', 'Oswald', 'bold', 'crop'),
    _style_row(37, 'Cut Paper Collage', 'Collage', 'e9d6c1 7396ba e5aa52 362a26', 'Fraunces', 'collage', 'stack'),
    _style_row(38, 'Mono Studio', 'Monochromatic', 'e6e7e6 b4b8b8 373c3b 1c2120', 'Inter', 'mono', 'hero'),
    _style_row(39, 'Lifestyle Photo', 'Photographic', '1d332c 53796b f3d9a3 ffffff', 'Manrope', 'photo', 'editorial'),
    _style_row(40, 'Organic Flow', 'Organic', 'f0e6ce 75976d c8dbaa 234737', 'Fraunces', 'organic', 'hero'),
    _style_row(41, 'Aurora Mesh', 'Gradient', '15133a 7149ee e966ac ffffff', 'Space', 'mesh', 'hero'),
    _style_row(42, 'Panorama', 'Continuous background', '1b253f 6d63ef cdd5ff ffffff', 'DM', 'panorama', 'hero'),
    _style_row(43, 'Glass Card', 'Glassmorphism', '233158 7799fc d3e4ff ffffff', 'Manrope', 'glass', 'detail'),
    _style_row(44, 'Floating Pair', 'Multiple devices', 'e3edfb 4989e9 95dabf 193a51', 'Space', 'float', 'duo'),
    _style_row(45, 'Edge to Edge', 'Full bleed', '172a34 83e8d6 4e9eaa ffffff', 'DM', 'edge', 'bleed'),
    _style_row(46, 'Feature Zoom', 'Feature callout', 'e8efff 6a72e8 a5c7ff 283356', 'Inter', 'focus', 'detail'),
    _style_row(47, 'Alternating Layout', 'Asymmetric composition', 'f7e3db df6e63 575ab2 302b45', 'Fraunces', 'split', 'alternating'),
    _style_row(48, 'Gallery Grid', 'Bento · Modular', 'e9e7e2 a3b9b0 383b3a 202524', 'Manrope', 'grid', 'stack'),
    _style_row(49, 'Story Statement', 'Text-only · Editorial sequence', '243b2b c7ed70 e4ead2 ffffff', 'Fraunces', 'statement', 'statement'),
]
# fix typo in soft play ink - was fffc8c0
STUDIO_STYLES[13]['colors'][2] = '#ffc8c0'
STUDIO_STYLES[13]['palette'][2] = '#ffc8c0'

DEVICES = [
    {
        'id': 0,
        'name': 'iPhone 16 Pro Max',
        'width': 1320,
        'height': 2868,
        'store': 'App Store',
        'platform': 'iphone',
        'look': 'Default tall iPhone frame for current App Store hero sizes.',
        'changes': 'Export dimensions 1320×2868; titanium-style bezel unless frame overrides.',
        'when_to_use': 'Primary US App Store phone listing and most MCP iphone captures.',
    },
    {
        'id': 1,
        'name': 'iPhone 15 Pro Max',
        'width': 1290,
        'height': 2796,
        'store': 'App Store',
        'platform': 'iphone',
        'look': 'Slightly shorter previous-generation Pro Max proportions.',
        'changes': '1290×2796 canvas; same art rules as iPhone 16.',
        'when_to_use': 'When matching an older App Store slot or A/B legacy sets.',
    },
    {
        'id': 2,
        'name': 'iPhone 14 Plus',
        'width': 1284,
        'height': 2778,
        'store': 'App Store',
        'platform': 'iphone',
        'look': 'Plus-size iPhone with rounded display.',
        'changes': '1284×2778 export.',
        'when_to_use': 'Alternate iPhone aspect for catalog variety.',
    },
    {
        'id': 3,
        'name': 'iPad Pro 13″',
        'width': 2064,
        'height': 2752,
        'store': 'App Store',
        'platform': 'ipad',
        'look': 'Large tablet frame with thin bezels.',
        'changes': '2064×2752; layout uses tablet composition defaults.',
        'when_to_use': 'App Store iPad screenshots and landscape-ready sets.',
    },
    {
        'id': 4,
        'name': 'Pixel 9 Pro',
        'width': 1080,
        'height': 1920,
        'store': 'Google Play',
        'platform': 'android_phone',
        'look': 'Stock Android phone silhouette.',
        'changes': '1080×1920 Play Store phone size.',
        'when_to_use': 'Default Android phone MCP platform.',
    },
    {
        'id': 5,
        'name': 'Galaxy S24 Ultra',
        'width': 1440,
        'height': 2560,
        'store': 'Google Play',
        'platform': 'android_phone',
        'look': 'Taller high-DPI Android flagship frame.',
        'changes': '1440×2560 export.',
        'when_to_use': 'When emulators match Samsung aspect ratio.',
    },
    {
        'id': 6,
        'name': 'Galaxy Tab S9',
        'width': 1600,
        'height': 2560,
        'store': 'Google Play',
        'platform': 'android_tablet',
        'look': 'Android tablet frame.',
        'changes': '1600×2560 Play tablet listing.',
        'when_to_use': 'Google Play tablet screenshots.',
    },
]

PLATFORM_DEVICE = {
    'iphone': {'dev': 0, 'os': 0},
    'ipad': {'dev': 3, 'os': 0},
    'android_phone': {'dev': 4, 'os': 1},
    'android_tablet': {'dev': 6, 'os': 1},
}

LAYOUTS = ['Full device', 'Bottom', 'Top', 'Image only']
FRAMES = ['Titanium', 'Black', 'Gold', 'None']
EFFECTS = ['Artwork', 'Solid', 'Orbit', 'Waves', 'Signature']
COMPOSITIONS = ['hero', 'editorial', 'duo', 'stack', 'detail', 'crop', 'bleed', 'alternating', 'statement']
FITS = ['Contain', 'Cover']
ALIGNS = ['left', 'center', 'right']
BADGE_STYLES = ['Laurel', 'Gold', 'Pill', 'Stars', 'Outline']
SCENES = [
    {'id': 1, 'name': 'Sunroom', 'look': 'Warm handheld photo scene with Fraunces headlines.'},
    {'id': 2, 'name': 'Blue hour', 'look': 'Night handheld scene, light typography on deep blue.'},
    {'id': 3, 'name': 'Tidal', 'look': 'Podium product shot on aqua base.'},
    {'id': 4, 'name': 'Mercury', 'look': 'Dark podium with DM Sans ink.'},
    {'id': 5, 'name': 'Silk', 'look': 'Soft flat color backdrop (no device photo).' },
    {'id': 6, 'name': 'Carbon', 'look': 'Dark flat studio backdrop.'},
    {'id': 7, 'name': 'Laguna', 'look': 'Bright teal flat scene.'},
    {'id': 8, 'name': 'Opal', 'look': 'Lavender editorial flat scene.'},
]
SURFACE_KINDS = [
    'Tides', 'Prism', 'Bloom', 'Veil', 'Atlas', 'Strata', 'Pleats', 'Eclipse', 'Grid', 'Mesh', 'Solid', 'Tracks', 'Pools', 'Groove',
]
LOCALE_EXAMPLES = ['en-US', 'de-DE', 'fr-FR', 'ja-JP', 'es-ES']

FONTS = sorted({row['font'] for row in STUDIO_STYLES} | {'DM', 'Editorial', 'Poppins', 'Inter', 'Caveat', 'Playfair', 'Nunito', 'Barlow'})

FLOW_BEAT_DOCS = {
    'H': 'Headline-forward layout: copy high, device follows.',
    'F': 'Full-device emphasis: layout Full device, slightly smaller scale (~93).',
    'L': 'Left tilt: angle about -7° on the device group.',
    'R': 'Right tilt: angle about +7°.',
    'D': 'Duo composition: two-up or paired layout beat.',
    'Z': 'Detail composition: zoom/callout framing.',
    'T': 'Statement composition: text-led editorial beat.',
    'B': 'Bottom-weighted device (collection packs).',
    'E': 'Image-only / bleed-style frame beat.',
    'S': 'Stack composition in collection rhythm.',
}

HEX_COLOR = re.compile(r'^#[0-9a-fA-F]{6}$')


def _norm_hex(value):
    if not isinstance(value, str):
        return None
    v = value.strip()
    if not v.startswith('#'):
        v = '#' + v
    return v if HEX_COLOR.match(v) else None


_DIRECTION_ROW = re.compile(
    r'\[\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"[^"]+",\s*"[^"]+",\s*"([^"]+)"\s*\]'
)


def _doc(look, changes, when_to_use, allowed_values=None):
    row = {'look': look, 'changes': changes, 'when_to_use': when_to_use}
    if allowed_values is not None:
        row['allowed_values'] = allowed_values
    return row


_SIGNATURE_PACK_ROWS = [
    ('Field Notes', 'Travel', 17, 'HLFR', 'Find your next escape|Plan each day|Map your route|Save your favourites'),
    ('Night Shift', 'Finance', 10, 'HTZF', 'Know where it goes|Sort every payment|Spot spending patterns|Stay on budget'),
    ('Daylight', 'Productivity', 0, 'HFBR', 'Clear your day|Capture a task|Set priorities|Finish on time'),
    ('Pulse', 'Fitness', 14, 'RZHL', 'Train your way|Build a routine|Track every rep|See your progress'),
    ('Sunday', 'Wellness', 18, 'HBFL', 'Make space for calm|Choose a session|Breathe at your pace|Build a daily habit'),
    ('Orbit', 'AI tools', 20, 'HDLF', 'Turn ideas into drafts|Start with a prompt|Refine every detail|Share the result'),
    ('Showroom', 'Shopping', 22, 'DLZF', 'Find your style|Browse collections|Compare details|Save your picks'),
    ('Playground', 'Education', 13, 'LHZR', 'Speak with confidence|Learn new words|Hear each phrase|Practice every day'),
    ('In Focus', 'Photography', 1, 'FHRB', 'Edit like a pro|Choose a look|Fine-tune the light|Save in full detail'),
    ('Workbench', 'Utilities', 6, 'HZBF', 'Scan in seconds|Catch every detail|Organise your files|Share a clean PDF'),
]
SIGNATURE_SET_PACKS = [
    {
        'pack_index': i,
        'name': name,
        'category': category,
        'style_id': STUDIO_START + style_offset,
        'flow': flow,
        'default_titles': titles.split('|'),
        **_doc(
            look=f'Signature set “{name}”: four-beat rhythm {flow} on studio style {STUDIO_START + style_offset}.',
            changes='Same as style_id {0} plus arrange() flow; Studio gallery “Signature sets” starter.'.format(
                STUDIO_START + style_offset
            ),
            when_to_use=f'Vertical {category} apps needing a complete five-screen story without hand-picking every beat.',
            allowed_values={'style_id': STUDIO_START + style_offset, 'pack_index': i, 'flow': flow},
        ),
    }
    for i, (name, category, style_offset, flow, titles) in enumerate(_SIGNATURE_PACK_ROWS)
]

_EDITION_KIT_ROWS = [
    ('Stride', ['Run your city', 'Find a route', 'See your pace', 'Train smarter', 'Race day ready']),
    ('Sola', ['Start softly', 'Just breathe', 'Drift to sleep', 'Find your focus', 'Slow down']),
    ('Stereo', ['Find your sound', 'Discover artists', 'Play it again', 'Save your mix', 'Tune in live']),
]
EDITION_KITS = [
    {
        'id': k,
        'name': name,
        'screen_count': 5,
        'variants': {
            'free': _doc(
                look=f'Free edition “{name}”: Inter headlines, procedural surface starter recipe per screen.',
                changes='Solid backgrounds and bundled landing art placeholders in Studio; not a single theme id.',
                when_to_use='Match FrameKit Free landing demos; reproduce via style_id plus surface overrides in MCP design.',
                allowed_values={'edition_id': k, 'variant': 'free'},
            ),
            'pro': _doc(
                look=f'Pro edition “{name}”: display font, per-screen color, badge strips, tilted devices.',
                changes='Pro Studio starter; custom palette per slot and editorial layout on some beats.',
                when_to_use='Premium marketing sets bundled with FrameKit Pro; approximate with style_id and screens[] overrides.',
                allowed_values={'edition_id': k, 'variant': 'pro'},
            ),
        },
        **_doc(
            look=f'Landing edition kit {name} ({", ".join(titles[:2])}…).',
            changes='Studio-only starter projects (editions.js); MCP uses documented style_id and surface keys instead of edition_id.',
            when_to_use='When the user references FrameKit edition landing art or free-vs-pro screenshot demos.',
            allowed_values={'edition_id': k, 'default_titles': titles},
        ),
    }
    for k, (name, titles) in enumerate(_EDITION_KIT_ROWS)
]


def _parse_direction_templates():
    text = (ROOT / 'assets' / 'directions.js').read_text(encoding='utf-8')
    rows = []
    for i, m in enumerate(_DIRECTION_ROW.finditer(text)):
        name, brand, topic, spec = m.group(1), m.group(2), m.group(3), m.group(4)
        parts = spec.split()
        pal = parts[:4]
        font, art, flow = parts[4], parts[5], parts[6]
        photo = int(parts[7]) if len(parts) > 7 else 0
        colors = ['#' + c for c in pal]
        tid = DIRECTION_START + i
        beats = [{'index': j, 'char': flow[j], 'effect': FLOW_BEAT_DOCS.get(flow[j], 'Rhythm beat for screen ' + str(j + 1))} for j in range(min(5, len(flow)))]
        rows.append(
            {
                'id': tid,
                'style_id': tid,
                'theme_id': tid,
                'name': name,
                'reference_brand': brand,
                'category': topic,
                'font': font,
                'art': art,
                'flow': flow,
                'photo_index': photo,
                'colors': colors,
                'palette': colors,
                'dark': colors[3].lower() in ('#ffffff', '#fff', '#fffaf3'),
                'composition': 'hero',
                **_doc(
                    look=f'Hub direction “{name}”: {art} background art with {font} typography; five-beat flow {flow}.',
                    changes='Sets palette, font, generated directionArt, per-screen tone 0–4, layout/angle/composition from flow character.',
                    when_to_use=f'App-store sets in {topic} verticals needing a polished, reference layout ({brand}-inspired structure, not copied branding).',
                    allowed_values={'style_id': tid, 'theme_id': tid, 'flow_chars': list(flow), 'screen_beats': beats},
                ),
            }
        )
    return rows


DIRECTION_TEMPLATES = _parse_direction_templates()

VISUAL_OPTION_DOCS = {
    'style_id': _doc(
        'Full Studio look: palette, headline font, art module, and default composition for ids 22–49 and direction ids 50+.',
        'Selects studio-styles or hub direction template; triggers applyStudio/applyDirection in the renderer.',
        'Prefer over bare theme_id when you want the complete art direction.',
        {'type': 'integer', 'minimum': 0, 'maximum': DIRECTION_START + len(DIRECTION_TEMPLATES) - 1},
    ),
    'theme_id': _doc(
        'Palette index 0–21 (base + collection) or any template id alias.',
        'Same index as style_id for directions; for 0–21 only switches theme colors unless paired with manual layout/font overrides.',
        'Quick palette swaps on collection sets; use style_id for full behavior.',
        {'type': 'integer', 'minimum': 0, 'maximum': DIRECTION_START + len(DIRECTION_TEMPLATES) - 1},
    ),
    'device_id': _doc(
        'Hardware frame in the Studio devices table.',
        'Switches export aspect and bezel drawing for the active platform set.',
        'Match capture device or target store (see devices[]).',
        {'type': 'integer', 'enum': [d['id'] for d in DEVICES]},
    ),
    'platform': _doc(
        'Logical store platform key for the set being composed.',
        'Maps to default device_id and os index (iOS vs Android).',
        'Set per capture plan step or globally when building a single-platform set.',
        {'type': 'string', 'enum': list(PLATFORM_SPECS.keys())},
    ),
    'frame': _doc(
        'Device bezel finish.',
        'Changes mockup hardware color; None removes bezel for bleed compositions.',
        'Gold/Black for premium or dark creatives; Titanium default.',
        {'type': 'string', 'enum': FRAMES},
    ),
    'layout': _doc(
        'Vertical placement of device vs headline copy.',
        'Moves device/artwork relative to headline block (Full device, Bottom, Top, Image only).',
        'Bottom for story-first copy; Image only for UI-only shots.',
        {'type': 'string', 'enum': LAYOUTS},
    ),
    'composition': _doc(
        'Multi-screen layout mode (hero, duo, stack, editorial, etc.).',
        'Controls spacing, second device, and text/device balance across the strip.',
        'Match marketing story: duo for compare, statement for text-only slides.',
        {'type': 'string', 'enum': COMPOSITIONS},
    ),
    'effect': _doc(
        'Background treatment behind the device.',
        'Artwork uses theme art; Solid/Orbit/Waves/Signature switch procedural backplates.',
        'Artwork for branded templates; Solid for minimal UI screenshots.',
        {'type': 'string', 'enum': EFFECTS},
    ),
    'fit': _doc(
        'Screenshot scaling inside the device mask.',
        'Contain letterboxes; Cover crops to fill.',
        'Cover for edge-to-edge UI; Contain for full-screen mockups.',
        {'type': 'string', 'enum': FITS},
    ),
    'font': _doc(
        'Headline typeface family key used by Studio renderers.',
        'Changes headline weight and metrics (size defaults follow font).',
        'Match brand; Studio ships DM, Space, Fraunces, etc.',
        {'type': 'string', 'enum': FONTS},
    ),
    'angle': _doc(
        'Device group rotation in degrees.',
        'Tilts the framed screenshot on canvas (−24 to 24).',
        'Subtle 6–8° for energy; 0 for static product shots.',
        {'type': 'integer', 'minimum': -24, 'maximum': 24},
    ),
    'landscape': _doc(
        'Swap export width/height for landscape store slots.',
        'Rotates canvas dimensions and landscape layout rules.',
        'Tablet games, video, or wide dashboards.',
        {'type': 'boolean'},
    ),
    'color': _doc('Main background fill.', 'Overrides theme base color.', 'Brand primary background hex.', {'type': 'string', 'pattern': '^#[0-9a-fA-F]{6}$'}),
    'accent': _doc('Secondary brand accent shapes.', 'Drives badges, orbs, and art highlights.', 'CTA and graph accent color.', {'type': 'string', 'pattern': '^#[0-9a-fA-F]{6}$'}),
    'highlight': _doc('Tertiary highlight color.', 'Used in gradients and art strokes.', 'Complementary pop color.', {'type': 'string', 'pattern': '^#[0-9a-fA-F]{6}$'}),
    'fg': _doc('Headline ink color.', 'Overrides automatic light/dark headline contrast.', 'Force readable copy on custom backgrounds.', {'type': 'string', 'pattern': '^#[0-9a-fA-F]{6}$'}),
    'headline': _doc('Primary store title string.', 'Sets shot title for one screen when used in screens[] overrides.', 'Per-screen marketing copy.', {'type': 'string', 'maxLength': 180}),
    'subtitle': _doc('Supporting line under headline.', 'Secondary shot copy.', 'Feature bullets or social proof.', {'type': 'string', 'maxLength': 180}),
    'titleRuns': _doc('Rich headline spans (Studio internal format).', 'Preserves emphasis spans from the editor.', 'Rare; prefer plain headline unless importing editor JSON.', {'type': 'array'}),
    'surface': _doc(
        'Procedural background recipe (studio/surfaces.js).',
        'Replaces flat color with seeded pattern (kind, colors, angle, grain, power, scale, seed).',
        'Texture without photos; set effect Artwork or Solid depending on stack.',
        {'type': 'object'},
    ),
    'scene': _doc(
        'Photo scene preset id 1–8 (studio/scenes.js).',
        'Applies lifestyle backdrop, font, and ink; may hide procedural surface.',
        'Product beauty shots; pairs with photographic styles.',
        {'type': 'integer', 'minimum': 1, 'maximum': 8},
    ),
    'bg': _doc('Background image URL or MCP asset path.', 'Image behind device instead of procedural fill.', 'Custom photography or brand texture.', {'type': 'string'}),
    'badge': _doc('Short pill label above headline.', 'Marketing tag (e.g. “New”).', 'Campaign badges; keep under ~24 chars.', {'type': 'string', 'maxLength': 48}),
    'badgeStyle': _doc('Badge chrome style.', 'Laurel, Pill, Outline, etc.', 'Outline for editorial; Pill for consumer apps.', {'type': 'string', 'enum': BADGE_STYLES}),
    'x': _doc('Horizontal offset of device group (px logic units).', 'Nudges device left/right.', 'Fine-tune composition after auto layout.', {'type': 'number'}),
    'y': _doc('Vertical offset of device group.', 'Nudges device up/down.', 'Balance with long headlines.', {'type': 'number'}),
    'scale': _doc('Device scale percent (25–190 in Studio).', 'Zoom device inside frame.', 'Emphasize UI detail or mini hero.', {'type': 'number', 'minimum': 25, 'maximum': 190}),
    'panX': _doc('Crop pan horizontal inside device mask.', 'Reframes screenshot content.', 'Focus on right/left UI.', {'type': 'number'}),
    'panY': _doc('Crop pan vertical inside device mask.', 'Reframes screenshot content.', 'Focus status bar or tab bar.', {'type': 'number'}),
    'shade': _doc('Background shading depth for artwork.', 'Darkens or lifts art layer.', 'Subtle depth on busy screenshots.', {'type': 'number'}),
    'tone': _doc('Screen index within a 5-beat direction flow (0–4).', 'Picks which flow character applies for direction templates.', 'Usually auto from slot; override for A/B single slides.', {'type': 'integer', 'minimum': 0, 'maximum': 4}),
    'align': _doc('Headline alignment.', 'left, center, or right copy block.', 'Editorial left for directions; center for utility apps.', {'type': 'string', 'enum': ALIGNS}),
    'tracking': _doc('Letter-spacing tuning.', 'Headline tracking value (Studio uses negative for tight display).', 'Oswald/Barlow often looser than DM.', {'type': 'number'}),
    'leading': _doc('Line-height percent for headline.', 'Multi-line headline spacing.', 'Long headlines in editorial styles.', {'type': 'number'}),
    'copyX': _doc('Headline block horizontal nudge.', 'Moves copy independent of device.', 'Fix collision with art.', {'type': 'number'}),
    'copyY': _doc('Headline block vertical nudge.', 'Moves copy independent of device.', 'Tighten gap to device.', {'type': 'number'}),
    'locale': _doc('BCP-47 locale for localized shot copy.', 'Selects localized title/subtitle fields when present.', 'Export localized store sets.', {'type': 'string', 'examples': LOCALE_EXAMPLES}),
}

SHOT_OVERRIDE_KEYS = [
    'style_id', 'theme_id', 'device_id', 'platform', 'frame', 'layout', 'composition', 'effect', 'fit', 'font',
    'angle', 'landscape', 'color', 'accent', 'highlight', 'fg', 'headline', 'subtitle', 'titleRuns',
    'surface', 'scene', 'bg', 'badge', 'badgeStyle', 'x', 'y', 'scale', 'panX', 'panY', 'shade', 'tone',
    'align', 'tracking', 'leading', 'copyX', 'copyY', 'locale',
]

DEFAULT_MCP_DESIGN = {
    'style_id': 32,
    'frame': 'Titanium',
    'effect': 'Artwork',
    'fit': 'Contain',
}


def _base_theme_docs(row):
    tone = 'dark headline on light panels' if not row['dark'] else 'light headline on deep panels'
    return {
        **row,
        'tier': 'base_palette',
        **_doc(
            look=f'Soft {row["name"]} gradient panels ({", ".join(row["colors"][:2])}…); {tone}.',
            changes='Sets theme index only—collection art from draw.js themes array.',
            when_to_use='Minimal palette-led sets when you will override layout/frame manually.',
            allowed_values={'theme_id': row['id'], 'style_id': row['id']},
        ),
    }


def _collection_theme_docs(row):
    return {
        **row,
        'tier': 'collection_art',
        **_doc(
            look=f'{row["name"]} collection artwork: multi-shape vector backplates on {row["colors"][0]}.',
            changes='Enables collections.js art modules indexed at theme−10 with four-beat rhythms.',
            when_to_use='Signature animated gallery looks (travel, finance, productivity packs).',
            allowed_values={'theme_id': row['id'], 'style_id': row['id']},
        ),
    }


def _studio_style_docs(row):
    return {
        **row,
        'tier': 'studio_style',
        **_doc(
            look=f'{row["name"]} ({row["tags"]}): {row["art"]} art, {row["font"]} headlines, default {row["composition"]} composition.',
            changes='applyStudio applies palette, font, composition, and art module together.',
            when_to_use=f'When tags match campaign: {row["tags"]}.',
            allowed_values={'style_id': row['id'], 'composition_default': row['composition'], 'font': row['font']},
        ),
    }


def template_by_id(style_id):
    style_id = int(style_id)
    for row in DIRECTION_TEMPLATES:
        if row['id'] == style_id:
            return row
    for row in STUDIO_STYLES:
        if row['id'] == style_id:
            return row
    for row in BASE_THEMES + COLLECTION_THEMES:
        if row['id'] == style_id:
            return row
    return None


def style_by_id(style_id):
    return template_by_id(style_id)


def _clamp_num(value, lo, hi):
    if value is None:
        return None
    try:
        num = float(value)
    except (TypeError, ValueError):
        return None
    return max(lo, min(hi, num))


def _norm_surface(raw):
    if not isinstance(raw, dict):
        return None
    kind = raw.get('kind')
    if kind not in SURFACE_KINDS:
        return None
    colors = raw.get('colors')
    if not isinstance(colors, list) or len(colors) != 3:
        return None
    norm = []
    for c in colors:
        hx = _norm_hex(c)
        if not hx:
            return None
        norm.append(hx)
    out = {'kind': kind, 'colors': norm}
    for key, lo, hi, default in (
        ('seed', 0, 10_000, 0),
        ('scale', 10, 200, 100),
        ('angle', -90, 90, 0),
        ('grain', 0, 24, 8),
        ('power', 0, 100, 80),
    ):
        val = _clamp_num(raw.get(key), lo, hi)
        out[key] = int(val) if val is not None and key == 'seed' else (val if val is not None else default)
    if raw.get('spread') is not None:
        out['spread'] = bool(raw['spread'])
    return out


def _merge_visual_keys(target, raw):
    if raw.get('style_id') is not None:
        target['style_id'] = int(raw['style_id'])
    elif raw.get('theme_id') is not None:
        target['style_id'] = int(raw['theme_id'])
    if raw.get('device_id') is not None:
        did = int(raw['device_id'])
        if any(d['id'] == did for d in DEVICES):
            target['device_id'] = did
    if raw.get('platform') in PLATFORM_SPECS:
        target['platform'] = raw['platform']
    if raw.get('frame') in FRAMES:
        target['frame'] = raw['frame']
    if raw.get('effect') in EFFECTS:
        target['effect'] = raw['effect']
    if raw.get('fit') in FITS:
        target['fit'] = raw['fit']
    if raw.get('layout') in LAYOUTS:
        target['layout'] = raw['layout']
    if raw.get('composition') in COMPOSITIONS:
        target['composition'] = raw['composition']
    if raw.get('align') in ALIGNS:
        target['align'] = raw['align']
    if raw.get('badgeStyle') in BADGE_STYLES:
        target['badgeStyle'] = raw['badgeStyle']
    if raw.get('font') and isinstance(raw['font'], str):
        target['font'] = raw['font'][:24]
    if raw.get('badge') is not None and isinstance(raw['badge'], str):
        target['badge'] = raw['badge'][:48]
    if raw.get('headline') is not None and isinstance(raw['headline'], str):
        target['headline'] = raw['headline'][:180]
    if raw.get('subtitle') is not None and isinstance(raw['subtitle'], str):
        target['subtitle'] = raw['subtitle'][:180]
    if raw.get('bg') is not None and isinstance(raw['bg'], str):
        target['bg'] = raw['bg'][:512]
    if raw.get('locale') is not None and isinstance(raw['locale'], str):
        target['locale'] = raw['locale'][:16]
    if raw.get('titleRuns') is not None and isinstance(raw['titleRuns'], list):
        target['titleRuns'] = raw['titleRuns']
    if raw.get('scene') is not None:
        sid = int(raw['scene'])
        if 1 <= sid <= 8:
            target['scene'] = sid
    if raw.get('angle') is not None:
        target['angle'] = int(_clamp_num(raw['angle'], -24, 24))
    if raw.get('tone') is not None:
        target['tone'] = int(_clamp_num(raw['tone'], 0, 4))
    for key in ('color', 'accent', 'highlight', 'fg'):
        hx = _norm_hex(raw.get(key))
        if hx:
            target[key] = hx
    for key in ('x', 'y', 'scale', 'panX', 'panY', 'shade', 'tracking', 'leading', 'copyX', 'copyY'):
        if raw.get(key) is not None:
            val = _clamp_num(raw.get(key), -9999, 9999)
            if val is not None:
                target[key] = val
    if raw.get('landscape') is not None:
        target['landscape'] = bool(raw['landscape'])
    surf = _norm_surface(raw.get('surface'))
    if surf:
        target['surface'] = surf


def _normalize_screen_overrides(raw_screens):
    if not isinstance(raw_screens, list):
        return []
    out = []
    for i, row in enumerate(raw_screens):
        if not isinstance(row, dict):
            continue
        slot = row.get('slot_index')
        if slot is None:
            slot = row.get('slot')
        if slot is None:
            slot = i
        try:
            slot = int(slot)
        except (TypeError, ValueError):
            continue
        if slot < 0 or slot > 7:
            continue
        entry = {'slot_index': slot}
        if row.get('name'):
            entry['name'] = str(row['name'])[:48]
        scratch = {}
        _merge_visual_keys(scratch, row)
        for key, val in scratch.items():
            if key != 'screens':
                entry[key] = val
        out.append(entry)
    return out


def normalize_design(raw):
    """Merge MCP design dict with defaults, validate enums, preserve screens[] overrides."""
    raw = raw if isinstance(raw, dict) else {}
    design = dict(DEFAULT_MCP_DESIGN)
    _merge_visual_keys(design, raw)
    screens = _normalize_screen_overrides(raw.get('screens'))
    if screens:
        design['screens'] = screens
    if not template_by_id(design['style_id']):
        design['style_id'] = DEFAULT_MCP_DESIGN['style_id']
    meta = template_by_id(design['style_id'])
    if meta and meta.get('composition') and 'composition' not in design:
        design['composition'] = meta['composition']
    return design


def design_for_slot(design, slot_index):
    """Return a flat design dict for one screenshot index (global + screens[] override)."""
    base = normalize_design(design)
    screens = base.pop('screens', None) or []
    row = dict(base)
    for override in screens:
        if override.get('slot_index') == slot_index:
            _merge_visual_keys(row, override)
            break
    return row


def apply_design_to_shot(shot, design, slot_index=0):
    """Apply normalized MCP design keys onto a Studio shot dict (fallback builder)."""
    d = design_for_slot(design, slot_index)
    sid = d.get('style_id', DEFAULT_MCP_DESIGN['style_id'])
    shot['theme'] = sid
    mapping = {
        'frame': 'frame',
        'effect': 'effect',
        'fit': 'fit',
        'layout': 'layout',
        'composition': 'composition',
        'angle': 'angle',
        'font': 'font',
        'color': 'color',
        'accent': 'accent',
        'highlight': 'highlight',
        'fg': 'fg',
        'x': 'x',
        'y': 'y',
        'scale': 'scale',
        'panX': 'panX',
        'panY': 'panY',
        'shade': 'shade',
        'tone': 'tone',
        'align': 'align',
        'tracking': 'tracking',
        'leading': 'leading',
        'copyX': 'copyX',
        'copyY': 'copyY',
        'badge': 'badge',
        'badgeStyle': 'badgeStyle',
        'scene': 'scene',
        'bg': 'bg',
    }
    for src, dst in mapping.items():
        if d.get(src) is not None:
            shot[dst] = d[src]
    if d.get('surface'):
        shot['surface'] = d['surface']
    if d.get('headline'):
        shot['title'] = d['headline']
    if d.get('subtitle') is not None:
        shot['subtitle'] = d['subtitle']
    if d.get('titleRuns') is not None:
        shot['titleRuns'] = d['titleRuns']
    return shot


def _schema_property(key):
    spec = VISUAL_OPTION_DOCS.get(key, {})
    allowed = spec.get('allowed_values') or {'type': 'string'}
    prop = dict(allowed)
    prop['description'] = ' '.join(
        x for x in (spec.get('look'), spec.get('changes'), spec.get('when_to_use')) if x
    )
    return prop


SCREEN_OVERRIDE_SCHEMA = {
    'type': 'object',
    'properties': {
        'slot_index': {'type': 'integer', 'minimum': 0, 'maximum': 7, 'description': 'Screen position in the set (0 = first).'},
        'name': {'type': 'string', 'description': 'Optional screen label for debugging; does not change matching.'},
        **{k: _schema_property(k) for k in SHOT_OVERRIDE_KEYS},
    },
    'additionalProperties': False,
}

DESIGN_JSON_SCHEMA = {
    'type': 'object',
    'properties': {
        **{k: _schema_property(k) for k in SHOT_OVERRIDE_KEYS},
        'screens': {
            'type': 'array',
            'description': 'Per-screen overrides merged on top of global keys by slot_index.',
            'items': SCREEN_OVERRIDE_SCHEMA,
            'maxItems': 8,
        },
    },
    'additionalProperties': False,
}


def catalog_payload():
    themes = (
        [_base_theme_docs(r) for r in BASE_THEMES]
        + [_collection_theme_docs(r) for r in COLLECTION_THEMES]
        + [_studio_style_docs(r) for r in STUDIO_STYLES]
        + DIRECTION_TEMPLATES
    )
    return {
        'schema_version': 2,
        'default_design': DEFAULT_MCP_DESIGN,
        'documentation_delivery': (
            'list_studio_options returns structured JSON (structuredContent): every theme/template includes '
            'look, changes, when_to_use, and allowed_values; visual_options repeats the same docs for each key; '
            'design_json_schema is the MCP input contract for start_store_set, compose_store_set, and compose_store_screenshots.'
        ),
        'theme_id_ranges': {
            'base_palettes': '0–9',
            'collection_art': '10–21',
            'studio_styles': '22–49',
            'direction_templates': f'{DIRECTION_START}–{DIRECTION_START + len(DIRECTION_TEMPLATES) - 1}',
        },
        'counts': {
            'base_themes': len(BASE_THEMES),
            'collection_themes': len(COLLECTION_THEMES),
            'studio_styles': len(STUDIO_STYLES),
            'direction_templates': len(DIRECTION_TEMPLATES),
            'themes_total': len(themes),
            'signature_set_packs': len(SIGNATURE_SET_PACKS),
            'edition_kits': len(EDITION_KITS),
            'devices': len(DEVICES),
            'visual_option_keys': len(VISUAL_OPTION_DOCS),
        },
        'signature_set_packs': SIGNATURE_SET_PACKS,
        'edition_kits': EDITION_KITS,
        'themes': themes,
        'all_templates': themes,
        'base_themes': [_base_theme_docs(r) for r in BASE_THEMES],
        'collection_themes': [_collection_theme_docs(r) for r in COLLECTION_THEMES],
        'studio_styles': [_studio_style_docs(r) for r in STUDIO_STYLES],
        'direction_templates': DIRECTION_TEMPLATES,
        'platforms': {
            key: {
                'label': PLATFORM_SPECS[key]['label'],
                'store': PLATFORM_SPECS[key]['store'],
                'width': PLATFORM_SPECS[key]['width'],
                'height': PLATFORM_SPECS[key]['height'],
                'device_id': PLATFORM_DEVICE[key]['dev'],
                **_doc(
                    look=f'{PLATFORM_SPECS[key]["label"]} export at {PLATFORM_SPECS[key]["width"]}×{PLATFORM_SPECS[key]["height"]}.',
                    changes='Selects listing dimensions and default device_id.',
                    when_to_use=f'Captures targeting {PLATFORM_SPECS[key]["store"]}.',
                    allowed_values={'platform': key, 'device_id': PLATFORM_DEVICE[key]['dev']},
                ),
            }
            for key in PLATFORM_SPECS
        },
        'devices': DEVICES,
        'layouts': [{ 'value': v, **VISUAL_OPTION_DOCS['layout'] } for v in LAYOUTS],
        'frames': [{'value': v, **VISUAL_OPTION_DOCS['frame']} for v in FRAMES],
        'effects': [{'value': v, **VISUAL_OPTION_DOCS['effect']} for v in EFFECTS],
        'compositions': [{'value': v, **VISUAL_OPTION_DOCS['composition']} for v in COMPOSITIONS],
        'fits': [{'value': v, **VISUAL_OPTION_DOCS['fit']} for v in FITS],
        'fonts': [{'value': v, **VISUAL_OPTION_DOCS['font']} for v in FONTS],
        'alignments': [{'value': v, **VISUAL_OPTION_DOCS['align']} for v in ALIGNS],
        'badge_styles': [{'value': v, **VISUAL_OPTION_DOCS['badgeStyle']} for v in BADGE_STYLES],
        'scenes': SCENES,
        'surface_kinds': SURFACE_KINDS,
        'flow_beat_reference': FLOW_BEAT_DOCS,
        'visual_options': VISUAL_OPTION_DOCS,
        'brand_fields': ['color', 'accent', 'highlight', 'fg'],
        'tilt': {'angle_min': -24, 'angle_max': 24},
        'design_json_schema': DESIGN_JSON_SCHEMA,
        'notes': (
            'Pass design on start_store_set (stored on the capture plan) or compose_store_set / compose_store_screenshots. '
            'Use style_id for full looks; theme_id 0–21 for palette-only; direction templates 50+ apply five-beat flows. '
            'Use screens[] with slot_index for per-slide overrides. Renderer applies the same keys in build_studio_project.mjs / render_studio.mjs.'
        ),
    }


def device_for_platform(platform_key):
    return PLATFORM_DEVICE.get(platform_key)