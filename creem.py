"""Creem billing API (server-side only)."""
import hashlib
import hmac
import json
import os
import secrets
from urllib.error import HTTPError
from urllib.request import Request, urlopen

_API = os.getenv('CREEM_API_BASE', 'https://api.creem.io/v1').rstrip('/')
_UA = 'FrameKit/1.0 (+https://framekit.us)'


def configured():
    return bool(os.getenv('CREEM_API_KEY', '').strip())


def _api_key():
    key = os.getenv('CREEM_API_KEY', '').strip()
    if not key:
        raise OSError('CREEM_API_KEY is not set')
    return key


def verify_webhook(payload: bytes, signature: str) -> bool:
    secret = os.getenv('CREEM_WEBHOOK_SECRET', '').strip()
    if not secret or not signature:
        return False
    digest = hmac.new(secret.encode(), payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(digest, signature.strip())


def create_checkout(*, product_id, success_url, customer_email, metadata, request_id=None):
    body = {
        'product_id': product_id,
        'success_url': success_url,
        'customer': {'email': customer_email},
        'metadata': metadata,
        'request_id': request_id or secrets.token_urlsafe(16),
    }
    data = json.dumps(body).encode()
    req = Request(
        f'{_API}/checkouts',
        data,
        {'x-api-key': _api_key(), 'Content-Type': 'application/json', 'User-Agent': _UA},
    )
    try:
        with urlopen(req, timeout=30) as resp:
            out = json.load(resp)
    except HTTPError as err:
        detail = err.read().decode(errors='replace')[:400]
        raise OSError(detail or 'checkout failed') from err
    url = out.get('checkout_url')
    if not url:
        raise OSError('checkout_url missing')
    return url


def product_id_for_interval(interval):
    interval = (interval or 'monthly').strip().lower()
    if interval in ('year', 'yearly', 'annual'):
        pid = os.getenv('CREEM_PRODUCT_YEARLY', '').strip()
        if not pid:
            raise OSError('CREEM_PRODUCT_YEARLY is not set')
        return pid
    pid = os.getenv('CREEM_PRODUCT_MONTHLY', '').strip()
    if not pid:
        raise OSError('CREEM_PRODUCT_MONTHLY is not set')
    return pid