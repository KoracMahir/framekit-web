"""In-process WSGI route and contract checks. Run from the source package."""
import json
from io import BytesIO
from urllib.parse import urlsplit,parse_qs
from start import Gateway, ROOT, METHODS, target, HOME

base='http://127.0.0.1:8080'
codes={}
app=Gateway(base,True,codes.__setitem__)
cookies={}
def request(url,expected=200,method='GET',body=None,origin=base):
    u=urlsplit(url)
    raw=body if isinstance(body,bytes) else json.dumps(body).encode()
    env=dict(PATH_INFO=u.path,QUERY_STRING=u.query,HTTP_HOST=urlsplit(base).netloc,
             HTTP_ORIGIN=origin,REQUEST_METHOD=method,CONTENT_TYPE='application/json; charset=utf-8',
             CONTENT_LENGTH=str(len(raw)),HTTP_COOKIE='; '.join(k+'='+v for k,v in cookies.items()))
    env['wsgi.input']=BytesIO(raw)
    headers={}
    def receive(status,items):
        assert int(status[:3])==expected,(url,status,expected)
        headers.update(items)
        for k,v in items:
            if k=='Set-Cookie':
                key,value=v.split(';')[0].split('=',1)
                cookies[key]=value
    data=b''.join(app(env,receive))
    assert len(data)==(0 if method=='HEAD' else int(headers['Content-Length']))
    if expected==303:return headers['Location']
    return json.loads(data) if data and headers['Content-Type']=='application/json' else data

# Verify the public discovery path without a sign-in cookie.
import xml.etree.ElementTree as ET
import re
from urllib.parse import urljoin
assert base+'/sitemap.xml' in request('/robots.txt').decode()
urls=[node[0].text for node in ET.fromstring(request('/sitemap.xml'))]
assert len(set(urls))==len(urls)==17
assert set(urls)=={base+'/landing/index.html'}|{base+'/guides/'+k+'.html' for k in json.loads((ROOT/'assets/pages.json').read_text())['guides']}
titles=set()
descriptions=set()
todo=[base+'/landing/index.html']
seen=set()
while todo:
    url=todo.pop()
    if url in seen:continue
    seen.add(url)
    html=request(url).decode()
    assert html.count('<h1>')==1 and '<link rel="canonical" href="'+url+'">' in html
    titles.add(re.search('<title>(.*?)</title>',html)[1])
    descriptions.add(re.search('<meta name="description" content="([^"]+)"',html)[1])
    for href in re.findall('href="([^"]+)"',html):
        dest=urljoin(url,href)
        if dest in urls:todo.append(dest)
assert seen==set(urls) and len(titles)==len(descriptions)==len(urls)
assert b'kit=9' not in request('/sitemap.xml')
assert b'canonical" href="'+base.encode()+b'/landing/index.html"' in request('/landing/index.html?kit=9&screen=1')
assert b'analytics.codeloop.ba/script.js' in request('/landing/index.html')
assert b'data-website-id="892a97ca-74e4-4925-9d00-d12948f2de51"' in request('/guides/index.html')
assert b'analytics.codeloop.ba/script.js' in request('/account/index.html')
from html import unescape
sets=set()
for page in (ROOT/'guides').glob('*.html'):
    html=page.read_text()
    for raw in re.findall(r'(?:href|src)="([^"]+)"',html):
        u=urlsplit(urljoin(base+'/guides/'+page.name,unescape(raw)))
        assert u.netloc==urlsplit(base).netloc
        doc=(ROOT/u.path[1:]).read_bytes()
        if u.fragment:assert ('id="'+u.fragment+'"').encode() in doc,(page,u)
        if 'kit=' in u.query:
            params=parse_qs(u.query)
            sets.add((int(params['kit'][0]),int(params['screen'][0])))
assert sets=={(i,j) for i in range(9,15) for j in range(1,6)}
print('OK guide links and all 30 editor targets')
request('/guides/missing.html',404)
print('OK public links, 17 canonical URLs, unique metadata, robots, sitemap')
for path,allowed in METHODS.items():
    request(path,405,'GET' if allowed=='POST' else 'POST')
    request(path,405,'PUT')
request('/account/session',method='HEAD')
assert not request('/account/session')['user']
request('/account/google',503,'POST',{})
request('/account/send',403,'POST',{},'https://example.test')
for bad in (b'{',b'[]',b'x'*4097,{'email':42}):
    request('/account/send',400,'POST',bad)
assert request('/account/send',200,'POST',{'email':'invalid'})['error']
assert request('/account/verify',200,'POST',{'code':'123456'})['error']
assert 'error=sso' in request('/account/callback',303)
request('/account/missing',404)
request('/missing.html',404)
request('/studio/app.js',401)
for path in ('//example.test','/studio/missing.html','/missing.html'):
    assert target(path)==HOME
dest='/wireframes/index.html?wire=0&pair#studio/type'
assert target(dest)==dest
for path in ('/hub.html','/system/','/system/buttons.html','/studio/type.html','/wireframes/index.html?wire=0&pair'):
    loc=request(path,303)
    assert parse_qs(urlsplit(loc).query)['next']==[path+'index.html' if path.endswith('/') else path],(path,loc)
email='qa@example.test'
payload={'email':email,'next':dest}
assert request('/account/send',200,'POST',payload)['sent']
assert request('/account/send',200,'POST',payload)['error']
wrong=str((int(codes[email])+1)%1000000).zfill(6)
assert request('/account/verify',200,'POST',dict(code=wrong))['error']
assert request('/account/verify',200,'POST',dict(code=codes[email]))['next']==dest
assert request('/account/session')['user']['email']==email
assert b'analytics.codeloop.ba/script.js' in request('/studio/index.html')
assert b'analytics.codeloop.ba/script.js' not in request('/studio/index.html?sample=1')
pages=list(ROOT.rglob('*.html'))
for f in pages:
    url='/'+f.relative_to(ROOT).as_posix()
    if url=='/account/index.html':
        assert request(url,303)==HOME
    else:
        assert request(url),url
        request(url,method='HEAD')
for doc in ('README.md','AI-RULES.md','STATUS.md','V4.md','FrameKit-UI-112.md'):
    assert request('/'+doc)
for route in ('/studio/','/system/','/wireframes/','/landing/','/'):
    assert request(route)
assert request('/account/logout',200,'POST',{})['ok']
assert not request('/account/session')['user']
request('/hub.html',303)
for case in ('expired','exhausted'):
    addr=case+'@example.test'
    assert request('/account/send',200,'POST',{'email':addr})['sent']
    if case=='expired':
        key=('email',cookies['fkLocal-flow'])
        app.db[key]=(0,*app.db[key][1:])
    else:
        invalid=str((int(codes[addr])+1)%1000000).zfill(6)
        for i in range(5):
            data=request('/account/verify',200,'POST',{'code':invalid})
            assert data['restart']==(i==4)
    assert request('/account/verify',200,'POST',{'code':codes[addr]})['restart']
    assert request('/account/session')['user'] is None
print('OK',len(METHODS),'account endpoints,',len(pages),'HTML routes, local sign-in, errors and logout')
