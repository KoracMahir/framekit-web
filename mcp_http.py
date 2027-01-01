"""HTTP MCP, token APIs, and store-set delivery for FrameKit."""
import base64
import json
import os
import secrets
from io import BytesIO

from mcp_compose import PLATFORMS, compose_store_png, compose_store_png_legacy_tuple, normalize_platform, preview_png
from mcp_studio_catalog import DESIGN_JSON_SCHEMA, catalog_payload, design_for_slot, normalize_design
from mcp_studio_project import build_studio_project, studio_project_url
from mcp_memory import MemoryMcp
from mcp_plans import (
    ASC_INSTALL,
    build_capture_plan,
    mark_step_uploaded,
    plan_missing_steps,
    plan_ready,
)

MAX_IMAGE = 8 * 1024 * 1024
MAX_BODY = 14 * 1024 * 1024
SITE = 'https://framekit.us'

DESIGN_SCHEMA = DESIGN_JSON_SCHEMA

TOOLS = [
    {
        'name': 'account_status',
        'description': 'Check FrameKit sign-in, Pro entitlement, and MCP access. MCP requires FrameKit Pro at $9/month.',
        'inputSchema': {'type': 'object', 'properties': {}, 'additionalProperties': False},
    },
    {
        'name': 'list_studio_options',
        'description': (
            'Catalog of every Studio theme/template (ids 0–99: palettes, collections, studio styles, hub directions), devices, signature set packs, edition kits, and visual design keys. '
            'Each entry includes look, changes, allowed_values, and when_to_use. Returns design_json_schema for compose tools.'
        ),
        'inputSchema': {'type': 'object', 'properties': {}, 'additionalProperties': False},
    },
    {
        'name': 'start_store_set',
        'description': (
            'Start a store screenshot job. FrameKit returns an ordered capture plan: which screens, '
            'which devices (iphone, ipad, android_phone, android_tablet), and upload steps. '
            'The coding bot must navigate the app, capture, and call upload_screenshot for each step. '
            'Use pick_best when the user did not name screens. Optional design sets Studio theme, frame, and tilt.'
        ),
        'inputSchema': {
            'type': 'object',
            'properties': {
                'title': {'type': 'string', 'description': 'App or listing name'},
                'screens': {
                    'type': 'array',
                    'items': {'type': 'string'},
                    'description': 'Screen names to capture, e.g. Home, Search, Profile (max 4).',
                },
                'headlines': {
                    'type': 'array',
                    'items': {'type': 'string'},
                    'description': 'Store headline per screen (matches screens order).',
                },
                'subtitles': {
                    'type': 'array',
                    'items': {'type': 'string'},
                    'description': 'Optional subtitle per screen.',
                },
                'pick_best': {
                    'type': 'boolean',
                    'description': 'Let FrameKit choose four high-value screens when names are unknown.',
                },
                'platforms': {
                    'type': 'array',
                    'items': {'type': 'string'},
                    'description': 'Device order, e.g. iphone, ipad, android_phone, android_tablet.',
                },
                'design': DESIGN_SCHEMA,
            },
            'additionalProperties': False,
        },
    },
    {
        'name': 'upload_screenshot',
        'description': (
            'Upload one raw capture for a plan step (include plan_id and step_id) or a standalone asset. '
            'PNG, JPEG, or WebP as base64.'
        ),
        'inputSchema': {
            'type': 'object',
            'properties': {
                'name': {'type': 'string', 'description': 'Screen name, e.g. Home or Checkout'},
                'image_base64': {'type': 'string', 'description': 'Raw screenshot bytes encoded as base64'},
                'mime': {'type': 'string', 'enum': ['image/png', 'image/jpeg', 'image/webp']},
                'plan_id': {'type': 'string'},
                'step_id': {'type': 'string'},
            },
            'required': ['image_base64'],
            'additionalProperties': False,
        },
    },
    {
        'name': 'compose_store_set',
        'description': (
            'When all plan captures are uploaded, compose up to four finished App Store / Play Store images '
            'with the Studio renderer (real device frames and art direction). Returns MCP image content, '
            'project_url opening the saved Studio project (all screens), review_url for the set gallery, '
            'approval_id, design, and render_engine. Does not upload to Apple or Google.'
        ),
        'inputSchema': {
            'type': 'object',
            'properties': {
                'plan_id': {'type': 'string'},
                'title': {'type': 'string'},
                'design': DESIGN_SCHEMA,
                'headlines': {'type': 'array', 'items': {'type': 'string'}},
                'subtitles': {'type': 'array', 'items': {'type': 'string'}},
            },
            'required': ['plan_id'],
            'additionalProperties': False,
        },
    },
    {
        'name': 'approve_store_set',
        'description': (
            'Call after the user approves the composed images. Uploads to App Store Connect only when ASC is configured. '
            'Otherwise returns instructions to connect App Store Connect MCP.'
        ),
        'inputSchema': {
            'type': 'object',
            'properties': {
                'approval_id': {'type': 'string'},
                'set_id': {'type': 'string'},
            },
            'additionalProperties': False,
        },
    },
    {
        'name': 'list_projects',
        'description': 'List FrameKit projects saved for this account.',
        'inputSchema': {'type': 'object', 'properties': {}, 'additionalProperties': False},
    },
    {
        'name': 'list_store_sets',
        'description': 'List finished App Store and Google Play screenshot sets created through MCP.',
        'inputSchema': {'type': 'object', 'properties': {}, 'additionalProperties': False},
    },
    {
        'name': 'compose_store_screenshots',
        'description': 'Legacy: compose from asset_ids without a capture plan. Prefer start_store_set → upload → compose_store_set.',
        'inputSchema': {
            'type': 'object',
            'properties': {
                'title': {'type': 'string'},
                'screens': {
                    'type': 'array',
                    'minItems': 1,
                    'maxItems': 8,
                    'items': {
                        'type': 'object',
                        'properties': {
                            'asset_id': {'type': 'string'},
                            'name': {'type': 'string'},
                            'headline': {'type': 'string'},
                            'subtitle': {'type': 'string'},
                        },
                        'required': ['asset_id'],
                    },
                },
                'platforms': {'type': 'array', 'items': {'type': 'string'}},
                'design': DESIGN_SCHEMA,
            },
            'required': ['screens'],
            'additionalProperties': False,
        },
    },
    {
        'name': 'get_store_set',
        'description': 'Read a finished store set, including image URLs and the FrameKit review link.',
        'inputSchema': {
            'type': 'object',
            'properties': {'set_id': {'type': 'string'}},
            'required': ['set_id'],
            'additionalProperties': False,
        },
    },
]


def payment_payload(origin):
    return {
        'error': 'PAYMENT_REQUIRED',
        'message': 'FrameKit MCP requires Pro. Subscribe for $9/month, then create an MCP token in Studio settings.',
        'price_usd_month': 9,
        'checkout_url': origin.rstrip('/') + '/studio/index.html?plan=pro',
        'pricing_url': origin.rstrip('/') + '/guides/pricing.html',
        'setup_url': origin.rstrip('/') + '/guides/mcp.html',
    }


class McpApp:
    def __init__(self, gateway):
        self.g = gateway
        if not hasattr(gateway, 'mcp_memory'):
            gateway.mcp_memory = MemoryMcp()

    def backend(self):
        return self.g.store if self.g.store else self.g.mcp_memory

    def entitled(self, account_id):
        if self.g.local:
            return True
        if not self.g.store:
            return False
        return bool(self.g.store.billing_status(account_id).get('pro'))

    def account_from_bearer(self, header):
        if not header or not header.startswith('Bearer '):
            return None
        raw = header[7:].strip()
        if not raw.startswith('fk_mcp_'):
            return None
        rec = self.backend().mcp_token_lookup(raw) if self.g.store else self.g.mcp_memory.token_lookup(raw)
        if not rec:
            return None
        return rec['account_id']

    def token_create(self, account_id):
        if self.g.store:
            return self.g.store.mcp_token_create(account_id)
        return self.g.mcp_memory.token_create(account_id)

    def token_list(self, account_id):
        if self.g.store:
            return self.g.store.mcp_token_list(account_id)
        return self.g.mcp_memory.token_list(account_id)

    def token_revoke(self, account_id):
        if self.g.store:
            self.g.store.mcp_token_revoke_all(account_id)
        else:
            self.g.mcp_memory.token_revoke_all(account_id)

    def asset_put(self, account_id, kind, mime, data, width=None, height=None):
        if self.g.store:
            return self.g.store.mcp_asset_put(account_id, kind, mime, data, width, height)
        return self.g.mcp_memory.asset_put(account_id, kind, mime, data, width, height)

    def asset_get(self, account_id, asset_id):
        if self.g.store:
            return self.g.store.mcp_asset_get(account_id, asset_id)
        return self.g.mcp_memory.asset_get(account_id, asset_id)

    def set_put(self, account_id, title, document, project_id=None):
        if self.g.store:
            return self.g.store.mcp_set_put(account_id, title, document, project_id)
        return self.g.mcp_memory.set_put(account_id, title, document, project_id)

    def set_get(self, account_id, set_id):
        if self.g.store:
            return self.g.store.mcp_set_get(account_id, set_id)
        return self.g.mcp_memory.set_get(account_id, set_id)

    def set_update_document(self, account_id, set_id, document):
        if self.g.store:
            return self.g.store.mcp_set_update_document(account_id, set_id, document)
        return self.g.mcp_memory.set_update_document(account_id, set_id, document)

    def set_list(self, account_id):
        if self.g.store:
            return self.g.store.mcp_set_list(account_id)
        return self.g.mcp_memory.set_list(account_id)

    def plan_put(self, account_id, plan_id, document):
        if self.g.store:
            return self.g.store.mcp_plan_put(account_id, plan_id, document)
        return self.g.mcp_memory.mcp_plan_put(account_id, plan_id, document)

    def plan_get(self, account_id, plan_id):
        if self.g.store:
            rec = self.g.store.mcp_plan_get(account_id, plan_id)
        else:
            rec = self.g.mcp_memory.mcp_plan_get(account_id, plan_id)
        return rec['document'] if rec else None

    def plan_save(self, account_id, plan_id, document):
        if self.g.store:
            rec = self.g.store.mcp_plan_save(account_id, plan_id, document)
        else:
            rec = self.g.mcp_memory.mcp_plan_save(account_id, plan_id, document)
        return rec is not None

    def asc_ready(self):
        if os.getenv('FRAMEKIT_ASC_READY', '').strip().lower() in ('1', 'true', 'yes'):
            return True
        key = os.getenv('ASC_KEY_ID', '').strip() and os.getenv('ASC_ISSUER_ID', '').strip()
        secret = os.getenv('ASC_PRIVATE_KEY', '').strip() or os.getenv('ASC_PRIVATE_KEY_PATH', '').strip()
        return bool(key and secret)

    def projects_list(self, account_id):
        if self.g.store:
            return self.g.store.projects_list(account_id)
        return self.g.mcp_memory.project_list(account_id)

    def project_save(self, account_id, project_id, title, document):
        if self.g.store:
            self.g.store.project_save(account_id, project_id, title, document, 1)
        else:
            self.g.mcp_memory.project_save(account_id, project_id, title, document)

    def project_get(self, account_id, project_id):
        if self.g.store:
            return self.g.store.project_get(account_id, project_id)
        return self.g.mcp_memory.project_get(account_id, project_id)

    def _persist_store_delivery(
        self,
        account_id,
        title,
        design,
        studio_platform,
        capture_frames,
        images,
        render_engine,
        plan_id=None,
        approval_id=None,
        approval_status=None,
        platforms=None,
        screens_meta=None,
    ):
        """Save Studio project + MCP set; capture_frames need capture_asset_id per row."""
        project_id = secrets.token_urlsafe(12)
        build_frames = [
            {
                'name': row['name'],
                'headline': row['headline'],
                'subtitle': row.get('subtitle', ''),
                'image_url': '/api/mcp/assets/' + row['capture_asset_id'],
            }
            for row in capture_frames
        ]
        studio_doc = build_studio_project(
            title,
            studio_platform,
            design,
            build_frames,
            self.g.origin,
            project_id=project_id,
        )
        set_document = {
            'source': 'mcp',
            'title': title,
            'design': design,
            'screens': screens_meta
            or [{'name': r['name'], 'headline': r['headline'], 'subtitle': r.get('subtitle')} for r in capture_frames],
            'images': images,
            'render_engine': render_engine,
            'platforms': platforms,
        }
        if plan_id:
            set_document['plan_id'] = plan_id
        if approval_id:
            set_document['approval_id'] = approval_id
        if approval_status:
            set_document['approval_status'] = approval_status
        stored = self.set_put(account_id, title, set_document, project_id)
        set_id = stored['id']
        if isinstance(studio_doc, dict):
            studio_doc['mcpSetId'] = set_id
            studio_doc['mcpProjectId'] = project_id
        self.project_save(account_id, project_id, title, studio_doc)
        set_document['set_id'] = set_id
        set_document['project_id'] = project_id
        set_document['review_url'] = self.g.origin + '/studio/set.html?id=' + set_id
        set_document['project_url'] = studio_project_url(self.g.origin, project_id)
        set_document['site'] = SITE
        return project_id, set_id, approval_id, set_document

    def decode_image(self, raw_b64, mime=None):
        if not isinstance(raw_b64, str) or not raw_b64:
            raise ValueError('image_base64 is required')
        if ',' in raw_b64 and raw_b64.strip().startswith('data:'):
            header, raw_b64 = raw_b64.split(',', 1)
            if 'image/jpeg' in header:
                mime = 'image/jpeg'
            elif 'image/webp' in header:
                mime = 'image/webp'
            else:
                mime = 'image/png'
        data = base64.b64decode(raw_b64, validate=False)
        if not data or len(data) > MAX_IMAGE:
            raise ValueError('Screenshot must be under 8 MB')
        from PIL import Image

        im = Image.open(BytesIO(data))
        im.load()
        fmt = (im.format or 'PNG').upper()
        mime = {'PNG': 'image/png', 'JPEG': 'image/jpeg', 'WEBP': 'image/webp'}.get(fmt)
        if not mime:
            raise ValueError('Use PNG, JPEG, or WebP')
        return data, mime, im.width, im.height

    def compose_set(self, account_id, title, screens, platforms, design=None):
        chosen = [normalize_platform(p) for p in (platforms or list(PLATFORMS))]
        # unique, stable order
        order = ['iphone', 'ipad', 'android_phone', 'android_tablet']
        chosen = [p for p in order if p in chosen]
        if not chosen:
            raise ValueError('Choose at least one platform')
        if not screens or len(screens) > 8:
            raise ValueError('Provide 1 to 8 screens')
        frames = []
        for i, screen in enumerate(screens):
            asset = self.asset_get(account_id, screen.get('asset_id'))
            if not asset:
                raise ValueError('Unknown screenshot asset')
            name = (screen.get('name') or f'Screen {i + 1}').strip()[:48]
            headline = (screen.get('headline') or name).strip()[:42]
            subtitle = (screen.get('subtitle') or '').strip()[:80]
            frames.append(
                {
                    'asset': asset,
                    'name': name,
                    'headline': headline,
                    'subtitle': subtitle,
                    'capture_asset_id': screen.get('asset_id'),
                }
            )
        images = []
        render_engine = 'pil'
        design_norm = normalize_design(design)
        for platform in chosen:
            spec = PLATFORMS[platform]
            for i, frame in enumerate(frames):
                png, width, height, render_engine = compose_store_png_legacy_tuple(
                    compose_store_png(
                        frame['asset']['bytes'],
                        frame['headline'],
                        platform,
                        frame['subtitle'],
                        design_for_slot(design_norm, i),
                        i,
                    )
                )
                aid = self.asset_put(account_id, 'store', 'image/png', png, width, height)
                images.append(
                    {
                        'asset_id': aid,
                        'platform': platform,
                        'store': spec['store'],
                        'label': spec['label'],
                        'screen': frame['name'],
                        'headline': frame['headline'],
                        'position': i + 1,
                        'width': width,
                        'height': height,
                        'url': self.g.origin + '/api/mcp/assets/' + aid,
                    }
                )
        _, set_id, _, document = self._persist_store_delivery(
            account_id,
            title,
            design_norm,
            chosen[0],
            frames,
            images,
            render_engine,
            platforms=chosen,
        )
        return set_id, document, images

    def compose_from_plan(self, account_id, plan_id, title_override=None, design_override=None, headlines=None, subtitles=None):
        document = self.plan_get(account_id, plan_id)
        if not document:
            raise ValueError('Unknown capture plan')
        if not plan_ready(document):
            missing = plan_missing_steps(document)
            raise ValueError(
                'Capture plan incomplete. Upload screenshots for steps: '
                + ', '.join(s['step_id'] for s in missing)
            )
        title = (title_override or document.get('title') or 'Store screenshots').strip()[:80]
        design = normalize_design(design_override or document.get('design'))
        images = []
        frames = []
        for i, step in enumerate(document.get('steps') or []):
            asset = self.asset_get(account_id, step['asset_id'])
            if not asset:
                raise ValueError('Missing capture for ' + step.get('screen_name', 'screen'))
            headline = step.get('headline') or step['screen_name']
            if headlines and i < len(headlines):
                headline = str(headlines[i]).strip()[:80] or headline
            subtitle = step.get('subtitle') or ''
            if subtitles and i < len(subtitles):
                subtitle = str(subtitles[i]).strip()[:120]
            frames.append(
                {
                    'asset': asset,
                    'name': step['screen_name'],
                    'headline': headline,
                    'platform': step['platform'],
                    'subtitle': subtitle,
                    'capture_asset_id': step['asset_id'],
                }
            )
        render_engine = 'pil'
        for i, frame in enumerate(frames):
            platform = frame['platform']
            spec = PLATFORMS[platform]
            png, width, height, render_engine = compose_store_png_legacy_tuple(
                compose_store_png(
                    frame['asset']['bytes'],
                    frame['headline'],
                    platform,
                    frame['subtitle'],
                    design_for_slot(design, i),
                    i,
                )
            )
            aid = self.asset_put(account_id, 'store', 'image/png', png, width, height)
            images.append(
                {
                    'asset_id': aid,
                    'platform': platform,
                    'store': spec['store'],
                    'label': spec['label'],
                    'screen': frame['name'],
                    'headline': frame['headline'],
                    'position': i + 1,
                    'width': width,
                    'height': height,
                    'url': self.g.origin + '/api/mcp/assets/' + aid,
                }
            )
        approval_id = secrets.token_urlsafe(14)
        studio_platform = frames[0]['platform'] if frames else (document.get('platforms') or ['iphone'])[0]
        _, set_id, approval_id, set_document = self._persist_store_delivery(
            account_id,
            title,
            design,
            studio_platform,
            frames,
            images,
            render_engine,
            plan_id=plan_id,
            approval_id=approval_id,
            approval_status='pending',
            platforms=document.get('platforms'),
        )
        document['status'] = 'composed'
        document['set_id'] = set_id
        document['approval_id'] = approval_id
        self.plan_save(account_id, plan_id, document)
        return set_id, approval_id, set_document, images

    def tool_result(self, payload, images=None, is_error=False):
        content = [{'type': 'text', 'text': payload if isinstance(payload, str) else json.dumps(payload, ensure_ascii=False)}]
        for item in images or []:
            content.append(
                {
                    'type': 'image',
                    'data': base64.b64encode(item['preview']).decode(),
                    'mimeType': 'image/png',
                }
            )
            content.append({'type': 'text', 'text': item['caption']})
        result = {'content': content, 'structuredContent': payload if isinstance(payload, dict) else {'text': payload}}
        if is_error:
            result['isError'] = True
        return result

    def call_tool(self, account_id, name, args):
        origin = self.g.origin
        if name != 'account_status' and not self.entitled(account_id):
            pay = payment_payload(origin)
            return self.tool_result(pay, is_error=True)
        if name == 'account_status':
            pro = self.entitled(account_id)
            payload = {
                'signed_in': True,
                'pro': pro,
                'mcp': pro,
                'plan': 'pro' if pro else 'free',
                'price_usd_month': 9,
                'local_dev': bool(self.g.local),
                'site': SITE,
                'setup_url': origin + '/guides/mcp.html',
            }
            if not pro:
                payload.update(payment_payload(origin))
            return self.tool_result(payload, is_error=not pro)
        if name == 'list_studio_options':
            return self.tool_result(catalog_payload())
        if name == 'list_projects':
            return self.tool_result({'projects': self.projects_list(account_id)})
        if name == 'list_store_sets':
            rows = []
            for item in self.set_list(account_id):
                rows.append(
                    {
                        'set_id': item['id'],
                        'title': item['title'],
                        'review_url': origin + '/studio/set.html?id=' + item['id'],
                    }
                )
            return self.tool_result({'sets': rows, 'site': SITE})
        if name == 'start_store_set':
            plan_id, plan_doc = build_capture_plan(account_id, args)
            self.plan_put(account_id, plan_id, plan_doc)
            steps_out = [
                {
                    'step_id': s['step_id'],
                    'order': s['order'],
                    'platform': s['platform'],
                    'screen_name': s['screen_name'],
                    'headline': s['headline'],
                    'instructions': s['actions'],
                }
                for s in plan_doc['steps']
            ]
            payload = {
                'plan_id': plan_id,
                'title': plan_doc['title'],
                'mode': plan_doc['mode'],
                'platforms': plan_doc['platforms'],
                'design': plan_doc.get('design'),
                'steps': steps_out,
                'message': (
                    'Follow the steps in order: navigate to each screen, capture on the listed device, '
                    'then upload_screenshot with plan_id and step_id. When all steps are captured, call compose_store_set.'
                ),
                'next_tool': 'upload_screenshot',
            }
            return self.tool_result(payload)
        if name == 'upload_screenshot':
            data, mime, width, height = self.decode_image(args.get('image_base64'), args.get('mime'))
            aid = self.asset_put(account_id, 'source', mime, data, width, height)
            plan_id = (args.get('plan_id') or '').strip()
            step_id = (args.get('step_id') or '').strip()
            plan_progress = None
            if plan_id and step_id:
                plan_doc = self.plan_get(account_id, plan_id)
                if not plan_doc:
                    raise ValueError('Unknown plan_id')
                if not mark_step_uploaded(plan_doc, step_id, aid):
                    raise ValueError('Unknown step_id for this plan')
                self.plan_save(account_id, plan_id, plan_doc)
                remaining = plan_missing_steps(plan_doc)
                plan_progress = {
                    'plan_id': plan_id,
                    'captured_steps': len(plan_doc['steps']) - len(remaining),
                    'total_steps': len(plan_doc['steps']),
                    'ready_for_compose': plan_ready(plan_doc),
                    'remaining_step_ids': [s['step_id'] for s in remaining],
                }
            payload = {
                'asset_id': aid,
                'name': args.get('name') or 'Screen',
                'width': width,
                'height': height,
                'url': origin + '/api/mcp/assets/' + aid,
                'plan': plan_progress,
            }
            if plan_progress and plan_progress['ready_for_compose']:
                payload['next_tool'] = 'compose_store_set'
                payload['message'] = 'All captures received. Call compose_store_set with this plan_id.'
            return self.tool_result(payload)
        if name == 'compose_store_set':
            plan_id = (args.get('plan_id') or '').strip()
            if not plan_id:
                raise ValueError('plan_id is required')
            set_id, approval_id, document, images = self.compose_from_plan(
                account_id,
                plan_id,
                args.get('title'),
                args.get('design'),
                args.get('headlines'),
                args.get('subtitles'),
            )
            previews = []
            for image in images:
                asset = self.asset_get(account_id, image['asset_id'])
                previews.append(
                    {
                        'preview': preview_png(asset['bytes']),
                        'caption': f"{image['label']} · {image['position']}. {image['headline']}",
                    }
                )
            summary = {
                'set_id': set_id,
                'project_id': document.get('project_id'),
                'plan_id': plan_id,
                'approval_id': approval_id,
                'title': document['title'],
                'count': len(images),
                'images': images,
                'review_url': document['review_url'],
                'project_url': document.get('project_url') or document['review_url'],
                'design': document.get('design'),
                'render_engine': document.get('render_engine'),
                'site': SITE,
                'question': 'Are these store screenshots good?',
                'approval_status': 'pending',
                'next_tool': 'approve_store_set',
                'message': document['review_url'],
            }
            return self.tool_result(summary, previews)
        if name == 'approve_store_set':
            approval_id = (args.get('approval_id') or '').strip()
            set_id = (args.get('set_id') or '').strip()
            rec = self.set_get(account_id, set_id) if set_id else None
            if not rec and approval_id:
                for item in self.set_list(account_id):
                    candidate = self.set_get(account_id, item['id'])
                    if not candidate:
                        continue
                    doc_body = candidate.get('document')
                    if not isinstance(doc_body, dict):
                        continue
                    if doc_body.get('approval_id') == approval_id:
                        rec = candidate
                        set_id = candidate['id']
                        break
            if not rec:
                raise ValueError('Unknown approval_id or set_id')
            document = rec['document'] if isinstance(rec['document'], dict) else json.loads(rec['document'])
            if document.get('approval_status') == 'approved':
                return self.tool_result(
                    {
                        'set_id': set_id,
                        'approval_id': document.get('approval_id'),
                        'status': 'already_approved',
                        'review_url': origin + '/studio/set.html?id=' + set_id,
                    }
                )
            if not self.asc_ready():
                offer = dict(ASC_INSTALL)
                offer['review_url'] = origin + '/studio/set.html?id=' + set_id
                offer['setup_url'] = origin + '/guides/mcp.html#app-store-connect'
                offer['studio_connect'] = origin + '/studio/index.html'
                offer['approval_id'] = document.get('approval_id') or approval_id
                offer['set_id'] = set_id
                offer['uploaded'] = False
                offer['status'] = 'asc_required'
                offer['message'] = (
                    'Screenshots are approved in FrameKit but were not uploaded to App Store Connect. '
                    'Connect App Store Connect MCP, then call approve_store_set again with the same approval_id.'
                )
                return self.tool_result(offer)
            document['approval_status'] = 'approved'
            document['asc_upload'] = {'status': 'blocked', 'reason': 'ASC upload is not automated on this server yet'}
            self.set_update_document(account_id, set_id, document)
            return self.tool_result(
                {
                    'set_id': set_id,
                    'approval_id': document.get('approval_id'),
                    'status': 'asc_blocked',
                    'uploaded': False,
                    'review_url': origin + '/studio/set.html?id=' + set_id,
                    'message': 'ASC credentials were detected but server-side upload is not enabled. Use App Store Connect MCP to upload from the review URLs.',
                }
            )
        if name == 'compose_store_screenshots':
            title = (args.get('title') or 'Store screenshots').strip()[:80]
            set_id, document, images = self.compose_set(
                account_id,
                title,
                args.get('screens') or [],
                args.get('platforms'),
                args.get('design'),
            )
            previews = []
            for image in images:
                asset = self.asset_get(account_id, image['asset_id'])
                previews.append(
                    {
                        'preview': preview_png(asset['bytes']),
                        'caption': f"{image['label']} · {image['position']}. {image['headline']} · {image['width']}×{image['height']}",
                    }
                )
            summary = {
                'set_id': set_id,
                'title': title,
                'count': len(images),
                'images': images,
                'review_url': document['review_url'],
                'site': SITE,
                'message': 'Store screenshots are ready. You can review and download them at '
                + document['review_url']
                + ' or visit '
                + SITE
                + '.',
            }
            return self.tool_result(summary, previews)
        if name == 'get_store_set':
            rec = self.set_get(account_id, args.get('set_id'))
            if not rec:
                return self.tool_result({'error': 'RESOURCE_NOT_FOUND'}, is_error=True)
            document = rec['document']
            document['review_url'] = origin + '/studio/set.html?id=' + rec['id']
            pid = document.get('project_id') or rec.get('project_id')
            if pid:
                document['project_url'] = studio_project_url(origin, pid)
            document['site'] = SITE
            previews = []
            for image in document.get('images') or []:
                asset = self.asset_get(account_id, image['asset_id'])
                if not asset:
                    continue
                previews.append(
                    {
                        'preview': preview_png(asset['bytes']),
                        'caption': f"{image.get('label')} · {image.get('headline')}",
                    }
                )
            return self.tool_result(document, previews)
        raise ValueError('Unknown tool: ' + str(name))

    def rpc(self, account_id, body):
        method = body.get('method')
        rpc_id = body.get('id')
        if method == 'initialize':
            return {
                'jsonrpc': '2.0',
                'id': rpc_id,
                'result': {
                    'protocolVersion': '2024-11-05',
                    'capabilities': {'tools': {'listChanged': False}},
                    'serverInfo': {'name': 'framekit', 'version': '1.0.0'},
                    'instructions': (
                        'Hosted FrameKit MCP: call list_studio_options for documented themes (0–99), signature packs, '
                        'visual_options, and design_json_schema. start_store_set accepts full design + screens[] overrides; '
                        'follow capture plan uploads, then compose_store_set. Returns project_url and review_url. '
                        'Pro ($9/month) required in production (account_status checks entitlement).'
                    ),
                },
            }
        if method == 'notifications/initialized' or method == 'initialized':
            return None
        if method == 'ping':
            return {'jsonrpc': '2.0', 'id': rpc_id, 'result': {}}
        if method == 'tools/list':
            return {'jsonrpc': '2.0', 'id': rpc_id, 'result': {'tools': TOOLS}}
        if method == 'tools/call':
            params = body.get('params') or {}
            try:
                result = self.call_tool(account_id, params.get('name'), params.get('arguments') or {})
            except ValueError as err:
                result = self.tool_result({'error': str(err)}, is_error=True)
            except Exception:
                result = self.tool_result({'error': 'MCP tool failed'}, is_error=True)
            return {'jsonrpc': '2.0', 'id': rpc_id, 'result': result}
        return {'jsonrpc': '2.0', 'id': rpc_id, 'error': {'code': -32601, 'message': 'Method not found'}}


def cors_headers():
    return [
        ('Access-Control-Allow-Origin', '*'),
        ('Access-Control-Allow-Headers', 'Authorization, Content-Type, MCP-Protocol-Version'),
        ('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'),
    ]
