const ranks=['#1 App','Best App for Travel','App of the Year','Travel Guide','Top Rated','New Release']
const badgeModes=['Laurel','Gold','Pill','Stars','Outline']
const editableKey=key=>['title','img','bg','subtitle','badge','titleRuns','subtitleRuns','localSize','localFont'].includes(key)||/^demo_[lp]_\d+_\d+$/.test(key)
function typeSelect(key,active){
 return '<select data-key="'+key+'">'+Object.keys(typefaces).map(f=>'<option style="font-family:'+f+'" value="'+f+'" '+(active===f?'selected':'')+'>'+typefaces[f]+'</option>').join('')+'</select>'
}
const colorField=(key,val)=>'<input type="color" data-key="'+key+'" value="'+esc(val)+'">'
function bestInk(v){
 const [r,g,b]=v.slice(1).match(/../g).map(x=>parseInt(x,16))
 return r*.299+g*.587+b*.114>159?'#141320':'#ffffff'
}
function addon(k,arg,n){
 if(barAction(k,arg))return true
 if(k==='back'||k==='forward'){
 let next=Math.min(d.shots.length-1,Math.max(0,index+(k==='back'?-1:1)))
 select(next);reveal();return true
 }
 if(k==='remove'){
 index=n;sync();checkpoint();removeSlot(index);paint();reveal()
 removed();return true
 }
 if(k==='jumpbg'){tool('background');return true}
 if(k==='badges'){if(tab==='badges')closePanel();else tool('badges');return true}
 if(['rank','unbadge','swatch','resetbg','showcopy'].includes(k)){
 checkpoint()
 if(k==='rank'||k==='unbadge'){edit(s,'badge',k==='rank'?ranks[n]:'')}
 if(k==='showcopy'||k==='rank'&&s.layout==='Image only')s.layout='Full device'
 if(k==='swatch'||k==='resetbg'){
 edit(s,'bg',null)
 s.color=k==='swatch'?arg:null
 if(k==='swatch'&&themes[s.theme].slice(1,5).includes(arg))s.tone=themes[s.theme].indexOf(arg)-1
 if(k==='resetbg'){s.effect=themeValues(s.theme).effect;s.tone=index;s.fg=null;s.manualFg=false}
 if(k==='swatch'&&!s.manualFg)s.fg=bestInk(arg)
 }
 refresh();save();tool(tab)
 if(k==='unbadge')closePanel()
 return true
 }
 return false
}
function pick(canvas,e){
 const r=canvas.getBoundingClientRect()
 const point=new DOMPoint((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height)
 for(const hit of canvas.hits||[]){
 const pos=point.matrixTransform(hit.inverse)
 if(pos.x>=hit.x&&pos.x<=hit.x+hit.width&&pos.y>=hit.y&&pos.y<=hit.y+hit.height)return hit
 }
 return {key:'background'}
}
function openCard(el,e){
 if(e.target.closest('.editing,.handles'))return
 const cv=e.target
 const key=cv.tagName==='CANVAS'?pick(cv,e).key:'actions'
 select(+el.dataset.i);reveal()
 if(key==='actions')return
 if(key==='frame'&&!view(s).img&&s.demo==null)return upload('img')
 if(key==='background'){artScope=false;if(innerWidth>980)switchMode('studio');return tool(key)}
 if(key==='frame')return tool(key)
 tool(key==='badge'?'badges':'text',key)
}
function bindStrip(){
 strip.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||strip.scrollWidth<=strip.clientWidth+1)return
 if(strip.scrollHeight>strip.clientHeight+15)return
 e.preventDefault();strip.scrollLeft+=e.deltaY*(e.deltaMode===1?18:1)
 },{passive:false})
 strip.onpointermove=e=>{
 const el=e.target;if(gesture||el.tagName!=='CANVAS'||e.pointerType!=='mouse')return
 const hit=pick(el,e)
 const key=hit.key
 const text=!['frame','background'].includes(key)
 el.style.cursor=text?'text':key==='frame'&&!fixedPhoto(d.shots[+el.closest('.shot').dataset.i],d)?'move':'pointer'
 el.title=text?'Edit text':key==='frame'?'Edit device or replace screenshot':'Edit background'
 let box=el.parentElement.querySelector('.hoverbox')
 if(!box)return
 box.hidden=!text
 if(!text)return
 const m=hit.matrix
 box.style.width=hit.width+'px';box.style.height=hit.height+'px'
 box.style.transform='scale('+el.clientWidth/el.width+','+el.clientHeight/el.height+') matrix('+[m.a,m.b,m.c,m.d,m.e,m.f].join(',')+') translate('+hit.x+'px,'+hit.y+'px)'
 }
 strip.addEventListener('pointerout',e=>{if(e.target.tagName==='CANVAS'){let b=e.target.parentElement.querySelector('.hoverbox');if(b)b.hidden=true}})
 strip.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='CANVAS'){select(+e.target.closest('.shot').dataset.i);tool('text','title')}})
}
function updateNav(){
 const back=$('[data-act=back]'),next=$('[data-act=forward]')
 if(!back)return
 back.disabled=index<=0;next.disabled=index>=d.shots.length-1
 $('#position').textContent=(d.shots.length?index+1:0)+' / '+d.shots.length
 $('footer').hidden=!d.shots.length
 $('[data-act=preview]').disabled=!d.shots.length
 $('[data-act=export]').disabled=!d.shots.length
 $('[data-fk=atlas]').disabled=!d.shots.length
}
