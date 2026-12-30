
function visualRail(kind='frame'){
 if(!d.shots.length)return toast('Add a screen first')
 if(dlg.open)dlg.close()
 $('#visualRail')?.remove()
 let rail=document.createElement('div');rail.className='visualRail fxControl';rail.id='visualRail';document.body.append(rail);size();reveal()
 const ref=s,orig=copy(view(s)),set={...d,slot:index,lang:p.lang},cv=$('.selected canvas')
 let options=[],picked=-1,chosen,original=copy(orig)
 const add=(name,change={},extra={})=>options.push({name,change,...extra})
 let tabs={frame:'Devices',crop:'Crop',layout:'Layout',background:'Art',badges:'Badges',style:'Style'}
 let extra=''
 if(kind==='frame'){
 devices.forEach(([name],i)=>{
 let os=i<4?0:1,t=p.lists[p.li].sets[os],sim=[3,6].includes(i)&&![3,6].includes(d.dev)
 add(name,{}, {set:{...set,dev:i},detail:dims({dev:i,land:d.land}).join(' × ')+(sim?' · Simulated':''),os,dev:i})
 })
 extra='<div class="lensScale">'+bodies.map(([w,h],i)=>'<button data-pick="'+i+'" title="'+devices[i][0]+'" style="width:'+w*.32+'px;height:'+h*.32+'px"></button>').join('')+'</div>'
 for(let land of [false,true])add(land?'Landscape':'Portrait',{},{set:{...set,land},land,detail:dims({...set,land}).join(' × ')})
 for(let frame of ['Titanium','Black','Gold','None'])add(frame,{frame},{detail:frame==='None'?'Bare display':'Frame finish'})
 }else if(kind==='crop'){
 add('Fit · full image',{fit:'Contain'});add('Fill · crop edges',{fit:'Cover'})
 for(let angle of [-7,0,7])add(angle+'°',{angle})
 for(let v of [0,12,36,58])add(v?'Shadow '+v:'No shadow',{shadowPower:v})
 add('Reset crop',{cropZoom:1,fit:'Contain',panX:0,panY:0})
 if(orig.img)extra=`<div class="focusImage"><img src="${esc(orig.img)}" alt="Original screenshot"><i></i><b></b></div><small>Drag to set the focal point · dotted line marks the safe area</small><button id="actualPixels">1:1</button>`
 }else if(kind==='layout'){
 add('Classic · original',{composition:null,layout:'Top',angle:0,scale:100});add('Alternating',{composition:'alternating',layout:index%2?'Bottom':'Full device'})
 for(let [name,layout,angle,scale] of presets)add(name,{layout,angle,scale,composition:'hero'})
 for(let [id,name] of Object.entries({duo:'Two devices',stack:'Stack',detail:'Feature zoom',crop:'Oversize',bleed:'Full bleed',statement:'Text only',editorial:'Editorial'}))add(name,{composition:id,layout:id==='bleed'?'Image only':'Full device'},{detail:d.shots.length===1&&['duo','stack'].includes(id)?'Add a second screen':''})
 }else if(kind==='background'){
 for(let [c,f] of [['#f5f5ec','#141913'],['#1a2823','#fdf7ea'],['#ff633f','#1a1b17'],['#d1d8ff','#1f2340']])add(c,{color:c,fg:f,effect:'Solid',scene:null,surface:null,bg:null})
 recipes.slice(0,12).forEach(v=>add(v.name||'Texture',{surface:copy(v),fg:bestInk(v.colors[0]),scene:null,bg:null}))
 looks.forEach((v,i)=>{let a=copy(orig);applyLook(a,i+1);add(v.name,{scene:a.scene,surface:null,fg:a.fg,bg:null,font:a.font},{detail:v.box&&(d.land||[3,6].includes(d.dev))?'Portrait phone only':''})})
 for(let dim of [15,35,60])add('Dim '+dim+'%',{dim})
 }else if(kind==='badges'){
 badgeModes.forEach(badgeStyle=>add(badgeStyle,{badgeStyle,badge:orig.badge||'Made for travel'}))
 add('Hide badge',{badge:''})
 if(/#1|best|award/i.test(orig.badge||''))extra='<small>⚠ Check award source before export</small>'
 }else{
 directions.forEach(([name],i)=>{let a=copy(orig);arrange(a,directionStart+i,index);add(name,Object.fromEntries(Object.keys(a).filter(k=>!['img','local','title','subtitle','titleRuns','subtitleRuns'].includes(k)).map(k=>[k,a[k]])),{detail:directions[i][1]})})
 }
 rail.innerHTML=`<div class="atBar"><strong>Screen ${index+1}</strong><em></em><button id="lensClose" aria-label="Close preview">✕</button></div><div class="lensTabs">${Object.entries(tabs).map(([k,v])=>'<button data-kind="'+k+'" class="'+(kind===k?'isOn':'')+'">'+v+'</button>').join('')}</div><div class="proofSplit"><canvas></canvas><canvas></canvas><input aria-label="Compare before and after" type="range" min="0" max="100" value="50"></div><div class="atBar"><small>Original</small><em></em><strong id="lensTitle">Try a look</strong></div>${extra}<div class="lensGrid">${options.map((a,i)=>`<button data-pick="${i}" ${a.detail?.includes('only')||a.detail?.startsWith('Add a')?'disabled':''}><canvas></canvas><span>${esc(a.name)}</span><small>${esc(a.detail||'')}</small></button>`).join('')}</div><div class="lensFoot"><button id="lensUndo">Reset</button><button id="lensDo" disabled class="isOn">Apply</button></div>`
 let [old,newer]=nodes('.proofSplit canvas');render(old,orig,set,2);render(newer,orig,set,2)
 $('.proofSplit input').oninput=e=>newer.style.clipPath='inset(0 0 0 '+e.target.value+'%)'
 function restore(){cv.style.objectFit='';if(ref===s&&cv.isConnected)render(cv,view(s),set,true)}
 function tryOne(i,commit=false){
 let option=options[i];if(!option||ref!==s)return
 let a={...orig,...option.change},t=option.set||set
 $('#lensTitle').textContent=option.name
 if(commit){gradientControl(rail,option,tryOne,i);chosen=option;picked=i;$('#lensDo').disabled=false;nodes('[data-pick]',rail).forEach(b=>b.classList.toggle('isOn',+b.dataset.pick===i))}
 render(newer,a,t,2)
 if(!option.set)render(cv,a,t,true);else{render(cv,a,t,2);cv.style.objectFit='contain'}
 }
 nodes('[data-kind]',rail).forEach(b=>b.onclick=()=>{restore();visualRail(b.dataset.kind)})
 nodes('[data-pick]',rail).forEach(b=>{
 let i=+b.dataset.pick,v=options[i]
 if(v.detail?.includes('Simulated'))b.classList.add('simulation');if(b.firstChild?.tagName==='CANVAS')render(b.firstChild,{...orig,...v.change},v.set||set,3)
 b.onfocus=()=>tryOne(i);b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!b.disabled)tryOne(i)}
 b.onclick=()=>tryOne(i,true)
 })
 V5.rail(kind,options)
 $('.lensGrid').onpointerleave=()=>picked>=0?tryOne(picked):restore()
 if($('.focusImage')){
 let f=$('.focusImage'),img=f.querySelector('img');f.dataset.cx=(100+(orig.panX||0))/200;f.dataset.cy=(100+(orig.panY||0))/200
 f.dataset.zoom=orig.cropZoom||1
 f.insertAdjacentHTML('afterend','<label class="cropControl">Crop <input type="range" min="100" max="300" value="'+Math.round(f.dataset.zoom*100)+'"><output></output></label>')
 const range=$('.cropControl input')
 function cropScale(){f.dataset.zoom=options[1].change.cropZoom=+range.value/100;range.nextElementSibling.textContent=range.value+'%';cropMask(f,img);tryOne(1,true)}
 range.oninput=cropScale;range.nextElementSibling.textContent=range.value+'%'
 let grip=document.createElement('button');grip.className='cropGrip';grip.title='Drag to crop';grip.textContent='↘';f.querySelector('b').append(grip)
 grip.onpointerdown=e=>{e.stopPropagation();let x=e.clientX,y=e.clientY,start=+range.value;grip.setPointerCapture(e.pointerId);grip.onpointermove=v=>{if(grip.hasPointerCapture(v.pointerId)){range.value=start+x-v.clientX+y-v.clientY;cropScale()}}}
 grip.onclick=()=>range.focus()
 img.onload=()=>cropMask(f,img);if(img.complete)cropMask(f,img);$('#actualPixels').onclick=()=>{f.classList.toggle('actual');cropMask(f,img)}
 function point(e){let r=img.getBoundingClientRect(),x=clamp((e.clientX-r.x)/r.width,0,1),y=clamp((e.clientY-r.y)/r.height,0,1)
 cropMask(f,img,x,y);Object.assign(f.querySelector('i').style,{left:x*100+'%',top:y*100+'%'})
 Object.assign(options[1].change,{panX:Math.round(x*200-100),panY:Math.round(y*200-100)});tryOne(1,true)}
 f.onpointerdown=e=>{f.setPointerCapture(e.pointerId);point(e)}
 f.onpointermove=e=>{if(f.hasPointerCapture(e.pointerId))point(e)}
 }
 $('#lensClose').onclick=()=>{restore();rail.remove();size()}
 $('#lensUndo').onclick=()=>{restore();visualRail(kind)}
 $('#lensDo').onclick=()=>{
 if(!chosen||s!==ref)return rail.remove()
 cv.style.objectFit='';checkpoint()
 if(chosen.dev!=null){p.os=chosen.os;sync();changeDevice(chosen.dev)}
 else if(chosen.land!=null)d.land=chosen.land
 else for(let [k,v] of Object.entries(chosen.change))edit(s,k,v)
 rail.remove();paint();reveal()
 }
 if(kind==='background'){
 let b=document.createElement('button');b.textContent='Inspect texture · 1:1';b.type='button'
 b.onclick=async()=>{
 if(chosen?.change.surface){let target=document.createElement('canvas');target.width=210;target.height=120;let full=document.createElement('canvas')
 await render(full,{...orig,...chosen.change},set)
 target.getContext('2d').drawImage(full,0,0);rail.querySelector('.vTexture')?.remove();target.className='vTexture';b.after(target)}
 else toast('Select a texture first')
 }
 $('.lensGrid').before(b)
 }
 rail.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();$('#lensClose').click()}}
 if(kind==='layout'&&d.shots.length===1)$('.lensGrid').insertAdjacentHTML('afterbegin',fx('appendImage','＋ Choose image','emptyPhone'));$('#lensClose').focus({preventScroll:true})
}
Object.assign(runFx,{appendImage(){ $('#lensClose')?.click();upload('append') },visual:k=>visualRail(k||'frame')})
document.addEventListener('pointerdown',e=>{if($('#visualRail')&&!e.target.closest('#visualRail'))$('#lensClose')?.click()},true)
function proofKits(){
 let old=$('[data-fk=useKit]');if(!old)return
 let available=[0,1,2,3].find(i=>!family().some(x=>x.concept===i))
 if(available===undefined)return
 let options=document.createElement('div');options.className='atFilm';old.parentElement.before(options)
 for(let n=0;n<4;n++){
 let q=family().find(v=>v.concept===n),el=document.createElement('button');el.type='button';el.className='fkBtn';el.textContent='ABCD'[n]+(q?' · Used':' +')
 if(q){let t=q.sets[p.os],cv=document.createElement('canvas');if(t.shots[0]){el.prepend(cv);render(cv,view(t.shots[0]),{...t,lang:p.lang,slot:0},3)}el.disabled=true}
 else el.onclick=()=>{available=n;runFx.newDesign()}
 options.append(el)
 }
 old.insertAdjacentHTML('beforebegin',fx('newDesign','Save as '+ 'ABCD'[available]))
 runFx.newDesign=()=>{
 checkpoint();let next=copy(l);next.main=false;next.concept=available;next.name=baseName(l)+' · '+'ABCD'[available]
 p.li=p.lists.push(next)-1;sync();runFx.useKit()
 }
}


function fileMap(){
 modal('Match screenshots',fxRow('<label class="uploadFont">Choose folder<input type="file" webkitdirectory multiple hidden></label><label class="uploadFont">Choose images<input type="file" multiple hidden accept="image/png,image/jpeg,image/webp"></label>')+note('Drop images · de-DE/03.webp')+'<div id="ledger"></div>','fxLarge')
 const ledger=$('#ledger')
 let rows=[],filter=0,device='All',generation=0
 function accept(files){
 clearUrls()
 rows=Array.from(files,f=>{
 let parts=(f.webkitRelativePath||f.name).split('/'),c=p.langs.find(x=>parts.includes(x)),i=parseInt(f.name)-1,url=URL.createObjectURL(f);urls.push(url)
 return {url,f,c,i,ok:/^image\/(jpeg|png|webp)$/.test(f.type)}
 })
 device='All'
 let batch=++generation
 ledger.replaceChildren()
 let queue=Picks.row(ledger)
 rows.forEach(x=>{x.card=Picks.el('span','pickChip','▯ …');queue.append(x.card)})
 Promise.all(rows.map(async x=>{let im=new Image();im.src=x.url;try{await im.decode();x.dim=im.width+'×'+im.height;x.wide=im.width>im.height;x.format=V5.format(im.naturalWidth,im.naturalHeight);im.width=48;x.card.replaceChildren(im)}catch{x.ok=false;x.card.textContent='⊘ '+x.f.name}})).then(()=>{if(generation===batch&&ledger.isConnected)draw()})
 }
 function draw(){
 for(let x of rows)x.status=!x.ok||!x.c||!d.shots[x.i]?2:rows.some(y=>(device==='All'||device===y.format)&&x!==y&&y.ok&&y.i===x.i&&y.c===x.c)?1:0
 let visible=x=>device==='All'||device===x.format;let matched=rows.filter(x=>visible(x)&&!x.status)
 ledger.innerHTML=fxRow(['All','Phone','Tablet'].map(t=>'<button class="fkBtn '+(t===device?'primary':'')+'" data-format="'+t+'">'+t+' · '+rows.filter(x=>t==='All'||x.format===t).length+'</button>').join(''))+fxRow(['All','Matched','Duplicate','Skipped'].map((k,i)=>fx('byStatus:'+i,k+' '+rows.filter(r=>!i||r.status===i-1).length,i===filter?'primary':'')).join(''))+'<div class="ledgerGrid">'+rows.map(({url,f,c,i,status,ok},j)=>!visible(rows[j])||filter&&status!==filter-1?'':`<div class="ledgerTile" data-file="${j}"><b>${esc(f.name)}</b><div class="atFilm"><img alt="Input" src="${url}"><canvas aria-label="Before"></canvas><canvas aria-label="After"></canvas></div><small>${['✓ Matched','⚠ Choose one','— Skipped'][status]}</small>${ok?'<select aria-label="Language">'+opt(['Skip',...p.langs],p.langs.indexOf(c)+1)+'</select><select aria-label="Screen">'+opt(['No screen',...d.shots.map((a,i)=>String(i+1).padStart(2,'0')+' · '+a.title)],d.shots[i]?i+1:0)+'</select>':''}</div>`).join('')+'</div>'+note((p.langs.length*d.shots.length-matched.length)+' images unchanged')+fx('applyFiles','Import '+matched.length,'primary')
 nodes('.ledgerTile').forEach(el=>{
 let x=rows[el.dataset.file],a=d.shots[x.i],img=el.querySelector('img')
 img.onload=()=>el.querySelector('small').textContent+=' · '+(x.dim||'')+' '+(x.format||'')
 img.onerror=()=>{if(x.ok){x.ok=false;draw()}}
 let [lang,slot]=nodes('select',el);if(!lang)return
 lang.onchange=()=>{x.c=p.langs[lang.selectedIndex-1];draw()};slot.onchange=()=>{x.i=slot.selectedIndex-1;draw()}
 if(a&&x.c){let vs=view(a,x.c);nodes('canvas',el).forEach((cv,j)=>render(cv,j?{...vs,img:x.url}:vs,{...d,lang:x.c,slot:x.i},3))}
 })
 importTargets(ledger,rows,draw,device);V5.imports(ledger,rows,draw,device,ledger.querySelector('.atDropCells'))
 nodes('[data-format]',ledger).forEach(b=>b.onclick=()=>{device=b.dataset.format;draw()})
 runFx.applyFiles=async()=>{
 if(!matched.length)return
 let values=await Promise.all(matched.map(r=>new Promise(done=>{let f=new FileReader;f.onload=()=>done(f.result);f.onerror=()=>done(null);f.readAsDataURL(r.f)})))
 if(!ledger.isConnected)return
 checkpoint();matched.forEach(({i,c},j)=>{if(!values[j])return;let a=d.shots[i];if(c===p.langs[0])a.img=values[j];else{a.local??={};a.local[c]??={};a.local[c].img=values[j]}})
 finish('Imported '+values.filter(Boolean).length+' images');localGrid();$('.localeCell[data-needs=yes]')?.scrollIntoView({block:'center'})
 }
 }
 runFx.byStatus=i=>{filter=+i;draw()}
 nodes('input[type=file]',dlg).forEach(el=>el.onchange=()=>accept(el.files))
 dlg.ondragover=e=>e.preventDefault();dlg.ondrop=e=>{e.preventDefault();if(e.dataTransfer.files.length)accept(e.dataTransfer.files)}
}
runFx.matchImages=fileMap
function matrixStatus(){
 let cells=nodes('.localeCell')
 for(let el of cells){
 let [i,j]=el.dataset.cell.split(',').map(Number),a=d.shots[i],c=p.langs[j],local=loc(a,c)
 let status=['title','subtitle','img'].map(key=>!j?'Source':local[key]===''?'Blank':local[key]!=null?'✓':a[key]?'Linked':'—')
 tryLocalFit(el,a,i,c);el.dataset.needs=status.includes('Linked')?'yes':'no'
 if(j){let q=el.querySelector('[data-property=subtitle]'),b=document.createElement('button');b.type='button';b.className='fkBtn';b.textContent='Hide subtitle';b.onclick=()=>{q.value='';q.dataset.blank='1';q.dispatchEvent(new Event('input'));b.textContent='Hidden · use source';b.onclick=()=>{delete q.dataset.blank;q.value='';q.dispatchEvent(new Event('input'));b.textContent='Using source'}};el.append(b)}
 
 el.insertAdjacentHTML('beforeend',note(['Title','Sub','Image'].map((k,i)=>k+' '+status[i]).join(' · '))+'<label class="uploadFont">＋ Image<input hidden type=file accept="image/png,image/webp,image/jpeg"></label>')
 el.querySelector('[type=file]').onchange=e=>{let r=new FileReader;r.onload=()=>{el._image=r.result;el.refreshLinks?.forEach(f=>f());localeProof(el,view(a,c),i,c)};if(e.target.files.length)r.readAsDataURL(e.target.files[0])};V5.locale(el,a,i,c)
 }
 $('.fxScroll')?.insertAdjacentHTML('beforebegin',fx('unfinished','Only unfinished'))
 runFx.unfinished=()=>{let btn=$('[data-fk=unfinished]'),hide=btn.textContent==='Only unfinished';btn.textContent=hide?'Show all screens':'Only unfinished';for(let row of nodes('dialog tbody tr'))row.hidden=hide&&!row.querySelector('[data-needs=yes]')}
}
function film(el,t=d,lang=p.lang){
 let tray=document.createElement('div');tray.className='atFilm';el.prepend(tray)
 t.shots.forEach((a,i)=>{let cv=document.createElement('canvas');tray.append(cv);render(cv,view(a,lang),{...t,slot:i,lang},3)})
 return tray
}
function visualDialog(t){
 if(t==='What are you making?'){let el=dlg.querySelector('[data-fk=dismiss]');if(el){el.classList.add('bigContinue');film(el,{...d,shots:d.shots.slice(0,3)})}}
 if(t==='What are you making?')nodes('dialog [data-act^="project:"]').forEach(el=>{let q=state.projects[+el.dataset.act.split(':')[1]];if(!q)return;let set=q.lists[q.li].sets[q.os];film(el,{...set,shots:set.shots.slice(-3)},q.lang);el.insertAdjacentHTML('beforeend','<small>'+q.langs.length+' languages</small>')})
 if(t==='Create screenshots'){dlg.insertAdjacentHTML('beforeend',fx('atlasSample','Explore demo canvas'))}
 if(t==='Create store pages'){let tray=film(dlg);$('#basis').addEventListener('change',()=>{tray.remove();tray=film(dlg,p.lists[$('#basis').selectedIndex].sets[p.os])})}
 if(t==='New store listing'||t==='New language')film(dlg)
 if(t==='Brand kit'){if(/^data:image\//.test(p.appIcon||'')){let image=new Image();image.src=p.appIcon;image.width=44;image.height=44;image.style.borderRadius='12px';dlg.append(image)}
 let cv=document.createElement('canvas');cv.style.cssText='width:98px;display:block;margin:10px auto';dlg.append(cv)
 let change=()=>{let col=$('#kitColor').value;render(cv,{...view(s),color:col,fg:bestInk(col),scene:null,surface:null,effect:'Solid',bg:null,font:$('[data-key=kitFont]').value},{...d,slot:index},2)}
 $('#kitColor').oninput=$('[data-key=kitFont]').onchange=change;change()
 }
 if(t==='Export pages'){let tray=film(dlg);tray.insertAdjacentHTML('beforebegin',fx('atlas','Select on canvas'))}
}
function batchBefore(rows,ready){V5.batch($('#vBatch'),rows,ready)}
function placeSub(cv){
 if(!cv.closest('.selected'))return
 const slot=cv.closest('.shot'),hint=slot.querySelector('.subEntry'),hit=cv.hits?.find(x=>x.key==='title')
 if(!hint||!hit||view(s).subtitle||d.land||s.layout==='Image only')return
 const m=hit.matrix,y=(m.b*hit.x+m.d*(hit.y+hit.height)+m.f)*cv.clientWidth/cv.width
 let room=cv.clientHeight*(s.layout==='Bottom'?1:.26)-y
 if(y>0&&room>25&&s.composition!=='statement'){
 cv.parentElement.append(hint);hint.style.top=(y+2)+'px'
 }else if(hint.parentElement!==slot.querySelector('.meta'))slot.querySelector('.meta').append(hint)
}
function wall(){
 modal('50 styles · five screens',fxRow(fx('directions','References')+fx('spacingOn','Store gaps')+fx('spacingOff','Panorama'))+'<div id="wall">'+directions.map(([name,brand],i)=>'<article><div class="fkRow"><b>'+esc(name)+'</b><small>'+esc(brand)+'</small>'+fx('proofStyle:'+i,'Try style')+'</div><div>'+'<canvas></canvas>'.repeat(5)+'</div></article>').join('')+'</div>','fxLarge')
 let ob=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(!e.isIntersecting)return
 ob.unobserve(e.target);let id=directionStart+ +e.target.dataset.order
 let shots=Array.from({length:5},(_,i)=>{let a=copy(view(d.shots[i%d.shots.length]||s));arrange(a,id,i);return a})
 nodes('canvas',e.target).forEach((cv,i)=>render(cv,shots[i],{...d,shots,lang:p.lang,slot:i},3))
 }),{root:$('#wall'),rootMargin:'280px'})
 nodes('#wall article').forEach((el,i)=>{el.dataset.order=i;ob.observe(el)})
 runFx.spacingOff=()=>$('#wall').classList.add('flush')
 runFx.spacingOn=()=>$('#wall').classList.remove('flush')
 runFx.proofStyle=i=>{ob.disconnect();tryKit(directionStart+ +i,false)}
 dlg.addEventListener('close',()=>ob.disconnect(),{once:true})
}
runFx.wall=wall
function syncFilm(){syncLegend();
 let tray=film(dlg),cards=nodes('canvas',tray)
 function outline(){let n=$('#syncScope').selectedIndex;cards.forEach((cv,i)=>cv.classList.toggle('affected',[i===0,i<2,$('#pick'+i).checked,true][n]))}
 dlg.addEventListener('change',function update(){if(!tray.isConnected){dlg.removeEventListener('change',update);return}outline()})
 outline()
}


function inspectTemplates(){
 let area=$('#kits')
 if(!area)return;recommendFirst();if(area.dataset.v3)return
 area.dataset.v3='1'
 $('#kitFilter').insertAdjacentHTML('afterend','<div class="intentFilter"><div id="vInline" class="fxControl"><button data-intent="show a result"><i style="background:#ff8348"></i>Result</button><button data-intent="compare">Compare</button><button data-intent="tell a story">Story</button></div></div>')
 $('#vInline').onclick=e=>{let b=e.target.closest('button');if(!b)return;let f=$('#findKit');f.value=b.dataset.intent;f.dispatchEvent(new Event('input'))}
 let wait
 function hide(){clearTimeout(wait);$('.vKitProof')?.remove()}
 function preview(el){
 hide()
 if(innerWidth<=980||!d.shots.length||dlg.open)return
 let id=+el.dataset.kit
 wait=setTimeout(()=>{
 let box=document.createElement('div');box.className='vKitProof'
 let angles=Array.from({length:5},(_,i)=>{let a=copy(view(d.shots[i%d.shots.length]));arrange(a,id,i);if(el.closest('.packs'))stylePack(a,packFor(id),i);return a})
 if(!angles.length)return
 box.innerHTML='<strong>'+esc(themes[id][0])+' · '+esc(p.lang)+' · Preview</strong>'+'<canvas></canvas>'.repeat(Math.min(angles.length,5))
 document.body.append(box)
 let bounds=el.getBoundingClientRect();box.style.left=Math.min(innerWidth-box.offsetWidth-12,$('aside').getBoundingClientRect().right+10)+'px';box.style.top=clamp(bounds.top-80,12,innerHeight-330)+'px'
 nodes('canvas',box).forEach((cv,i)=>render(cv,angles[i],{...d,shots:angles,lang:p.lang,slot:i},3))
 },200)
 }
 nodes('.kit',area).forEach(b=>{let tones=themes[+b.dataset.kit].slice(1,4);let swatches=document.createElement('span');swatches.className='vSwatch';tones.forEach(col=>{let dot=document.createElement('i');dot.title=col;dot.setAttribute('aria-label','Color '+col);dot.style.background=col;swatches.append(dot)});b.append(swatches);let see=document.createElement('button');see.className='seeKit';see.innerHTML=icon('eye');see.title='Preview '+themes[+b.dataset.kit][0];see.onclick=e=>{e.stopPropagation();hide();tryKit(+b.dataset.kit,!!b.closest('.packs'))};b.after(see);b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview(b)});b.addEventListener('focus',()=>preview(b));for(let k of ['pointerleave','blur','click'])b.addEventListener(k,hide)})
 area.addEventListener('scroll',hide)
}


function importTargets(ledger,rows,draw,device){
 let tray=document.createElement('div');tray.className='atDropCells';ledger.prepend(tray)
 for(let c of p.langs){
 let line=document.createElement('div');tray.append(line)
 d.shots.forEach((a,i)=>{
 let b=document.createElement('button');b.type='button';b.textContent=c+' / '+(i+1)
 let matches=rows.filter(x=>(device==='All'||device===x.format)&&x.c===c&&x.i===i&&x.ok);b.className=matches.length>1?'conflict':matches.length?'matched':''
 b.ondragover=e=>e.preventDefault()
 b.ondrop=e=>{e.preventDefault();e.stopPropagation();let at=e.dataTransfer.getData('text/x-framekit');if(!matches.length&&at!==''&&rows[at]?.ok){rows[at].c=c;rows[at].i=i;draw()}}
 b.onclick=()=>{let r=matches[0];if(!r)return;ledger.querySelector('[data-file="'+rows.indexOf(r)+'"]')?.scrollIntoView({block:'center'})}
 line.append(b)
 })
 }
 for(let el of nodes('.ledgerTile',ledger)){
 el.querySelector("img").draggable=false;el.draggable=true;el.ondragstart=e=>e.dataTransfer.setData('text/x-framekit',el.dataset.file)
 let x=rows[el.dataset.file]
 if(x.status===1){
 let pick=document.createElement('button');pick.type='button';pick.className='fkBtn';pick.textContent='Use this copy'
 pick.onclick=()=>{rows.forEach(v=>{if(v!==x&&v.c===x.c&&v.i===x.i)v.c=null});draw()};el.append(pick)
 }
 }
}
function gradientControl(rail,option,tryOne,i){
 $('#gradLine')?.remove()
 if(!option.change.surface)return
 let line=document.createElement('button');line.id='gradLine';line.type='button';line.setAttribute('aria-label','Drag to rotate gradient')
 let surface=option.change.surface
 line.style.rotate=surface.angle+'deg'
 rail.querySelector('.proofSplit').append(line)
 line.onpointerdown=e=>line.setPointerCapture(e.pointerId)
 line.onpointermove=e=>{
 if(!line.hasPointerCapture(e.pointerId))return
 let r=line.getBoundingClientRect();surface.angle=Math.round(Math.atan2(e.clientY-r.y-r.height/2,e.clientX-r.x-r.width/2)*180/Math.PI);line.style.rotate=surface.angle+'deg'
 tryOne(i)
 }
 line.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();surface.angle+=e.key==='ArrowLeft'?-5:5;line.style.rotate=surface.angle+'deg';tryOne(i)}}
}
function cropMask(f,img,x=+(f.dataset.cx??.5),y=+(f.dataset.cy??.5)){
 let ratio=bodies[d.dev][2],destination=d.land?ratio:1/ratio
 let w=img.clientWidth,h=img.clientHeight
 if(!w||!h)return
 f.dataset.cx=x;f.dataset.cy=y;let cw=Math.min(w,h*destination)/(+f.dataset.zoom||1),ch=Math.min(h,w/destination)/(+f.dataset.zoom||1)
 for(let thumb of nodes('.lensGrid .pickFit')){
  thumb.style.objectPosition=(x*100)+'% '+(y*100)+'%'
  let mask=thumb.nextElementSibling
  if(mask){let z=+f.dataset.zoom||1;thumb.style.transformOrigin=thumb.style.objectPosition;thumb.style.transform='scale('+z+')'}
 }
 Object.assign(f.querySelector('b').style,{inset:'auto',width:cw+'px',height:ch+'px',left:(w-cw)*x+'px',top:(h-ch)*y+'px'})
}
function groupSelectionProof(){
 let els=nodes('dialog .fkTick')
 els.forEach(el=>el.classList.add('proofToggle'))
}


document.addEventListener('dragenter',e=>{if([...e.dataTransfer.types].includes('Files'))document.body.classList.add('dragStudio')})
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('dragStudio')})
document.addEventListener('drop',()=>document.body.classList.remove('dragStudio'),true)
function fontChips(){
 const tag=$('#rangeTag');if(!tag)return
 let r=selectionNow(),a=view(s),data=formats(a,r.key)
 let colors=[...new Set(data.slice(r.start,r.end).map(v=>v?.color||a.fg||'#111').filter(c=>/^#[0-9a-f]{3,6}$/i.test(c)))]
 tag.style.borderBottom=colors.length>1?'4px solid transparent':''
 tag.style.borderImage=colors.length>1?'linear-gradient(90deg,'+colors.join(',')+') 1':''
 V5.segments(r,data,a);tag.style.borderImage='';tag.style.borderBottom=''
 let clear=$('[data-fk=clearWord]')
 if(clear){clear.title=r.text.slice(r.start,r.end)||r.text;clear.textContent='Clear';clear.title='Clear formatting · '+clear.title.slice(0,32);clear.style.fontWeight=r.key==='title'?a.weight||700:400;clear.style.fontFamily=r.key==='title'?a.font:(a.subfont||'Inter')}
}
document.addEventListener('selectionchange',fontChips)


function tryLocalFit(el,a,i,c){
 const target=el.querySelector('[data-property=localSize]'),text=el.querySelector('[data-property=title]'),cv=el.querySelector('canvas')
 const b=document.createElement('button');b.className='fkBtn';b.type='button';b.textContent='Compare fit'
 el.append(b)
 b.onclick=()=>{
 let other=el.querySelector('.fitCandidate')
 if(other){other.remove();b.textContent='Compare fit';return}
 let probe={...view(a,c),title:text.value||a.title,localSize:Math.round(+(target.value||a.size)*.84)}
 other=document.createElement('canvas');other.className='fitCandidate';other.tabIndex=0;other.title='Use '+probe.localSize+' px'
 cv.after(other);render(other,probe,{...d,lang:c,slot:i},3)
 other.onclick=()=>{target.value=probe.localSize;target.dispatchEvent(new Event('input'));b.click()}
 other.onkeydown=e=>{if(e.key==='Enter')other.click()};b.textContent='Original / Smaller'
 }
 let source=formats(a,'title')
 if(c!==p.langs[0]){
 let mark=document.createElement('mark');mark.textContent=a.title.split('').filter((x,k)=>source[k]).join('');if(mark.textContent){Ink.paint(mark,source.find(x=>x?.marker)?.marker);el.prepend(mark)}
 let accent=document.createElement('button');accent.type='button';accent.className='fkBtn';accent.textContent='Highlight translation'
 accent.onmousedown=e=>e.preventDefault();accent.onclick=()=>{
 let val=text.value;if(!val)return text.focus()
 const start=text.selectionStart===text.selectionEnd?0:text.selectionStart,end=text.selectionStart===text.selectionEnd?val.length:text.selectionEnd
 let v={...view(a,c),title:val}
 if(el._marked)v.titleRuns=el._marked
 const active=formats(v,'title').slice(start,end).find(x=>x?.marker)
 Ink.open({word:val.slice(start,end),value:active?.marker||source.find(x=>x?.marker)?.marker,style:active?.markerStyle,remove:!!active,commit:(marker,style)=>{
 v.titleRuns=rangeChange(v,{key:'title',start,end},{marker,markerStyle:marker?style:null})
 el._marked=v.titleRuns;render(cv,v,{...d,lang:c,slot:i},3)
 }})
 };el.append(accent)
 }
}
function activeProof(){
 let a=$('.selected canvas')
 if(!a)return
 a.classList.remove('flashRestore');void a.offsetWidth;a.classList.add('flashRestore')
}
function redirectProof(){
 const k=$('#kits'),offset=k?.scrollTop,scroll=strip.scrollLeft
 dlg.addEventListener('close',()=>{if(k?.isConnected&&offset!=null)k.scrollTop=offset;strip.scrollLeft=scroll},{once:true})
}
function previewFrameZoom(cv,frame){
 let zoom=document.createElement('canvas');zoom.width=80;zoom.height=50;zoom.className='cornerZoom'
 let g=zoom.getContext('2d'),fill=g.createLinearGradient(0,0,60,43)
 ;(frame==='Gold'?['#745339','#ffeaca','#937759','#fff0db']:frame==='Black'?['#171717','#444','#111','#242424']:['#777','#eee','#595959','#ddd']).forEach((c,i)=>fill.addColorStop(i/3,c))
 g.fillStyle=fill;g.beginPath();g.roundRect(3,3,110,80,33);g.fill();g.fillStyle='#0d0e10';g.beginPath();g.roundRect(8,8,110,80,29);g.fill()
 g.fillStyle='#fcfcfa';g.beginPath();g.roundRect(14,14,109,78,25);g.fill()
 cv.after(zoom)
}

