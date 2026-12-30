import json,re
from pathlib import Path
root=Path(__file__).resolve().parent
for group,items in json.loads((root/'assets/pages.json').read_text()).items():
    if group=='guides':continue
    source=(root/group/'index.html').read_text()
    field='data-entry' if group=='landing' else 'data-screen'
    for key in items:
        if key=='index':continue
        path=root/group/(key+'.html')
        old=path.read_text()
        out=source
        for pattern in ['<title>.*?</title>',field+'="[^"]*"']:
            out=re.sub(pattern,lambda m:re.search(pattern,old)[0],out,count=1)
        if out!=old:path.write_text(out)

# Keep the sign-in specimen in sync without loading any authentication logic.
sample=(root/'account/index.html').read_text()
sample=sample.replace('href="login.css"', 'href="../account/login.css"><link rel="stylesheet" href="../assets/wire.css"><script src="../assets/sample.js"></script><link rel="stylesheet" href="../assets/tokens.css"')
sample=sample.replace('src="login.js"', 'src="../assets/signin-demo.js"')
sample=sample.replace('FRAMEKIT STUDIO','DESIGN PREVIEW').replace('Connecting…','Preview only. No emails will be sent.')
sample=sample.replace('../landing/index.html','../hub.html').replace('Back to FrameKit','All views')
(root/'system/signin.html').write_text(sample)
