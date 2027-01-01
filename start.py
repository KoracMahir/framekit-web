"""FrameKit WSGI application. Local preview: python3 start.py --local"""
import base64, hashlib, json, mimetypes, os, re, secrets, sys, time
from datetime import datetime, timezone
from http.cookies import SimpleCookie, CookieError
from pathlib import Path
from threading import RLock
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import Request, urlopen

from wsgiref.simple_server import make_server, WSGIRequestHandler
from socketserver import ThreadingMixIn
from wsgiref.simple_server import WSGIServer

ROOT = Path(__file__).resolve().parent
HOME = '/studio/index.html'
UMAMI = b'<script defer src="https://analytics.codeloop.ba/script.js" data-website-id="892a97ca-74e4-4925-9d00-d12948f2de51"></script>'
def with_analytics(content, query=''):
    if UMAMI in content or 'sample=1' in query:
        return content
    if b'</head>' in content:
        return content.replace(b'</head>', UMAMI + b'</head>', 1)
    if b'<body' in content:
        return content.replace(b'<body', UMAMI + b'<body', 1)
    if b'</body>' in content:
        return content.replace(b'</body>', UMAMI + b'</body>', 1)
    return content + UMAMI
def target(s):
    if s in ('/README.md','/AI-RULES.md','/STATUS.md','/V4.md','/FrameKit-UI-112.md') and (ROOT/s[1:]).is_file():return s
    if not re.fullmatch(r'/(?:studio/|system/|wireframes/)?[a-z0-9-]*(?:\.html)?(?:\?[a-zA-Z0-9.%&_=+~-]{0,1000})?(?:#[a-z0-9/-]{1,80})?',s):
        return HOME
    path=s.split('#')[0].split('?')[0]
    if path.endswith('/'):path+='index.html'
    return s if path!='/' and path.endswith('.html') and (ROOT/path[1:]).is_file() else HOME

METHODS = {'/account/'+name:'POST' for name in ('send','verify','google','logout')}
METHODS.update({'/account/session':'GET, HEAD','/account/callback':'GET'})
ADMIN_METHODS = {'/admin/login':'POST', '/admin/logout':'POST', '/admin/session':'GET, HEAD'}


def _json_body_ok(obj):
    if not isinstance(obj, dict):
        return False
    for key, val in obj.items():
        if key == 'resend' and isinstance(val, bool):
            continue
        if not isinstance(val, str):
            return False
    return True


class Gateway:
    def __init__(self,origin,local=False,deliver=None):
        self.origin=origin.rstrip('/')
        self.local=local
        self.deliver=deliver or (lambda email,code:print('LOCAL ONLY',email,code,flush=True))
        self.host=urlsplit(self.origin).netloc
        self.api=os.getenv('SUPABASE_URL','').rstrip('/')
        self.key=os.getenv('SUPABASE_PUBLISHABLE_KEY','') or os.getenv('SUPABASE_ANON_KEY','')
        self.pg_auth=False
        if local:
            if not re.fullmatch(r'http://127\.0\.0\.1:\d+',self.origin):raise ValueError('Local mode requires loopback')
        elif not re.fullmatch(r'https://[a-z0-9.-]+(?::\d+)?',self.origin):
            raise RuntimeError('Set FRAMEKIT_ORIGIN=https://your.domain For development use python3 start.py --local')
        elif os.getenv('DATABASE_URL','').strip():
            from store import open_store
            self.store=open_store()
            if not self.store:
                raise RuntimeError('DATABASE_URL is set but PostgreSQL is not reachable.')
            self.pg_auth=True
        elif self.api and self.key and re.fullmatch(r'https://[a-z0-9.-]+',self.api):
            self.pg_auth=False
        else:
            raise RuntimeError('Set DATABASE_URL for production auth, or use python3 start.py --local')
        self.cookie='fkLocal' if local else '__Host-fk'
        self.db={}
        self.lock=RLock()
        if local:
            self.store=None
        elif not self.pg_auth:
            self.store=None
        from mcp_memory import MemoryMcp
        self.mcp_memory=MemoryMcp()
        self._admin_ttl = 7200

    def _admin_user(self, sid, now):
        if not sid:
            return None
        if self.store:
            self.store.admin_session_purge_expired()
            return self.store.admin_session_get(sid)
        entry = self.db.get(('admin_session', sid))
        return entry[1] if entry and entry[0] > now else None

    def _admin_disabled(self):
        from admin_auth import admin_enabled
        return not admin_enabled()

    def _accept_lang(self, header):
        if not header:
            return None
        return header.split(',')[0].split(';')[0].strip() or None

    def _mail_prefs(self, email, obj, accept_lang):
        from mail_templates import normalize_lang, normalize_style

        lang = (obj.get('locale') or '').strip() or None
        style = (obj.get('email_style') or obj.get('emailStyle') or '').strip() or None
        if self.store:
            prof = self.store.profile_by_email(email)
            if prof:
                if not lang:
                    lang = prof.get('locale')
                prefs = prof.get('preferences') or {}
                if not style:
                    style = prefs.get('emailStyle') or prefs.get('email_style')
        if not lang:
            lang = self._accept_lang(accept_lang)
        return normalize_lang(lang), normalize_style(style)

    def _session_user(self,sid,now):
        if not sid:return None
        if self.store:
            self.store.session_purge_expired()
            return self.store.session_get(sid)
        entry=self.db.get(('session',sid))
        return entry[1] if entry and entry[0]>now else None

    def provider(self,path,payload):
        req=Request(self.api+'/auth/v1/'+path,json.dumps(payload).encode(),{'apikey':self.key,'Content-Type':'application/json'})
        with urlopen(req,timeout=10) as r:return json.load(r)

    @staticmethod
    def _parse_creem_time(val):
        if val is None or val == '':
            return None
        if isinstance(val, (int, float)):
            sec = val / 1000 if val > 1e12 else val
            return datetime.fromtimestamp(sec, timezone.utc)
        text = str(val).replace('Z', '+00:00')
        return datetime.fromisoformat(text)

    def _billing_account_id(self, obj):
        if not isinstance(obj, dict):
            return None
        meta = obj.get('metadata') or {}
        aid = meta.get('account_id') or meta.get('referenceId')
        if aid:
            return aid
        cust = obj.get('customer') or {}
        email = cust.get('email')
        if email and self.store:
            return self.store.account_id_for_email(email)
        return None

    def _apply_creem_event(self, event):
        import creem

        if not self.store or not creem.configured():
            return
        eid = event.get('id')
        et = event.get('eventType') or ''
        if not eid or self.store.billing_event_seen(eid):
            return
        obj = event.get('object') or {}
        grant = et in ('subscription.paid', 'subscription.active')
        revoke = et in ('subscription.canceled', 'subscription.expired', 'subscription.unpaid')
        if grant:
            aid = self._billing_account_id(obj)
            if aid:
                prod = obj.get('product') or {}
                cust = obj.get('customer') or {}
                self.store.billing_upsert_pro(
                    aid,
                    subscription_id=obj.get('id'),
                    customer_id=cust.get('id'),
                    product_id=prod.get('id'),
                    period_end=self._parse_creem_time(obj.get('current_period_end_date')),
                )
                if et == 'subscription.paid':
                    prof = self.store.profile_get(aid)
                    if prof and prof.get('email'):
                        prefs = prof.get('preferences') or {}
                        lang = prof.get('locale') or 'en'
                        style = prefs.get('emailStyle') or prefs.get('email_style') or 'studio'
                        try:
                            from mail import send_transactional

                            send_transactional(
                                prof['email'],
                                'active',
                                lang=lang,
                                style=style,
                                plan='Pro',
                                action_url=self.origin + '/studio/index.html',
                            )
                        except Exception as err:
                            print('billing active email failed:', type(err).__name__, str(err)[:200], flush=True)
        elif revoke:
            aid = self._billing_account_id(obj)
            if aid:
                self.store.billing_revoke(aid)
        self.store.billing_event_mark(eid, et)

    def _creem_webhook(self, e, reply, failure):
        import creem

        if not self.store:
            return failure('503 Service Unavailable', 'Database is not configured.')
        if not os.getenv('CREEM_WEBHOOK_SECRET', '').strip():
            return failure('503 Service Unavailable', 'Webhooks are not configured.')
        try:
            length = int(e.get('CONTENT_LENGTH') or 0)
            if not 0 < length <= 262144:
                raise ValueError()
            raw = e['wsgi.input'].read(length)
        except ValueError:
            return failure('400 Bad Request', 'Invalid request.')
        sig = e.get('HTTP_CREEM_SIGNATURE', '')
        if not creem.verify_webhook(raw, sig):
            return failure('401 Unauthorized', 'Invalid signature.')
        try:
            event = json.loads(raw)
        except json.JSONDecodeError:
            return failure('400 Bad Request', 'Invalid JSON.')
        try:
            self._apply_creem_event(event)
        except Exception as err:
            print('creem webhook failed:', type(err).__name__, str(err)[:240], flush=True)
            return failure('500 Internal Server Error', 'Webhook handler failed.')
        return reply(json.dumps({'ok': True}), mime='application/json')

    def __call__(self,e,start_response):
        path=e['PATH_INFO']
        query=e.get('QUERY_STRING','')
        method=e['REQUEST_METHOD']
        now=int(time.time())
        cookies=SimpleCookie()
        try:cookies.load(e.get('HTTP_COOKIE',''))
        except CookieError:pass
        def token(suffix=''):
            c=cookies.get(self.cookie+suffix)
            return c.value if c else ''
        headers=[('Cache-Control','private, no-store'),('X-Content-Type-Options','nosniff'),('Referrer-Policy','no-referrer'),('X-Frame-Options','SAMEORIGIN'),('Content-Security-Policy',"frame-ancestors 'self'; base-uri 'none'; object-src 'none'")]
        def cookie(suffix,value,ttl):
            headers.append(('Set-Cookie',self.cookie+suffix+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+str(ttl)+('' if self.local else '; Secure')))
        def reply(body='',status='200 OK',mime='text/plain; charset=utf-8'):
            data=body if isinstance(body,bytes) else body.encode()
            start_response(status,headers+[('Content-Type',mime),('Content-Length',str(len(data)))])
            return [data if method!='HEAD' else b'']
        def redirect(url):
            headers.append(('Location',url))
            return reply('','303 See Other')
        def api(**obj):return reply(json.dumps(obj),mime='application/json')
        def failure(status,message):
            if path in METHODS or path in ADMIN_METHODS or method=='POST' or path.startswith('/account/') and '.' not in path or path.startswith('/api/') or path.startswith('/admin/') and '.' not in path:
                return reply(json.dumps(dict(error=message)),status,'application/json')
            if status.startswith('404') and 'text/html' in e.get('HTTP_ACCEPT',''):
                return reply('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · FrameKit</title><style>body{margin:12vh 8vw;font:18px system-ui;background:#faf9f5;color:#171c1b}a{display:inline-block;padding:14px 18px;border-radius:12px;background:#156551;color:white;text-decoration:none}</style><strong>FrameKit / 404</strong><h1>Page not found</h1><p>Check the address or return to your workspace.</p><a href="/">Home</a> <a href="/studio/">Open Studio</a></html>',status,'text/html; charset=utf-8')
            return reply(message,status)
        if e.get('HTTP_HOST')!=self.host:return reply('Invalid host','400 Bad Request')
        user=self._session_user(token(),now)
        admin_user=self._admin_user(token('-admin'),now)
        mcp_reply=self._mcp_routes(e,path,method,user,headers,reply,failure,api)
        if mcp_reply is not None:return mcp_reply
        if path in ('/api/webhooks/creem','/webhooks/creem') and method=='POST':
            return self._creem_webhook(e,reply,failure)
        if path=='/api/billing/status' and method in ('GET','HEAD'):
            if not user:return failure('401 Unauthorized','Sign in required.')
            if not self.store:return api(plan='free',pro=False,active=False,billing_ready=False)
            import creem
            st=self.store.billing_status(user['id'])
            st['billing_ready']=bool(creem.billing_ui_ready())
            return api(**st)
        if path=='/api/billing/checkout' and method=='POST':
            if not user:return failure('401 Unauthorized','Sign in required.')
            if not self.store:return failure('503 Service Unavailable','Billing storage is not configured.')
            if e.get('HTTP_ORIGIN')!=self.origin or e.get('CONTENT_TYPE','').split(';')[0].strip().lower()!='application/json':
                return failure('403 Forbidden','Request rejected.')
            try:
                length=int(e.get('CONTENT_LENGTH') or 0)
                if not 0<length<=4096:raise ValueError()
                body=json.loads(e['wsgi.input'].read(length))
                if not isinstance(body,dict):raise ValueError()
            except (ValueError,RecursionError):
                return failure('400 Bad Request','Invalid request.')
            import creem
            profile=self.store.profile_get(user['id'])
            if not profile or not profile.get('email'):
                return failure('400 Bad Request','Account email is missing.')
            try:
                product_id=creem.product_id_for_interval(body.get('interval','monthly'))
                success=body.get('return_url') or (self.origin+'/studio/index.html?billing=success')
                if not success.startswith(self.origin+'/'):success=self.origin+'/studio/index.html?billing=success'
                if creem.configured():
                    url=creem.create_checkout(
                        product_id=product_id,
                        success_url=success,
                        customer_email=profile['email'],
                        metadata={'account_id':user['id'],'referenceId':user['id']},
                    )
                else:
                    url=creem.product_checkout_url(product_id)
            except OSError as err:
                print('billing checkout failed:', str(err)[:240], flush=True)
                return api(error='Could not start checkout. Try again later.')
            return api(checkout_url=url,hosted=not creem.configured())
        if path=='/api/site-config' and method in ('GET','HEAD'):
            cfg=self.store.public_settings() if self.store else {}
            return api(settings=cfg)
        if path=='/api/me' and method in ('GET','HEAD'):
            if not user:return failure('401 Unauthorized','Sign in required.')
            profile=self.store.profile_get(user['id']) if self.store else user
            return api(user=profile)
        if path=='/api/me' and method=='PATCH':
            if not user:return failure('401 Unauthorized','Sign in required.')
            if not self.store:return failure('503 Service Unavailable','Profile storage is not configured.')
            if e.get('CONTENT_TYPE','').split(';')[0].strip().lower()!='application/json':return failure('400 Bad Request','Invalid request.')
            try:
                length=int(e.get('CONTENT_LENGTH') or 0)
                if not 0<length<=4096:raise ValueError()
                body=json.loads(e['wsgi.input'].read(length))
                if not isinstance(body,dict):raise ValueError()
            except (ValueError,RecursionError):return failure('400 Bad Request','Invalid request.')
            self.store.profile_patch(user['id'],body.get('display_name'),body.get('locale'),body.get('preferences'))
            return api(user=self.store.profile_get(user['id']))
        if path=='/api/projects' and method=='GET':
            if not user:return failure('401 Unauthorized','Sign in required.')
            if not self.store:return api(projects=[])
            return api(projects=self.store.projects_list(user['id']))
        if path=='/api/projects' and method=='POST':
            if not user:return failure('401 Unauthorized','Sign in required.')
            if not self.store:return failure('503 Service Unavailable','Project storage is not configured.')
            if e.get('HTTP_ORIGIN')!=self.origin or e.get('CONTENT_TYPE','').split(';')[0].strip().lower()!='application/json':return failure('403 Forbidden','Request rejected.')
            try:
                length=int(e.get('CONTENT_LENGTH') or 0)
                if not 0<length<=65536:raise ValueError()
                body=json.loads(e['wsgi.input'].read(length))
                if not isinstance(body,dict):raise ValueError()
                title=str(body.get('title') or 'Untitled')[:200]
                pid=str(body.get('id') or secrets.token_urlsafe(16))[:64]
            except (ValueError,RecursionError):return failure('400 Bad Request','Invalid request.')
            self.store.project_save(user['id'],pid,title,body.get('document'),body.get('revision'))
            return api(project=self.store.project_get(user['id'],pid))
        if path.startswith('/api/projects/') and path.count('/')==3:
            pid=path.split('/')[-1]
            if method in ('GET','HEAD'):
                if not user:return failure('401 Unauthorized','Sign in required.')
                if not self.store:return failure('404 Not Found','Not found.')
                project=self.store.project_get(user['id'],pid)
                return api(project=project) if project else failure('404 Not Found','Not found.')
        if path.startswith('/api/admin/'):
            if self._admin_disabled():
                return failure('404 Not Found','Not found.')
            if not admin_user:
                return failure('401 Unauthorized','Administrator sign-in required.')
            if not self.store:
                return failure('503 Service Unavailable','Database not configured.')
            if path=='/api/admin/stats' and method in ('GET','HEAD'):
                return api(stats=self.store.admin_stats())
            if path=='/api/admin/users' and method in ('GET','HEAD'):
                qs=parse_qs(query)
                try:
                    lim=int(qs.get('limit',['50'])[0])
                except ValueError:
                    lim=50
                return api(users=self.store.admin_users_recent(lim))
            if path=='/api/admin/activity' and method in ('GET','HEAD'):
                qs=parse_qs(query)
                try:
                    lim=int(qs.get('limit',['40'])[0])
                except ValueError:
                    lim=40
                return api(activity=self.store.admin_activity_recent(lim))
            return failure('404 Not Found','Not found.')
        if path.startswith('/api/'):return failure('404 Not Found','Not found.')
        admin_allowed=ADMIN_METHODS.get(path)
        if admin_allowed:
            if self._admin_disabled():
                return failure('404 Not Found','Not found.')
            if method not in admin_allowed.split(', '):
                headers.append(('Allow',admin_allowed))
                return failure('405 Method Not Allowed','Method not allowed.')
            from admin_auth import admin_email_from_env, admin_password_hash_from_env, is_configured_admin_email, verify_password
            if path=='/admin/session':
                return api(admin=bool(admin_user), email=admin_user['email'] if admin_user else None)
            if path=='/admin/logout' and method=='POST':
                if e.get('HTTP_ORIGIN')!=self.origin or e.get('CONTENT_TYPE','').split(';')[0].strip().lower()!='application/json':
                    return failure('403 Forbidden','Request rejected.')
                sid=token('-admin')
                if self.store and sid:
                    self.store.admin_session_delete(sid)
                with self.lock:
                    self.db.pop(('admin_session',sid),None)
                cookie('-admin','',0)
                return api(ok=True)
            if path=='/admin/login' and method=='POST':
                if e.get('HTTP_ORIGIN')!=self.origin or e.get('CONTENT_TYPE','').split(';')[0].strip().lower()!='application/json':
                    return failure('403 Forbidden','Request rejected.')
                try:
                    length=int(e.get('CONTENT_LENGTH') or 0)
                    if not 0<length<=4096:raise ValueError()
                    obj=json.loads(e['wsgi.input'].read(length))
                    if not isinstance(obj,dict):raise ValueError()
                    email=str(obj.get('email') or '').strip().lower()
                    password=str(obj.get('password') or '')
                except (ValueError,RecursionError,json.JSONDecodeError):
                    return failure('400 Bad Request','Invalid request.')
                with self.lock:
                    ip_key=('admin_login',e.get('REMOTE_ADDR',''))
                    bucket=self.db.get(ip_key,(now+900,0))
                    if bucket[1]>=20:
                        return api(error='Too many sign-in attempts. Try again later.')
                    self.db[ip_key]=(bucket[0] if bucket[0]>now else now+900, bucket[1]+1)
                if not is_configured_admin_email(email):
                    return api(error='Invalid email or password.')
                if not verify_password(password,admin_password_hash_from_env()):
                    return api(error='Invalid email or password.')
                sid=secrets.token_urlsafe(32)
                expires=now+self._admin_ttl
                identity={'email':admin_email_from_env()}
                with self.lock:
                    old=token('-admin')
                    if old:
                        self.db.pop(('admin_session',old),None)
                    if self.store:
                        self.store.admin_session_delete(old)
                    if self.store:
                        self.store.admin_session_put(sid,identity['email'],expires)
                    else:
                        self.db[('admin_session',sid)]=(expires,identity)
                cookie('-admin',sid,self._admin_ttl)
                dest=obj.get('next') or '/admin/dashboard.html'
                if not dest.startswith('/admin/'):
                    dest='/admin/dashboard.html'
                return api(ok=True,next=dest)
            return failure('404 Not Found','Not found.')
        allowed=METHODS.get(path,'GET, HEAD')
        if method not in allowed.split(', '):
            headers.append(('Allow',allowed))
            return failure('405 Method Not Allowed','Method not allowed.')
        with self.lock:
            for key in [k for k,v in self.db.items() if v[0]<=now]:del self.db[key]
        if path=='/account/session':
            import creem
            billing={'ready':bool(self.pg_auth and creem.billing_ui_ready()),'pro':False,'plan':'free'}
            if user and self.store:
                st=self.store.billing_status(user['id'])
                billing['pro']=st.get('pro',False)
                billing['plan']=st.get('plan','free')
            from admin_auth import admin_enabled
            return api(user=user,local=self.local,google=not self.local and not self.pg_auth,
                       mail_ready=bool(self.pg_auth and os.getenv('RESEND_API_KEY','').strip()),
                       billing=billing,admin_enabled=admin_enabled())
        def finish(auth,dest,flow_meta=None):
            account=auth['user']
            if not isinstance(account,dict):raise ValueError()
            if not account.get('email_confirmed_at') or not account.get('id') or not account.get('email'):raise ValueError()
            subject=account['id']
            scope='local' if self.local else ('pg' if self.pg_auth else self.api)
            identity={'id':hashlib.sha256((scope+subject).encode()).hexdigest(),'email':account['email'],'supabase_subject':subject}
            ttl=min(3600,int(auth['expires_in']))
            if ttl<1:raise ValueError()
            sid=secrets.token_urlsafe(32)
            expires=now+ttl
            with self.lock:
                self.db.pop(('session',token()),None)
            if self.store:
                self.store.upsert_account(identity)
                if isinstance(flow_meta,dict) and flow_meta:
                    loc=flow_meta.get('locale')
                    style=flow_meta.get('email_style')
                    patch_locale=loc if loc else None
                    patch_prefs=None
                    if style:
                        prof=self.store.profile_get(identity['id']) or {}
                        patch_prefs={**(prof.get('preferences') or {}),'emailStyle':style}
                    if patch_locale or patch_prefs:
                        self.store.profile_patch(identity['id'],locale=patch_locale,preferences=patch_prefs)
                self.store.session_put(sid,identity,expires)
            else:
                with self.lock:self.db[('session',sid)]=(expires,identity)
            cookie('',sid,ttl)
            cookie('-flow','',0)
            return redirect(dest) if method=='GET' else api(next=dest)
        if path=='/account/callback':
            with self.lock:flow=self.db.pop(('google',token('-flow')),None)
            if flow and not self.local:
                try:
                    data=self.provider('token?grant_type=pkce',{'auth_code':parse_qs(query)['code'][0],'code_verifier':flow[1]})
                    return finish(data,flow[2])
                except (KeyError,ValueError,OSError,TypeError,OverflowError):pass
            return redirect('/account/index.html?'+urlencode({'error':'sso','next':flow[2] if flow else HOME}))
        if method=='POST':
            if e.get('HTTP_ORIGIN')!=self.origin or e.get('CONTENT_TYPE','').split(';')[0].strip().lower()!='application/json':return failure('403 Forbidden','Request rejected. Reload and try again.')
            try:
                length=int(e.get('CONTENT_LENGTH') or 0)
                if not 0<length<=4096:raise ValueError()
                obj=json.loads(e['wsgi.input'].read(length))
                if not _json_body_ok(obj):raise ValueError()
            except (ValueError,RecursionError):return failure('400 Bad Request','Invalid request.')
            if path=='/account/logout':
                sid=token()
                if self.store and sid:self.store.session_delete(sid)
                with self.lock:
                    self.db.pop(('session',sid),None)
                    for t in ('google','email'):self.db.pop((t,token('-flow')),None)
                cookie('','',0);cookie('-flow','',0)
                return api(ok=True)
            dest=target(obj.get('next',''))
            if path=='/account/google' and (self.local or self.pg_auth):
                return failure('503 Service Unavailable','Use an email code to sign in.')
            if path=='/account/google':
                verifier=secrets.token_urlsafe(48)
                challenge=base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip('=')
                nonce=secrets.token_urlsafe(32)
                with self.lock:self.db[('google',nonce)]=(now+600,verifier,dest)
                cookie('-flow',nonce,600)
                return api(next=self.api+'/auth/v1/authorize?'+urlencode(dict(provider='google',redirect_to=self.origin+'/account/callback',code_challenge=challenge,code_challenge_method='s256')))
            if path=='/account/send':
                email=obj.get('email','').strip().lower()
                if any(0xd800<=ord(c)<=0xdfff for c in email) or len(email)>254 or not re.fullmatch(r'[^\s@\x00-\x1f\x7f]+@[^\s@\x00-\x1f\x7f]+\.[^\s@\x00-\x1f\x7f]+',email):return api(error='Enter a valid email address.')
                from admin_auth import is_configured_admin_email
                if is_configured_admin_email(email):
                    return api(error='Use your administrator password on this page.',admin_password=True)
                with self.lock:
                    ip=('ip',e.get('REMOTE_ADDR',''))
                    count=self.db.get(ip,(now+600,0))
                    if count[1]>=60:return api(error='Too many requests. Try again later.')
                    if ('sent',email) in self.db:
                        delay=max(1,self.db[('sent',email)][0]-now)
                        return api(error=f'Please wait {delay} seconds before requesting another code.')
                    self.db[ip]=(count[0],count[1]+1)
                    self.db[('sent',email)]=(now+60,)
                code=f'{secrets.randbelow(1000000):06d}'
                try:
                    if self.local:
                        self.deliver(email,code)
                    elif self.pg_auth:
                        if not os.getenv('RESEND_API_KEY','').strip():
                            return api(error='Sign-in email is not configured on the server yet. Please try again later.')
                        from mail import send_login_code
                        resend=obj.get('resend') is True
                        lang,style=self._mail_prefs(email,obj,e.get('HTTP_ACCEPT_LANGUAGE',''))
                        send_login_code(email,code,resend=resend,lang=lang,style=style,minutes=10)
                        otp_meta={'locale':lang,'email_style':style}
                    else:
                        self.provider('otp',{'email':email,'create_user':True})
                        code=None
                except Exception as err:
                    print('account/send failed:', type(err).__name__, str(err)[:240], flush=True)
                    return api(error='Could not send a code. Please try again later.')
                nonce=secrets.token_urlsafe(32)
                try:
                    if self.pg_auth:
                        from datetime import datetime, timezone
                        exp=datetime.fromtimestamp(now+600,timezone.utc)
                        self.store.otp_put(nonce,email,hashlib.sha256(code.encode()).hexdigest(),dest,exp,meta=otp_meta if self.pg_auth else None)
                    else:
                        with self.lock:self.db[('email',nonce)]=(now+600,email,code,dest,5)
                except Exception as err:
                    print('account/send otp store failed:', type(err).__name__, str(err)[:240], flush=True)
                    return api(error='Could not send a code. Please try again later.')
                cookie('-flow',nonce,600)
                return api(sent=True)
            if path=='/account/verify':
                flow_nonce=token('-flow')
                if self.pg_auth:
                    flow=self.store.otp_get(flow_nonce)
                    if not flow:return api(error='Request a new code to continue.',restart=True)
                    code=obj.get('code','')
                    try:
                        if not re.fullmatch('[0-9]{6}',code):raise ValueError()
                        if not secrets.compare_digest(hashlib.sha256(code.encode()).hexdigest(),flow['code_hash']):
                            raise ValueError()
                        self.store.otp_delete(flow_nonce)
                        auth={'user':dict(email=flow['email'],id=flow['email'],email_confirmed_at=True),'expires_in':3600}
                        return finish(auth,flow['dest'],flow.get('meta'))
                    except (KeyError,OSError,ValueError,TypeError,OverflowError):
                        left=flow['attempts']-1
                        if left>0:
                            self.store.otp_set_attempts(flow_nonce,left)
                        else:
                            self.store.otp_delete(flow_nonce)
                        return api(error='Invalid or expired code.' if left>0 else 'Request a new code to continue.',restart=left<=0)
                key=('email',flow_nonce)
                with self.lock:flow=self.db.pop(key,None)
                if not flow:return api(error='Request a new code to continue.',restart=True)
                code=obj.get('code','')
                try:
                    if not re.fullmatch('[0-9]{6}',code):raise ValueError()
                    if self.local:
                        if not secrets.compare_digest(code,flow[2]):raise ValueError()
                        auth={'user':dict(email=flow[1],id=flow[1],email_confirmed_at=True),'expires_in':3600}
                    else:auth=self.provider('verify',dict(type='email',email=flow[1],token=code))
                    return finish(auth,flow[3])
                except (KeyError,OSError,ValueError,TypeError,OverflowError):
                    if flow[4]>1:
                        with self.lock:self.db[key]=(*flow[:4],flow[4]-1)
                    return api(error='Invalid or expired code.' if flow[4]>1 else 'Request a new code to continue.',restart=flow[4]<=1)
            return failure('404 Not Found','Page not found.')
        if path=='/robots.txt':
            return reply('User-agent: *\nAllow: /\nSitemap: '+self.origin+'/sitemap.xml\n')
        if path=='/sitemap.xml':
            urls=['/landing/index.html']+['/guides/'+p.name for p in sorted((ROOT/'guides').glob('*.html'))]
            return reply('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+self.origin+url+'</loc></url>' for url in urls)+'</urlset>',mime='application/xml')
        if path.endswith('/'):path+='index.html' 
        if not re.fullmatch('/[A-Za-z0-9_. /-]+',path) or any(part in ('','.','..') for part in path[1:].split('/')):return failure('404 Not Found','Page not found.')
        f=(ROOT/path[1:]).resolve()
        if ROOT not in f.parents or not f.is_file() or path not in ('/AI-RULES.md','/README.md','/STATUS.md','/V4.md','/FrameKit-UI-112.md') and f.suffix not in ('.html','.css','.js','.jpg','.png','.webp','.svg','.woff','.ttf','.txt','.json'):return failure('404 Not Found','Page not found.')
        admin_public=path.startswith('/admin/') and path in (
            '/admin/index.html','/admin/admin.css','/admin/admin.js',
        )
        if path.startswith('/admin/') or path.startswith('/api/admin/'):
            if self._admin_disabled():
                return failure('404 Not Found','Page not found.')
        if path.startswith('/admin/') and not admin_public and not admin_user:
            if f.suffix in ('.html',):
                return redirect('/admin/index.html')
            return failure('401 Unauthorized','Administrator sign-in required.')
        if path=='/admin/index.html' and admin_user:
            return redirect('/admin/dashboard.html')
        public=path=='/index.html' or path.startswith(('/account/','/landing/','/guides/','/assets/','/studio/brands/')) or path.startswith('/admin/') or (path.startswith('/studio/') and f.suffix in ('.ttf','.jpg','.png'))
        if not public and not user:
            if f.suffix in ('.html','.md'):return redirect('/account/index.html?'+urlencode({'next':target(path+('?'+query if query else ''))}))
            return reply('Sign in required','401 Unauthorized')
        if path=='/account/index.html' and user:return redirect(target(parse_qs(query).get('next',[HOME])[0]))
        content=f.read_bytes()
        if f.suffix=='.html':
            if path=='/landing/index.html' or path.startswith('/guides/'):
                url=self.origin+path
                social='<link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'">'
                for field,pattern in [('title',r'<title>(.*?)</title>'),('description',r'<meta name="description" content="([^"]+)">')]:
                    match=re.search(pattern,content.decode())
                    if match:social+='<meta property="og:'+field+'" content="'+match[1]+'">'
                artwork=re.search(rb'src="(?:../landing/)?media/(demo[0-9]+-[0-9].webp)"',content)
                if artwork:social+='<meta property="og:image" content="'+self.origin+'/landing/media/'+artwork[1].decode()+'">'
                content=content.replace(b'</head>',social.encode()+b'</head>',1)
            elif path=='/index.html':
                headers.append(('Link','<'+self.origin+'/landing/index.html>; rel="canonical"'))
            else:headers.append(('X-Robots-Tag','noindex'))
            content=with_analytics(content, query)
        if f.suffix=='.md':return reply(content)
        if f.suffix=='.html' and (ROOT/'hub.html').exists():
            content=content.replace(b'<html ',b'<html data-catalog="1" ',1)
        if f.suffix=='.html' and user:
            content=content.replace(b'<html ',b'<html data-member="'+user['id'].encode()+b'" ',1)
        return reply(content,mime=mimetypes.guess_type(f.name)[0] or 'application/octet-stream')

    def _mcp_routes(self,e,path,method,user,headers,reply,failure,api):
        from mcp_http import MAX_BODY, McpApp, cors_headers, payment_payload
        mcp=McpApp(self)
        def with_cors():
            headers.extend(cors_headers())
        if path in ('/.well-known/oauth-protected-resource','/.well-known/oauth-protected-resource/mcp') and method in ('GET','HEAD','OPTIONS'):
            with_cors()
            if method=='OPTIONS':return reply('','204 No Content')
            return api(resource=self.origin+'/mcp',authorization_servers=[],bearer_methods_supported=['header'],resource_documentation=self.origin+'/guides/mcp.html')
        if path=='/mcp' and method=='OPTIONS':
            with_cors()
            return reply('','204 No Content')
        if path=='/mcp' and method in ('GET','HEAD'):
            with_cors()
            headers.append(('WWW-Authenticate','Bearer realm="framekit-mcp"'))
            return reply(json.dumps({'error':'invalid_token','setup':self.origin+'/guides/mcp.html'}), '401 Unauthorized','application/json')
        if path=='/mcp' and method=='POST':
            with_cors()
            account=mcp.account_from_bearer(e.get('HTTP_AUTHORIZATION',''))
            if not account:
                headers.append(('WWW-Authenticate','Bearer realm="framekit-mcp"'))
                headers.append(('Cache-Control','no-store'))
                return reply(json.dumps({'error':'invalid_token'}), '401 Unauthorized','application/json')
            try:
                length=int(e.get('CONTENT_LENGTH') or 0)
                if not 0<length<=MAX_BODY:raise ValueError()
                body=json.loads(e['wsgi.input'].read(length))
                if not isinstance(body,dict):raise ValueError()
            except (ValueError,RecursionError,json.JSONDecodeError):
                return failure('400 Bad Request','Invalid request.')
            result=mcp.rpc(account,body)
            if result is None:return reply('','204 No Content')
            return reply(json.dumps(result),mime='application/json')
        if path=='/api/mcp/status' and method in ('GET','HEAD'):
            if not user:return failure('401 Unauthorized','Sign in required.')
            pro=mcp.entitled(user['id'])
            tokens=mcp.token_list(user['id']) if pro else []
            payload=dict(pro=pro,mcp=pro,plan='pro' if pro else 'free',price_usd_month=9,local_dev=self.local,tokens=tokens,setup_url=self.origin+'/guides/mcp.html',mcp_url=self.origin+'/mcp')
            if not pro:payload.update(payment_payload(self.origin))
            return api(**payload)
        if path=='/api/mcp/token' and method=='POST':
            if not user:return failure('401 Unauthorized','Sign in required.')
            if e.get('HTTP_ORIGIN')!=self.origin:return failure('403 Forbidden','Request rejected.')
            if not mcp.entitled(user['id']):
                return reply(json.dumps(payment_payload(self.origin)),'402 Payment Required','application/json')
            raw,rec=mcp.token_create(user['id'])
            return api(token=raw,prefix=rec['prefix'],mcp_url=self.origin+'/mcp',setup_url=self.origin+'/guides/mcp.html')
        if path=='/api/mcp/token/revoke' and method=='POST':
            if not user:return failure('401 Unauthorized','Sign in required.')
            if e.get('HTTP_ORIGIN')!=self.origin:return failure('403 Forbidden','Request rejected.')
            mcp.token_revoke(user['id'])
            return api(ok=True)
        if path=='/api/mcp/sets' and method in ('GET','HEAD'):
            account=user['id'] if user else mcp.account_from_bearer(e.get('HTTP_AUTHORIZATION',''))
            if not account:return failure('401 Unauthorized','Sign in required.')
            if not mcp.entitled(account):
                return reply(json.dumps(payment_payload(self.origin)),'402 Payment Required','application/json')
            rows=[]
            for item in mcp.set_list(account):
                rows.append({'id':item['id'],'title':item['title'],'review_url':self.origin+'/studio/set.html?id='+item['id']})
            return api(sets=rows)
        if path.startswith('/api/mcp/sets/') and method in ('GET','HEAD'):
            account=user['id'] if user else mcp.account_from_bearer(e.get('HTTP_AUTHORIZATION',''))
            if not account:return failure('401 Unauthorized','Sign in required.')
            rec=mcp.set_get(account,path.split('/')[-1])
            if not rec:return failure('404 Not Found','Not found.')
            document=rec['document'] if isinstance(rec['document'],dict) else json.loads(rec['document'])
            document['set_id']=rec['id']
            document['review_url']=self.origin+'/studio/set.html?id='+rec['id']
            pid=document.get('project_id') or rec.get('project_id')
            if pid:
                from mcp_studio_project import studio_project_url
                document['project_url']=studio_project_url(self.origin,pid)
            document['site']='https://framekit.us'
            return api(set=document)
        if path.startswith('/api/mcp/projects/') and method in ('GET','HEAD'):
            account=user['id'] if user else mcp.account_from_bearer(e.get('HTTP_AUTHORIZATION',''))
            if not account:return failure('401 Unauthorized','Sign in required.')
            if not mcp.entitled(account):
                return reply(json.dumps(payment_payload(self.origin)),'402 Payment Required','application/json')
            pid=path.split('/')[-1]
            project=mcp.project_get(account,pid)
            if not project:return failure('404 Not Found','Not found.')
            return api(project=project)
        if path.startswith('/api/mcp/assets/') and method in ('GET','HEAD'):
            account=user['id'] if user else mcp.account_from_bearer(e.get('HTTP_AUTHORIZATION',''))
            if not account:return failure('401 Unauthorized','Sign in required.')
            asset=mcp.asset_get(account,path.split('/')[-1])
            if not asset:return failure('404 Not Found','Not found.')
            headers.append(('Cache-Control','private, max-age=120'))
            return reply(asset['bytes'],mime=asset.get('mime') or 'image/png')
        return None

class Server(ThreadingMixIn,WSGIServer):
    daemon_threads=True
class Quiet(WSGIRequestHandler):
    def log_message(self,*args):pass
def production():return Gateway(os.getenv('FRAMEKIT_ORIGIN',''))
if __name__=='__main__':
    origin='http://127.0.0.1:8080'
    app=Gateway(origin,True) if sys.argv[1:]==['--local'] else production()
    with make_server('127.0.0.1',8080,app,server_class=Server,handler_class=Quiet) as srv:
        print(app.origin, 'Local test codes only' if app.local else 'SSO + email',flush=True)
        srv.serve_forever()
