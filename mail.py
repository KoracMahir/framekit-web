"""Transactional email (Resend). Secrets via RESEND_API_KEY env only."""
import json
import os
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def send_login_code(to_email, code):
    key = os.getenv('RESEND_API_KEY', '').strip()
    if not key:
        raise OSError('RESEND_API_KEY is not set')
    sender = os.getenv('MAIL_FROM', 'FrameKit <hello@framekit.us>').strip()
    payload = json.dumps(
        {
            'from': sender,
            'to': [to_email],
            'subject': 'Your FrameKit sign-in code',
            'text': (
                f'Your FrameKit sign-in code is {code}.\n\n'
                'It expires in 10 minutes. If you did not request this, you can ignore this email.'
            ),
        }
    ).encode()
    req = Request(
        'https://api.resend.com/emails',
        payload,
        {'Authorization': f'Bearer {key}', 'Content-Type': 'application/json'},
    )
    try:
        with urlopen(req, timeout=20) as resp:
            if resp.status >= 400:
                raise OSError('email send failed')
    except HTTPError as err:
        detail = err.read().decode(errors='replace')[:300]
        raise OSError(detail or 'email send failed') from err