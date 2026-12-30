from pathlib import Path
from html.parser import HTMLParser
import json,subprocess,re,shutil,xml.etree.ElementTree as ET
from urllib.parse import urlsplit,unquote
root=Path(__file__).resolve().parent
def check(f,u):
    url=urlsplit(u)
    if url.scheme or not url.path:return
    p=(f.parent/unquote(url.path)).resolve()
    assert root in p.parents and p.is_file(),(f,u)
class Tags(HTMLParser):
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if k in ('src','href') and v:check(f,v)
for f in root.rglob('*.html'):
    text=f.read_text()
    Tags().feed(text)
    if shutil.which('node'):
        for inline in re.findall('<script>(.*?)</script>',text,re.S):
            subprocess.run(['node','--check'],input=inline,text=True,check=True)
for f in root.rglob('*.css'):
    for url in re.findall(r'url\(([^)]+)\)',f.read_text()):check(f,url.strip('"\''))
for f in root.rglob('*.svg'):ET.parse(f)
for key,pages in json.loads((root/'assets/pages.json').read_text()).items():
    for k in pages:
        assert (root/key/(k+'.html')).exists()
        if key=='guides':continue
        assert (root/'system'/(key+'-'+k+'.html')).exists()
for url in re.findall(r"'(media/[^']+)'",(root/'landing/app.js').read_text()):check(root/'landing/app.js',url)
if shutil.which('node'):
    for f in root.rglob('*.js'):subprocess.run(['node','--check',str(f)],check=True)
print('OK',len(list(root.rglob('*.html'))),'HTML',len(list(root.rglob('*.svg'))),'SVG')
