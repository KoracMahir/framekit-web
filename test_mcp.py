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
    'start_store_set',
    'upload_screenshot',
    'compose_store_set',
    'approve_store_set',
    'account_status',
):
    assert required in names, required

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
    {'title': 'Demo app', 'screens': ['Home', 'Search', 'Profile'], 'platforms': ['iphone']},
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
assert any(item.get('type') == 'image' for item in composed['result']['content'])
set_id = result['set_id']
approval_id = result['approval_id']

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
print('OK MCP plan, upload, compose, approval offer, Pro gate')