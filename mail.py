"""Transactional email (Resend). Secrets via RESEND_API_KEY env only."""
import json
import os
import smtplib
from email.message import EmailMessage
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from mail_templates import normalize_lang, normalize_style, render

_UA = 'FrameKit/1.0 (+https://framekit.us)'


def _send_http(to_email, subject, text, html_body, key, sender):
    payload = json.dumps(
        {
            'from': sender,
            'to': [to_email],
            'subject': subject,
            'text': text,
            'html': html_body,
        }
    ).encode()
    req = Request(
        'https://api.resend.com/emails',
        payload,
        {
            'Authorization': f'Bearer {key}',
            'Content-Type': 'application/json',
            'User-Agent': _UA,
        },
    )
    try:
        with urlopen(req, timeout=20) as resp:
            if resp.status >= 400:
                raise OSError('email send failed')
    except HTTPError as err:
        detail = err.read().decode(errors='replace')[:300]
        raise OSError(detail or 'email send failed') from err


def _send_smtp(to_email, subject, text, html_body, key, sender):
    msg = EmailMessage()
    msg['From'] = sender
    msg['To'] = to_email
    msg['Subject'] = subject
    msg.set_content(text)
    msg.add_alternative(html_body, subtype='html')
    errors = []
    try:
        with smtplib.SMTP_SSL('smtp.resend.com', 465, timeout=20) as smtp:
            smtp.login('resend', key)
            smtp.send_message(msg)
            return
    except Exception as err:
        errors.append(str(err)[:120])
    try:
        with smtplib.SMTP('smtp.resend.com', 587, timeout=20) as smtp:
            smtp.ehlo()
            smtp.starttls()
            smtp.ehlo()
            smtp.login('resend', key)
            smtp.send_message(msg)
            return
    except Exception as err:
        errors.append(str(err)[:120])
    raise OSError('; '.join(errors) or 'smtp send failed')


def _deliver(to_email, subject, text, html_body):
    key = os.getenv('RESEND_API_KEY', '').strip()
    if not key:
        raise OSError('RESEND_API_KEY is not set')
    sender = os.getenv('MAIL_FROM', 'FrameKit <hello@framekit.us>').strip()
    mode = os.getenv('MAIL_TRANSPORT', 'auto').strip().lower()
    if mode == 'http':
        _send_http(to_email, subject, text, html_body, key, sender)
        return
    if mode == 'smtp':
        _send_smtp(to_email, subject, text, html_body, key, sender)
        return
    try:
        _send_http(to_email, subject, text, html_body, key, sender)
    except OSError as http_err:
        try:
            _send_smtp(to_email, subject, text, html_body, key, sender)
        except OSError as smtp_err:
            raise OSError(f'http: {http_err}; smtp: {smtp_err}') from smtp_err


def send_transactional(to_email, scenario, lang='en', style='studio', **variables):
    lang = normalize_lang(lang)
    style = normalize_style(style)
    subject, text, html_body = render(scenario, lang, style, variables)
    _deliver(to_email, subject, text, html_body)


def send_login_code(to_email, code, *, resend=False, lang='en', style='studio', minutes=10):
    send_transactional(
        to_email,
        'resend' if resend else 'sign-in',
        lang=lang,
        style=style,
        code=code,
        minutes=minutes,
    )