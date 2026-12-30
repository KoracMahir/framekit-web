// Live previews never write to a project. Actions delegate to the editor.
const V5=(()=>{
 const {el,row,button,caption,select,dialog,split,page}=Picks
 function cv(a,t=d,i=index,c=p.lang,pr=p,sz=3){
  let v=el('canvas','pickCanvas')
  if(a)render(v,view(a,c,pr),{...t,slot:i,lang:c},sz)
  else {v.width=46;v.height=84;let g=v.getContext('2d');g.setLineDash([4,4]);g.strokeRect(2,2,42,80)}
  return v
 }
 function tile(parent,label,fn,on,...kids){
  let b=button(label,fn,on);b.append(...kids);caption(b,label);parent.append(b);return b
 }
 function compare(label,a,b,t=d,i=index,c=p.lang){
  dialog(label,x=>split(x,cv(a,t,i,c,p,4),cv(b,t,i,c,p,4)))
 }
 function flip(input,draw){
  let holder=input.closest('label'),r=row(null,holder);holder.classList.add('pickHidden')
  for(let i=0;i<2;i++)draw(r,i,()=>{if(input.checked!==!!i)input.click();[...r.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))})
  return r
 }
 // S001–S008
 function projects(){
  for(let b of nodes('dialog [data-act^="project:"]')){
   let q=state.projects[+b.dataset.act.split(':')[1]];if(!q)continue
   let t=q.lists[q.li].sets[q.os],a=t.shots
   if(!a.length){b.append(el('span','emptyFilm','No screens yet'));continue}
   let pos=q.lastScreen>=0&&q.lastScreen<a.length?q.lastScreen:0,r=el('span','pickRow projectFilm')
   b.querySelector('.atFilm')?.remove();b.append(r)
   let last=pos
   function show(){
    r.replaceChildren()
    let start=Math.min(Math.max(pos-1,0),Math.max(0,a.length-4))
    a.slice(start,start+4).forEach((v,j)=>{let x=cv(v,t,start+j,q.lang,q);if(start+j===pos)x.classList.add('selectedPreview');r.append(x)})
    r.append(el('small','pickChip',(pos===last?'Last viewed':'Screen')+' '+(pos+1)+' / '+a.length))
   }
   show();let x,swiped=false
   b.addEventListener('pointerdown',e=>{x=e.clientX;swiped=false})
   b.addEventListener('pointerup',e=>{if(Math.abs(x-e.clientX)>24){swiped=true;pos=(pos+a.length+Math.sign(x-e.clientX))%a.length;show()}})
   b.addEventListener('click',e=>{if(swiped){swiped=false;e.preventDefault();e.stopImmediatePropagation();return}
     if(pos!==last)q.lastScreen=pos
   },true)
   b.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();pos=(pos+a.length+(e.key==='ArrowRight'?1:-1))%a.length;show()}}
  }
 }
 function modal5(t){
  if(t==='Tools'){
   let r=row(null,$('#fkSearch'))
   for(let [id,name,mark] of [['directions','Design','◈'],['matrix','Languages',p.langs.join(' / ')],['compare','Compare','A ⇄ B'],['export','Export','↓ PNG']]){
    let b=tile(r,name,()=>id==='export'?act('export'):runFx[id](),null,cv(s),el('span','pickChip',mark))
    if(id==='compare'){let other=copy(s);arrange(other,directionStart+7,index);b.prepend(cv(other))}
    if(id==='matrix'&&p.langs[1])b.prepend(cv(s,d,index,p.langs[1]))
    if(id==='export'||id==='compare')b.disabled=!d.shots.length
   }
  }
  if(t==='Projects'||t==='What are you making?')projects()

  if(t==='My sets'){
   flip($('#includeContent'),(r,i,fn)=>tile(r,i?'Images + copy':'Layout',fn,!i,cv(i?s:{...s,local:null,title:'Your headline',subtitle:'',titleRuns:null,img:null,bg:null,badge:'',demo:null,example:null})))
   nodes('[data-fk^="useSet:"]',dlg).forEach((b,i)=>{
    let a=state.personal[i].shots,r=row(b)
    for(let j=0;j<3;j++)r.append(cv(a[j],{...d,shots:a},j))
    b.addEventListener('click',()=>queueMicrotask(()=>{if(!dlg.querySelector('[data-fk=yes]'))return;let tray=row(null,dlg.querySelector('[data-fk=yes]').parentElement);a.forEach((x,j)=>tray.append(cv(x,{...d,shots:a},j)))}))
   })
   for(let b of nodes('[data-fk^="recent:"]',dlg)){
    let a=copy(s||shot(0));arrange(a,+b.dataset.fk.split(':')[1],index);b.prepend('◷ ',cv(a))
   }
  }
  if(t==='Library filters')filters()
  if(t==='Brand kit'&&s)brand()
  if(t==='Create store pages')select($('#basis'),(b,i)=>{let a=p.lists[i],z=a.sets[p.os];b.append(cv(z.shots[0],z,0),letter(a)+' · '+z.shots.length)})
  if(t==='Export pages')for(let k of ['batchOS','batchLang'])exportPicks($('#'+k))
 }
 // S017–S028
 function tools(key){
  let a=view(s)
  for(let f of nodes('select[data-key]',panel)){
   let k=f.dataset.key,kind={frame:'frame',fit:'crop',composition:'layout',badgeStyle:'badges'}[k]
   if(kind){
    let b=button(f.getAttribute('aria-label')||k,()=>{visualRail(kind);let target=$('.lensGrid [data-pick="'+({frame:devices.length+2,fit:0,composition:0,badgeStyle:0}[k])+'"]');target?.scrollIntoView({block:'nearest'})})
    b.append(cv(a),f.selectedOptions[0]?.text||k,' ▾');f.before(b);f.classList.add('pickHidden')
   }else if(k==='example'){
    let b=button('Badge examples',()=>dialog('Badges',box=>{
     let r=row(box);for(let o of [...f.options].slice(1)){
      let draft={...a,badge:o.value}
      tile(r,o.text,()=>{box.close();dialog('Badge preview',q=>{split(q,cv(a),cv(draft));if(!p.os)q.append('Check award source before export. ');tile(q,'Apply',()=>{q.close();f.value=o.value;f.dispatchEvent(new Event('input',{bubbles:true}))})})},null,cv(draft))
     }
    }));b.textContent='✧ Examples';f.before(b);f.hidden=true
   }
  }
  if(key!=='frame'||fixedPhoto(s,d))return
  for(let k of ['camera','reset']){
   let trigger=panel.querySelector('[data-act="'+k+'"]');if(!trigger)continue
   if(k==='camera'&&([3,6].includes(d.dev)||a.frame==='None')){trigger.remove();continue}
   let b=button(trigger.title||k,()=>dialog(k==='camera'?'Camera cutout':'Position & size · keep crop',box=>{
    let after=k==='camera'?{...a,camera:a.camera===false}:{...a,x:0,y:0,scale:100,angle:0}
    split(box,cv(a,d,index,p.lang,p,4),cv(after,d,index,p.lang,p,4))
    if(k==='camera'){
     let r=row(box)
     for(let v of [a,after]){let b=tile(r,v.camera===false?'No cutout':'Cutout',()=>{box.close();if(v===after)act(k)},v===a);detail(b,v,'camera')}
    }
    else {
     let v=box.querySelector('canvas'),temp=el('canvas')
     render(temp,after,{...d,slot:index,lang:p.lang},4).then(()=>{
      let h=temp.hits?.find(h=>h.key==='frame');if(!h||!v.isConnected)return
      let g=v.getContext('2d');g.save();g.setTransform(h.matrix);g.setLineDash([10,6]);g.strokeStyle='#ff6629';g.lineWidth=5;g.strokeRect(h.x,h.y,h.width,h.height);g.restore()
     })
    }
    if(k==='reset')tile(box,'Reset position & size',()=>{box.close();act(k)})
   }))
   b.innerHTML=trigger.innerHTML;trigger.replaceWith(b)
  }
  let field=panel.querySelector('[data-key=angle]')
  if(field){
   let dial=button('Rotate',()=>field.focus());dial.classList.add('angleDial');dial.textContent='↑';field.parentElement.after(dial)
   function turn(v){v=clamp(Math.round(v),-60,60);dial.style.transform='rotate('+v+'deg)';field.value=v;changed('angle',v)}
   dial.style.transform='rotate('+s.angle+'deg)'
   dial.onpointerdown=e=>{checkpoint();dial.setPointerCapture(e.pointerId)}
   dial.onpointermove=e=>{if(dial.hasPointerCapture(e.pointerId)){let r=dial.getBoundingClientRect();turn(Math.atan2(e.clientX-r.x-r.width/2,r.y+r.height/2-e.clientY)*180/Math.PI)}}
   dial.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();checkpoint();turn(+field.value+(e.key==='ArrowRight'?1:-1))}}
  }
 }
 async function detail(b,a,kind){
  let v=el('canvas','pickDetail'),full=el('canvas');b.append(v);await render(full,a,{...d,slot:index,lang:p.lang},4)
  let f=boundsOf(full,'frame');if(!f){v.remove();return}
  v.width=130;v.height=48
  let g=v.getContext('2d'),x=kind==='camera'?(f.x+f.r)/2-65:f.r-100,y=kind==='camera'?f.y-5:f.b-32
  if(kind==='corner'){x=f.x-6;y=f.y-6}
  if(kind==='camera'&&d.land){x=f.x-8;y=(f.b+f.y)/2-24}
  g.drawImage(full,-x,-y)
 }
 function rail(kind,options){
  nodes('.lensGrid [data-pick]').forEach((b,i)=>{
   let ch=options[i].change,a={...view(s),...ch}
   if(ch.frame)detail(b,a,'corner')
   if(ch.shadowPower!=null)detail(b,a,'shadow')
   if(ch.composition==='alternating'){
    let r=row(b)
    for(let j=0;j<3;j++){let n=Math.max(0,index-1)+j,x=d.shots[n];let v=cv({...view(x||s),...ch,layout:n%2?'Bottom':'Full device'},d,n);if(!x)v.style.opacity=.4;if(n===index)v.classList.add('selectedPreview');r.append(v)}
   }
   if(kind==='crop'&&ch.fit&&a.img){
    let v=el('span','cropThumb'),img=el('img','pickFit');img.src=a.img;img.alt=ch.fit
    let ratio=bodies[d.dev][2];v.style.aspectRatio=d.land?ratio:1/ratio;v.classList.toggle('fitLand',!!d.land)
    img.style.objectFit=ch.fit==='Cover'?'cover':'contain';v.append(img);b.append(v)
    if(ch.fit==='Cover'){let mask=el('i','cropMaskSmall');v.append(mask)}
   }
  })
 }
 function spacing(){
  let r=row(panel),text=el('span','guideWord',view(s).title||'Aa'),v=el('input'),h=el('input')
  text.style.fontFamily=s.font;r.append(text);text.title=view(s).title||'Aa'
  text.tabIndex=0;text.setAttribute('aria-label','Drag horizontally for tracking, vertically for leading')
  text.onpointerdown=e=>{text.setPointerCapture(e.pointerId);let x=e.clientX,y=e.clientY,a=+v.value,b=+h.value,mode
   text.onpointermove=ev=>{if(!text.hasPointerCapture(ev.pointerId))return
    let dx=ev.clientX-x,dy=ev.clientY-y;if(!mode)mode=Math.abs(dx)>Math.abs(dy)?v:h
    mode.value=mode===v?a+Math.round(dx/6):b+Math.round(dy);mode.oninput()
   }
   text.onpointerup=()=>mode?.onchange()
  }
  for(let [k,x] of [['tracking',v],['leading',h]]){
   let f=panel.querySelector('[data-key='+k+']');if(!f)continue
   x.type='range';x.min=f.min;x.max=f.max;x.value=f.value;x.setAttribute('aria-label',k)
   let initial=x.value
   x.classList.add(k==='tracking'?'trackingHandle':'leadingHandle')
   x.title=k==='tracking'?'Drag between letters · double click to reset':'Drag to change line spacing'
   function show(){text.style.letterSpacing=v.value+'px';text.style.lineHeight=h.value+'%';text.style.backgroundSize='100% '+(+h.value*.14)+'px';text.classList.toggle('nearSub',!!view(s).subtitle&&text.scrollHeight>text.clientHeight)}
   f.addEventListener('input',()=>{x.value=f.value;show()})
   x.oninput=()=>{f.value=x.value;f.dispatchEvent(new Event('input',{bubbles:true}));show()}
   x.onchange=()=>delete f.dataset.changed
   x.ondblclick=()=>{x.value=initial;x.oninput()};r.append(x);show()
  }
 }
 function segments(r,data,a){
  let tag=$('#rangeTag');if(!tag||!r.text)return
  $('#runSegments')?.remove();let bar=el('span','runSegments');bar.id='runSegments';tag.after(bar)
  for(let i=r.start;i<r.end;){
   let color=data[i]?.marker||data[i]?.color||a.fg||'#111',j=i+1
   while(j<r.end&&(data[j]?.marker||data[j]?.color||a.fg||'#111')===color)j++
   let lo=i,hi=j,b=button(r.text.slice(i,j),()=>{let area=$('.editing');if(area?.setSelectionRange){area.focus();area.setSelectionRange(lo,hi)}})
   b.onmousedown=e=>e.preventDefault();b.style.background=color;b.style.flex=String(j-i);bar.append(b);i=j
  }
 }
 // S030–S032
 function brand(){
  let r=row(dlg),font=$('[data-key=kitFont]'),color=$('#kitColor'),lock=$('#lockBrand')
  function update(){
   r.replaceChildren()
   d.shots.forEach((a,i)=>{
    let x={...a,font:font.value,color:color.value,fg:bestInk(color.value),effect:'Solid',scene:null,surface:null,bg:null}
    let b=tile(r,'#'+(i+1),()=>compare('Brand kit',a,x,d,i),null,cv(x,d,i))
    Promise.all([a,x].map(async z=>{let v=el('canvas');await render(v,view(z),{...d,slot:i,lang:p.lang},4);return v.hits?.find(h=>h.key==='title')?.rows||0})).then(([m,n])=>{if(n>m)b.append('⚠ +'+(n-m))})
   })
   for(let i of [0,1]){let a=copy(s);arrange(a,directionStart+i,index);if(lock.checked)a.font=font.value;r.append(cv(a),lock.checked?'🔒':'Aa')}
  }
  for(let x of [font,color,lock])x.addEventListener('input',update);update()
 }
 function fonts(ids){
  ids.forEach(id=>{
   let hits=[]
   for(let list of p.lists)for(let t of list.sets)t.shots.forEach((shot,i)=>{for(let lang of p.langs){
    let a={...view(shot,lang),local:null}
    if(usedFonts(a).includes(id))hits.push({a,t,i,lang})
   }})
   if(!hits.length)return
   let line=row(dlg);line.append(el('small','pickChip',id+' · '+hits.length))
   for(let {a,t,i,lang} of hits){let b={...a};for(let k of ['font','subfont','localFont'])if(b[k]===id)b[k]='Inter'
    tile(line,lang+' '+(a.font===id||a.localFont===id?'Title ':'')+(a.subfont===id?'Sub':''),()=>compare('Fallback · Inter',a,b,t,i,lang),null,cv(a,t,i,lang))}
  })
 }
 // S033–S040
 function filters(){
  let dev=$('#filterDevice'),ori=$('#filterOrientation'),count=$('#filterCount')
  dev.parentElement.hidden=ori.parentElement.hidden=true
  let r=row(null,dev.parentElement),hint=el('small','pickChip');r.after(hint)
  let refresh=()=>{
   let q=$('#filterStyle').value.trim().toLowerCase(),num=nodes('.kit').filter(k=>{
    let n=+k.dataset.kit,pack=packFor(n)
    return !(count.selectedIndex===3&&!q&&!k.closest('.packs'))&&[themes[n][0],styleById(n)?.tags,pack?.name,pack?.category,k.closest('.kitgroup')?.querySelector('.kcap')?.textContent].join(' ').toLowerCase().includes(q)
   }).length
   for(let [i,b] of [...r.children].entries())b.querySelector('.pickCaption').textContent=b.title+' · '+num+(i>1?' ⊘ 📷':'')
   hint.textContent=num+' matching names · '+(ori.selectedIndex===2||dev.selectedIndex===2?'⊘ fixed photo':'modular + photo')
  }
  for(let [v,h] of [[0,0],[1,1],[1,2],[2,1],[2,2]]){
   let sample={...d,dev:v===2?(p.os?6:3):p.os?4:0,land:h===2}
   tile(r,v?(v===1?'Phone':'Tablet')+(h===1?' ↕':' ↔'):'All',b=>{dev.selectedIndex=v;ori.selectedIndex=h;for(let z of r.children)z.setAttribute('aria-pressed',b===z);refresh()},!v,cv(s,sample))
  }
  select(count,(b,i)=>{if(i)for(let j=0;j<2**(i-1);j++)b.append(cv(d.shots[j]||s,d,j));else b.append('∞')}).classList.add('miniGroup')
  count.addEventListener('input',refresh);$('#filterStyle').addEventListener('input',refresh);refresh()
 }
 function surfaceTools(root,r){
  let pattern=root.querySelector('[data-param=kind]'),scope=root.querySelector('.artScope')
  if(scope){
   let line=row(null,scope);scope.hidden=true;line.classList.add('miniGroup');line.id='surfaceTargets'
   d.shots.forEach((a,i)=>tile(line,''+(i+1),()=>{artScope=false;window.select(i);reveal();drawWorkspace()},artScope||index===i,cv({...view(a),surface:artScope||index===i?r:a.surface},d,i)))
   tile(line,'▤ All',()=>{artScope=true;buildStudio()},artScope)
  }
  if(!pattern)return
  let spread=root.querySelector('[data-param=spread]'),angle=root.querySelector('[data-param=angle]'),scale=root.querySelector('[data-param=scale]')
  let tray=select(pattern,()=>{},{bare:true});tray.classList.add('patterns')
  function sample(obj,i=0){let v=el('canvas','patternSwatch');v.width=110;v.height=84;let g=v.getContext('2d');g.scale(.22,.224);surface(g,500,375,obj,i);return v}
  let variations=flip(spread,(box,i,fn)=>tile(box,i?'Vary':'Repeat',fn,spread.checked===!!i))
  let sizes=row(null,scale.parentElement),dial=button('Drag to rotate gradient'),lens=el('canvas','textureLoupe')
  dial.classList.add('gradDial');angle.parentElement.after(dial);root.querySelector('[data-param=grain]').parentElement.after(lens)
  let setVal=(f,n)=>{f.value=n;f.dispatchEvent(new Event('input',{bubbles:true}))}
  dial.onpointerdown=e=>dial.setPointerCapture(e.pointerId)
  dial.onpointermove=e=>{if(dial.hasPointerCapture(e.pointerId)){let b=dial.getBoundingClientRect();setVal(angle,Math.round(Math.atan2(e.clientY-b.y-b.height/2,e.clientX-b.x-b.width/2)*180/Math.PI))}}
  dial.onpointerup=()=>delete angle.dataset.started
  dial.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();setVal(angle,(+angle.value+(e.key==='ArrowLeft'?-5:5)+540)%360-180)}}
  let token=0,x=0,y=0
  lens.width=220;lens.height=80;lens.title='1:1 · original / grain'
  async function zoom(){
   let id=++token,a={...view(s),surface:copy(r)},g=lens.getContext('2d')
   for(let i=0;i<2;i++){
    let v=el('canvas');await render(v,{...a,surface:{...a.surface,grain:i?r.grain:0}},{...d,slot:index,lang:p.lang})
    if(id!==token||!lens.isConnected)return
    g.drawImage(v,x*(v.width-110),y*(v.height-80),110,80,i*110,0,110,80)
   }
  }
  let timer;function queue(){clearTimeout(timer);timer=setTimeout(zoom,220)}
  lens.onpointerdown=e=>{lens.setPointerCapture(e.pointerId);x=e.offsetX/lens.clientWidth;y=e.offsetY/lens.clientHeight;queue()}
  lens.onpointermove=e=>{if(lens.hasPointerCapture(e.pointerId)){x=clamp(e.offsetX/lens.clientWidth,0,1);y=clamp(e.offsetY/lens.clientHeight,0,1);queue()}}
  function paint(){
   nodes('#surfaceTargets canvas').forEach((v,i)=>{if(artScope||i===index)render(v,{...view(d.shots[i]),surface:r,scene:null,bg:null},{...d,slot:i,lang:p.lang},3)})
   Array.from(tray.children).forEach((b,j)=>b.replaceChildren(sample({...r,kind:pattern.options[j].value})))
   Array.from(variations.children).forEach((b,i)=>{b.querySelectorAll('canvas').forEach(v=>v.remove());for(let j=0;j<3;j++)b.append(sample({...r,spread:!!i},j))})
   sizes.replaceChildren()
   for(let z of [40,r.scale,210])tile(sizes,z+'%',()=>setVal(scale,z),z===r.scale,sample({...r,scale:z}))
   dial.style.background='linear-gradient('+(r.angle+90)+'deg,'+r.colors.join(',')+')';dial.textContent='↻ '+r.angle+'°';queue()
  }
  root.addEventListener('input',function update(){if(!tray.isConnected){root.removeEventListener('input',update);return}paint()});paint()
 }
 // S041–S048
 function imports(ledger,rows,draw,device,tray){
  let active=null,cells=nodes('button',tray)
  cells.forEach((b,n)=>{
   let i=n%d.shots.length,c=p.langs[Math.floor(n/d.shots.length)],a=d.shots[i]
   let matches=rows.filter(x=>x.ok&&x.c===c&&x.i===i&&(device==='All'||x.format===device))
   b.prepend(cv(matches.length?{...view(a,c),local:null,img:matches[0].url}:a,d,i,c));b.classList.add('destTile')
   if(!matches.length)b.classList.add('freeSlot')
   let old=b.onclick;b.onclick=()=>{
    if(active){if(!matches.length){active.i=i;active.c=c;draw()}return}
    if(matches.length<=1)return old()
    dialog('Choose image · '+c+' '+(i+1),box=>{let r=row(box)
     for(let x of matches){let img=el('img');img.src=x.url;img.width=84;img.alt=x.f.name
      let names=matches.map(z=>z.f.name),start=0,end=0;while(start<x.f.name.length&&names.every(v=>v[start]===x.f.name[start]))start++;while(end<x.f.name.length-start&&names.every(v=>v.at(-end-1)===x.f.name.at(-end-1)))end++;tile(r,(x.f.name.slice(start,x.f.name.length-end)||x.f.name)+' '+x.dim,()=>{matches.forEach(y=>{if(x!==y)y.c=null});box.close();draw()},null,img)}
    })
   }
  })
  for(let item of nodes('.ledgerTile',ledger)){
   let x=rows[item.dataset.file];if(!x.ok)continue
   let r=row(item),im=item.querySelector('img'),b=tile(r,'Assign',()=>{
    active=active===x?null:x;for(let t of nodes('.assignFile',ledger))t.setAttribute('aria-pressed',!!active&&b===t)
    tray.classList.toggle('choosing',!!active)
    if(active)tray.querySelector('.freeSlot')?.focus({preventScroll:true})
   },false);b.classList.add('assignFile');im.onclick=()=>b.click()
   for(let f of ['Phone','Tablet'])tile(r,f,()=>{x.format=f;draw()},x.format===f,el('span','devIcon '+f+(x.wide?' landscape':'')))
  }
 }
 function locale(cell,a,i,c){
  let r=row(cell),source=cv(a,d,i,p.langs[0]),main=cell.querySelector('canvas')
  source.title='Original · '+p.langs[0];r.append(source)
  let size=cell.querySelector('[data-property=localSize]')
  let original=el('canvas')
  async function guide(){
   await render(original,{...view(a,c),localSize:null},{...d,slot:i,lang:c},4)
   let t=boundsOf(original,'title')
   if(t&&size.value){
    let g=main.getContext('2d');g.save();g.setLineDash([4,3]);g.strokeStyle='#ff712e';g.lineWidth=2;g.beginPath();g.moveTo(t.x,t.b);g.lineTo(t.r,t.b);g.stroke();g.restore()
   }
  }
  size.addEventListener('input',()=>requestAnimationFrame(guide));if(size.value)requestAnimationFrame(guide)
  for(let [k,name] of [['title','T'],['subtitle','T₂'],['img','▧']]){
   let input=cell.querySelector(k==='img'?'input[type=file]':'[data-property='+k+']')
   let b=button(k,()=>k==='img'?input.click():input?.focus())
   let update=()=>{let own=c===p.langs[0]||(k==='img'?cell._image||loc(a,c).img:input?.dataset.dirty?input.value||input.dataset.blank:loc(a,c)[k]!=null);b.textContent=name+(own?' ✓':' ↗')}
   input?.addEventListener('input',update);cell.refreshLinks??=[];cell.refreshLinks.push(update);update();r.append(b)
  }
  main.tabIndex=0;main.onclick=()=>{let x=cell.querySelector('.fkBtn');if(!cell.querySelector('.fitCandidate'))x?.click()
   dialog('Compare fit · '+c,box=>{let v=el('canvas');v.width=main.width;v.height=main.height;v.style.maxWidth='100%';v.getContext('2d').drawImage(main,0,0);box.append(v);tile(box,'Use smaller size',()=>{cell.querySelector('.fitCandidate')?.click();box.close()})})}
  main.onkeydown=e=>{if(e.key==='Enter')main.click()}
 }
 function clashMark(v){
  let f=boundsOf(v,'frame');if(!f)return
  for(let k of ['title','subtitle']){
   let t=boundsOf(v,k);if(!t)continue
   let x=Math.max(f.x,t.x),y=Math.max(f.y,t.y),w=Math.min(f.r,t.r)-x,h=Math.min(f.b,t.b)-y
   if(w<=0||h<=0)continue
   let g=v.getContext('2d');g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#d1343460';g.fillRect(x,y,w,h)
   g.strokeStyle='#fff';g.lineWidth=2;for(let i=-h;i<w;i+=7){g.beginPath();g.moveTo(x+i,y+h);g.lineTo(x+i+h,y);g.stroke()}g.restore()
  }
 }
 // S049–S054
 function relations(){
  let grid=$('.coverGrid'),cards=[...grid.children]
  p.lists.forEach((a,i)=>{
   let parent=p.lists.findIndex(b=>a.parentKey&&a.parentKey===b.sourceKey)
   if(parent<0)return
   let card=cards[i];card.prepend(el('small','pickChip','↳ '+p.lists[parent].name+(a.linked?' ↗':' · manual')))
   cards[parent].after(card)
   for(let ev of ['focus','pointerenter'])cards[parent].addEventListener(ev,()=>card.classList.add('selectedPreview'))
   for(let ev of ['blur','pointerleave'])cards[parent].addEventListener(ev,()=>card.classList.remove('selectedPreview'))
  })
 }
 function syncCopy(a,i){
  let b=copy(d.shots[i]);if(a){b.local={...b.local,...a.local};if(!i){b.title=a.title;b.titleRuns=a.titleRuns}}return b
 }
 function syncPick(children,chosen){
  let f=$('#syncScope'),t=$('dialog .atFilm'),start=null
  let r=row(null,t);t.hidden=true
  let boxes=d.shots.map((_,i)=>$('#pick'+i))
  boxes.forEach(b=>b.parentElement.classList.add('pickHidden'))
  function range(i,j){
   let sel=chosen();f.selectedIndex=2
   boxes.forEach((b,n)=>b.checked=i===j?(n===i?!sel.includes(n):sel.includes(n)):n>=Math.min(i,j)&&n<=Math.max(i,j))
   f.dispatchEvent(new Event('change',{bubbles:true}))
  }
  d.shots.forEach((a,i)=>{
   let b=tile(r,''+(i+1),()=>range(i,i),false,cv(a,d,i))
   b.onpointerdown=()=>start=i
   b.onpointerup=e=>{let dst=[...r.children].indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('button'))
    if(start!=null&&dst>=0&&dst!==start){range(start,dst);b.addEventListener('click',ev=>{ev.preventDefault();ev.stopImmediatePropagation()},{once:true,capture:true,signal:AbortSignal.timeout(350)})}start=null}
   b.onpointercancel=()=>start=null
  })
  let diffs=row(dlg)
  function update(){
   let active=chosen();dlg.querySelector('[data-fk=pushPages]').disabled=!active.length;[...r.children].forEach((b,i)=>b.setAttribute('aria-pressed',active.includes(i)))
   diffs.replaceChildren()
   for(let child of children)for(let i of active){
    let set=child.sets[p.os],a=set.shots[i],b=syncCopy(a,i)
    tile(diffs,child.name+' · '+(i+1)+(!i?' 🔒 T':'')+(a?.local?' 🔒 Aa':''),()=>compare(child.name,a,b,set,i),null,cv(a,set,i),cv(b,set,i))
   }
  }
  f.addEventListener('change',update);update()
 }
 // S057–S064
 function store(){
  select($('#storeList'),(b,j)=>{let q=p.lists[j],t=q.sets[p.os];b.append(cv(t.shots[0],t,0),q.main?'★':'')})
  select($('#storeLang'),(b,i)=>b.append(cv(d.shots[0],d,0,p.langs[i])))
  select($('#storeOS'),(b,i)=>{let v=el('span','shopBadge');v.innerHTML=i?play:apple;b.append(v)})
  select($('#storeSize'),(b,i)=>{let v=el('span','screenSimulation '+(i?'wide':''));for(let j=0;j<3;j++)v.append(cv(d.shots[j],d,j));b.append(v)})
 }
 function exportPicks(f){
  let isLang=/lang/i.test(f.id)
  return select(f,(b,i,o)=>{
   if(isLang){
    for(let c of (o.text==='All languages'?p.langs:[o.text])){
     let a=d.shots[0];b.append(cv(a,d,0,c));if(c!==p.langs[0]&&a&&['title','img'].some(k=>a[k]&&loc(a,c)[k]==null))b.append('↗')
    }
   }else for(let os of (i===2?[0,1]:[i])){
    let t=l.sets[os];b.append(cv(t.shots[0],t,0),el('small','',devices[t.dev][0]+' '+dims(t).join('×')+(!t.shots.length?' ⚠':'')))
   }
  })
 }
 function preflight5(rows){
  let root=$('#preflight');if(!root)return
  nodes('[data-fk^="fix:"]',root).forEach((b,i)=>{
   let z=rows[i],t=p.lists[z.j].sets[z.o]
   b.prepend(el('span','pickChip',z.block?'⊘':z.issues.length?'⚠':'✓'))
   if(z.issues.length){let poster=t.shots[z.i]?el('canvas','pickCanvas'):cv(null);b.prepend(poster)
    if(t.shots[z.i])render(poster,view(t.shots[z.i],z.code),{...t,slot:z.i,lang:z.code},4).then(()=>{
     let key=/subtitle/i.test(z.issues.join())?'subtitle':/font|title/i.test(z.issues.join())?'title':/award/i.test(z.issues.join())?'badge':'frame',f=boundsOf(poster,key);if(!f)return
     let g=poster.getContext('2d');g.lineWidth=6;g.strokeStyle='#ff5c31';g.strokeRect(f.x,f.y,f.r-f.x,f.b-f.y)
    })
    b.append(/font|title|subtitle/i.test(z.issues.join())?' T':' ▧')}
  })
 }
 function batch(root,rows,ready){
  let arr=rows.filter(x=>ready.has(x.dir+x.name))
  page(root,arr,(r,z)=>{
   let t=p.lists[z.j].sets[z.o],a=view(t.shots[z.i],z.code),prev=priorPage.get(z.dir+z.name),old=prev?{...a,...prev,local:null}:null
   let b=tile(r,z.code+' · '+(z.i+1),()=>{p.li=z.j;p.lang=z.code;p.os=z.o;index=z.i;finish('Screen '+(z.i+1));if(z.issues.length)markIssue(z.issues);reveal()},null,cv(old,t,z.i,z.code),cv(a,t,z.i,z.code))
   b.title=z.issues.join(', ')||'Open screen'
   if(prev)tile(r,'⇄',()=>compare('Last export',old,a,t,z.i,z.code))
  })
  root.prepend(el('small','pickChip',(rows.length-arr.length)+' excluded'))
 }
 return {modal5,tools,rail,spacing,segments,fonts,surfaceTools,imports,locale,clashMark,relations,syncPick,syncCopy,store,preflight5,batch,cv,tile}
})()
V5.diff=(a,b)=>{
 let keys={theme:'◈',title:'T',subtitle:'T₂',img:'▧',font:'Aa',angle:'∠',composition:'▥',bg:'◩',fg:'◒',color:'◐',subcolor:'◑',surface:'▦',fit:'⛶',panX:'↔',panY:'↕',cropZoom:'⊕',size:'T↕',scale:'⤢',titleRuns:'T*',subtitleRuns:'T₂*'}
 const stable=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(n=>[n,x[n]])):x)
 return Object.keys(keys).filter(k=>a[k]!==b[k]&&stable(a[k])!==stable(b[k])).map(k=>keys[k])
}

V5.format=(w,h)=>Math.max(w,h)/Math.min(w,h)<1.7?'Tablet':'Phone'

V5.modelButton=function(host){
 const {el,button,dialog}=Picks
 host.querySelector('select').hidden=true
 let trigger=button('Device model',()=>dialog('Device frame',box=>{
  let grid=el('div','frameChoices');box.append(grid)
  devices.forEach(([name,x,y],i)=>{
   if((i>=4)!==!!p.os)return
   let tile=button(name,()=>{box.close();if(i!==d.dev)act('dev:'+i)},i===d.dev)
   let frame=el('span','frameArt model'+i),cv=V5.cv(s&&{...s,layout:'Image only',frame:'None',angle:0,composition:'',x:0,y:0,scale:108,camera:false,scene:null,badge:'',look:null},{...d,dev:i,land:false},index)
   frame.style.aspectRatio=x+'/'+y;frame.append(cv)
   tile.append(frame,el('strong','',name),el('small','',(d.land?[y,x]:[x,y]).join(' × ')))
   grid.append(tile)
  })
 }))
 trigger.className='deviceTrigger'
 trigger.append(el('span','',devices[d.dev][0]),' ▾')
 host.append(trigger)
}
