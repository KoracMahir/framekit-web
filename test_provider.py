"""Mocked Supabase contract. Never contacts an external service."""
from start import Gateway, target
from io import BytesIO
from urllib.parse import parse_qs,urlsplit
from unittest.mock import patch
import json, os
origin='https://example.test'
with patch.dict(os.environ,SUPABASE_URL='https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY='test'):
    gateway=Gateway(origin)
cookies={}
def call(path,payload=None):
    raw=json.dumps(payload).encode()
    env={'PATH_INFO':path.split('?')[0],'QUERY_STRING':path.partition('?')[2],'HTTP_HOST':'example.test','HTTP_ORIGIN':origin,'CONTENT_TYPE':'application/json','CONTENT_LENGTH':str(len(raw)),'wsgi.input':BytesIO(raw),'REQUEST_METHOD':'POST' if payload is not None else 'GET','HTTP_COOKIE':'; '.join(k+'='+v for k,v in cookies.items())}
    result={}
    def done(status,headers):
        result.update(headers)
        for key,value in headers:
            if key=='Set-Cookie':
                assert 'Secure' in value and 'HttpOnly' in value
                k,v=value.partition(';')[0].split('=',1)
                cookies[k]=v
    body=b''.join(gateway(env,done))
    return json.loads(body) if body else result['Location']
def provider(path,obj):
    if path=='otp':return {}
    if path=='token?grant_type=pkce':assert obj['auth_code']=='test' and len(obj['code_verifier'])>=43
    else:assert path=='verify' and obj['type']=='email'
    return dict(user=dict(id='one',email_confirmed_at=True,email='one@example.test'),expires_in=3600)
gateway.provider=provider
url=call('/account/google',dict(next='/studio/index.html?edition=2'))['next']
assert parse_qs(urlsplit(url).query)['redirect_to']==[origin+'/account/callback']
assert call('/account/callback?code=test')=='/studio/index.html?edition=2'
account=call('/account/session')['user']
assert account['email']=='one@example.test'
assert 'error=sso' in call('/account/callback?code=test')
call('/account/logout',{})
assert not call('/account/session')['user']
call('/account/send',dict(email='one@example.test',next='//other.test'))
assert call('/account/verify',dict(code='123456'))['next']=='/studio/index.html'
assert call('/account/session')['user']==account
print('OK · mocked SSO callback, session, logout and email verification')
