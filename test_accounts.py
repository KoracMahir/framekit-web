"""Local browser checks. No external credentials, messages or live accounts."""
import os
from threading import Thread
from playwright.sync_api import sync_playwright
from start import Gateway,Server,Quiet,make_server

codes={}
with make_server("127.0.0.1",0,None,server_class=Server,handler_class=Quiet) as server,sync_playwright() as pw:
    base=f"http://127.0.0.1:{server.server_port}"
    gateway=Gateway(base,True,codes.__setitem__)
    server.set_app(gateway)
    Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    t=b.new_page(viewport=dict(width=1280,height=850),device_scale_factor=.75)
    t.set_default_timeout(12000)
    t.on('pageerror',lambda e:print('Error',e))
    for path in ['/studio/','/studio/index.html?sample=1','/studio/index.html?plan=pro','/studio/projects.html','/studio/index.html?continue=1']:
        r=t.request.get(base+path,max_redirects=0)
        assert r.status in (303,404),path
    assert t.request.get(base+'/studio/app.js').status==401
    t.goto(base+'/studio/index.html?edition=1&style=pro')
    t.wait_for_selector('#send button:enabled')
    if os.getenv('SCREEN'):
        t.screenshot(path='/tmp/sign11.png')
    def signin(email):
        t.fill('#email',email)
        t.click('#send button')
        t.wait_for_selector('#code')
        t.fill('#code',str((int(codes[email])+1)%1000000).zfill(6))
        t.click('#verify button.primary')
        t.wait_for_selector('#error:not(:empty)')
        t.fill('#code',codes[email])
        t.click('#verify button.primary')
        t.wait_for_url('**/studio/**')
        t.wait_for_selector('#myAccount')
    signin('first@example.test')
    assert t.evaluate("p.name==='Sola · Pro'")
    t.set_viewport_size(dict(width=320,height=800))
    assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
    t.click('#myAccount')
    t.click('#signOut')
    t.wait_for_url('**/landing/index.html')
    assert t.request.get(base+'/studio/app.js').status==401
    t.goto(base+'/studio/')
    signin('other@example.test')
    assert t.evaluate("!state.projects.some(q=>q.name==='Sola · Pro')")
    with gateway.lock:gateway.db.clear()
    t.reload()
    t.wait_for_selector('#email')
    print('OK · protected routes, wrong code, new account, deep link, logout, isolation, expiry')
    b.close()
    server.shutdown()
