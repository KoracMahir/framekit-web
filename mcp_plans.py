"""Capture-plan builders for the hosted FrameKit MCP conversation."""
import re
import secrets
import time

from mcp_compose import normalize_platform
from mcp_studio_catalog import DEFAULT_MCP_DESIGN, normalize_design

DEFAULT_SCREENS = ['Home', 'Discover', 'Profile', 'Settings']
PICK_BEST_SCREENS = ['Home', 'Search', 'Profile', 'Checkout']
PLATFORM_ORDER = ['iphone', 'ipad', 'android_phone', 'android_tablet']


def headline_for(name, app, index):
    clean = re.sub(r'\s+', ' ', str(name or '')).strip() or f'Screen {index + 1}'
    if index == 0 and app:
        return f'Meet {app}'[:42]
    verbs = ('Track', 'Discover', 'Save', 'Share', 'Plan', 'Shop')
    if index < len(verbs):
        return f'{verbs[index]} with ease'[:42]
    return clean[:42]


def _platforms_from_args(platforms):
    if not platforms:
        return ['iphone']
    out = []
    for raw in platforms:
        p = normalize_platform(raw)
        if p not in out:
            out.append(p)
    return out or ['iphone']


def _screens_from_args(screens, pick_best, app_name):
    title = (app_name or 'App').strip()[:48]
    if pick_best or not screens:
        names = list(PICK_BEST_SCREENS)
    elif isinstance(screens, str):
        names = [s.strip() for s in re.split(r'[,;]+', screens) if s.strip()]
    else:
        names = []
        for item in screens:
            if isinstance(item, str):
                names.append(item.strip())
            elif isinstance(item, dict) and item.get('name'):
                names.append(str(item['name']).strip())
    names = [n[:48] for n in names if n][:4]
    if not names:
        names = list(DEFAULT_SCREENS)[:4]
    return title, names


def build_capture_plan(account_id, args):
    """Return (plan_id, document) for storage."""
    args = args or {}
    title, screen_names = _screens_from_args(
        args.get('screens'), bool(args.get('pick_best')), args.get('title') or args.get('app_name')
    )
    platforms = _platforms_from_args(args.get('platforms'))
    design = normalize_design(args.get('design') or {})
    headlines = args.get('headlines') if isinstance(args.get('headlines'), list) else None
    subtitles = args.get('subtitles') if isinstance(args.get('subtitles'), list) else None
    app = title
    steps = []
    for i, name in enumerate(screen_names):
        platform = platforms[i % len(platforms)]
        step_id = secrets.token_urlsafe(8)
        steps.append(
            {
                'step_id': step_id,
                'order': i + 1,
                'platform': platform,
                'screen_name': name,
                'headline': headlines[i] if headlines and i < len(headlines) else headline_for(name, app, i),
                'subtitle': subtitles[i] if subtitles and i < len(subtitles) else '',
                'actions': [
                    {'kind': 'navigate', 'screen': name, 'hint': f'Open the {name} screen in the running app.'},
                    {
                        'kind': 'capture',
                        'platform': platform,
                        'hint': 'Capture the current simulator or emulator screen (simctl or adb).',
                    },
                    {
                        'kind': 'upload',
                        'tool': 'upload_screenshot',
                        'plan_id': None,
                        'step_id': step_id,
                        'hint': 'Upload the PNG with upload_screenshot including plan_id and step_id.',
                    },
                ],
                'asset_id': None,
                'captured': False,
            }
        )
    plan_id = secrets.token_urlsafe(12)
    document = {
        'plan_id': plan_id,
        'account_id': account_id,
        'title': title,
        'app_name': app,
        'platforms': platforms,
        'mode': 'pick_best' if args.get('pick_best') or not args.get('screens') else 'named',
        'design': design,
        'default_design': DEFAULT_MCP_DESIGN,
        'steps': steps,
        'status': 'capturing',
        'set_id': None,
        'approval_id': None,
        'created_at': time.time(),
    }
    for step in document['steps']:
        for action in step['actions']:
            if action['kind'] == 'upload':
                action['plan_id'] = plan_id
    return plan_id, document


def plan_missing_steps(document):
    return [s for s in document.get('steps') or [] if not s.get('captured')]


def mark_step_uploaded(document, step_id, asset_id):
    for step in document.get('steps') or []:
        if step['step_id'] == step_id:
            step['asset_id'] = asset_id
            step['captured'] = True
            return True
    return False


def plan_ready(document):
    steps = document.get('steps') or []
    return bool(steps) and all(s.get('captured') and s.get('asset_id') for s in steps)


ASC_INSTALL = {
    'title': 'Connect App Store Connect',
    'message': (
        'FrameKit has your approved store images. To upload them to App Store Connect, '
        'connect an App Store Connect MCP (or asc CLI) on your machine, then call approve_store_set again.'
    ),
    'studio_settings': '/studio/index.html#mcp',
    'guide': '/guides/mcp.html#app-store-connect',
    'mcp_snippet': {
        'mcpServers': {
            'XcodeBuildMCP': {
                'command': 'npx',
                'args': ['-y', 'xcodebuildmcp@latest'],
            },
        },
    },
    'alternate': 'Install the asc CLI, sign in with your Apple API key, then ask your bot to upload screenshots for your app version.',
}