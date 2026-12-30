
function atlasSample(){
 const q=makeSet('Field Notes · Atlas',setsLibrary[0],true),src=q.lists[0]
 q.langs=['en-US','bs-BA','de-DE'];newFamily(src)
 const copybook=[
 ['Find your next escape','Plan each day','Map your route','Save your places','Travel offline'],
 ['Otkrij novi grad','Isplaniraj dan','Prati svoju rutu','Sačuvaj mjesta','Putuj bez mreže'],
 ['Dein nächstes Ziel','Plane jeden Tag','Deine Reiseroute','Orte speichern','Offline unterwegs']]
 q.lists=[0,1,2,3].map(n=>{
 let list=copy(src);list.concept=n;list.main=!n;list.name='City break'+(n?' · '+letter(list):'')
 for(let set of list.sets){
 set.shots.push(copy(set.shots[1]))
 set.shots.forEach((a,i)=>{
 arrange(a,directionStart+[0,7,21,39][n],i);a.title=copybook[0][i];a.local={}
 q.langs.slice(1).forEach((c,k)=>a.local[c]={title:copybook[k+1][i]})
 })
 }
 return list})
 return q
}
const Atlas=(()=>{
let root,port,grid,model,ownerProject,items=[],chosen=new Set(),positions={},pending,spaceDown=false,dragging,observer,back,oldFocus
const code=n=>'ABCD'[n],num=i=>String(i+1).padStart(2,'0'),key=(j,o,c,i)=>[j,o,c,i].join('/'),ui=(act,title,on=false,tip='')=>`<button type="button" data-a="${esc(act)}" class="${on?'isOn':''}" aria-pressed="${on}" title="${esc(tip||act.split(':')[0])}">${title}</button>`
function defaults(){return {projectLangs:p.langs.join(),langs:[...p.langs],variants:[0,1,2,3],groups:[l.family],stores:[p.os],zoom:1,slot:positionsFor(d)[index]||0,mode:'cover',focus:'',pin:false,linked:true,issues:false,diff:false,solo:false}}
function sample(){
 let j=state.projects.findIndex(v=>v.atlasSample)
 if(j<0){checkpoint();let q=atlasSample();q.atlasSample=true;j=state.projects.push(q)-1}
 state.pi=j;index=0;paint();open(true)
}
function open(reset=false){
 if(dlg.open)dlg.close()
 if(root)return
 $('#lensClose')?.click()
 oldFocus=document.activeElement
 closePanel();familyInit()
 if(ownerProject!==p||reset||model&&model.projectLangs!==p.langs.join()){back=null;ownerProject=p;model=defaults();chosen.clear();positions={}}
 else if(!model.groups.some(g=>p.lists.some(v=>v.family===g)))model=defaults()
 root=document.createElement('div');root.id='atlas';root.className='fxControl';root.setAttribute('aria-label','Campaign canvas')
 document.body.append(root);document.body.classList.add('atlasOpen')
 root.onclick=click;root.onchange=change
 root.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();if($('#atPop'))$('#atPop').remove();else if(model.focus)focus('');else leave()}}
 draw();root.querySelector('button').focus({preventScroll:true})
}
function leave(editing=false){
 if(!root)return
 positions[model.focus]=[port.scrollLeft,port.scrollTop];observer?.disconnect();root.remove();root=null;spaceDown=false;dragging=null
 document.body.classList.remove('atlasOpen')
 if(!editing)oldFocus?.focus({preventScroll:true})
}
function focus(value){positions[model.focus]=[port.scrollLeft,port.scrollTop];model.focus=value;draw(true);if(value&&model.slot>0&&!positions[value]){let card=grid.querySelector('[data-pos="'+model.slot+'"]');if(card)card.scrollIntoView({block:'nearest',inline:'center'})}root.querySelector('[data-a=all]')?.focus({preventScroll:true})}
function go(v){
 if(!v)return
 leave(true);p.li=v.j;p.os=v.o;p.lang=v.c;index=v.i;paint();reveal()
 requestAnimationFrame(()=>$('.selected canvas')?.focus({preventScroll:true}))
}
function groups(){
 return [...new Set(p.lists.map(v=>v.family))].map(id=>({id,name:baseName(p.lists.find(q=>q.family===id))}))
}
function record(j,o,c,i){
 let set=p.lists[j].sets[o],a=set.shots[i]
 if(!a)return
 let v=view(a,c),foreign=c!==p.langs[0],own=loc(a,c)
 let problems=[(!v.img&&v.example==null&&v.demo==null&&v.composition!=='statement')?'Missing image':'',v.simulation?'Simulated':'',foreign&&a.title&&own.title==null?'Source title':'',foreign&&a.subtitle&&own.subtitle==null?'Source subtitle':'',foreign&&a.img&&!own.img?'Linked image':'',customMissing(v).length?'Font':''].filter(Boolean)
 return {j,o,c,i,k:key(j,o,c,i),set,a,v,problems}
}
function draw(restore=false){
 let m=model,xy=restore?positions[m.focus]:port?[port.scrollLeft,port.scrollTop]:null
 let lang=m.focus.startsWith('L')?m.focus.slice(1):'',variant=m.focus.startsWith('V')?+m.focus.slice(1):-1
 let codes=m.langs.filter(c=>p.langs.includes(c)),vs=m.variants.slice().sort(),cols=lang||variant>=0||m.mode==='strip'
 let pageGroups=groups().filter(g=>m.groups.includes(g.id)),all=pageGroups.flatMap(g=>p.lists.filter(x=>x.family===g.id))
 let count=Math.max(1,...all.flatMap(q=>m.stores.map(o=>(positionsFor(q.sets[o]).at(-1)??-1)+1)))
 m.slot=Math.min(count-1,m.slot)
 items=[];let sections='',uidRow=0
 let header=cols?Array.from({length:count},(_,i)=>ui('position:'+i,num(i),m.slot===i,'Select screen '+(i+1)+' across rows')).join(''):vs.map(n=>'<div class="atDesign">'+ui('V:'+n,'▦ '+code(n)+' ↗',false,'All languages for '+code(n))+ui('onlyDesign:'+n,'◎',false,'Only design '+code(n))+'</div>').join('')
 let ncol=cols?count:vs.length
 function poster(j,o,c,i,group,n){
 if(j<0)return `<div class="atEmpty">${ui('create:'+p.lists.findIndex(q=>q.family===group)+':'+n,'＋ '+code(n),false,'Create variant')}</div>`
 let r=record(j,o,c,positionsFor(p.lists[j].sets[o]).indexOf(i))
 if(!r)return `<div class="atEmpty">${ui('missing:'+j+':'+o+':'+c,'＋ '+num(i),false,'Open shorter set')}</div>`
 let {v,set,k,problems}=r,src=p.lists.find(q=>q.family===group&&q.concept===0)?.sets[o],base=src?.shots[positionsFor(src).indexOf(i)]
 let delta=base?V5.diff(view(base,c),v):n?['⊘ A']:[]
 if(m.issues&&!problems.length||m.diff&&n&&!delta.length)return '<div class="atEmpty">—</div>'
 let id=items.push(r)-1,ratio=dims(set).join('/'),active=p.li===j&&p.os===o&&p.lang===c&&r.i===index
 return `<article class="atCard ${active?'atCurrent':''}" data-id="${id}" data-pos="${i}" data-k="${k}">
 <button data-a="open:${id}" class="atPoster" aria-label="Edit ${c} · ${code(n)} · ${i+1} · ${esc(v.title)}"><canvas style="aspect-ratio:${ratio}"></canvas></button>
 ${ui('select:'+id,'✓',chosen.has(k),'Select '+c+' '+code(n)+' '+num(i))}
 <div class="atCaption">${code(n)} · ${num(i)} <span title="${esc(problems.join(', '))}">${(problems.length?(problems[0]==='Linked image'?'↗ Linked':'⚠ '+problems[0]):'')+(delta.length?' ∆ '+delta.join(' '):problems.length?'':v.img?'●':'Sample')}</span></div><small class="atDetails">${esc(v.title)}</small></article>`
 }
 for(let g of pageGroups)for(let o of m.stores){
 let list=n=>p.lists.findIndex(q=>q.family===g.id&&q.concept===n)
 let sample=p.lists.find(q=>q.family===g.id).sets[o]
 sections+=`<div class="atSection">${esc(g.name)}　/　${o?'Google Play':'App Store'} · ${devices[sample.dev][0]}</div><div class="atTable" style="--cols:${Math.max(1,ncol)}"><div class="atHead"><b>${lang?esc(lang):variant>=0?'Design '+code(variant):'Language'}</b>${header}</div>`
 for(let c of lang?codes.filter(x=>x===lang):codes)for(let n of !cols?[-1]:variant>=0?vs.filter(x=>x===variant):vs){
 let j=list(n),t=p.lists[j]?.sets[o],linked=t?.shots.filter(a=>c===p.langs[0]?a.img:loc(a,c).img).length
 let label=lang?code(n):esc(langName(c)),target=lang?'V:'+n:'L:'+c
 let tone=t?.shots[0],paint=tone?themes[tone.theme]:null
 let palette=paint?'<div class="atDots">'+paint.slice(1,4).map(v=>'<i style="background:'+v+'"></i>').join('')+'</div>':''
 let source=c===p.langs[0]
 let row=cols?Array.from({length:count},(_,i)=>poster(j,o,c,i,g.id,n)).join(''):vs.map(v=>poster(list(v),o,c,m.slot,g.id,v)).join('')
 sections+=`<div class="atRow ${m.pin&&(lang?!n:source)?'atPinned':''}" data-row="${uidRow++}" data-lang="${esc(c)}"><div class="atLabel">${ui(target,label+' ↗',false,lang?'View languages':'View designs')}<small>${esc(c)} ${source?'· Source':''} ${n>=0?'· '+code(n):''} ${p.lists[j]?.main?'★ Main':''}</small>${palette}${t?'<small>'+linked+'/'+t.shots.length+' images</small>':''}<div>${ui('row','□',false,'Select row')}${ui('hide:'+c,'−',false,'Hide language')}${ui('solo:'+c,'◎',false,'Only this language')+(source?'':ui('pair:'+c,'⇄',false,'Source + translation'))}</div></div>${row}</div>`
 }
 sections+='</div>'
 }
 let hidden=[p.langs.length-m.langs.length,4-m.variants.length,groups().length-pageGroups.length].map((n,i)=>n>0?n+' '+['languages','designs','pages'][i]:'').filter(Boolean).join(' · ')
 let label=lang?esc(lang)+' / All designs':variant>=0?'Design '+code(variant)+' / Languages':'All combinations'
 root.innerHTML=`<div class="atTop">${ui('close','← Editor')}<b>${esc(p.name)}</b><span> / </span>${ui('all','Overview',!m.focus)}${m.focus?ui('prev','‹')+label+ui('next','›'):''}<em></em>${!p.atlasSample?ui('demo','Try 3 × 4 demo'):''}${ui('visibility','◉ Visible · '+items.length+(hidden?' · Hidden '+hidden:''),!!back)}${ui('export','Export ↗',true)}</div>
 <div class="atBar">${ui('covers','▦ Covers',!cols)}${ui('strips','▤ Strips',cols)}<select id="atSlot" aria-label="Screen number">${opt(Array.from({length:count},(_,i)=>'Screen '+num(i)),m.slot)}</select>${ui('pin',lang?'Pin A':'Pin source',m.pin)}${ui('diff','Differences',m.diff)}${ui('issues','Review',m.issues)}${cols?ui('linked',m.linked?'Linked scroll':'Free scroll',m.linked):''}${back?ui('restore','Undo filter'):''}<em></em>${ui('close','▤ Set')+ui('all','▦ All')+ui('zoomOut','−')}<b id="atZoom"></b>${ui('zoomIn','＋')}${ui('fit','Fit all')}${ui('fitRow','Fit row')}${ui('fitSelection','Fit selection')}</div>
 <div id="atPort" tabindex="0"><div id="atGrid">${items.length?sections:'<div class="atBlank"><h2>No matching screens</h2>' + (!codes.length?'No languages selected':!vs.length?'No designs selected':!pageGroups.length?'No pages selected':!m.stores.length?'No devices selected':'No cards match the review filters.') + ' '+ui('reset','Reset view')+'</div>'}</div></div>
 <div class="atBar atBottom"><b id="atCount"></b>${ui('clear','Clear')}${ui('style','Apply style…')}${ui('exportSelection','Export selection')}<em></em>${ui('translate','Translations')}${ui('pages','Store pages')}${ui('reset','Show current set')}</div><div id="atMap"><i></i></div>`
 port=$('#atPort');grid=$('#atGrid')
 if(root.nodeType)enhance()
 if(!m.linked&&cols)grid.classList.add('atIndependent')
 observer?.disconnect()
 observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){observer.unobserve(e.target);thumb(e.target.querySelector('canvas'),items[+e.target.dataset.id])}}),{root:port,rootMargin:'300px'})
 nodes('.atCard',grid).forEach(el=>observer.observe(el))
 let active=grid.querySelector('.atCurrent')
 if(active){let row=active.closest('.atRow'),col=Array.from(row.children).indexOf(active);row.closest('.atTable').querySelector('.atHead').children[col]?.classList.add('activePosition')}
 
 sizing();port.scrollTo(...(xy||[0,0]));port.onscroll=map;map();selection();bind()
}
function thumb(cv,r){if(cv&&r)render(cv,r.v,{...r.set,slot:r.i,lang:r.c},cv.closest?.(".atCard")?2:3)}
function sizing(){
 grid.style.setProperty('--aw',Math.round(186*model.zoom)+'px')
 grid.classList.toggle('atTiny',model.zoom<.55);grid.classList.toggle('atExpanded',model.zoom>1.18);$('#atZoom').textContent=Math.round(model.zoom*100)+'%'
}
function map(){
 let box=$('#atMap'),r=box.firstChild;box.hidden=port.scrollWidth<=port.clientWidth&&port.scrollHeight<=port.clientHeight
 Object.assign(r.style,{width:100*port.clientWidth/port.scrollWidth+'%',height:100*port.clientHeight/port.scrollHeight+'%',left:100*port.scrollLeft/port.scrollWidth+'%',top:100*port.scrollTop/port.scrollHeight+'%'})
}
function scale(z,x=port.clientWidth/2,y=port.clientHeight/2){
 let pinned=document.elementFromPoint?.(x+port.getBoundingClientRect().x,y+port.getBoundingClientRect().y)?.closest('.atCard'),anchor=pinned?.getBoundingClientRect()
 let factor=Math.max(.18,Math.min(3,z))/model.zoom;model.zoom*=factor
 let left=(port.scrollLeft+x)*factor-x,top=(port.scrollTop+y)*factor-y
 sizing();port.scrollTo(left,top)
 if(anchor){let now=pinned.getBoundingClientRect(),b=port.getBoundingClientRect();port.scrollBy(now.x+(x+b.x-anchor.x)*now.width/anchor.width-x-b.x,now.y+(y+b.y-anchor.y)*now.height/anchor.height-y-b.y)}
 map()
}
function selection(){
 let n=0
 nodes('.atCard',grid).forEach(el=>{let picked=chosen.has(el.dataset.k);el.classList.toggle('picked',picked);el.querySelector('[data-a^="select:"]').setAttribute('aria-pressed',picked);if(picked)n++})
 $('#atCount').textContent=n+' selected · '+items.length+' visible'
 $('#atCount').parentElement.classList.toggle('hasSelection',n>0)
 for(let k of ['style','exportSelection','fitSelection'])root.querySelector('[data-a='+k+']').disabled=!n
}
function toggle(arr){let add=arr.some(v=>!chosen.has(v.k));arr.forEach(v=>add?chosen.add(v.k):chosen.delete(v.k));selection()}
function enhance(){
 let slot=$('#atSlot')
 Picks.select(slot,(b,i)=>{let n=positionsFor(d).indexOf(i);b.append(V5.cv(d.shots[n],d,n),num(i))},{bare:true})
 let map=$('#atMap'),rs=nodes('.atRow',grid)
 rs.forEach((r,i)=>{
  let mark=Picks.el('span','mapMark',(r.querySelector('.atLabel')?.textContent.includes('★')?'★':'')+(nodes('.atCard',r).some(c=>items[c.dataset.id]?.problems.length)?'●':''))
  mark.style.cssText='left:0;width:100%;top:'+100*i/rs.length+'%;height:'+90/rs.length+'%';map.append(mark)
 })
 for(let [key,title] of [['fit','▦'],['fitRow','▤'],['fitSelection','▣']]){
  let b=root.querySelector('[data-a='+key+']');if(!b)continue
  b.title=b.textContent;b.setAttribute('aria-label',b.title);b.textContent=title
  b.onfocus=b.onpointerenter=()=>{let r=grid.querySelector('.atCurrent')?.closest('.atRow')||rs[0];nodes('.atCard',grid).forEach(x=>x.classList.toggle('fitGlow',key==='fit'||(key==='fitRow'?r?.contains(x):x.classList.contains('picked'))))}
  b.onblur=b.onpointerleave=()=>nodes('.fitGlow',grid).forEach(x=>x.classList.remove('fitGlow'))
 }
 let link=root.querySelector('[data-a=linked]')
 if(link){link.title=link.textContent;link.textContent=model.linked?'▥ ⛓ ▥':'▥ ⫯ ▥';let indicator=Picks.el('small','pickChip');link.after(indicator)
  let tick=()=>{let left=port.getBoundingClientRect().left+110;indicator.textContent=rs.slice(0,4).map(r=>{let z=nodes('.atCard',r).find(x=>x.getBoundingClientRect().right>left);return z?num(+z.dataset.pos):'–'}).join(' / ')}
  port.addEventListener('scroll',tick,true);tick()}
 let blank=$('.atBlank')
 if(blank){
  let r=Picks.row(blank);blank.classList.add('ghostBoard')
  let sketch=Picks.row(blank);sketch.classList.add('ghostCards');d.shots.forEach((a,i)=>sketch.append(V5.cv(a,d,i)))
  for(let [k,label] of [['stores','▯'],['langs','文'],['groups','▤'],['variants','A/B']])if(!model[k].length)V5.tile(r,'⊘ '+label,()=>{model[k]=k==='groups'?groups().map(g=>g.id):k==='stores'?[0,1]:defaults()[k];draw()})
  if(model.diff||model.issues)V5.tile(r,'⊘ ∆',()=>{model.diff=model.issues=false;draw()})
 }
}
function bind(){
 port.onwheel=e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();let b=port.getBoundingClientRect();scale(model.zoom*Math.exp(-e.deltaY*.003),e.clientX-b.x,e.clientY-b.y)}
 grid.onpointerover=e=>{let cell=e.target.closest('.atCard');if(!cell)return
 nodes('.atCard',grid).forEach(el=>el.classList.toggle('same',cell.dataset.pos===el.dataset.pos))
 }
 grid.onpointerleave=()=>nodes('.same',grid).forEach(e=>e.classList.remove('same'))
 port.onpointerdown=e=>{
 if(e.pointerType==='touch'||e.button!==0||!spaceDown&&e.target.closest('button,select,.atLabel'))return
 e.preventDefault();port.setPointerCapture(e.pointerId)
 dragging={x:e.clientX,y:e.clientY,pan:spaceDown,L:port.scrollLeft,T:port.scrollTop}
 if(!spaceDown)root.insertAdjacentHTML('beforeend','<div id="atDrag"></div>')
 }
 port.onpointermove=e=>{
 if(!dragging)return
 let {x,y,pan,L,T}=dragging,w=e.clientX-x,h=e.clientY-y
 if(pan)return port.scrollTo(L-w,T-h)
 let box=$('#atDrag');Object.assign(box.style,{left:Math.min(x,e.clientX)+'px',top:Math.min(y,e.clientY)+'px',width:Math.abs(w)+'px',height:Math.abs(h)+'px'})
 }
 port.onpointerup=port.onpointercancel=()=>{
 if(!dragging)return;dragging=null;let rect=$('#atDrag');if(!rect)return
 let b=rect.getBoundingClientRect();rect.remove()
 if(b.width>3)nodes('.atCard',grid).forEach(el=>{let r=el.getBoundingClientRect();if(r.x<b.right&&r.right>b.x&&r.y<b.bottom&&r.bottom>b.y)chosen.add(el.dataset.k)})
 selection()}
 let mini=$('#atMap')
 mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);mini.onpointermove(e)
  let rows=nodes('.atRow',grid),rect=mini.getBoundingClientRect(),i=Math.floor((e.clientY-rect.top)*rows.length/rect.height)
  rows[i]?.scrollIntoView({block:'center',inline:'nearest'})
 }
 mini.onpointermove=e=>{if(!mini.hasPointerCapture(e.pointerId))return;let r=mini.getBoundingClientRect();port.scrollTo((e.clientX-r.x)/r.width*port.scrollWidth-port.clientWidth/2,(e.clientY-r.y)/r.height*port.scrollHeight-port.clientHeight/2)}
}


function pop(title,html){
 $('#atPop')?.remove()
 root.insertAdjacentHTML('beforeend','<div id="atPop"><div class="atBar"><strong>'+esc(title)+'</strong><em></em>'+ui('cancel','✕')+'</div>'+html+'</div>')
 $('#atPop button').focus()
}
function filters(){
 function field(k,label,arr){
 return '<h4>'+label+' '+ui('every:'+k,'All')+ui('none:'+k,'None')+'</h4>'+arr.map(([v,text,rec],i)=>`<label><input type="checkbox" data-group="${k}" value="${esc(v)}" ${model[k].includes(v)?'checked':''}>${rec?'<canvas data-example="'+k+i+'"></canvas>':''}<span>${esc(text)}</span>${k==='langs'?ui('up:'+i,'↑',false,'Move earlier'):''}</label>`).join('')
 }
 let rows={langs:[...new Set([...model.langs,...p.langs])].map(c=>[c,c+' · '+(d.shots[0]?view(d.shots[0],c).title:''),record(p.li,p.os,c,0)]),variants:[0,1,2,3].map(n=>{let j=p.lists.findIndex(v=>v.family===l.family&&v.concept===n);return [n,code(n)+(j<0?' · Create':p.lists[j].main?' · Main':''),j<0?null:record(j,p.os,p.lang,0)]}),groups:groups().map(g=>{let j=p.lists.findIndex(x=>x.family===g.id&&x.main);if(j<0)j=p.lists.findIndex(x=>x.family===g.id);return [g.id,g.name+' · '+p.lists.filter(x=>x.family===g.id).length,j<0?null:record(j,p.os,p.lang,0)]}),stores:[0,1].map(o=>[o,devices[l.sets[o].dev][0],record(p.li,o,p.lang,0)])}
 pop('Visibility',Object.entries(rows).map(([k,a],i)=>field(k,['Languages','Designs','Store pages','Devices'][i],a)).join('')+'<div class="atBar">'+ui('applyFilters','Show results',true)+ui('reset','Reset')+'</div><h4>Saved views</h4><input id="atName" placeholder="DE + BS · A/B" aria-label="View name">'+ui('store','Save view')+(p.atlasViews||[]).map((v,i)=>ui('recall:'+i,esc(v.name))).join(''))
 let apply=$('#atPop [data-a=applyFilters]')
 function total(){
  let checked=k=>nodes('#atPop [data-group='+k+']:checked').map(e=>e.value)
  let n=0;for(let q of p.lists)if(checked('groups').includes(String(q.family))&&checked('variants').includes(String(q.concept)))for(let o of checked('stores'))n+=q.sets[o].shots.length*checked('langs').length
  apply.textContent='Show results · '+n+' screens'
 }
 $('#atPop').onchange=e=>{e.stopPropagation();total()};total()
 nodes('#atPop [data-a^="recall:"]').forEach((b,i)=>{
  let a=p.atlasViews[i].model,q=p.lists.find(v=>a.groups.includes(v.family)&&a.variants.includes(v.concept))
  b.title=b.textContent;b.prepend('▦ '+a.langs.length+' × '+a.variants.length+' '+a.stores.map(o=>o?'▶':'A').join(' ')+' '+a.langs.filter(c=>!p.langs.includes(c)).map(c=>'⊘ '+c).join(' '))
  let sketch=Picks.el('span','savedSketch')
  for(let c of a.langs)for(let v of a.variants){let cell=Picks.el('i');cell.style.background=p.langs.includes(c)?['#92bea4','#e6ae72','#9ba6da','#eb9188'][v]:'#ddd';sketch.append(cell)}
  sketch.style.gridTemplateColumns='repeat('+Math.max(1,a.variants.length)+',6px)';b.prepend(sketch)
  if(q&&a.stores.length){let t=q.sets[a.stores[0]];b.prepend(V5.cv(t.shots[positionsFor(t).indexOf(a.slot)],t,a.slot,a.langs[0]))}
 })
 let moving
 nodes('#atPop label:has([data-group=langs])').forEach(el=>{el.draggable=true;el.ondragstart=()=>moving=el;el.ondragover=e=>e.preventDefault();el.ondrop=e=>{e.preventDefault();if(moving)el.before(moving)}})
 Object.entries(rows).forEach(([k,a])=>a.forEach((v,i)=>thumb($('[data-example="'+k+i+'"]'),v[2])))
}
function options(){
 let old=copy(model);back=old
 for(let k of ['langs','variants','groups','stores'])model[k]=nodes('#atPop [data-group='+k+']:checked').map(el=>['variants','stores'].includes(k)?+el.value:el.value)
 model.focus=''
}
function output(selected){
 let list=items.filter(r=>!selected||chosen.has(r.k)),paths=new Set(list.map(({j,o,c,i,set})=>(j+1)+'-'+safe(p.lists[j].name)+'/'+(o?'Google-Play':'App-Store')+'/'+c+'/'+num(i)+'-'+dims(set).join('x')+'.png'))
 let by={},warnings=0
 for(let r of list){let name=(r.o?'Play':'App Store')+' · '+r.c;by[name]=(by[name]||0)+1;if(r.problems.length||!r.v.img)warnings++}
 pop(selected?'Selected screens':'All visible screens','<div class="atProof">'+list.slice(0,12).map(()=>'<canvas></canvas>').join('')+'</div>'+Object.entries(by).map(([t,n])=>'<p>'+esc(t)+' · '+n+' PNG</p>').join('')+(warnings?'<p>Review '+warnings+' sample or linked screens before publishing.</p>':'')+ui('download','Download '+paths.size+' PNGs',true))
 Picks.page($('.atProof'),list,(r,v)=>{let c=V5.cv(v.a,v.set,v.i,v.c);V5.tile(r,v.c+' · '+(v.i+1),()=>go(v),null,c)})
 pending=async()=>{if(!paths.size)return;leave();pageFilter=paths;try{await download(false,['All listings','All languages',2])}finally{pageFilter=null}}
}
function styles(){
 let selected=items.filter(r=>chosen.has(r.k)),targets=[...new Set(selected.map(v=>v.a))],r=selected[0]
 let hidden=targets.length*p.langs.length-selected.length
 pop('Style · '+targets.length+' screens','<p>Design is shared across languages. '+hidden+' extra translations will change.</p>'+ui('revealTargets','Show affected languages')+'<div class="atProof">'+directions.map(([name],i)=>ui('look:'+i,'<canvas></canvas>'+esc(name))).join('')+'</div>')
 nodes('.atProof canvas').forEach((cv,i)=>{let a=copy(r.v);arrange(a,directionStart+i,r.i);thumb(cv,{...r,v:a})})
 pending=i=>{
  pop('Apply '+directions[i][0]+' · '+targets.length*p.langs.length+' screens','<div class="affectedStyles"></div>')
  let rows=targets.flatMap(a=>{let z=selected.find(r=>r.a===a),temp=copy(a);arrange(temp,directionStart+i,z.i);return p.langs.map(c=>({...z,c,temp}))})
  Picks.page($('.affectedStyles'),rows,(r,z)=>V5.tile(r,(chosen.has(key(z.j,z.o,z.c,z.i))?'✓ ':'◉ ')+z.c+' '+(z.i+1),()=>Picks.dialog(z.c,box=>Picks.split(box,V5.cv(z.a,z.set,z.i,z.c),V5.cv(z.temp,z.set,z.i,z.c))),null,V5.cv(z.temp,z.set,z.i,z.c)))
  V5.tile($('#atPop'),'Apply to '+rows.length,()=>{checkpoint();for(let a of targets)arrange(a,directionStart+i,selected.find(r=>r.a===a).i);paint();draw()})
 }
}
function change(e){if(e.target.id==='atSlot'){model.slot=+e.target.value;model.mode='cover';focus('')}}
function click(e){
 let b=e.target.closest('[data-a]');if(!b)return
 let [k,v,o,c]=b.dataset.a.split(':'),i=+v,m=model
 if(k==='close')return leave()
 if(k==='demo')return (leave(),sample())
 if(k==='open'){if(!e.shiftKey&&!e.metaKey&&!e.ctrlKey)return go(items[i]);k='select'}
 if(k==='select'){
 let row=b.closest('.atRow'),el=b.closest('.atCard')
 if(e.shiftKey&&row.contains(root._anchor||null)){
 let cells=nodes('.atCard',row),a=cells.indexOf(root._anchor),z=cells.indexOf(el)
 cells.slice(Math.min(a,z),Math.max(a,z)+1).forEach(v=>chosen.add(v.dataset.k));selection()
 }else toggle([items[i]])
 root._anchor=el;return
 }
 if(k==='row')return toggle(nodes('.atCard',b.closest('.atRow')).map(v=>items[v.dataset.id]))
 if(k==='position')return toggle(items.filter(r=>r.i===i))
 if(k==='clear'){chosen.clear();return selection()}
 if(k==='cancel')return $('#atPop').remove()
 if(k==='L'||k==='V')return focus(k+v)
 if(k==='prev'||k==='next'){
 let kind=m.focus[0],a=kind==='L'?m.langs:m.variants.map(String)
 return focus(kind+a[(a.indexOf(m.focus.slice(1))+(k==='prev'?-1:1)+a.length)%a.length])
 }
 if(k==='all'){m.mode='cover';return focus('')}
 if(k==='covers'||k==='strips'){m.mode=k==='covers'?'cover':'strip';return focus('')}
 if(['pin','issues','diff','linked'].includes(k))m[k]=!m[k]
 if(k==='zoomIn'||k==='zoomOut')return scale(m.zoom*(k==='zoomIn'?1.2:1/1.2))
 if(k.startsWith('fit')){
 let a=nodes(k==='fitSelection'?'.picked':k==='fitRow'?'.atRow:first-of-type .atCard':'.atCard',grid)
 if(k==='fitRow')a=nodes('.atCard',grid.querySelector('.atCurrent')?.closest('.atRow')||grid.querySelector('.atRow')||grid)
 if(!a.length)return
 function bounds(){let rs=a.map(el=>el.getBoundingClientRect());return [Math.min(...rs.map(r=>r.x)),Math.min(...rs.map(r=>r.y)),Math.max(...rs.map(r=>r.right)),Math.max(...rs.map(r=>r.bottom))]}
 for(let pass=0;pass<3;pass++){let [x,y,X,Y]=bounds();scale(m.zoom*Math.min((port.clientWidth-146)/(X-x),(port.clientHeight-100)/(Y-y)))}
 let [x,y]=bounds(),box=port.getBoundingClientRect();port.scrollBy(x-box.x-136,y-box.y-80);return
 }
 if(k==='reset'){model=defaults();positions={};back=null;chosen.clear()}
 if(k==='restore'&&back){model=back;back=null}
 if(k==='visibility')return filters()
 if(k==='none'||k==='every'){nodes('#atPop [data-group='+v+']').forEach(el=>el.checked=k==='every');$('#atPop').onchange({stopPropagation(){}});return}
 if(k==='up'){let el=b.closest('label');if(el.previousElementSibling?.matches('label'))el.parentNode.insertBefore(el,el.previousElementSibling);return}
 if(k==='applyFilters'||k==='store'){let name=$('#atName').value.trim();options();if(k==='store'){(p.atlasViews??=[]).push({name:name||'View '+(p.atlasViews.length+1),model:copy(m)});save()}}
 if(k==='recall')model=copy(p.atlasViews[i].model)
 if(k==='onlyDesign'){back=copy(m);m.variants=[i];m.focus=''}
 if(k==='pair'){back=copy(m);m.langs=[p.langs[0],v];m.focus='';m.mode='strip'}
 if(k==='hide'||k==='solo'){back=copy(m);m.langs=m.langs.filter(x=>k==='hide'?x!==v:x===v);m.focus=''}
 if(k==='revealTargets'){
 let touched=items.filter(r=>chosen.has(r.k));back=copy(m);m.langs=[...p.langs];m.mode='strip';m.focus=''
 touched.forEach(r=>p.langs.forEach(c=>chosen.add(key(r.j,r.o,c,r.i))));return draw()
 }
 if(k==='style')return styles()
 if(k==='look')return pending(i)
 if(k==='download')return pending()
 if(k==='export'||k==='exportSelection')return output(k==='exportSelection')
 if(k==='translate'||k==='pages'){leave();return k==='pages'?pagesUI():localGrid()}
 if(k==='create'){p.li=i;sync();variant(+o);return draw()}
 if(k==='missing'){leave();p.li=i;p.os=+o;p.lang=c;index=0;paint();return act('add')}
 draw()
}
document.addEventListener('keydown',e=>{if(!root||e.target.matches('input,select,textarea'))return;if(e.code==='Space'&&!e.target.matches('button')){spaceDown=true;e.preventDefault()}if(['ArrowLeft','ArrowRight'].includes(e.key))e.stopPropagation()},true)
document.addEventListener('keyup',e=>{if(e.code==='Space')spaceDown=false})
return {open,sample}
})()
Object.assign(runFx,{atlas:()=>Atlas.open(),atlasSample:Atlas.sample})

async function atlasThumbnails(){
 let q=atlasSample()
 return Promise.all(q.langs.flatMap(c=>q.lists.map(async list=>{
  let t=list.sets[q.os],v=document.createElement('canvas')
  await render(v,view(t.shots[0],c,q),{...t,lang:c,slot:0},3)
  return v.toDataURL()
 })))
}
if(typeof window.fetch==='function'){
 if(document.documentElement.dataset.member)start()
 else document.body.textContent='Account required. Open Studio through the FrameKit server.'
}
