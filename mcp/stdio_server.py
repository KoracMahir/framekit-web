#!/usr/bin/env python3
"""Local capture hands for FrameKit MCP. The hosted brain is https://framekit.us/mcp."""
from __future__ import annotations

import base64
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent
sys.path.insert(0, str(REPO))
sys.path.insert(0, str(ROOT))

from capture import (  # noqa: E402
    app_name,
    capture_screenshot,
    discover_screens,
    existing_screenshots,
    headline_for,
    list_devices,
    pick_key_screenshots,
)

ORIGIN = os.getenv('FRAMEKIT_ORIGIN', 'https://framekit.us').rstrip('/')
TOKEN = os.getenv('FRAMEKIT_TOKEN', '').strip()
WORKDIR = Path(os.getenv('FRAMEKIT_PROJECT', os.getcwd())).resolve()

LOCAL_TOOLS = [
    {
        'name': 'account_status',
        'description': 'Check FrameKit Pro and MCP access on the hosted server ($9/month).',
        'inputSchema': {'type': 'object', 'properties': {}},
    },
    {
        'name': 'start_store_set',
        'description': 'Ask FrameKit (hosted) for a capture plan: screens, devices, and upload order.',
        'inputSchema': {
            'type': 'object',
            'properties': {
                'title': {'type': 'string'},
                'screens': {'type': 'array', 'items': {'type': 'string'}},
                'pick_best': {'type': 'boolean'},
                'platforms': {'type': 'array', 'items': {'type': 'string'}},
            },
        },
    },
    {
        'name': 'compose_store_set',
        'description': 'Hosted compose after all plan captures are uploaded. Returns ~4 store images and approval_id.',
        'inputSchema': {
            'type': 'object',
            'properties': {'plan_id': {'type': 'string'}, 'title': {'type': 'string'}},
            'required': ['plan_id'],
        },
    },
    {
        'name': 'approve_store_set',
        'description': 'Hosted approval after the user says yes. Uploads only when App Store Connect is configured.',
        'inputSchema': {
            'type': 'object',
            'properties': {'approval_id': {'type': 'string'}, 'set_id': {'type': 'string'}},
        },
    },
    {
        'name': 'list_devices',
        'description': 'List booted iOS Simulators and connected Android devices or emulators.',
        'inputSchema': {'type': 'object', 'properties': {}},
    },
    {
        'name': 'discover_app_screens',
        'description': 'Scan the current mobile project for likely screens and any existing screenshots.',
        'inputSchema': {
            'type': 'object',
            'properties': {'project_path': {'type': 'string'}},
        },
    },
    {
        'name': 'capture_screenshot',
        'description': 'Capture the current simulator or emulator screen. Navigate the app first.',
        'inputSchema': {
            'type': 'object',
            'properties': {
                'name': {'type': 'string'},
                'device_id': {'type': 'string'},
                'platform': {'type': 'string'},
                'project_path': {'type': 'string'},
            },
        },
    },
    {
        'name': 'upload_screenshot',
        'description': 'Upload a capture to the hosted FrameKit MCP (include plan_id and step_id when following a plan).',
        'inputSchema': {
            'type': 'object',
            'properties': {
                'path': {'type': 'string'},
                'image_base64': {'type': 'string'},
                'name': {'type': 'string'},
                'plan_id': {'type': 'string'},
                'step_id': {'type': 'string'},
            },
        },
    },
    {
        'name': 'run_store_set',
        'description': (
            'Full loop on this machine: start_store_set on framekit.us, capture each step (simctl/adb), '
            'upload, compose_store_set, return images and ask the user if they are good.'
        ),
        'inputSchema': {
            'type': 'object',
            'properties': {
                'title': {'type': 'string'},
                'screens': {'type': 'array', 'items': {'type': 'string'}},
                'pick_best': {'type': 'boolean'},
                'platforms': {'type': 'array', 'items': {'type': 'string'}},
                'project_path': {'type': 'string'},
            },
        },
    },
    {
        'name': 'pick_key_screenshots',
        'description': 'Choose the most useful unique screenshots from captured or existing image files.',
        'inputSchema': {
            'type': 'object',
            'properties': {
                'paths': {'type': 'array', 'items': {'type': 'string'}},
                'limit': {'type': 'integer'},
                'project_path': {'type': 'string'},
            },
        },
    },
    {
        'name': 'list_store_sets',
        'description': 'List finished FrameKit store sets for this account.',
        'inputSchema': {'type': 'object', 'properties': {}},
    },
]


def project_dir(args):
    raw = (args or {}).get('project_path') or str(WORKDIR)
    return Path(raw).expanduser().resolve()


def api(method, path, payload=None, timeout=60):
    if not TOKEN:
        raise RuntimeError(
            'Set FRAMEKIT_TOKEN. Create one in FrameKit Studio → Settings → MCP after Pro is active.'
        )
    data = None if payload is None else json.dumps(payload).encode()
    req = urllib.request.Request(
        ORIGIN + path,
        data=data,
        method=method,
        headers={
            'Authorization': 'Bearer ' + TOKEN,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as res:
            body = res.read()
            return json.loads(body) if body else {}
    except urllib.error.HTTPError as err:
        detail = err.read().decode()[:400]
        raise RuntimeError(f'FrameKit HTTP {err.code}: {detail}') from err


def rpc_remote(name, arguments):
    payload = {
        'jsonrpc': '2.0',
        'id': 1,
        'method': 'tools/call',
        'params': {'name': name, 'arguments': arguments or {}},
    }
    result = api('POST', '/mcp', payload, timeout=180)
    if result.get('error'):
        raise RuntimeError(json.dumps(result['error']))
    return result.get('result') or {}


def text_result(payload, images=None, is_error=False):
    content = [
        {'type': 'text', 'text': payload if isinstance(payload, str) else json.dumps(payload, ensure_ascii=False)}
    ]
    for item in images or []:
        content.append(item)
    out = {'content': content, 'structuredContent': payload if isinstance(payload, dict) else {'text': str(payload)}}
    if is_error:
        out['isError'] = True
    return out


def payment_error(message):
    return text_result(
        {
            'error': 'PAYMENT_REQUIRED',
            'message': message,
            'price_usd_month': 9,
            'checkout_url': ORIGIN + '/studio/index.html?plan=pro',
            'site': 'https://framekit.us',
        },
        is_error=True,
    )


def upload_file_remote(path, name, plan_id=None, step_id=None):
    raw = Path(path).expanduser().read_bytes()
    args = {
        'name': name,
        'image_base64': base64.b64encode(raw).decode(),
    }
    if plan_id:
        args['plan_id'] = plan_id
    if step_id:
        args['step_id'] = step_id
    return rpc_remote('upload_screenshot', args)


def call_local(name, args):
    args = args or {}
    remote_only = {
        'account_status',
        'start_store_set',
        'compose_store_set',
        'approve_store_set',
        'list_store_sets',
    }
    if name in remote_only and name != 'account_status':
        return rpc_remote(name, args)
    if name == 'account_status':
        try:
            return rpc_remote('account_status', {})
        except Exception as err:
            return payment_error(str(err))
    if name == 'list_devices':
        return text_result({'devices': list_devices(), 'hosted_mcp': ORIGIN + '/mcp'})
    if name == 'discover_app_screens':
        project = project_dir(args)
        shots = existing_screenshots(project)
        return text_result({
            'app': app_name(project),
            'project_path': str(project),
            'screens': discover_screens(project),
            'existing_screenshots': [str(p) for p in shots],
            'hint': 'Call start_store_set on the hosted MCP, then capture each planned step.',
        })
    if name == 'capture_screenshot':
        project = project_dir(args)
        folder = project / '.framekit' / 'captures'
        safe = ''.join(ch if ch.isalnum() else '-' for ch in (args.get('name') or 'screen'))[:40]
        dest = folder / f'{safe or "screen"}.png'
        info = capture_screenshot(dest, args.get('device_id'), args.get('platform'))
        preview = dest.read_bytes()
        result = text_result({'captured': info, 'name': args.get('name') or dest.stem, 'path': str(dest)})
        result['content'].append({
            'type': 'image',
            'data': base64.b64encode(preview).decode(),
            'mimeType': 'image/png',
        })
        return result
    if name == 'upload_screenshot':
        path = args.get('path')
        if path:
            raw = Path(path).expanduser().read_bytes()
            args = dict(args)
            args['image_base64'] = base64.b64encode(raw).decode()
        return rpc_remote('upload_screenshot', args)
    if name == 'pick_key_screenshots':
        project = project_dir(args)
        paths = args.get('paths') or [str(p) for p in existing_screenshots(project)]
        if not paths:
            captures = project / '.framekit' / 'captures'
            paths = [str(p) for p in sorted(captures.glob('*.png'))] if captures.is_dir() else []
        picked = pick_key_screenshots(paths, int(args.get('limit') or 5))
        return text_result({'screens': picked, 'count': len(picked)})
    if name == 'run_store_set':
        status = rpc_remote('account_status', {})
        structured = status.get('structuredContent') or {}
        if status.get('isError') or not structured.get('pro'):
            return status if status.get('isError') else payment_error('FrameKit MCP requires Pro ($9/month).')
        project = project_dir(args)
        title = args.get('title') or app_name(project)
        plan = rpc_remote('start_store_set', {
            'title': title,
            'screens': args.get('screens'),
            'pick_best': args.get('pick_best'),
            'platforms': args.get('platforms'),
        })
        if plan.get('isError'):
            return plan
        plan_body = plan.get('structuredContent') or {}
        plan_id = plan_body.get('plan_id')
        folder = project / '.framekit' / 'captures'
        folder.mkdir(parents=True, exist_ok=True)
        for step in plan_body.get('steps') or []:
            safe = ''.join(ch if ch.isalnum() else '-' for ch in step.get('screen_name', 'screen'))[:40]
            dest = folder / f'{safe or "screen"}-{step.get("step_id", "")[:6]}.png'
            capture_screenshot(dest, platform=step.get('platform'))
            uploaded = upload_file_remote(
                dest, step.get('screen_name'), plan_id=plan_id, step_id=step.get('step_id')
            )
            if uploaded.get('isError'):
                return uploaded
        composed = rpc_remote('compose_store_set', {'plan_id': plan_id, 'title': title})
        structured = composed.get('structuredContent') or {}
        note = structured.get('question') or 'Are these store screenshots good?'
        review = structured.get('review_url') or structured.get('message')
        content = list(composed.get('content') or [])
        content.insert(
            0,
            {'type': 'text', 'text': note + (' · ' + review if review else '')},
        )
        composed['content'] = content
        return composed
    if name == 'list_store_sets':
        return rpc_remote('list_store_sets', {})
    raise RuntimeError('Unknown tool: ' + name)


def read_message():
    header = b''
    while True:
        line = sys.stdin.buffer.readline()
        if not line:
            return None
        if line in (b'\r\n', b'\n'):
            break
        header += line
        if header.startswith(b'{'):
            return json.loads(header.decode())
    length = 0
    for raw in header.decode().splitlines():
        if raw.lower().startswith('content-length:'):
            length = int(raw.split(':', 1)[1].strip())
    if length <= 0:
        return None
    body = sys.stdin.buffer.read(length)
    return json.loads(body.decode())


def write_message(payload):
    raw = json.dumps(payload).encode()
    sys.stdout.buffer.write(f'Content-Length: {len(raw)}\r\n\r\n'.encode() + raw)
    sys.stdout.buffer.flush()


def handle(message):
    method = message.get('method')
    rpc_id = message.get('id')
    if method == 'initialize':
        return {
            'jsonrpc': '2.0',
            'id': rpc_id,
            'result': {
                'protocolVersion': '2024-11-05',
                'capabilities': {'tools': {}},
                'serverInfo': {'name': 'framekit-local', 'version': '2.0.0'},
                'instructions': (
                    'FrameKit brain: ' + ORIGIN + '/mcp with Bearer FRAMEKIT_TOKEN from Studio settings. '
                    'This stdio server captures simulators/emulators. Flow: start_store_set → capture each step → '
                    'upload_screenshot → compose_store_set. Or call run_store_set for the full loop. Pro is $9/month on production.'
                ),
            },
        }
    if method in ('notifications/initialized', 'initialized'):
        return None
    if method == 'ping':
        return {'jsonrpc': '2.0', 'id': rpc_id, 'result': {}}
    if method == 'tools/list':
        return {'jsonrpc': '2.0', 'id': rpc_id, 'result': {'tools': LOCAL_TOOLS}}
    if method == 'tools/call':
        params = message.get('params') or {}
        try:
            result = call_local(params.get('name'), params.get('arguments') or {})
        except Exception as err:
            result = text_result({'error': str(err)}, is_error=True)
        return {'jsonrpc': '2.0', 'id': rpc_id, 'result': result}
    if rpc_id is None:
        return None
    return {'jsonrpc': '2.0', 'id': rpc_id, 'error': {'code': -32601, 'message': 'Method not found'}}


def main():
    while True:
        message = read_message()
        if message is None:
            break
        reply = handle(message)
        if reply is not None:
            write_message(reply)


if __name__ == '__main__':
    main()