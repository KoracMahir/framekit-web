"""Optional PostgreSQL persistence for production (sessions, accounts, settings, projects)."""
import json
import os
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

_SCHEMA = (Path(__file__).resolve().parent / 'infra' / 'coolify' / 'schema.sql').read_text()


def _utcnow():
    return datetime.now(timezone.utc)


class Store:
    def __init__(self, url):
        import psycopg
        self._connect = lambda: psycopg.connect(url, autocommit=True)

    @contextmanager
    def _cursor(self):
        with self._connect() as conn, conn.cursor() as cur:
            yield cur

    def migrate(self):
        with self._cursor() as cur:
            cur.execute(_SCHEMA)

    def upsert_account(self, identity):
        aid = identity['id']
        email = identity['email']
        subject = identity.get('supabase_subject') or aid
        now = _utcnow()
        with self._cursor() as cur:
            cur.execute(
                """
                INSERT INTO accounts (id, supabase_subject, email, last_login_at)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (id) DO UPDATE SET
                  email = EXCLUDED.email,
                  updated_at = now(),
                  last_login_at = EXCLUDED.last_login_at
                """,
                (aid, subject, email, now),
            )
            cur.execute(
                """
                INSERT INTO user_profiles (account_id) VALUES (%s)
                ON CONFLICT (account_id) DO NOTHING
                """,
                (aid,),
            )

    def session_get(self, sid):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT a.id, a.email FROM server_sessions s
                JOIN accounts a ON a.id = s.account_id
                WHERE s.sid = %s AND s.expires_at > now()
                """,
                (sid,),
            )
            row = cur.fetchone()
            if not row:
                return None
            return {'id': row[0], 'email': row[1]}

    def session_put(self, sid, identity, expires_at):
        with self._cursor() as cur:
            cur.execute('DELETE FROM server_sessions WHERE sid = %s', (sid,))
            cur.execute(
                """
                INSERT INTO server_sessions (sid, account_id, expires_at)
                VALUES (%s, %s, %s)
                """,
                (sid, identity['id'], datetime.fromtimestamp(expires_at, timezone.utc)),
            )

    def session_delete(self, sid):
        with self._cursor() as cur:
            cur.execute('DELETE FROM server_sessions WHERE sid = %s', (sid,))

    def session_purge_expired(self):
        with self._cursor() as cur:
            cur.execute('DELETE FROM server_sessions WHERE expires_at <= now()')
            cur.execute('DELETE FROM auth_otp_flows WHERE expires_at <= now()')

    def profile_by_email(self, email):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT p.locale, p.preferences FROM accounts a
                JOIN user_profiles p ON p.account_id = a.id
                WHERE lower(a.email) = lower(%s)
                """,
                (email,),
            )
            row = cur.fetchone()
            if not row:
                return None
            return {'locale': row[0] or 'en', 'preferences': row[1] or {}}

    def otp_put(self, nonce, email, code_hash, dest, expires_at, attempts=5, meta=None):
        meta_json = json.dumps(meta or {})
        with self._cursor() as cur:
            cur.execute('DELETE FROM auth_otp_flows WHERE email = %s', (email,))
            cur.execute(
                """
                INSERT INTO auth_otp_flows (nonce, email, code_hash, dest, attempts, expires_at, meta)
                VALUES (%s, %s, %s, %s, %s, %s, %s::jsonb)
                """,
                (nonce, email, code_hash, dest, attempts, expires_at, meta_json),
            )

    def otp_get(self, nonce):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT email, code_hash, dest, attempts, expires_at, meta FROM auth_otp_flows
                WHERE nonce = %s AND expires_at > now()
                """,
                (nonce,),
            )
            row = cur.fetchone()
            if not row:
                return None
            return {
                'email': row[0],
                'code_hash': row[1],
                'dest': row[2],
                'attempts': row[3],
                'expires_at': row[4],
                'meta': row[5] if len(row) > 5 and row[5] else {},
            }

    def otp_delete(self, nonce):
        with self._cursor() as cur:
            cur.execute('DELETE FROM auth_otp_flows WHERE nonce = %s', (nonce,))

    def otp_set_attempts(self, nonce, attempts):
        with self._cursor() as cur:
            cur.execute(
                'UPDATE auth_otp_flows SET attempts = %s WHERE nonce = %s',
                (attempts, nonce),
            )

    def public_settings(self):
        with self._cursor() as cur:
            cur.execute(
                'SELECT key, value FROM app_settings WHERE is_public = true ORDER BY key'
            )
            return {k: v for k, v in cur.fetchall()}

    def profile_get(self, account_id):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT a.email, p.display_name, p.locale, p.preferences
                FROM accounts a
                LEFT JOIN user_profiles p ON p.account_id = a.id
                WHERE a.id = %s
                """,
                (account_id,),
            )
            row = cur.fetchone()
            if not row:
                return None
            return {
                'id': account_id,
                'email': row[0],
                'display_name': row[1],
                'locale': row[2] or 'en',
                'preferences': row[3] or {},
            }

    def profile_patch(self, account_id, display_name=None, locale=None, preferences=None):
        with self._cursor() as cur:
            if display_name is not None:
                cur.execute(
                    'UPDATE user_profiles SET display_name = %s, updated_at = now() WHERE account_id = %s',
                    (display_name, account_id),
                )
            if locale is not None:
                cur.execute(
                    'UPDATE user_profiles SET locale = %s, updated_at = now() WHERE account_id = %s',
                    (locale, account_id),
                )
            if preferences is not None:
                cur.execute(
                    'UPDATE user_profiles SET preferences = %s::jsonb, updated_at = now() WHERE account_id = %s',
                    (json.dumps(preferences), account_id),
                )

    def projects_list(self, owner_id):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT id, title, head_revision, updated_at
                FROM projects
                WHERE owner_id = %s AND archived_at IS NULL
                ORDER BY updated_at DESC
                """,
                (owner_id,),
            )
            return [
                {
                    'id': r[0],
                    'title': r[1],
                    'head_revision': r[2],
                    'updated_at': r[3].isoformat() if r[3] else None,
                }
                for r in cur.fetchall()
            ]

    def project_save(self, owner_id, project_id, title, document=None, revision=None):
        with self._cursor() as cur:
            cur.execute(
                'SELECT 1 FROM projects WHERE id = %s AND owner_id = %s',
                (project_id, owner_id),
            )
            if cur.fetchone():
                sets, vals = ['title = %s'], [title]
                if document is not None:
                    sets.append('document = %s::jsonb')
                    vals.append(json.dumps(document))
                if revision is not None:
                    sets.append('head_revision = %s')
                    vals.append(revision)
                sets.append('updated_at = now()')
                vals.extend([project_id, owner_id])
                cur.execute(
                    f"UPDATE projects SET {', '.join(sets)} WHERE id = %s AND owner_id = %s",
                    vals,
                )
            else:
                cur.execute(
                    """
                    INSERT INTO projects (id, owner_id, title, document, head_revision)
                    VALUES (%s, %s, %s, %s::jsonb, %s)
                    """,
                    (
                        project_id,
                        owner_id,
                        title,
                        json.dumps(document) if document is not None else None,
                        revision or 0,
                    ),
                )

    def project_get(self, owner_id, project_id):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT title, head_revision, document, updated_at
                FROM projects WHERE id = %s AND owner_id = %s AND archived_at IS NULL
                """,
                (project_id, owner_id),
            )
            row = cur.fetchone()
            if not row:
                return None
            return {
                'id': project_id,
                'title': row[0],
                'head_revision': row[1],
                'document': row[2],
                'updated_at': row[3].isoformat() if row[3] else None,
            }

    def account_id_for_email(self, email):
        with self._cursor() as cur:
            cur.execute('SELECT id FROM accounts WHERE lower(email) = lower(%s)', (email,))
            row = cur.fetchone()
            return row[0] if row else None

    def billing_status(self, account_id):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT plan, active, current_period_end, creem_subscription_id
                FROM billing_entitlements WHERE account_id = %s
                """,
                (account_id,),
            )
            row = cur.fetchone()
            if not row or not row[1]:
                return {'plan': 'free', 'pro': False, 'active': False}
            end = row[2]
            return {
                'plan': row[0] or 'pro',
                'pro': True,
                'active': True,
                'current_period_end': end.isoformat() if end else None,
                'subscription_id': row[3],
            }

    def billing_upsert_pro(
        self,
        account_id,
        *,
        subscription_id,
        customer_id=None,
        product_id=None,
        period_end=None,
    ):
        with self._cursor() as cur:
            cur.execute(
                """
                INSERT INTO billing_entitlements (
                  account_id, plan, active, creem_subscription_id,
                  creem_customer_id, creem_product_id, current_period_end, updated_at
                ) VALUES (%s, 'pro', true, %s, %s, %s, %s, now())
                ON CONFLICT (account_id) DO UPDATE SET
                  plan = 'pro',
                  active = true,
                  creem_subscription_id = EXCLUDED.creem_subscription_id,
                  creem_customer_id = COALESCE(EXCLUDED.creem_customer_id, billing_entitlements.creem_customer_id),
                  creem_product_id = COALESCE(EXCLUDED.creem_product_id, billing_entitlements.creem_product_id),
                  current_period_end = COALESCE(EXCLUDED.current_period_end, billing_entitlements.current_period_end),
                  updated_at = now()
                """,
                (account_id, subscription_id, customer_id, product_id, period_end),
            )

    def billing_revoke(self, account_id):
        with self._cursor() as cur:
            cur.execute(
                """
                INSERT INTO billing_entitlements (account_id, plan, active, updated_at)
                VALUES (%s, 'free', false, now())
                ON CONFLICT (account_id) DO UPDATE SET
                  plan = 'free',
                  active = false,
                  updated_at = now()
                """,
                (account_id,),
            )

    def billing_event_seen(self, event_id):
        with self._cursor() as cur:
            cur.execute('SELECT 1 FROM billing_webhook_events WHERE event_id = %s', (event_id,))
            return cur.fetchone() is not None

    def billing_event_mark(self, event_id, event_type):
        with self._cursor() as cur:
            cur.execute(
                """
                INSERT INTO billing_webhook_events (event_id, event_type)
                VALUES (%s, %s) ON CONFLICT (event_id) DO NOTHING
                """,
                (event_id, event_type),
            )


    def mcp_token_create(self, account_id):
        import hashlib
        import secrets

        raw = 'fk_mcp_' + secrets.token_urlsafe(32)
        digest = hashlib.sha256(raw.encode()).hexdigest()
        tid = secrets.token_urlsafe(12)
        prefix = raw[:14]
        with self._cursor() as cur:
            cur.execute(
                'UPDATE mcp_tokens SET revoked_at = now() WHERE account_id = %s AND revoked_at IS NULL',
                (account_id,),
            )
            cur.execute(
                """
                INSERT INTO mcp_tokens (id, account_id, token_hash, prefix)
                VALUES (%s, %s, %s, %s)
                """,
                (tid, account_id, digest, prefix),
            )
        return raw, {'id': tid, 'prefix': prefix}

    def mcp_token_lookup(self, raw):
        import hashlib

        digest = hashlib.sha256(raw.encode()).hexdigest()
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT id, account_id, prefix FROM mcp_tokens
                WHERE token_hash = %s AND revoked_at IS NULL
                """,
                (digest,),
            )
            row = cur.fetchone()
            if not row:
                return None
            cur.execute('UPDATE mcp_tokens SET last_used_at = now() WHERE id = %s', (row[0],))
            return {'id': row[0], 'account_id': row[1], 'prefix': row[2]}

    def mcp_token_list(self, account_id):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT id, prefix, created_at FROM mcp_tokens
                WHERE account_id = %s AND revoked_at IS NULL
                ORDER BY created_at DESC
                """,
                (account_id,),
            )
            return [
                {'id': r[0], 'prefix': r[1], 'created_at': r[2].isoformat() if r[2] else None}
                for r in cur.fetchall()
            ]

    def mcp_token_revoke_all(self, account_id):
        with self._cursor() as cur:
            cur.execute(
                'UPDATE mcp_tokens SET revoked_at = now() WHERE account_id = %s AND revoked_at IS NULL',
                (account_id,),
            )

    def mcp_asset_put(self, account_id, kind, mime, data, width=None, height=None):
        import secrets

        aid = secrets.token_urlsafe(16)
        with self._cursor() as cur:
            cur.execute(
                """
                INSERT INTO mcp_assets (id, account_id, kind, mime, width, height, bytes)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                """,
                (aid, account_id, kind, mime, width, height, data),
            )
        return aid

    def mcp_asset_get(self, account_id, asset_id):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT id, kind, mime, width, height, bytes
                FROM mcp_assets WHERE id = %s AND account_id = %s
                """,
                (asset_id, account_id),
            )
            row = cur.fetchone()
            if not row:
                return None
            return {
                'id': row[0],
                'kind': row[1],
                'mime': row[2],
                'width': row[3],
                'height': row[4],
                'bytes': bytes(row[5]),
            }

    def mcp_set_put(self, account_id, title, document, project_id=None):
        import secrets

        sid = secrets.token_urlsafe(12)
        with self._cursor() as cur:
            cur.execute(
                """
                INSERT INTO mcp_sets (id, account_id, project_id, title, document)
                VALUES (%s, %s, %s, %s, %s::jsonb)
                """,
                (sid, account_id, project_id, title, json.dumps(document)),
            )
        return {'id': sid, 'title': title, 'document': document, 'project_id': project_id}

    def mcp_set_get(self, account_id, set_id):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT id, title, document, project_id, created_at
                FROM mcp_sets WHERE id = %s AND account_id = %s
                """,
                (set_id, account_id),
            )
            row = cur.fetchone()
            if not row:
                return None
            return {
                'id': row[0],
                'title': row[1],
                'document': row[2],
                'project_id': row[3],
                'created_at': row[4].isoformat() if row[4] else None,
            }

    def mcp_set_update_document(self, account_id, set_id, document):
        with self._cursor() as cur:
            cur.execute(
                """
                UPDATE mcp_sets SET document = %s::jsonb
                WHERE id = %s AND account_id = %s
                """,
                (json.dumps(document), set_id, account_id),
            )
            if cur.rowcount < 1:
                return None
        return self.mcp_set_get(account_id, set_id)

    def mcp_set_list(self, account_id):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT id, title, project_id, created_at
                FROM mcp_sets WHERE account_id = %s
                ORDER BY created_at DESC LIMIT 40
                """,
                (account_id,),
            )
            return [
                {
                    'id': r[0],
                    'title': r[1],
                    'project_id': r[2],
                    'created_at': r[3].isoformat() if r[3] else None,
                }
                for r in cur.fetchall()
            ]

    def mcp_plan_put(self, account_id, plan_id, document):
        with self._cursor() as cur:
            cur.execute(
                """
                INSERT INTO mcp_plans (id, account_id, document)
                VALUES (%s, %s, %s::jsonb)
                ON CONFLICT (id) DO UPDATE SET document = EXCLUDED.document, updated_at = now()
                """,
                (plan_id, account_id, json.dumps(document)),
            )
        return {'id': plan_id, 'account_id': account_id, 'document': document}

    def mcp_plan_get(self, account_id, plan_id):
        with self._cursor() as cur:
            cur.execute(
                'SELECT document FROM mcp_plans WHERE id = %s AND account_id = %s',
                (plan_id, account_id),
            )
            row = cur.fetchone()
            if not row:
                return None
            doc = row[0]
            return {'id': plan_id, 'account_id': account_id, 'document': doc}

    def mcp_plan_save(self, account_id, plan_id, document):
        with self._cursor() as cur:
            cur.execute(
                """
                UPDATE mcp_plans SET document = %s::jsonb, updated_at = now()
                WHERE id = %s AND account_id = %s
                """,
                (json.dumps(document), plan_id, account_id),
            )
            if cur.rowcount < 1:
                return None
        return {'id': plan_id, 'account_id': account_id, 'document': document}

    def admin_session_get(self, sid):
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT admin_email FROM admin_sessions
                WHERE sid = %s AND expires_at > now()
                """,
                (sid,),
            )
            row = cur.fetchone()
            if not row:
                return None
            return {'email': row[0]}

    def admin_session_put(self, sid, admin_email, expires_at):
        with self._cursor() as cur:
            cur.execute('DELETE FROM admin_sessions WHERE sid = %s', (sid,))
            cur.execute(
                """
                INSERT INTO admin_sessions (sid, admin_email, expires_at)
                VALUES (%s, %s, %s)
                """,
                (sid, admin_email, datetime.fromtimestamp(expires_at, timezone.utc)),
            )

    def admin_session_delete(self, sid):
        with self._cursor() as cur:
            cur.execute('DELETE FROM admin_sessions WHERE sid = %s', (sid,))

    def admin_session_purge_expired(self):
        with self._cursor() as cur:
            cur.execute('DELETE FROM admin_sessions WHERE expires_at <= now()')

    def admin_stats(self):
        with self._cursor() as cur:
            cur.execute('SELECT count(*)::int FROM accounts')
            total_accounts = cur.fetchone()[0]
            cur.execute(
                """
                SELECT count(*)::int FROM accounts
                WHERE last_login_at IS NOT NULL AND last_login_at > now() - interval '7 days'
                """
            )
            logins_7d = cur.fetchone()[0]
            cur.execute(
                'SELECT count(*)::int FROM server_sessions WHERE expires_at > now()'
            )
            active_sessions = cur.fetchone()[0]
            cur.execute(
                'SELECT count(*)::int FROM billing_entitlements WHERE active = true'
            )
            pro_active = cur.fetchone()[0]
            cur.execute('SELECT count(*)::int FROM projects WHERE archived_at IS NULL')
            active_projects = cur.fetchone()[0]
            cur.execute(
                """
                SELECT count(*)::int FROM auth_otp_flows WHERE expires_at > now()
                """
            )
            otp_pending = cur.fetchone()[0]
        return {
            'total_accounts': total_accounts,
            'logins_last_7_days': logins_7d,
            'active_sessions': active_sessions,
            'pro_subscribers': pro_active,
            'active_projects': active_projects,
            'otp_flows_pending': otp_pending,
        }

    def admin_users_recent(self, limit=50):
        limit = max(1, min(int(limit), 200))
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT a.email, a.created_at, a.last_login_at,
                       coalesce(p.locale, 'en'),
                       coalesce(b.plan, 'free'), coalesce(b.active, false)
                FROM accounts a
                LEFT JOIN user_profiles p ON p.account_id = a.id
                LEFT JOIN billing_entitlements b ON b.account_id = a.id
                ORDER BY a.created_at DESC
                LIMIT %s
                """,
                (limit,),
            )
            rows = cur.fetchall()
        out = []
        for row in rows:
            out.append(
                {
                    'email': row[0],
                    'created_at': row[1].isoformat() if row[1] else None,
                    'last_login_at': row[2].isoformat() if row[2] else None,
                    'locale': row[3],
                    'plan': row[4],
                    'pro_active': bool(row[5]),
                }
            )
        return out

    def admin_activity_recent(self, limit=40):
        limit = max(1, min(int(limit), 100))
        events = []
        with self._cursor() as cur:
            cur.execute(
                """
                SELECT event_type, received_at FROM billing_webhook_events
                ORDER BY received_at DESC LIMIT %s
                """,
                (limit,),
            )
            for row in cur.fetchall():
                events.append(
                    {
                        'kind': 'billing_webhook',
                        'detail': row[0],
                        'at': row[1].isoformat() if row[1] else None,
                    }
                )
            cur.execute(
                """
                SELECT a.email, s.created_at FROM server_sessions s
                JOIN accounts a ON a.id = s.account_id
                WHERE s.expires_at > now()
                ORDER BY s.created_at DESC LIMIT %s
                """,
                (min(limit, 25),),
            )
            for row in cur.fetchall():
                events.append(
                    {
                        'kind': 'session_started',
                        'detail': row[0],
                        'at': row[1].isoformat() if row[1] else None,
                    }
                )
        events.sort(key=lambda x: x.get('at') or '', reverse=True)
        return events[:limit]


def open_store():
    url = os.getenv('DATABASE_URL', '').strip()
    if not url:
        return None
    store = Store(url)
    try:
        store.migrate()
    except Exception as exc:
        raise OSError('database unavailable') from exc
    return store