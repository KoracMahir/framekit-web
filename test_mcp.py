"""Local MCP contract checks. Run from the repository root."""
import base64
import json
from io import BytesIO
from urllib.parse import urlsplit

from PIL import Image

from mcp_http import McpApp, payment_payload
from mcp_memory import MemoryMcp
from start import Gateway

base = 'http://127.0.0.1:8080'
codes = {}
app = Gateway(base, True, codes.__setitem__)
cookies = {}


def request(url, expected=200, method='GET', body=None, origin=base, token=None, raw=False):
    u = urlsplit(url)
    payload = b''
    if body is not None:
        payload = body if isinstance(body, bytes) else json.dumps(body).encode()
    env = dict(
        PATH_INFO=u.path,
        QUERY_STRING=u.query,
        HTTP_HOST=urlsplit(base).netloc,
        HTTP_ORIGIN=origin,
        REQUEST_METHOD=method,
        CONTENT_TYPE='application/json; charset=utf-8',
        CONTENT_LENGTH=str(len(payload)),
        HTTP_COOKIE='; '.join(k + '=' + v for k, v in cookies.items()),
    )
    if token:
        env['HTTP_AUTHORIZATION'] = 'Bearer ' + token
    env['wsgi.input'] = BytesIO(payload)
    headers = {}

    def receive(status, items):
        assert int(status[:3]) == expected, (url, status, expected, payload[:80])
        headers.update(items)
        for k, v in items:
            if k == 'Set-Cookie':
                key, value = v.split(';')[0].split('=', 1)
                cookies[key] = value

    data = b''.join(app(env, receive))
    if raw:
        return data, headers
    if data and headers.get('Content-Type') == 'application/json':
        return json.loads(data)
    return data


def mcp_call(token, tool, arguments, rpc_id=99):
    return request(
        '/mcp',
        200,
        'POST',
        {
            'jsonrpc': '2.0',
            'id': rpc_id,
            'method': 'tools/call',
            'params': {'name': tool, 'arguments': arguments},
        },
        token=token,
    )


def png_bytes(color=(32, 120, 96)):
    im = Image.new('RGB', (390, 844), color)
    out = BytesIO()
    im.save(out, format='PNG')
    return out.getvalue()


request('/mcp', 401, 'POST', {'jsonrpc': '2.0', 'id': 1, 'method': 'tools/list'})
email = 'mcp@example.test'
assert request('/account/send', 200, 'POST', {'email': email, 'next': '/studio/index.html'})['sent']
assert request('/account/verify', 200, 'POST', {'code': codes[email]})['next']
status = request('/api/mcp/status')
assert status['pro'] is True and status['mcp'] is True
created = request('/api/mcp/token', 200, 'POST', {})
token = created['token']
assert token.startswith('fk_mcp_')

listed = request('/mcp', 200, 'POST', {'jsonrpc': '2.0', 'id': 1, 'method': 'tools/list'}, token=token)
names = {tool['name'] for tool in listed['result']['tools']}
for required in (
    'list_studio_options',
    'start_store_set',
    'upload_screenshot',
    'compose_store_set',
    'approve_store_set',
    'account_status',
):
    assert required in names, required

opts = mcp_call(token, 'list_studio_options', {}, 1)
catalog = opts['result']['structuredContent']
counts = catalog['counts']
assert counts['themes_total'] == 100
assert counts['direction_templates'] == 50
assert counts['devices'] == 7
assert counts['visual_option_keys'] == 37
assert counts.get('signature_set_packs') == 10
assert counts.get('edition_kits') == 3
assert catalog['studio_styles'][0]['id'] >= 22
assert catalog['direction_templates'][0]['id'] == 50
assert catalog['direction_templates'][-1]['id'] == 99
assert 'iphone' in catalog['platforms']
theme0 = catalog['themes'][0]
for doc_key in ('look', 'changes', 'when_to_use', 'allowed_values'):
    assert doc_key in theme0, doc_key
assert 'design_json_schema' in catalog
assert 'locale' in catalog['visual_options']
assert 'platform' in catalog['visual_options']

unpaid_acct = mcp_call(token, 'account_status', {}, 100)
# Local gateway grants Pro; production gate tested below on non-local McpApp.
assert unpaid_acct['result']['structuredContent']['pro'] is True

# Unpaid / production gate
unpaid_gateway = type(
    'G',
    (),
    {'local': False, 'store': None, 'origin': base, 'mcp_memory': MemoryMcp()},
)()
unpaid_mcp = McpApp(unpaid_gateway)
blocked = unpaid_mcp.call_tool('acct', 'upload_screenshot', {'image_base64': base64.b64encode(png_bytes()).decode()})
assert blocked.get('isError') is True
assert blocked['structuredContent']['error'] == 'PAYMENT_REQUIRED'
assert payment_payload(base)['checkout_url'] in str(blocked['structuredContent'])

plan_resp = mcp_call(
    token,
    'start_store_set',
    {
        'title': 'Demo app',
        'screens': ['Home', 'Search', 'Profile'],
        'platforms': ['iphone'],
        'design': {'style_id': 33, 'frame': 'Black', 'angle': 6},
        'headlines': ['Meet Demo', 'Search fast', 'Your profile'],
    },
    2,
)
plan = plan_resp['result']['structuredContent']
plan_id = plan['plan_id']
assert len(plan['steps']) == 3
assert plan['steps'][0]['platform'] == 'iphone'

for step in plan['steps']:
    up = mcp_call(
        token,
        'upload_screenshot',
        {
            'name': step['screen_name'],
            'plan_id': plan_id,
            'step_id': step['step_id'],
            'image_base64': base64.b64encode(png_bytes((40 + step['order'] * 20, 90, 120))).decode(),
        },
        10 + step['order'],
    )
    body = up['result']['structuredContent']
    assert body['plan']['ready_for_compose'] == (step['order'] == len(plan['steps']))

composed = mcp_call(token, 'compose_store_set', {'plan_id': plan_id}, 20)
result = composed['result']['structuredContent']
assert result['count'] == 3
assert result.get('question')
assert result.get('approval_id')
assert result.get('review_url', '').endswith('/studio/set.html?id=' + result['set_id'])
assert 'server_project=' in (result.get('project_url') or '')
assert result.get('project_url', '').startswith(base)
assert result.get('design', {}).get('style_id') == 33
assert result.get('render_engine') in ('studio', 'pil')
proj_id = result.get('project_id')
assert proj_id
loaded = request('/api/mcp/projects/' + proj_id, token=token)
studio_doc = loaded['project']['document']
assert studio_doc.get('mcpProject') is True
shots = studio_doc['lists'][0]['sets'][0]['shots']
assert len(shots) == 3
assert shots[0].get('title') == 'Meet Demo'
assert str(shots[0].get('img', '')).startswith('/api/mcp/assets/')
assert catalog['studio_styles'][-1]['id'] == 49
assert result.get('render_engine') == 'studio'
assert any(item.get('type') == 'image' for item in composed['result']['content'])
set_id = result['set_id']
approval_id = result['approval_id']

# Direction template (50–99), brand color, Galaxy S24 Ultra device_id
dir_plan = mcp_call(
    token,
    'start_store_set',
    {
        'title': 'Direction demo',
        'screens': ['Home'],
        'platforms': ['android_phone'],
        'design': {
            'style_id': 50,
            'device_id': 5,
            'color': '#e43843',
            'frame': 'Black',
        },
        'headlines': ['Brand tilt'],
    },
    30,
)
dir_id = dir_plan['result']['structuredContent']['plan_id']
step0 = dir_plan['result']['structuredContent']['steps'][0]
mcp_call(
    token,
    'upload_screenshot',
    {
        'name': step0['screen_name'],
        'plan_id': dir_id,
        'step_id': step0['step_id'],
        'image_base64': base64.b64encode(png_bytes((228, 56, 67))).decode(),
    },
    31,
)
dir_comp = mcp_call(token, 'compose_store_set', {'plan_id': dir_id}, 32)
dir_res = dir_comp['result']['structuredContent']
assert dir_res['count'] == 1
assert dir_res.get('render_engine') == 'studio'
assert dir_res.get('design', {}).get('style_id') == 50
assert dir_res.get('design', {}).get('device_id') == 5
dir_view = request('/api/mcp/sets/' + dir_res['set_id'])
assert dir_view['set']['images'][0]['width'] == 1440
dir_png, _ = request('/api/mcp/assets/' + dir_view['set']['images'][0]['asset_id'], raw=True)
assert dir_png[:8] == b'\x89PNG\r\n\x1a\n'
assert len(dir_png) > 8000

approved = mcp_call(token, 'approve_store_set', {'approval_id': approval_id, 'set_id': set_id}, 21)
asc = approved['result']['structuredContent']
assert asc.get('uploaded') is False
assert asc.get('status') == 'asc_required'
assert 'App Store Connect' in asc.get('message', '')
assert 'mcp_snippet' in asc or 'mcpServers' in str(asc.get('mcp_snippet', asc))

view = request('/api/mcp/sets/' + set_id)
assert view['set']['images'][0]['width'] == 1320
png, headers = request('/api/mcp/assets/' + view['set']['images'][0]['asset_id'], raw=True)
assert png[:8] == b'\x89PNG\r\n\x1a\n'
# account_status allowed without Pro on production-shaped gateway
prod_gate = McpApp(unpaid_gateway)
acct_free = prod_gate.call_tool('free-user', 'account_status', {})
assert acct_free['structuredContent']['pro'] is False
assert acct_free.get('isError') is True
listed_free = prod_gate.call_tool('free-user', 'list_studio_options', {})
assert listed_free.get('isError') is True

print('OK MCP catalog, studio+direction compose, device/brand, approval, Pro gate')