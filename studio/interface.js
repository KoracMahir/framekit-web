const identity='<a href="../landing/index.html" title="Back to landing" class="wordmark"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="8" fill="#1b2424"/><path d="M8 23V9h16M13 23v-9h10" fill="none" stroke="#fff" stroke-width="3.1"/><path fill="#ff7045" d="M18 18h6v6h-6z"/></svg>FrameKit</a>'
function chromeUI(){
 const side=$('aside'),context=$('#contextPick')
 const title=$('.libraryTitle')
 if(!$('#contextTop')){
 const top=document.createElement('div');top.id='contextTop';$('header').after(top)
 top.append(context)
 title.insertAdjacentHTML('beforeend',ib('collapse','panel-left-close','Hide library'))
 $('#workModes').insertAdjacentHTML('beforeend',btn('scenes','Scenes','aperture')+space+btn('batch','Import','images')+btn('settings','Settings','settings-2'))
 }
 $('#contextPick .variantRow').insertAdjacentHTML('afterbegin','<span>Concept</span>')
 $('header').insertBefore($('#contextTop'),$('.saved'))
 $('nav').insertAdjacentHTML('afterbegin',ib('collapse','panel-left-open','Show library'))
 document.querySelectorAll('.poster').forEach((el,i)=>{
 el.insertAdjacentHTML('beforeend','<div class="quick">'+ib('replaceAt:'+i,'image-up','Replace screenshot')+ib('copyAt:'+i,'copy','Duplicate screen')+ib('zoomAt:'+i,'expand','Inspect screenshot')+'</div>')
 })
 document.querySelectorAll('button[title]:not([aria-label])').forEach(b=>{if(!b.textContent.trim())b.setAttribute('aria-label',b.title)})
 placeContext()
 if(!$('#canvasInfo'))$('#space').insertAdjacentHTML('beforeend','<div id="canvasInfo"></div>')
 $('#canvasInfo').innerHTML='<span>'+dims(d).join(' × ')+' px</span>'+ib('focus','scan','Focus mode')+ib('shortcuts','keyboard','Keyboard shortcuts')
 side.querySelector('.kitsettings').hidden=true
 if(!d.shots.length)$('.endcap.empty').insertAdjacentHTML('beforeend',btn('upload','Upload screenshots','image-up','primary'))
}
function overviewUI(focus=false){
 const shown=focus?[s]:d.shots
 modal(focus?'Screen '+(index+1)+' of '+d.shots.length:'All screens', '<div class="overviewGrid">'+shown.map((a,j)=>{
 const i=focus?index:j
 return '<button data-act="goScreen:'+i+'" class="'+(i===index?'highlighted':'')+'"><canvas></canvas><span>'+String(i+1).padStart(2,'0')+' · '+esc(view(a).title||'Screen')+'</span></button>'
 }).join('')+'</div><div class="row overviewBottom">'+(focus?ib('inspectPrev','chevron-left','Previous screen')+ib('inspectNext','chevron-right','Next screen')+space+btn('goScreen:'+index,'Edit screen','pencil','primary'):btn('add','Add screen','plus','outline')+space+btn('preview','Store preview','eye','primary'))+'</div>',focus?'inspector':'overview')
 dlg.querySelectorAll('canvas').forEach((cv,j)=>render(cv,view(shown[j]),{...d,slot:focus?index:j,lang:p.lang},true))
}
function uiAction(k,n){
 switch(k){
 case 'focus':document.body.classList.toggle('focusMode');size();reveal();break
 case 'collapse':$('aside').classList.remove('open');if(innerWidth>980)document.body.classList.toggle('collapsed');size();reveal();break
 case 'replaceAt':select(n);upload('img');break
 case 'copyAt':select(n);act('duplicate');break
 case 'overview':Atlas.open();break
 case 'zoomAt':select(n);overviewUI(true);break
 case 'inspectPrev':case 'inspectNext':select((index+(k==='inspectPrev'?-1:1)+d.shots.length)%d.shots.length);overviewUI(true);break
 case 'goScreen':dlg.close();select(n);reveal();break
 case 'shortcuts':modal('Keyboard shortcuts',[['Previous / next screen','←  →'],['Duplicate screen','⌘ / Ctrl + D'],['Undo','⌘ / Ctrl + Z'],['Redo','⌘ / Ctrl + Shift + Z'],['Export','⌘ / Ctrl + E'],['Close tools or exit focus','Esc']].map(([v,x])=>'<div class="row shortcut">'+v+space+'<kbd>'+x+'</kbd></div>').join(''));break
 default:return false
 }
 return true
}
function decorateModal(t){
 dlg.dataset.kind=t
 if(t==='New project'){
 const picker=$('#pack')
 picker.insertAdjacentHTML('beforebegin','<div class="newSample"></div>')
 picker.onchange=()=>{
 const pack=setsLibrary[+picker.value],preview=$('.newSample')
 preview.hidden=!pack;$('#useScenes').parentElement.hidden=!pack
 if(!pack)return
 const set=makeSet('',pack,true,$('#useScenes').checked).lists[0].sets[p.os]
 preview.innerHTML='<canvas></canvas>'.repeat(set.shots.length)
 preview.querySelectorAll('canvas').forEach((cv,i)=>render(cv,set.shots[i],{...set,slot:i,lang:'en-US'},2))
 }
 $('#useScenes').onchange=picker.onchange;picker.onchange()
 }
 if(t==='Projects')dlg.querySelectorAll('[data-act^="project:"]').forEach((el,i)=>{
 const q=state.projects[i],set=q.lists[q.li].sets[q.os]
 const title=el.querySelector('span')
 const count=(n,label)=>n+' '+label+(n===1?'':'s')
 title.className='projectName'
 title.insertAdjacentHTML('beforeend','<small>'+count(set.shots.length,'screen')+' · '+count(q.lists.length,'listing')+' · '+count(q.langs.length,'language')+'</small>')
 el.querySelector('svg')?.remove()
 el.setAttribute('aria-current',String(q===p))
 if(q===p)el.insertAdjacentHTML('beforeend',space+icon('check'))
 })
 if(t==='Export screenshots'){
 const scope=$('#scope'),langs=$('#langs'),platform=$('#platform')
 function summary(){
 const set=l.sets[platform.selectedIndex===2?p.os:platform.selectedIndex],lang=langs.selectedIndex===1?p.lang:langs.value
 const chosen=set.shots.map((a,i)=>({a:view(a,lang),i})).filter(v=>scope.selectedIndex!==1||v.i===index)
 const wrap=dlg.querySelector('.summaryStrip')
 wrap.innerHTML='<canvas></canvas>'.repeat(chosen.length)
 wrap.querySelectorAll('canvas').forEach((cv,j)=>render(cv,chosen[j].a,{...set,slot:chosen[j].i,lang},2))
 const lists=scope.selectedIndex===2?p.lists:[l]
 const files=lists.flatMap(v=>v.sets.filter((x,i)=>platform.selectedIndex===2||platform.selectedIndex===i)).flatMap(set=>set.shots.filter((a,i)=>scope.selectedIndex!==1||i===index)).flatMap(a=>(langs.selectedIndex===1?p.langs:[lang]).map(code=>view(a,code)))
 const examples=files.filter(a=>!a.img&&a.example!=null).length
 dlg.querySelector('.summaryFacts').textContent=files.length+' PNG'+(files.length===1?'':'s · ZIP')+'  ·  '+dims(set).join(' × ')+' px'+(platform.selectedIndex===2?' shown':'')+(examples?'  ·  '+examples+' samples':'')
 dlg.querySelector('p.small').textContent='Preview shows '+l.name+' in '+lang+'. Missing translations use the primary language.'
 const go=dlg.querySelector('[data-act=download]');go.disabled=!files.length;go.textContent=files.length>1?'Download ZIP':'Download PNG';preflight()
 }
 scope.onchange=langs.onchange=platform.onchange=summary;summary()
 }
 icons()
}
function placeContext(){
 const node=$('#contextTop')
 if(!node)return
 if(innerWidth<=980)$('aside').prepend(node)
 else if(node.parentElement!==$('header'))$('header').insertBefore(node,$('.saved'))
}
window.addEventListener('resize',placeContext)
function storePolish(){
 const store=$('.store-preview'),appleMode=!p.os
 const category=p.category||'App'
 const title=store.querySelector('.store-titleBlock')
 title.querySelector('span').textContent=l.taglines?.[p.lang]||''
 title.querySelector('small').textContent=category
 const get=store.querySelector('.store-get')
 get.disabled=true;get.title='Preview only'
 store.querySelector('.store-icon').innerHTML=icon(({Travel:'mountain-snow',Fitness:'activity',Finance:'chart-no-axes-combined',Wellness:'leaf',Education:'book-open',Photography:'camera'})[category]||'layers')
 store.querySelector('.store-submeta').innerHTML=[['Category',icon('layers'),category],['Language',p.lang.split('-')[0].toUpperCase(),langName(p.lang)]].map(([k,v,n])=>'<span><small>'+k+'</small><b>'+escOrIcon(v)+'</b><small>'+esc(n)+'</small></span>').join('<i></i>')
 function escOrIcon(v){return v.startsWith('<i ')?v:esc(v)}
 store.querySelector('.store-screens-head').innerHTML=appleMode?'Preview':'Screenshots'
 store.querySelector('.store-about').innerHTML='<b>'+(appleMode?'About '+esc(p.name):'About this app')+'</b><span>'+d.shots.map(a=>view(a).title.trim().replaceAll('\n',' ')).filter(Boolean).map(esc).join(' · ')+'</span>'
 store.querySelector('.store-shots').after(store.querySelector('.store-about'))
 store.querySelector('.store-safe').textContent='Simulated listing · '+p.lang
 store.querySelectorAll('.store-shot').forEach((el,i)=>{
 el.tabIndex=0;el.setAttribute('role','button');el.title='Inspect screen '+(i+1)
 el.onclick=()=>{returnPreview=store.dataset.mode||'listing';act('zoomAt:'+i)}
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}
 })
 icons()
}
