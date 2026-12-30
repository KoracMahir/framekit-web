"""In-memory MCP persistence for local --local mode."""
import hashlib
import secrets
import time


class MemoryMcp:
    def __init__(self):
        self.tokens = {}
        self.assets = {}
        self.sets = {}
        self.projects = {}
        self.plans = {}

    def token_create(self, account_id):
        raw = 'fk_mcp_' + secrets.token_urlsafe(32)
        digest = hashlib.sha256(raw.encode()).hexdigest()
        rec = {
            'id': secrets.token_urlsafe(12),
            'account_id': account_id,
            'token_hash': digest,
            'prefix': raw[:14],
            'created_at': time.time(),
            'revoked_at': None,
        }
        self.tokens[digest] = rec
        return raw, rec

    def token_lookup(self, raw):
        digest = hashlib.sha256(raw.encode()).hexdigest()
        rec = self.tokens.get(digest)
        if not rec or rec.get('revoked_at'):
            return None
        rec['last_used_at'] = time.time()
        return rec

    def token_list(self, account_id):
        return [
            {'id': r['id'], 'prefix': r['prefix'], 'created_at': r['created_at']}
            for r in self.tokens.values()
            if r['account_id'] == account_id and not r.get('revoked_at')
        ]

    def token_revoke_all(self, account_id):
        now = time.time()
        for rec in self.tokens.values():
            if rec['account_id'] == account_id and not rec.get('revoked_at'):
                rec['revoked_at'] = now

    def asset_put(self, account_id, kind, mime, data, width=None, height=None):
        aid = secrets.token_urlsafe(16)
        self.assets[aid] = {
            'id': aid,
            'account_id': account_id,
            'kind': kind,
            'mime': mime,
            'bytes': data,
            'width': width,
            'height': height,
        }
        return aid

    def asset_get(self, account_id, asset_id):
        rec = self.assets.get(asset_id)
        if not rec or rec['account_id'] != account_id:
            return None
        return rec

    def set_put(self, account_id, title, document, project_id=None):
        sid = secrets.token_urlsafe(12)
        rec = {
            'id': sid,
            'account_id': account_id,
            'title': title,
            'document': document,
            'project_id': project_id,
            'created_at': time.time(),
        }
        self.sets[sid] = rec
        return rec

    def set_get(self, account_id, set_id):
        rec = self.sets.get(set_id)
        if not rec or rec['account_id'] != account_id:
            return None
        return rec

    def set_update_document(self, account_id, set_id, document):
        rec = self.set_get(account_id, set_id)
        if not rec:
            return None
        rec['document'] = document
        return rec

    def set_list(self, account_id):
        rows = [r for r in self.sets.values() if r['account_id'] == account_id]
        rows.sort(key=lambda r: r['created_at'], reverse=True)
        return rows[:40]

    def project_save(self, owner_id, project_id, title, document=None):
        self.projects[(owner_id, project_id)] = {
            'id': project_id,
            'title': title,
            'document': document,
            'head_revision': 1,
        }

    def project_list(self, owner_id):
        return [
            {'id': p['id'], 'title': p['title'], 'head_revision': p['head_revision']}
            for (oid, _), p in self.projects.items()
            if oid == owner_id
        ]

    def project_get(self, owner_id, project_id):
        return self.projects.get((owner_id, project_id))

    def mcp_plan_put(self, account_id, plan_id, document):
        self.plans[plan_id] = {
            'id': plan_id,
            'account_id': account_id,
            'document': document,
            'updated_at': time.time(),
        }
        return self.plans[plan_id]

    def mcp_plan_get(self, account_id, plan_id):
        rec = self.plans.get(plan_id)
        if not rec or rec['account_id'] != account_id:
            return None
        return rec

    def mcp_plan_save(self, account_id, plan_id, document):
        rec = self.mcp_plan_get(account_id, plan_id)
        if not rec:
            return None
        rec['document'] = document
        rec['updated_at'] = time.time()
        return rec
