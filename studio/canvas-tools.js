let layer='',gesture=null,swallow=false,needFocus=false
const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))
function stepper(key,value,min,max,title,unit=''){
 return '<div class="stepper" title="'+title+'">'+ib('nudge:'+key+'-','minus','Decrease '+title)+'<input type="number" aria-label="'+title+'" data-key="'+key+'" min="'+min+'" max="'+max+'" value="'+Math.round(value)+'">'+(unit?'<small>'+unit+'</small>':'')+ib('nudge:'+key+'+','plus','Increase '+title)+'</div>'
}
function drop(label,key,values,val){
 return '<select aria-label="'+label+'" title="'+label+'" data-key="'+key+'">'+opts(values,val)+'</select>'
}
function face(key,val){
 return typeSelect(key,val).replace('<select ','<select aria-label="Font" title="Font" class="face" ')
}
const tint=(key,value)=>colorField(key,value).replace('<input ','<input aria-label="Color" title="Color" ')
function stripTools(key){
 const a=view(s),fg=s.fg||brands[s.theme-22]?.ink||(themes[s.theme][5]?'#ffffff':'#141320')
 const apply=ib('apply','layers','Apply style to all screens')
 if(key==='text'){
 const sub=layer==='subtitle'
 if(layer.startsWith('demo_'))return icon('type')+'<span>Demo text</span>'+line+'<input class="shortCopy" data-key="'+layer+'" aria-label="Demo text" value="'+esc(a[layer]??$('.selected canvas')?.hits?.find(h=>h.key===layer)?.initial??'')+'">'+ib('headline','heading-1','Edit headline')
 const alignment=['left','center','right'].map(v=>btn('align:'+v,'','align-'+v,'icon '+((s.align||'center')===v?'pressed':''),'Align '+v)).join('')
 return fx('writeTitle','Title',sub?'':'current')+fx('writeSubtitle',a.subtitle?'Subtitle':'+ Subtitle',sub?'current':'')+line+fx('fontMenu',esc(typefaces[sub?s.subfont||'Inter':s.font]||'Font')+' ▾')+stepper(sub?'subsize':'size',sub?s.subsize||26:s.size,sub?12:16,sub?70:144,'Font size')+tint(sub?'subcolor':'fg',sub?s.subcolor||fg:fg)+line+alignment+((s.copyX||s.copyY)?ib('homeCopy','rotate-ccw','Reset text position'):'')+(!sub?ib('spacing','sliders-horizontal','Letter spacing and line height'):'')+apply
 }
 if(key==='frame'&&fixedPhoto(s,d))return btn('upload','Replace','image-up','accent')+line+btn('scenes',lookOf(s).name,'aperture')+drop('Fit image','fit',['Contain','Cover'],s.fit)+btn('clearlook','Standard device','smartphone')+(a.img?ib('clearimg','trash-2','Remove screenshot'):'')
 if(key==='background'&&s.surface)return btn('workspace:studio',esc(s.surface.name),'blend','accent')+line+btn('remix','Remix','shuffle')+btn('adjustArt','Adjust','sliders-horizontal')+btn('clearArt','Original','undo-2')+btn('bg','Photo','image-plus')
 if(key==='background'&&lookOf(s))return btn('scenes','Change scene','aperture')+btn('clearlook','Remove scene','x')+btn('bg','Upload background','image-up')+apply
 if(key==='frame')return btn('upload',a.img||s.demo!=null?'Replace':'Upload','image-up','accent')+line+stepper('scale',s.scale,25,190,'Device size','%')+icon('rotate-cw')+stepper('angle',s.angle,-60,60,'Rotation','°')+line+drop('Frame finish','frame',['Titanium','Black','Gold','None'],s.frame)+('<select data-key="fit" aria-label="Fit image" title="Original shows the entire screenshot. Fill crops the edges. Both preserve proportions."><option value="Contain">Original</option><option value="Cover" '+(s.fit==='Cover'?'selected':'')+'>Fill (crop)</option></select>')+btn('camera','','camera','icon '+(s.camera!==false?'pressed':''),'Toggle camera cutout')+ib('reset','rotate-ccw','Reset position and size')+(a.img?ib('clearimg','trash-2','Remove screenshot'):'')+apply
 if(key==='layout')return '<select aria-label="Composition" title="Composition" data-key="composition">'+[['','Classic'],['hero','Hero'],['editorial','Editorial'],['duo','Two devices'],['stack','Stacked'],['detail','Feature zoom'],['crop','Oversized'],['bleed','Full bleed'],['alternating','Alternating'],['statement','Text only']].map(([v,n])=>'<option value="'+v+'" '+((s.composition||'')===v?'selected':'')+'>'+n+'</option>').join('')+'</select>'+line+presets.map(([name,layout,angle],i)=>btn('preset:'+i,name,['panel-top','rotate-ccw','rotate-cw','panel-bottom','smartphone','image'][i],s.layout===layout&&s.angle===angle?'pressed':'')).join('')+line+apply
 if(key==='badges')return icon('award')+'<input class="shortCopy" data-key="badge" aria-label="Badge text" placeholder="Type a badge" value="'+esc(a.badge||'')+'">'+drop('Example badge','example',['Examples',...(p.os?['Daily planner','Offline maps','Smart filters','Weekly insights','Custom goals']:ranks)],'Examples')+drop('Badge style','badgeStyle',badgeModes,s.badgeStyle||'Laurel')+line+ib('unbadge','trash-2','Remove badge')+ib('apply','layers','Copy badge to all screens')
 if(key==='background'){
 const colors=[...themes[s.theme].slice(1,5),'#181825','#ffffff']
 return btn('workspace:studio','Studio','blend','accent')+drop('Background style','effect',[s.theme>=10?'Artwork':'Signature','Solid','Gradient','Orbit','Waves'],s.effect)+line+colors.map(v=>btn('swatch:'+v,'<i style="background:'+v+'"></i>','','swatch '+((s.color||brands[s.theme-22]?.base||themes[s.theme][s.tone%4+1])===v?'picked':''),'Color '+v)).join('')+tint('color',s.color||brands[s.theme-22]?.base||themes[s.theme][1+s.tone%4])+(styleById(s.theme)?'<label class="colorMini" title="Accent">Accent'+tint('accent',s.accent||styleById(s.theme).accent)+'</label><label class="colorMini" title="Highlight">Light'+tint('highlight',s.highlight||styleById(s.theme).high)+'</label>':'')+line+btn('bg',a.bg?'Replace':'Photo','image-plus')+(a.bg?stepper('shade',s.shade||0,0,90,'Darken','%')+ib('clearbg','trash-2','Remove photo'):'')+ib('resetbg','rotate-ccw','Restore background')+apply
 }
 return ''
}
function locate(){
 if(panel.hidden)return
 const active=$('.selected'),stage=strip.getBoundingClientRect()
 if(!active)return
 const r=active.getBoundingClientRect()
 panel.style.visibility=r.right<stage.left||r.left>stage.right?'hidden':'visible'
 panel.style.left=clamp(r.left-stage.left+r.width/2-panel.offsetWidth/2,10,stage.width-panel.offsetWidth-10)+'px'
 let box=$('.selected .editing')?.getBoundingClientRect()
 panel.style.top=Math.max(8,(box&&box.top>stage.top+panel.offsetHeight+14?box.top:r.top)-stage.top-panel.offsetHeight-6)+'px'
}
function hideBar(){
 layer='';needFocus=false
 document.querySelectorAll('.editing,.handles,.copyGrip').forEach(x=>x.remove())
 panel.hidden=true;panel.innerHTML='';tab=''
 document.querySelectorAll('footer .active').forEach(b=>b.classList.remove('active'))
}
function tool(key,target,focus=true){
 if(!d.shots.length)return
 const old=layer
 layer=target||(key==='text'?(tab==='text'&&old?old:'title'):key==='badges'?'badge':key==='frame'?'frame':'')
 if(layer!==old)document.querySelectorAll('.editing,.handles,.copyGrip').forEach(x=>x.remove())
 if((key==='text'||key==='badges')&&s.layout==='Image only')return offerText(key,target)
 tab=key
 panel.innerHTML=({frame:fx('visual:frame','Devices')+fx('visual:crop','Crop & tilt'),layout:fx('visual:layout','▦ Layouts'),badges:fx('visual:badges','✧ Styles'),background:fx('visual:background','◒ Gallery'),text:fx('visual:style','▦ Styles')}[key]||'')+(p.langs.length>1?'<span class="scopeHint">'+esc(p.lang)+' copy · shared style</span>':'')+stripTools(key)+fx('fine',key==='text'?'Type details':'Position & crop')+line+btn('close','','check','done','Done')
 if(key==='text'&&!layer.startsWith('demo_'))addLetterTools();panel.hidden=false;panel.scrollLeft=0;let faceChoice=panel.querySelector('.face');if(faceChoice)faceChoice.style.fontFamily=faceChoice.value+', sans-serif';panel.setAttribute('role','toolbar');panel.setAttribute('aria-label','Screen '+(index+1)+' tools')
 document.querySelectorAll('footer button').forEach(b=>b.classList.toggle('active',b.dataset.act===key))
 const hover=$('.selected .hoverbox');if(hover)hover.hidden=true
 icons();V5.tools(key);locate()
 needFocus=focus
 syncLayer()
 if(layer==='badge'&&!view(s).badge&&focus){panel.querySelector('[data-key=badge]')?.focus({preventScroll:true})}
}
function updateBox(el,m,h){
 const u=m.a*h.x+m.c*h.y+m.e,v=m.b*h.x+m.d*h.y+m.f
 Object.assign(el.style,{width:h.width+'px',height:h.height+'px',transform:'matrix('+[m.a,m.b,m.c,m.d,u,v].join(',')+')'})
}
function syncLayer(){
 if(!tab)return
 const canvas=$('.selected canvas')
 if(!canvas||!canvas.hits)return
 const wrap=canvas.parentElement,z=canvas.clientWidth/canvas.width
 let hit=canvas.hits.find(h=>h.key===layer)
 if(layer==='frame'){
 if(fixedPhoto(s,d)){wrap.querySelector('.handles')?.remove();return}
 if(!hit)return
 const m=hit.matrix,scale=Math.hypot(m.a,m.b)*z
 let box=wrap.querySelector('.handles')
 if(!box){
 box=document.createElement('div');box.className='handles'
 box.innerHTML=['nw','ne','sw','se'].map(c=>'<i class="'+c+'" data-handle="scale" title="Resize"></i>').join('')+'<i class="rotate" data-handle="angle" title="Rotate"></i>'
 wrap.append(box)
 }
 Object.assign(box.style,{left:m.e*z+'px',top:m.f*z+'px',width:hit.width*scale+'px',height:hit.height*scale+'px',transform:'rotate('+s.angle+'deg)'})
 return
 }
 if(!layer)return
 let area=wrap.querySelector('.editing')
 const val=view(s)[layer]??hit?.initial??''
 if(!hit){
 if(area)return
 if(layer!=='title'&&layer!=='subtitle')return
 const r=canvas.width,ph=canvas.height,land=d.land
 hit={matrix:new DOMMatrix(),x:land?r*(s.layout==='Bottom'?.65:.03):r*.07,y:land?ph*.53:ph*((s.layout==='Bottom'?.72:0)+(layer==='title'?.09:.204)),width:r*(land?.32:.86),height:r*(land?.048:.105),font:'bold '+r*(land?.033:.08)+'px DM',align:'center',color:s.fg||brands[s.theme-22]?.ink||(themes[s.theme][5]?'#fff':'#17172b'),rows:1}
 }
 if(!area&&!needFocus)return
 if(!area){
 area=document.createElement('textarea');area.className='editing';area.rows=1
 area.setAttribute('aria-label',layer==='title'?'Headline':layer==='subtitle'?'Subtitle':layer==='badge'?'On-canvas badge':'On-canvas demo text')
 area.dir='auto';area.spellcheck=false;area.autocomplete='off';area.value=val;area.placeholder=layer==='subtitle'?'Add subtitle':'Type here'
 area.dataset.key=layer
 wrap.append(area)
 area.onpaste=e=>{let images=[...e.clipboardData.files].filter(f=>f.type.startsWith('image/'));if(images.length){e.preventDefault();loadFiles(images,'img')}}
 area.oninput=()=>{
 if(!area.dataset.changed){checkpoint();area.dataset.changed='1'}
 edit(s,layer,area.value)
 let input=panel.querySelector('input[data-key="'+layer+'"]');if(input)input.value=area.value
 refresh(false);save()
 }
 area.onfocus=()=>{area.dataset.original=area.value};area.onblur=()=>{delete area.dataset.changed}
 area.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Tab'&&((layer==='title'&&!e.shiftKey)||(layer==='subtitle'&&e.shiftKey))){e.preventDefault();tool('text',layer==='title'?'subtitle':'title');return}
 if(e.key==='Escape'){e.stopPropagation();if(area.dataset.changed){edit(s,layer,area.dataset.original??val);refresh(false);save()}}if(e.key==='Escape'||(e.key==='Enter'&&!e.shiftKey&&(e.metaKey||e.ctrlKey||layer!=='title'))){e.preventDefault();hideBar()}
 }
 }else if(area.value!==val&&document.activeElement!==area)area.value=val
 const m=new DOMMatrix().scale(z,z).multiply(hit.matrix)
 updateBox(area,m,hit)
 let scale=Math.hypot(m.a,m.b)
 Object.assign(area.style,{font:hit.font||'bold 22px Inter',textAlign:hit.align||'center',lineHeight:hit.height/(hit.rows||1)+'px',letterSpacing:hit.spacing||'0px',caretColor:hit.color||'#fff',outlineWidth:1.5/scale+'px',outlineOffset:2/scale+'px'})
 area.style.setProperty('--ink',hit.color||'#fff')
 if(layer==='title'||layer==='subtitle'){
 let grip=wrap.querySelector('.copyGrip')
 if(!grip){
 grip=document.createElement('div');grip.className='copyGrip'
 grip.innerHTML='<i data-handle="copy" title="Move text group"></i><i data-handle="font" title="Resize text"></i>'
 wrap.append(grip)
 }
 Object.assign(grip.style,{width:hit.width*scale+'px',height:hit.height*scale+'px',left:(m.e+m.a*hit.x)+'px',top:(m.f+m.d*hit.y)+'px'})
 }
 if(needFocus){
 area.focus({preventScroll:true});area.select();needFocus=false
 }
}
function changed(k,v){
 if(tab==='text'&&['fg','subcolor','size','subsize'].includes(k)){let r=selectionNow();if(r.start!==r.end){let props=typeof v==='number'?{ratio:v/(s[k]||26)}:{color:v};edit(s,r.key+'Runs',rangeChange(view(s),r,props));refresh(false);save();return}}
 if(k==='composition'){
 if(fixedPhoto(s,d))applyLook(s,0)
 s.composition=v||null
 s.layout=v==='bleed'?'Image only':v==='alternating'&&index%2?'Bottom':'Full device'
 if(v==='bleed')s.frame='None';else if(s.frame==='None')s.frame='Titanium'
 refresh(false);save();return
 }
 if(k==='font'&&!['Inter','Georgia','Arial','monospace'].includes(v))s.weight=700
 if(k==='color'||k==='effect')edit(s,'bg',null)
 if(k==='color'&&!s.manualFg)s.fg=bestInk(v)
 if(k==='fg')s.manualFg=true
 edit(s,k,v);refresh(false);save()
}
function barAction(k,arg){
 if(k==='homeCopy'){checkpoint();s.copyX=0;s.copyY=0;refresh(false);save();tool(tab,layer,false);return true}
 if(k==='spacing'){
 panel.innerHTML=ib('headline','chevron-left','Text tools')+'<span>Tracking</span>'+stepper('tracking',s.tracking??-2,-5,8,'Letter spacing')+line+'<span>Line height</span>'+stepper('leading',s.leading||100,85,155,'Line height','%')+ib('close','check','Done');icons();V5.spacing();locate();return true
 }
 if(k==='headline'){tool('text','title');return true}
 if(k==='nudge'){
 const name=arg.slice(0,-1),el=panel.querySelector('[data-key="'+name+'"]')
 el.value=clamp(+el.value+(arg.endsWith('+')?1:-1)*(name==='scale'?5:1),+el.min,+el.max)
 checkpoint();changed(name,+el.value);return true
 }
 if(k==='align'||k==='camera'){
 checkpoint();changed(k,k==='align'?arg:s.camera===false);tool(tab,layer,false);return true
 }
 return false
}
function bindBar(){
 panel.onfocusin=e=>{delete e.target.dataset.changed}
 panel.onchange=e=>{
 let t=e.target
 if(t.type==='number'){
 let value=clamp(Math.round(+t.value),+t.min,+t.max)
 if(!t.value){checkpoint();changed(t.dataset.key,value)}
 t.value=value
 }
 delete t.dataset.changed
 }
 panel.oninput=e=>{
 const el=e.target,key=el.dataset.key
 if(!key)return
 if(key==='part')return tool('text',el.value==='Title'?'title':'subtitle')
 if(key==='example'){if(el.selectedIndex){checkpoint();changed('badge',el.value);tool('badges')}return}
 if(el.type==='number'&&!el.value)return
 if(!el.dataset.changed){checkpoint();el.dataset.changed='1'}
 let value=el.type==='number'?clamp(Math.round(+el.value),+el.min,+el.max):el.value
 changed(key,value)
 if(key==='effect')tool('background')
 if(key==='font'||key==='subfont')el.style.fontFamily=el.value+', sans-serif'
 }
 panel.addEventListener('wheel',e=>{if(e.target.type==='number'&&document.activeElement===e.target)e.preventDefault()},{passive:false})
 strip.addEventListener('scroll',locate,{passive:true})
 window.addEventListener('resize',()=>requestAnimationFrame(()=>{locate();syncLayer()}))
 document.addEventListener('paste',e=>{
 if(dlg.open||e.target.matches('textarea,input'))return
 const imgs=[...e.clipboardData.files].filter(f=>f.type.startsWith('image/'))
 if(imgs.length){e.preventDefault();loadFiles(imgs,tab==='background'?'bg':'img')}
 })
}
function bindManipulation(){
 strip.addEventListener('pointerdown',e=>{
 swallow=false
 if(e.button!==0||gesture||!e.target.closest('.poster')||e.target.closest('.editing'))return
 const card=e.target.closest('.shot'),cv=card.querySelector('canvas')
 const kind=e.target.dataset.handle||(e.target===cv&&pick(cv,e).key==='frame'?'move':null)
 if(!kind||!cv.hits||d.shots[+card.dataset.i].locked)return
 if(kind==='move'&&fixedPhoto(d.shots[+card.dataset.i],d))return
 const h=cv.hits.find(h=>h.key===((kind==='copy'||kind==='font')?layer:'frame'))
 if(!h)return
 const center=new DOMPoint(h.width/2,h.height/2).matrixTransform(h.matrix),r=cv.getBoundingClientRect()
 let x=r.left+center.x*r.width/cv.width,y=r.top+center.y*r.height/cv.height
 gesture={bw:(Math.abs(h.matrix.a*h.width)+Math.abs(h.matrix.c*h.height))*r.width/cv.width,bh:(Math.abs(h.matrix.b*h.width)+Math.abs(h.matrix.d*h.height))*r.height/cv.height,kind,startX:e.clientX,startY:e.clientY,cx:x,cy:y,r,card,id:e.pointerId,cv,dist:Math.max(5,Math.hypot(e.clientX-x,e.clientY-y)),a:Math.atan2(e.clientY-y,e.clientX-x)}
 })
 strip.addEventListener('pointermove',e=>{
 const g=gesture
 if(!g||g.id!==e.pointerId)return
 const dx=e.clientX-g.startX,dy=e.clientY-g.startY
 if(!g.active){
 if(Math.hypot(dx,dy)<4)return
 g.active=true;swallow=true;if(e.isTrusted)strip.setPointerCapture(e.pointerId)
 if(g.kind!=='copy'&&g.kind!=='font'){select(+g.card.dataset.i);tool('frame')}
 else{g.sz=layer==='subtitle'?'subsize':'size';g.value=s[g.sz]||26;g.left=s.copyX||0;g.top=s.copyY||0}
 g.original={x:s.x,y:s.y,angle:s.angle,scale:s.scale}
 checkpoint();g.card.classList.add('manipulating')
 }
 const o=g.original
 if(g.kind==='copy'){
 let x=g.left+dx/g.r.width*100,y=g.top+dy/g.r.height*100
 let snap=!e.altKey&&Math.abs(x)*g.r.width/100<4
 g.card.classList.toggle('centerline',snap&&!d.land)
 const left=(g.cx-g.r.left)/g.r.width*100-g.left,top=(g.cy-g.r.top)/g.r.height*100-g.top
 s.copyX=snap?0:clamp(+x.toFixed(2),7-left,93-left)
 s.copyY=clamp(+y.toFixed(2),4-top,96-top)
 }else if(g.kind==='font'){
 s[g.sz]=clamp(Math.round(g.value+(dx+dy)*.48),12,g.sz==='subsize'?70:144)
 let el=panel.querySelector('[data-key="'+g.sz+'"]');if(el)el.value=s[g.sz]
 }else if(g.kind==='move'){
 let x=o.x+100*dx/g.r.width,y=o.y+100*dy/g.r.height
 const delta=(g.cx+dx-g.r.left)-g.r.width/2
 const snap=Math.abs(delta)<5&&!e.altKey
 if(snap)x-=delta*100/g.r.width
 const edgeX=[g.cx+dx-g.r.left-g.bw/2,g.cx+dx-g.r.right+g.bw/2].find(v=>Math.abs(v)<5)
 const edgeY=[g.cy+dy-g.r.top-g.bh/2,g.cy+dy-g.r.bottom+g.bh/2].find(v=>Math.abs(v)<5)
 if(!e.altKey&&!snap&&edgeX!=null)x-=edgeX*100/g.r.width
 if(!e.altKey&&edgeY!=null)y-=edgeY*100/g.r.height
 g.card.classList.toggle('edgeSnap',!e.altKey&&(edgeX!=null||edgeY!=null))
 g.card.classList.toggle('centerline',snap)
 s.x=clamp(+x.toFixed(2),-70,70);s.y=clamp(+y.toFixed(2),-70,70)
 }else if(g.kind==='scale')s.scale=clamp(Math.round(o.scale*Math.hypot(e.clientX-g.cx,e.clientY-g.cy)/g.dist),25,190)
 else{
 let a=(Math.atan2(e.clientY-g.cy,e.clientX-g.cx)-g.a)*180/Math.PI
 a=o.angle+(a+540)%360-180
 s.angle=clamp(e.shiftKey?15*Math.round(a/15):Math.abs(a)<2?0:Math.round(a),-60,60)
 }
 for(let k of ['angle','scale']){let el=panel.querySelector('[data-key="'+k+'"]');if(el)el.value=s[k]}
 refresh(false)
 })
 const finish=e=>{
 if(!gesture||gesture.id!==e.pointerId)return
 if(gesture.active){
 gesture.card.classList.remove('manipulating','centerline','edgeSnap')
 if(strip.hasPointerCapture(e.pointerId))strip.releasePointerCapture(e.pointerId)
 save();updateCurrent();if(gesture.kind==='copy')tool('text',layer,false);setTimeout(()=>swallow=false,100)
 }
 gesture=null
 }
 for(let event of ['pointercancel','pointerup','lostpointercapture'])strip.addEventListener(event,finish)
 window.addEventListener('pointerup',finish)
}
function screenBar(){
 if(s.layout==='Image only')return tool('frame',null,false)
 tool('text','title',false)
}
function actionsBar(content){
 hideBar();tab='actions'
 panel.innerHTML=content+ib('close','x','Close')
 panel.hidden=false;panel.scrollLeft=0;icons();locate()
}
