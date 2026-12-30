"""Render FrameKit transactional email templates (infra/email)."""
import html
import json
import re
from pathlib import Path

_ROOT = Path(__file__).resolve().parent / 'infra' / 'email'
_SUBJECTS = json.loads((_ROOT / 'subjects.json').read_text(encoding='utf-8'))
_VAR = re.compile(r'\{\{(\w+)\}\}')


def normalize_lang(locale):
    if not locale:
        return 'en'
    tag = str(locale).strip().lower().replace('_', '-')
    if tag.startswith('bs'):
        return 'bs'
    return 'en'


def normalize_style(style):
    s = (style or 'studio').strip().lower()
    return s if s in ('studio', 'night', 'minimal') else 'studio'


def _fill(template, variables, escape_html=False):
    def repl(match):
        key = match.group(1)
        if key not in variables:
            raise KeyError(key)
        val = variables[key]
        text = '' if val is None else str(val)
        return html.escape(text, quote=True) if escape_html else text

    return _VAR.sub(repl, template)


def render(scenario, lang, style, variables):
    lang = normalize_lang(lang)
    style = normalize_style(style)
    subj_key = f'{scenario}-{lang}'
    subject = _SUBJECTS.get(subj_key) or _SUBJECTS.get(f'{scenario}-en', 'FrameKit')
    subject = _fill(subject, variables, escape_html=False).replace('\r', '').replace('\n', '')

    html_path = _ROOT / 'html' / f'{scenario}-{lang}-{style}.html'
    if not html_path.is_file():
        html_path = _ROOT / 'html' / f'{scenario}-{lang}-studio.html'
    text_path = _ROOT / 'text' / f'{scenario}-{lang}.txt'
    if not text_path.is_file():
        text_path = _ROOT / 'text' / f'{scenario}-en.txt'

    body_html = _fill(html_path.read_text(encoding='utf-8'), variables, escape_html=True)
    body_text = _fill(text_path.read_text(encoding='utf-8'), variables, escape_html=False)
    return subject, body_text.strip(), body_html