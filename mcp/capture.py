"""Discover mobile screens and capture simulator or emulator screenshots."""
from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import subprocess
from pathlib import Path

SKIP_DIRS = {
    '.git', 'node_modules', 'build', '.dart_tool', 'Pods', 'DerivedData',
    '.gradle', 'dist', '.idea', '.framekit', 'vendor',
}
SCREEN_HINTS = re.compile(
    r'(screen|page|view|route|activity|fragment|home|login|profile|settings|checkout|cart|onboarding)',
    re.I,
)
LOW_VALUE = re.compile(r'(splash|launch|loading|debug|test|storyboard|preview)', re.I)


def _run(cmd, timeout=20):
    return subprocess.run(cmd, capture_output=True, timeout=timeout, check=False)


def app_name(project: Path) -> str:
    pubspec = project / 'pubspec.yaml'
    if pubspec.is_file():
        match = re.search(r'^name:\s*([A-Za-z0-9_]+)', pubspec.read_text(errors='ignore'), re.M)
        if match:
            return match.group(1).replace('_', ' ').title()
    pkg = project / 'package.json'
    if pkg.is_file():
        try:
            name = json.loads(pkg.read_text()).get('name') or ''
            if name:
                return name.split('/')[-1].replace('-', ' ').title()
        except json.JSONDecodeError:
            pass
    return project.name.replace('-', ' ').replace('_', ' ').title()


def discover_screens(project: Path, limit=24):
    found = []
    seen = set()
    patterns = (
        '**/*screen*.dart', '**/*page*.dart', '**/*_view.dart',
        '**/*Screen.tsx', '**/*Screen.jsx', '**/*Page.tsx',
        '**/screens/**/*.tsx', '**/app/**/page.tsx',
        '**/*ViewController.swift', '**/*View.swift',
        '**/*Activity.kt', '**/*Fragment.kt', '**/*Screen.kt',
    )
    for pattern in patterns:
        for path in project.glob(pattern):
            if any(part in SKIP_DIRS for part in path.parts):
                continue
            name = path.stem
            name = re.sub(r'(Screen|Page|ViewController|Activity|Fragment|View)$', '', name)
            name = re.sub(r'[_-]+', ' ', name).strip() or path.stem
            key = name.lower()
            if key in seen or LOW_VALUE.search(name):
                continue
            seen.add(key)
            found.append({'name': name.title(), 'file': str(path.relative_to(project)), 'kind': path.suffix})
            if len(found) >= limit:
                return found
    return found


def existing_screenshots(project: Path, limit=40):
    shots = []
    for path in project.rglob('*'):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if path.suffix.lower() not in {'.png', '.jpg', '.jpeg', '.webp'}:
            continue
        text = str(path).lower()
        if not any(token in text for token in ('screenshot', 'fastlane', 'store', 'screen')):
            if path.parent.name.lower() not in {'screenshots', 'screenshot', 'captures'}:
                continue
        shots.append(path)
        if len(shots) >= limit:
            break
    return shots


def list_devices():
    devices = []
    if shutil.which('xcrun'):
        proc = _run(['xcrun', 'simctl', 'list', 'devices', 'booted', '-j'])
        if proc.returncode == 0:
            try:
                data = json.loads(proc.stdout.decode() or '{}')
            except json.JSONDecodeError:
                data = {}
            for runtime, items in (data.get('devices') or {}).items():
                for item in items:
                    if item.get('state') != 'Booted':
                        continue
                    name = item.get('name') or 'iOS Simulator'
                    kind = 'ipad' if 'ipad' in name.lower() else 'iphone'
                    devices.append({
                        'id': item.get('udid'),
                        'name': name,
                        'platform': kind,
                        'source': 'ios-simulator',
                        'runtime': runtime,
                    })
    if shutil.which('adb'):
        proc = _run(['adb', 'devices', '-l'])
        if proc.returncode == 0:
            for line in proc.stdout.decode().splitlines()[1:]:
                parts = line.split()
                if len(parts) < 2 or parts[1] != 'device':
                    continue
                serial = parts[0]
                desc = ' '.join(parts[2:])
                kind = 'android_tablet' if 'tablet' in desc.lower() else 'android_phone'
                devices.append({
                    'id': serial,
                    'name': desc or serial,
                    'platform': kind,
                    'source': 'android',
                })
    return devices


def capture_screenshot(dest: Path, device_id=None, platform=None):
    dest.parent.mkdir(parents=True, exist_ok=True)
    devices = list_devices()
    chosen = None
    if device_id:
        chosen = next((d for d in devices if d['id'] == device_id), None)
    elif platform:
        chosen = next((d for d in devices if d['platform'] == platform), None)
    elif devices:
        chosen = devices[0]
    if not chosen:
        raise RuntimeError('No booted iOS Simulator or Android device found. Start a simulator or emulator first.')
    if chosen['source'] == 'ios-simulator':
        proc = _run(['xcrun', 'simctl', 'io', chosen['id'], 'screenshot', str(dest)], timeout=30)
        if proc.returncode != 0 or not dest.is_file():
            raise RuntimeError((proc.stderr or proc.stdout).decode()[:240] or 'iOS screenshot failed')
    else:
        proc = subprocess.run(
            ['adb', '-s', chosen['id'], 'exec-out', 'screencap', '-p'],
            capture_output=True, timeout=30, check=False,
        )
        if proc.returncode != 0 or not proc.stdout:
            raise RuntimeError((proc.stderr or b'Android screenshot failed').decode()[:240])
        dest.write_bytes(proc.stdout)
    return {'path': str(dest), 'device': chosen, 'bytes': dest.stat().st_size}


def image_fingerprint(path: Path):
    data = path.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    try:
        from PIL import Image
        from io import BytesIO
        im = Image.open(BytesIO(data)).convert('L').resize((12, 20))
        pixels = list(im.getdata())
        avg = sum(pixels) / len(pixels)
        bits = ''.join('1' if p > avg else '0' for p in pixels)
    except Exception:
        bits = digest[:32]
    return digest, bits


def pick_key_screenshots(paths, limit=5):
    scored = []
    seen_bits = []
    for path in paths:
        path = Path(path)
        if not path.is_file():
            continue
        digest, bits = image_fingerprint(path)
        if any(sum(a != b for a, b in zip(bits, other)) < 12 for other in seen_bits):
            continue
        seen_bits.append(bits)
        name = path.stem.replace('_', ' ').replace('-', ' ')
        score = 10
        if LOW_VALUE.search(name):
            score -= 6
        if SCREEN_HINTS.search(name):
            score += 3
        if path.stat().st_size > 40_000:
            score += 1
        scored.append({'path': str(path), 'name': name.title(), 'score': score, 'hash': digest[:12]})
    scored.sort(key=lambda item: item['score'], reverse=True)
    return scored[:limit]


def headline_for(name, app, index):
    clean = re.sub(r'\s+', ' ', name).strip() or f'Screen {index + 1}'
    if index == 0:
        return f'Meet {app}'[:42]
    return clean[:42]
