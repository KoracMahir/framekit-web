"""Build v19 Studio project documents for MCP (Node applies applyStudio like the browser)."""
import json

from mcp_compose import BUILD_PROJECT_SCRIPT, normalize_platform, run_node_script
from mcp_studio_catalog import apply_design_to_shot, normalize_design, template_by_id


def studio_project_url(origin, project_id):
    return origin.rstrip('/') + '/studio/index.html?server_project=' + project_id


def mcp_asset_path(url):
    """Studio valid() accepts only /api/mcp/assets/id paths, not absolute URLs."""
    if not url or not isinstance(url, str):
        return url
    if url.startswith('/api/mcp/assets/'):
        return url.split('?')[0]
    marker = '/api/mcp/assets/'
    if marker in url:
        return marker + url.split(marker, 1)[1].split('?')[0]
    return url


def build_studio_project(title, platform, design, frames, origin, project_id='', set_id=''):
    """frames: [{name, headline, subtitle, image_url}] where image_url is absolute or /api/mcp/assets/…"""
    design = normalize_design(design)
    platform = normalize_platform(platform)
    frames = [
        {
            **fr,
            'image_url': mcp_asset_path(fr.get('image_url')),
        }
        for fr in frames
    ]
    payload = {
        'title': title,
        'platform': platform,
        'design': design,
        'frames': frames,
        'mcp_project_id': project_id,
        'mcp_set_id': set_id,
    }
    raw = run_node_script(BUILD_PROJECT_SCRIPT, payload, timeout=90)
    if not raw:
        return fallback_studio_project(title, platform, design, frames, project_id, set_id)
    try:
        doc = json.loads(raw)
        if isinstance(doc, dict):
            doc['mcpDesign'] = design
        return doc
    except json.JSONDecodeError:
        return fallback_studio_project(title, platform, design, frames, project_id, set_id)


def fallback_studio_project(title, platform, design, frames, project_id='', set_id=''):
    """Minimal project if Node build fails (PIL-only environments)."""
    from mcp_studio_catalog import PLATFORM_DEVICE

    design = normalize_design(design)
    platform = normalize_platform(platform)
    plat = PLATFORM_DEVICE[platform]
    os_idx = 1 if platform.startswith('android') else 0
    if design.get('device_id') is not None:
        plat = {'dev': int(design['device_id']), 'os': os_idx}
    meta = template_by_id(design['style_id']) or {}
    shots = []
    for i, fr in enumerate(frames):
        slot_design = normalize_design(design)
        shot = {
            'title': fr.get('headline') or fr.get('name') or 'Your headline',
            'subtitle': fr.get('subtitle') or '',
            'theme': design['style_id'],
            'tone': i % 5,
            'layout': design.get('layout') or 'Full device',
            'size': 84 if meta.get('font') == 'Oswald' else 72,
            'font': design.get('font') or meta.get('font') or 'DM',
            'frame': design.get('frame') or 'Titanium',
            'scale': 100,
            'angle': design.get('angle') if design.get('angle') is not None else 0,
            'x': 0,
            'y': 0,
            'effect': design.get('effect') or 'Artwork',
            'fit': design.get('fit') or 'Contain',
            'composition': design.get('composition') or meta.get('composition'),
            'img': mcp_asset_path(fr.get('image_url')),
        }
        apply_design_to_shot(shot, slot_design, i)
        if not shot.get('title'):
            shot['title'] = fr.get('headline') or fr.get('name') or 'Your headline'
        shots.append(shot)
    empty_shot = {
        'title': 'Your headline',
        'theme': design['style_id'],
        'tone': 0,
        'layout': 'Full device',
        'size': 72,
        'font': 'DM',
        'frame': 'Titanium',
        'scale': 100,
        'angle': 0,
        'x': 0,
        'y': 0,
        'effect': 'Artwork',
        'fit': 'Contain',
    }
    sets = [
        {'dev': 0, 'land': bool(design.get('landscape')), 'shots': [empty_shot]},
        {'dev': 4, 'land': bool(design.get('landscape')), 'shots': [empty_shot]},
    ]
    sets[os_idx]['dev'] = plat['dev']
    sets[os_idx]['shots'] = shots
    if design.get('locale'):
        locale = design['locale']
    else:
        locale = 'en-US'
    return {
        'name': title,
        'langs': [locale],
        'lists': [{'name': 'Main listing', 'sets': sets}],
        'li': 0,
        'lang': locale,
        'os': os_idx,
        'mcpProject': True,
        'mcpProjectId': project_id,
        'mcpSetId': set_id,
        'mcpDesign': design,
    }