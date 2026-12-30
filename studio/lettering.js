// Formatting is indexed by native textarea offsets and expanded to grapheme boundaries.
const ownFonts=new Map(),liveFonts=new WeakMap()
function formats(a,k){
 try{let v=JSON.parse(a[k+'Runs']||'{}');return v.text===a[k]&&Array.isArray(v.data)?v.data:[]}catch{return []}
}
function formatted(a,k,data){return JSON.stringify({text:a[k],data})}
function preserveRuns(a,k,value){
 if(!['title','subtitle'].includes(k)||typeof value!=='string')return
 let prev=view(a),data=formats(prev,k),old=prev[k]||''
 if(!data.length||old===value)return
 let i=0,j=0
 while(i<Math.min(old.length,value.length)&&old[i]===value[i])i++
 while(j<Math.min(old.length,value.length)-i&&old[old.length-j-1]===value[value.length-j-1])j++
 const list=Array.from({length:value.length},(_,n)=>n<i?data[n]:n>=value.length-j?data[old.length-value.length+n]:data[Math.max(0,i-1)])
 edit(a,k+'Runs',JSON.stringify({text:value,data:list}))
}
function lineModel(c,a,key,width,size,font,bold,spacing){
 const text=a[key]||'',data=formats(a,key),pieces=[],lines=[]
 const seg=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text)):Array.from(text).map((segment,index)=>({segment,index}))
 for(let {segment,index} of seg){
 let style=data[index]||{},id=JSON.stringify(style),last=pieces.at(-1)
 if(last&&last.id===id&&!/\s/.test(segment)&&!/\s$/.test(last.str))last.str+=segment
 else pieces.push({str:segment,id,style})
 }
 let line={items:[],w:0,h:size}
 const done=()=>{lines.push(line);line={items:[],w:0,h:size}}
 for(let part of pieces){
 let z=part.style
 if(part.str==='\n'){done();continue}
 let sz=size*clamp(+z.ratio||1,.6,1.7),face=Object.hasOwn(typefaces,z.font)?z.font:font
 part.css=(z.italic?'italic ':'')+faceWeight(face,z.weight|| (bold?700:400))+' '+sz+'px '+face+',sans-serif'
 c.font=part.css;c.letterSpacing=spacing+'px'
 part.w=c.measureText(part.str).width;part.size=sz
 if(line.w+part.w>width&&line.w&&part.str.trim())done()
 if(!line.w&&!part.str.trim())continue
 line.items.push(part);line.w+=part.w;line.h=Math.max(line.h,sz)
 }
 if(line.w||text)done()
 return lines
}
function paintRuns(c,lines,x,y,lh,align,ink,width){
 c.save();c.textAlign='left'
 for(let line of lines){
 let sc=Math.min(1,width/Math.max(1,line.w)),left=x-(align==='center'?line.w*sc/2:align==='right'?line.w*sc:0)
 c.save();c.translate(left,y);c.scale(sc,sc)
 let parts=c.direction==='rtl'?[...line.items].reverse():line.items
 for(let v of parts){
 const z=v.style;c.font=v.css
 const m=Ink.normalize(z.marker),h=v.size
 if(m){
 c.fillStyle=m
 if(z.markerStyle==='line')c.fillRect(0,h*.08,v.w,h*.095)
 else if(z.markerStyle==='stroke'){
 c.beginPath();c.moveTo(0,-h*.69);c.lineTo(v.w,-h*.76);c.lineTo(v.w,h*.09);c.lineTo(0,h*.16);c.closePath();c.fill()
 }else c.fillRect(0,-h*.76,v.w,h*.91)
 }
 c.fillStyle=z.color||(m&&z.markerStyle!=='line'?Ink.ink(m):ink);c.fillText(v.str,0,0)
 if(z.underline&&!(m&&z.markerStyle==='line'))c.fillRect(0,v.size*.08,v.w,Math.max(1,v.size*.05))
 c.translate(v.w,0)
 }
 c.restore();y+=lh
 }
 c.restore()
}
function selectionNow(){
 let el=$('.editing'),key=layer==='subtitle'?'subtitle':'title',a=view(s),text=a[key]||''
 let start=el?.dataset.key===key?el.selectionStart:0,end=el?.dataset.key===key?el.selectionEnd:0
 if(start!==end&&Intl.Segmenter)for(let part of new Intl.Segmenter().segment(text)){
 let i=part.index,j=i+part.segment.length;if(start>i&&start<j)start=i;if(end>i&&end<j)end=j
 }
 return {start,end,key,text,el}
}
function rangeChange(a,r,props){
 let data=formats(a,r.key).slice()
 for(let i=r.start;i<r.end;i++){
 const item={...data[i]}
 // Older documents wrote a hard-coded foreground together with the yellow marker.
 if(props && 'marker' in props && ['#ffdc66','#ffdf66'].includes(item.marker)&&['#171812','#142114'].includes(item.color))delete item.color
 for(const [key,value] of Object.entries(props||{})){
 if(value==null||value===false)delete item[key]
 else item[key]=value
 }
 data[i]=props&&Object.keys(item).length?item:null
 }
 while(data.length&&!data.at(-1))data.pop()
 return formatted(a,r.key,data)
}
function wordEdit(properties,r=selectionNow()){
 if(!r.text)return toast('Add text first')
 if(r.start===r.end){r.start=0;r.end=r.text.length}
 checkpoint();edit(s,r.key+'Runs',rangeChange(view(s),r,properties));save();refresh(false)
 if(r.el?.isConnected){r.el.focus({preventScroll:true});r.el.setSelectionRange(r.start,r.end)}trackRange()
}
function selectedStyles(r){
 const data=formats(view(s),r.key),all=r.start===r.end
 return Array.from({length:all?r.text.length:r.end-r.start},(_,i)=>data[(all?0:r.start)+i]||{})
}
function flipFormat(key,value=true){
 const r=selectionNow(),active=selectedStyles(r).every(x=>x[key]===value)
 wordEdit({[key]:active?null:value},r)
}
function chooseInk(kind){
 const r=selectionNow(),a=view(s),key=kind==='Marker'?'marker':'color'
 if(!r.text.trim())return toast('Add text first')
 const styles=selectedStyles(r),active=styles.find(x=>x[key])
 const example=active||styles[0]||{}
 const project=[p.brand?.color,a.accent,a.highlight,a.fg,a.color,a.subcolor,...d.shots.map(v=>v.color)]
 const restore=()=>{if(r.el?.isConnected){r.el.focus({preventScroll:true});r.el.setSelectionRange(r.start,r.end)}}
 Ink.open({kind,project,explicit:['#171812','#142114'].includes(example.color)&&['#ffdc66','#ffdf66'].includes(example.marker)?null:example.color,underlay:example.markerStyle==='line'?null:example.marker,value:active?.[key]||Ink.recent()[0]||(key==='color'?a.accent:null),style:active?.markerStyle,word:r.text.slice(r.start,r.end)||r.text,background:a.color,foreground:r.key==='title'?a.fg:a.subcolor,remove:!!active,
 cancel:restore,commit:(color,style)=>{
 wordEdit(key==='marker'?{marker:color,markerStyle:color?style:null}:{color},r)
 trackRange()
 }})
}
function trackRange(){
 let tag=$('#rangeTag');if(!tag)return
 let r=selectionNow(),sel=r.text.slice(r.start,r.end),n=sel.trim().split(/\s+/).filter(Boolean).length
 tag.textContent=n?(n+' word'+(n>1?'s':'')):'Whole '+r.key
 const styles=selectedStyles(r)
 for(const [type,key,value] of [['marker','marker'],['accent','color'],['underline','underline',true],['italic','italic',true],['serif','font','Fraunces']]){
 const b=$('[data-fk='+type+'Word]')
 if(!b)continue
 const count=styles.filter(x=>value?x[key]===value:!!x[key]).length
 b.setAttribute('aria-pressed',!count?'false':count===styles.length?'true':'mixed')
 if(!value){
 const colors=[...new Set(styles.map(x=>Ink.normalize(x[key])).filter(Boolean))]
 b.style.setProperty('--inkChip',colors.length>1?'linear-gradient(120deg,'+colors.join(',')+')':colors[0]||Ink.recent()[0]||(key==='marker'?'#ffdc66':'#fd6934'))
 b.setAttribute('aria-haspopup','dialog')
 }
 }
 let data=formats(view(s),r.key),fonts=new Set(Array.from({length:r.end-r.start},(_,i)=>data[i+r.start]?.font||view(s)[r.key==='title'?'font':'subfont']||'Inter'))
 let b=$('[data-fk=fontMenu]');if(b)b.textContent=fonts.size>1?'Mixed':(typefaces[[...fonts][0]||view(s)[r.key==='title'?'font':'subfont']||'Inter']||'Missing font')+' ▾'
}
document.addEventListener('selectionchange',()=>{if(document.activeElement?.classList.contains('editing'))trackRange()})
function addLetterTools(){
 const el=document.createElement('div');el.id='wordTools';el.className='fxControl'
 el.innerHTML='<span id="rangeTag"></span>'+fx('accentWord','Accent')+fx('markerWord','Marker')+fx('underlineWord','<u>U</u>')+fx('italicWord','<i>I</i>')+fx('serifWord','Serif')+fx('clearWord','Clear')+fx('fitText','Fit')
 el.onmousedown=e=>e.preventDefault()
 for(const [key,label] of Object.entries({marker:'Marker color',accent:'Text accent color',underline:'Underline',italic:'Italic',serif:'Serif typeface',clear:'Clear all formatting'})){
 const b=el.querySelector('[data-fk='+key+'Word]')
 if(b){b.title=label;b.setAttribute('aria-label',label)}
 }
 panel.querySelector('[data-key=fg], [data-key=subcolor]')?.insertAdjacentElement('afterend',el)
 trackRange()
}
function fontRecords(){return [...(state.libraryFonts||[]),...(p?.fonts||[])]}
function registerFont(item){
 if(ownFonts.has(item.id))return ownFonts.get(item.id)
 if(!/^FK[a-z0-9]+$/.test(item.id)||!/^data:[a-zA-Z0-9.+/-]*;base64,[a-zA-Z0-9+/=]+$/.test(item.src))return Promise.reject(Error('Invalid font'))
 let axis=item.axes?.find(v=>v.tag==='wght')
 let promise=new FontFace(item.id,'url("'+item.src+'")',{weight:axis?axis.min+' '+axis.max:String(+item.weight||400)}).load().then(f=>{document.fonts.add(f);typefaces[item.id]=item.name;return f})
 ownFonts.set(item.id,promise);promise.catch(()=>ownFonts.delete(item.id));return promise
}
function ensureFonts(){return Promise.allSettled(fontRecords().map(registerFont))}
function usedFonts(a){return [a.font,a.subfont,a.localFont,...['title','subtitle'].flatMap(k=>formats(a,k).filter(Boolean).map(v=>v.font))].filter(v=>v&&/^FK/.test(v))}
function customMissing(a){return usedFonts(a).filter(v=>!ownFonts.has(v))}
async function importFace(files,shared,target){
 for(let file of files){
 if(!/\.(ttf|otf|woff2?)$/i.test(file.name)||file.size>12*1024*1024)throw Error('Choose a valid TTF, OTF, WOFF or WOFF2 under 12 MB.')
 let src=await new Promise((ok,no)=>{let r=new FileReader();r.onerror=no;r.onload=()=>ok(r.result);r.readAsDataURL(file)})
 let item={name:file.name.replace(/\.[^.]+$/,''),id:target||'FK'+uid(),src,...await inspectFace(file)}
 if(!target&&fontRecords().some(v=>v.src===src)&&!$('#dupFont')?.checked){let prior=fontRecords().find(v=>v.src===src),targetBox=$('#fontRows')||dlg
 let dup=document.createElement('div');dup.className='vDuplicate'
 for(let n of [prior.name,item.name]){let line=document.createElement('p');line.style.fontFamily=prior.id;line.textContent=n+' · '+(view(s).title||'Aa Čć');dup.append(line)}
 targetBox.before(dup);toast('Using existing font');continue}
 await registerFont(item)
 if(target){p.fonts=(p.fonts||[]).filter(a=>a.id!==target)}
 ;(shared?(state.libraryFonts??=[]):(p.fonts??=[])).push(item)
 }
 save();refresh()
}
let flyout=null
function stopFont(restore=true){
 if(!flyout)return
 let x=flyout;flyout=null;x.node.remove()
 if(restore&&x.card===s){refresh(false);if(x.r.el?.isConnected){x.r.el.focus({preventScroll:true});x.r.el.setSelectionRange(x.r.start,x.r.end)}}
}
function fontMenu(){
 if(flyout)return stopFont()
 let r=selectionNow(),a=view(s),fontKey=r.key==='title'?'font':'subfont',range=r.start!==r.end,node=document.createElement('div')
 let chosen=a[fontKey]||'Inter',active=chosen,part=r.text.slice(r.start,r.end)||r.text||'Čitaj cijene · €29'
 node.className='fontMenu fxControl';node.setAttribute('role','dialog');node.setAttribute('aria-label','Choose font')
 document.body.append(node);flyout={card:s,r,node}
 let box=panel.getBoundingClientRect()
 node.style.left=clamp(box.left,8,Math.max(8,innerWidth-568))+'px';node.style.top=clamp(box.bottom+6,6,Math.max(6,innerHeight-580))+'px'
 node.innerHTML=`<div class="fkRow"><input id="fontFind" type="search" placeholder="Search fonts" aria-label="Search fonts"><label class="uploadFont">+ Upload font<input hidden multiple type="file" accept=".ttf,.otf,.woff,.woff2"></label></div><details><summary>Upload settings</summary><div class="fkRow"><select aria-label="Save fonts in" id="fontScope"><option>Project</option><option>My library</option></select>${tick('dupFont','Keep duplicates',false)}</div></details><div class="faceGroups"></div><div id="fontRows"></div><div id="fontFoot"></div><div class="fkRow"><button id="previousFont">Before</button><button id="cancelFont">Cancel</button><button class="primary" id="acceptFont">Apply</button></div>`
 const list=$('#fontRows'),foot=$('#fontFoot')
 const cv=$('.selected canvas'),prior=cv.dataset.lines
 let wt=null,seq=0
 function trial(k){
 if(!flyout)return
 active=k;let v={...a},counter=++seq
 if(range)v[r.key+'Runs']=rangeChange(a,r,{font:k,...(wt?{weight:wt}:{})})
 else{v[fontKey]=k;if(wt)v.weight=wt}
 nodes('[data-face]',node).forEach(b=>b.setAttribute('aria-selected',String(b.dataset.face===k)))
 render(cv,v,{...d,slot:index,lang:p.lang},true).then(()=>{
 if(seq!==counter||!flyout)return
 foot.textContent=(prior&&prior!==cv.dataset.lines?prior+' → '+cv.dataset.lines+' lines · ':'')+typefaces[k]
 if(['Inter','Georgia','monospace','Arial'].includes(k))for(let n of [400,700]){let b=document.createElement('button');b.textContent=n+' '+part.slice(0,8);b.style.fontFamily=k;b.style.fontWeight=n;b.className=n===wt?'pressed':'';b.onclick=()=>{wt=n;trial(k)};foot.append(b)}
 if(k.startsWith('FK')){
 let item=fontRecords().find(v=>v.id===k)
 foot.append(' · '+(item?.weight||'Regular')+(item?.italic?' italic':''))
 for(let axis of item?.axes||[]){
 foot.append(' · '+axis.tag+' '+axis.min+'–'+axis.max)
 if(axis.tag==='wght'){let slider=document.createElement('input');slider.type='range';slider.setAttribute('aria-label','Font weight');slider.min=axis.min;slider.max=axis.max;slider.value=wt||axis.default;slider.onchange=()=>{wt=+slider.value;trial(k)};foot.append(slider)}
 }
 let meter=document.createElement('canvas').getContext('2d'),missing=Array.from(new Set([...part])).filter(ch=>{meter.font='32px '+k+',monospace';let a=meter.measureText(ch).width;meter.font='32px '+k+',serif';return Math.abs(a-meter.measureText(ch).width)>.01})
 if(missing.length)foot.append(' · Check '+p.lang+' · '+part.split(/\s+/).filter(w=>[...w].some(ch=>missing.includes(ch))).slice(0,4).map(w=>'“'+w+'”').join(', ')+' ('+missing.slice(0,8).join(' ')+')')
 }
 })
 }
 function apply(){
 if(!flyout)return
 stopFont(false)
 if(range)wordEdit({font:active,...(wt?{weight:wt}:{})},r)
 else{checkpoint();s[fontKey]=active;if(wt)s.weight=wt;refresh(false);save();let target=$('[data-fk=fontMenu]');if(target)target.textContent=typefaces[active]+' ▾'}
 state.lastFonts=[active,...(state.lastFonts||[]).filter(k=>k!==active)].slice(0,5);save();trackRange()
 }
 let group=0
 const groups=['All','★ Saved','Recent','Sans','Serif','Display','Uploaded']
 let filters=node.querySelector('.faceGroups')
 groups.forEach((name,i)=>{
  let b=Picks.button(name,()=>{group=i;populate()},i===0);b.textContent=name;filters.append(b)
 })
 function populate(){
 let keys=[...new Set([chosen,...fontRecords().map(v=>v.id),...(state.favFonts||[]),...(state.lastFonts||[]),...Object.keys(typefaces)])].filter(k=>typefaces[k]&&typefaces[k].toLowerCase().includes($('#fontFind').value.toLowerCase()))
 const serif=['Georgia','Playfair','Editorial','Fraunces'],display=['Barlow','Caveat','Oswald','monospace']
 keys=keys.filter(k=>[true,state.favFonts?.includes(k),state.lastFonts?.includes(k),!k.startsWith('FK')&&!serif.includes(k)&&!display.includes(k),serif.includes(k),display.includes(k),k.startsWith('FK')][group])
 if(group===2)keys.sort((a,b)=>state.lastFonts.indexOf(a)-state.lastFonts.indexOf(b))
 Array.from(filters.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===group))
 list.replaceChildren()
 for(let k of keys){
 let box=document.createElement('div'),b=document.createElement('button'),star=document.createElement('button')
 b.dataset.face=k;b.classList.toggle('confirmed',k===chosen);b.innerHTML='<small>'+esc(typefaces[k])+'</small><span>'+esc(part)+'</span>';b.lastChild.style.fontFamily=k;b.lastChild.style.fontWeight=700
 b.setAttribute('aria-selected',String(k===active));b.title=part
 b.onclick=()=>{wt=null;trial(k)};b.ondblclick=apply
 star.textContent=(state.favFonts||[]).includes(k)?'★':'☆';star.setAttribute('aria-label','Favorite '+typefaces[k]);star.onclick=()=>{let set=new Set(state.favFonts);set.has(k)?set.delete(k):set.add(k);state.favFonts=[...set];save();populate()}
 box.append(b,star);list.append(box)
 }
 if(!keys.length)list.textContent='No matching fonts'
 }
 node.querySelector('[type=file]').onchange=async e=>{
 try{foot.textContent='Loading…';await importFace(e.target.files,$('#fontScope').selectedIndex);if(!flyout)return;$('#fontFind').value='';group=6;populate();foot.textContent='Added locally · Preview before applying'}catch(x){foot.textContent=x.message||'Could not load font'}
 }
 $('#fontFind').oninput=populate;$('#previousFont').onpointerdown=()=>refresh(false);$('#previousFont').onpointerup=()=>trial(active)
 $('#cancelFont').onclick=()=>stopFont();$('#acceptFont').onclick=apply
 node.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();stopFont()}if(e.key==='Enter'&&e.target.id==='fontFind'){e.preventDefault();apply()}
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();let buttons=nodes('[data-face]',list),i=buttons.findIndex(b=>b.dataset.face===active),b=buttons[clamp(i+(e.key==='ArrowDown'?1:-1),0,buttons.length-1)];if(b){trial(b.dataset.face);b.scrollIntoView({block:'nearest'})}}}
 populate();if(!matchMedia('(pointer:coarse)').matches)$('#fontFind').focus()
}
document.addEventListener('pointerdown',e=>{if(flyout&&!e.target.closest('.fontMenu,[data-fk=fontMenu]'))stopFont()},true)
document.addEventListener('keydown',e=>{if(flyout&&e.key==='Escape'){e.stopImmediatePropagation();stopFont()}},true)
function fitText(){
 let a=view(s),sets=[{title:'Wrap',leading:92},{title:'Move device',y:(s.y||0)+6},{title:'Smaller subtitle',subsize:Math.max(12,(s.subsize||26)-5)}]
 modal('Fit this screen',note('Compare before applying · Design shared across languages')+'<div class="fxTargets">'+sets.map((x,i)=>fx('pickFit:'+i,'<canvas></canvas>'+x.title)).join('')+'</div>')
 nodes('.fxTargets canvas').forEach((el,i)=>{let {title,...change}=sets[i];render(el,{...a,...change},{...d,slot:index,lang:p.lang},2)})
 runFx.pickFit=i=>{let {title,...change}=sets[i];checkpoint();Object.assign(s,change);finish()}
}
Object.assign(runFx,{fontMenu,fitText,writeTitle:()=>tool('text','title'),writeSubtitle:()=>tool('text','subtitle'),accentWord:()=>chooseInk('Accent'),markerWord:()=>chooseInk('Marker'),italicWord:()=>flipFormat('italic'),underlineWord:()=>flipFormat('underline'),serifWord:()=>flipFormat('font','Fraunces'),clearWord:()=>wordEdit(null)})


// Read inline OpenType axes only when the table is present and uncompressed.
async function inspectFace(file){
 let axes=[],weight=400,italic=false
 try{
 let v=new DataView(await file.arrayBuffer()),u=i=>v.getUint16(i),n=i=>v.getUint32(i),tag=i=>String.fromCharCode(...[0,1,2,3].map(x=>v.getUint8(i+x)))
 if(['wOFF','wOF2'].includes(tag(0)))return {}
 for(let i=0;i<Math.min(200,u(4));i++){
 let at=12+i*16,o=n(at+8)
 if(tag(at)==='OS/2'){weight=clamp(u(o+4),1,1000);italic=!!(u(o+62)&1)}
 if(tag(at)!=='fvar')continue
 for(let j=0;j<Math.min(30,u(o+8));j++){
 let k=o+u(o+4)+j*u(o+10)
 axes.push({tag:tag(k),min:v.getInt32(k+4)/65536,default:v.getInt32(k+8)/65536,max:v.getInt32(k+12)/65536})
 }
 }
 }catch{return {}}
 return {weight,italic,axes}
}
function faceWeight(key,fallback){
 let custom=key?.startsWith('FK')&&fontRecords().find(f=>f.id===key)
 if(!custom)return fallback
 let axis=custom.axes?.find(v=>v.tag==='wght')
 return axis?clamp(fallback,axis.min,axis.max):+custom.weight||400
}

