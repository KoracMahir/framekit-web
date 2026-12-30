const el=id=>document.getElementById(id), board=el('board'),frame=el('frame'),mat=el('mat'),page=el('page')
const sizes={mobile:[390,844],tablet:[820,1180],desktop:[1440,960]}
const q=new URLSearchParams(location.search)
let size=document.body.dataset.size||'desktop',wire=q.has('wire')?q.get('wire')==='1':!!document.body.dataset.size,actual=q.has('actual'),pair=q.has('pair')
if(!q.has('w')&&(!document.body.dataset.size||location.pathname.endsWith('/index.html'))&&innerWidth<760)size='mobile'
let [w,h]=sizes[size]
board.insertAdjacentHTML('beforebegin','<div class="resizeBar"><label>Širina <input type="number" min="320" max="2560" id="vw"></label><label>Visina <input type="number" min="320" max="3000" id="vh"></label><button id="small">320 px</button><button id="turn">Rotiraj</button><button id="pair">Uporedi</button><button id="shareWire">Kopiraj link</button><small>Promjena stranice ili režima ponovo pokreće primjer.</small></div>')
page.setAttribute('aria-label','Prikaz')
if(!document.querySelector('.rail'))el('live').insertAdjacentHTML('beforebegin','<a class="btn" id="specLink">Pravila</a>')
let second=mat.cloneNode(true);second.id='otherMat';let other=second.querySelector('iframe');other.id='otherFrame';board.append(second)
function fit(){
 let mw=w<600?1440:390,mh=w<600?960:844
 const stacked=pair&&board.clientWidth<820
 board.classList.toggle('stacked',stacked)
 const scale=width=>actual?1:Math.max(.05,Math.min(1,(board.clientWidth-36)/width))
 const k=scale(pair&&!stacked?w+mw:w)
 const secondScale=stacked?scale(mw):k
 for(let [f,m,a,b] of [[frame,mat,w,h],[other,second,mw,mh]]){
 const ratio=f===frame?k:secondScale
 f.width=a;f.height=b;f.style.transform='scale('+ratio+')';m.style.width=a*ratio+'px';m.style.height=b*ratio+'px'
 m.dataset.label=a+' × '+b+' · '+Math.round(ratio*100)+'%'
 }
 second.hidden=!pair;board.classList.toggle('pairing',pair)
 el('vw').value=w;el('vh').value=h
 el('readout').textContent=mat.dataset.label+(pair?'   /   '+second.dataset.label:'')
 document.querySelectorAll('[data-width]').forEach(b=>b.setAttribute('aria-pressed',String(sizes[b.dataset.width][0]===w&&sizes[b.dataset.width][1]===h)))
 el('zoom').textContent=actual?'Fit':'100%';el('pair').setAttribute('aria-pressed',String(pair))
 try{history.replaceState(null,'','?w='+w+'&h='+h+'&wire='+Number(wire)+(pair?'&pair':'')+(actual?'&actual':'')+'#'+page.value)}catch{}
}
function load(){
 const url=page.value==='landing/login'?'../system/signin.html':'../'+page.value+'.html'
 let doc=document.getElementById('specLink')
 if(!doc&&document.querySelector('.rail')){
   doc=document.createElement('a')
   doc.id='specLink';doc.className='btn';doc.textContent='Pravila'
   el('live').before(doc)
 }
 if(doc)doc.hidden=location.pathname.endsWith('/'+page.value.replace('/','-')+'.html')
 if(doc)doc.href='../system/'+page.value.replace('/','-')+'.html'
 const src=url+'?sample=1'+(wire?'&wire=1':'')
 if(previewVisible)frame.src=src
 else frame.dataset.pending=src
 frame.title=page.selectedOptions[0].textContent
 other.src=pair&&previewVisible?src:'about:blank';other.title=frame.title+' · Poređenje'
 const direct=document.querySelector('.rail .row a.primary')
 if(direct)el('live').hidden=direct.getAttribute('href')===url
 el('live').href=url;el('live').textContent=page.value.startsWith('studio/')?'U projektu ↗':'Otvori ↗';el('toggle').textContent=wire?'Dizajn':'Wireframe'
 fit()
}
function change(){w=Math.max(320,Math.min(2560,Math.round(+el('vw').value)));h=Math.max(320,Math.min(3000,Math.round(+el('vh').value)));fit()}
el('turn').onclick=()=>{[w,h]=[Math.min(h,2560),w];fit()};el('small').onclick=()=>{w=320;h=690;fit()}
el('pair').onclick=()=>{pair=!pair;other.title=frame.title+' · Poređenje';other.src=pair?frame.src:'about:blank';fit()}
el('shareWire').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);el('shareWire').textContent='Kopirano';setTimeout(()=>el('shareWire').textContent='Kopiraj link',1400)}catch{prompt('Link',location.href)}}
el('vw').onchange=el('vh').onchange=change
for(const a of document.querySelectorAll('.tabs a')){
 a.addEventListener('click',()=>{
   const url=new URL(a.href)
   if(!/\/(mobile|tablet|desktop)\.html$/.test(url.pathname))return
   url.search='?wire='+Number(wire)+(pair?'&pair':'')+(actual?'&actual':'')
   url.hash=page.value
   a.href=url.href
 })
}
page.onchange=load;el('toggle').onclick=()=>{wire=!wire;load()};el('zoom').onclick=()=>{actual=!actual;fit()}
document.querySelectorAll('[data-width]').forEach(b=>b.onclick=()=>{size=b.dataset.width;[w,h]=sizes[size];fit()})
if([...page.options].some(o=>o.value===location.hash.slice(1)))page.value=location.hash.slice(1)
addEventListener('hashchange',()=>{
 const route=location.hash.slice(1)
 if([...page.options].some(o=>o.value===route)){page.value=route;load()}
})
if(Number(q.get('w'))>0&&Number(q.get('h'))>0){el('vw').value=q.get('w');el('vh').value=q.get('h');change()}
let previewVisible=!document.querySelector('.rail')||!('IntersectionObserver' in window)
if(!previewVisible){
 const observer=new IntersectionObserver(entries=>{
   if(!entries.some(item=>item.isIntersecting))return
   previewVisible=true
   observer.disconnect()
   frame.src=frame.dataset.pending
   if(pair)other.src=frame.src
 })
 observer.observe(board)
}
new ResizeObserver(fit).observe(board);load()
