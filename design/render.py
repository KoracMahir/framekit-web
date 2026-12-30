from pathlib import Path
import os,base64
from functools import partial
from threading import Thread
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
import sys
sys.path.insert(0,str(root))
from start import Gateway,Server,Quiet,make_server
codes={}
with make_server("127.0.0.1",0,None,server_class=Server,handler_class=Quiet) as server,sync_playwright() as pw:
 base=f"http://127.0.0.1:{server.server_port}"
 server.set_app(Gateway(base,True,codes.__setitem__))
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
 t=b.new_page()
 t.goto(f'http://127.0.0.1:{server.server_port}/studio/?sample=1')
 t.fill('#email','art@example.test')
 t.click('#send button')
 t.wait_for_selector('#code')
 t.fill('#code',codes['art@example.test'])
 t.click('#verify button.primary')
 t.wait_for_selector('header [data-act=preview]')
 t.add_script_tag(url='../design/screens.js')
 if t.evaluate("typeof Editions==='undefined'"):t.add_script_tag(url='editions.js')
 t.evaluate("async()=>{await ensureFonts();await document.fonts.ready}")
 def write(name,r):(root/'landing/media'/(name+'.webp')).write_bytes(base64.b64decode(r.split(',')[1]))
 for k in range(3):
  for i in range(5):write(f'art{k}{i}',t.evaluate('([k,i])=>artboard(k,i)',[k,i]))
  for pro in [0,1]:
   for i in range(5):
    write(f'edition{k}{pro}{i}',t.evaluate('''async ([k,pro,i])=>{
     let q=Editions.make(k,!!pro),set=q.lists[0].sets[0],c=document.createElement('canvas')
     await render(c,view(set.shots[i],q.lang,q),{...set,slot:i,lang:q.lang},true)
     return c.toDataURL('image/webp',.94)}''',[k,pro,i]))
 b.close()
