const $=s=>document.querySelector(s),dlg=$('dialog'),panel=$('#panel'),strip=$('#strip'),copy=structuredClone
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=n=>'<i data-lucide="'+n+'"></i>', btn=(cmd,label,ic='',cl='',tip='')=>'<button class="'+cl+'" data-act="'+cmd+'" '+(tip?'title="'+tip+'" aria-label="'+tip+'"':'')+'>'+(ic?icon(ic):'')+label+'</button>',ib=(cmd,ic,tip)=>btn(cmd,'',ic,'icon',tip),space='<div class="sp"></div>',line='<div class="line"></div>',row=(...x)=>'<div class="row">'+x.join('')+'</div>'
function icons(){lucide.createIcons()}
const codes='en-US de-DE fr-FR es-ES bs-BA hr-HR sr-RS it-IT pt-BR pt-PT nl-NL en-GB en-AU en-CA fr-CA es-MX ja-JP zh-Hans zh-Hant ko-KR ar-SA tr-TR pl-PL sv-SE da-DK no-NO fi-FI uk-UA ru-RU cs-CZ sl-SI sk-SK hu-HU ro-RO bg-BG sq-AL mk-MK el-GR hi-IN he-IL th-TH vi-VN id-ID ms-MY ca-ES'.split(' ')
const langName=code=>new Intl.DisplayNames(['en'],{type:'language'}).of(code.split('-')[0]),flag=code=>Array.from(({'zh-Hans':'CN','zh-Hant':'TW'}[code]||code.split('-').at(-1)).toUpperCase(),x=>String.fromCodePoint(127397+x.charCodeAt())).join('')
const titles=[['Explore the\nworld','Plan your\nperfect trip','Every stop,\none map','Save your\nfavorites'],['Entdecke die\nWelt','Plane deine\nTraumreise','Alle Ziele,\neine Karte','Deine\nFavoriten'],['Explorez\nle monde','Planifiez\nvotre voyage','Tout sur\nune carte','Gardez vos\nfavoris'],['Explora\nel mundo','Planea tu\nviaje ideal','Todo en\nun mapa','Guarda tus\nfavoritos']]
function shot(i,demo=false){return {badge:demo&&i===0?'ROAM TRAVEL':'',title:demo?titles[0][i]:'Your headline',demo:demo?i:null,tone:i,theme:10,layout:demo&&i%2===0?'Full device':'Top',size:79,font:'DM',frame:'Titanium',scale:100,angle:demo?[0,-8,0,8][i]:0,x:0,y:0,effect:'Artwork',fit:'Contain'}}
function listing(name,demo=false){return {name,sets:[0,4].map(dev=>({dev,land:false,shots:Array.from({length:demo?4:1},(_,i)=>shot(i,demo))}))}}
function project(name,demo=false){return {name,langs:codes.slice(0,demo?4:1),lists:[listing('Main listing',demo)],li:0,lang:'en-US',os:0}}
let state={pi:0,projects:[makeSet('Untitled',setsLibrary[0],true,true)],collectionVersion:1},p,l,d,s,index=0,db,tab='',zoom=1,undo=[],redo=[],timer,saveTimer,drag,uploadMode,loading=false
function sync(){p=state.projects[state.pi];l=p.lists[p.li];d=l.sets[p.os];index=Math.max(0,Math.min(index,d.shots.length-1));s=d.shots[index]||shot(0)}
const loc=(a,lang)=>a.local?.[lang]||{},view=(a,lang=p.lang,pr=p)=>lang===pr.langs[0]?a:{...a,...loc(a,lang)}
function edit(a,key,val){
 if(l?.sourceKey&&d&&editableKey(key)){
 let pos=d.shots.indexOf(a)
 if(pos>=0)for(let child of p.lists){
 if(child.parentKey!==l.sourceKey||!child.linked||child.concept)continue
 let item=child.sets[p.os].shots[pos]
 if(!item||(!pos&&key==='title'&&child.coverLang===p.lang))continue
 let primary=p.lang===p.langs[0],from=primary?a:loc(a,p.lang),to=primary?item:((item.local??={})[p.lang]??={})
 if(to[key]===from[key])to[key]=val
 }
 }
 preserveRuns(a,key,val);if(p.lang===p.langs[0]||!editableKey(key))a[key]=val;else ((a.local??={})[p.lang]??={})[key]=val}
function toast(t){clearTimeout(timer);$('output').hidden=false;$('output').textContent=t;timer=setTimeout(()=>$('output').hidden=true,3200)}
function checkpoint(){if(p)p.updated=Date.now();undo.push([copy(state),index]);if(undo.length>24)undo.shift();redo=[]}
function historyStep(from,to){if(!from.length)return;let old=d.shots.map(a=>JSON.stringify(a)),scroll=strip.scrollLeft;to.push([copy(state),index]);[state,index]=from.pop();paint();strip.scrollLeft=scroll;requestAnimationFrame(()=>{nodes('.shot canvas').forEach((cv,i)=>{if(old[i]!==JSON.stringify(d.shots[i]))cv.classList.add('flashRestore')});$('.selected canvas')?.focus({preventScroll:true})})}
window.addEventListener('pagehide',()=>{if(db&&p){clearTimeout(saveTimer);db.transaction('data','readwrite').objectStore('data').put(state,'state')}})
function save(){if(p)p.lastScreen=index;
 if(!db){statusText(window.top!==window?'Sample only':'Session only');return}
 clearTimeout(saveTimer);statusText('Saving…')
 saveTimer=setTimeout(()=>{try{let tx=db.transaction('data','readwrite');tx.objectStore('data').put(state,'state');tx.oncomplete=()=>statusText('Saved locally');tx.onabort=()=>statusText('Save failed')}catch{statusText('Save failed')}},180)
}
function statusText(t){signalSave(t);if($('#status'))$('#status').textContent=t}
function start(){
 if(window.top!==window.self && location.search.includes("sample=1") && location.search.includes("showroom=1")){sync();window.renderSample=Showroom.draw;return}
 if(window.top!==window.self){paint();return}
 try{const open=indexedDB.open('framekit-v1:'+document.documentElement.dataset.member,1);open.onupgradeneeded=()=>open.result.createObjectStore('data');open.onsuccess=()=>{db=open.result;const r=db.transaction('data').objectStore('data').get('state');r.onsuccess=()=>{if(r.result){
 state=r.result;index=state.projects[state.pi]?.lastScreen||0
 if(!state.studioVersion){
 let demo=state.projects[0]
 if(demo?.name==='Roam Travel')for(let list of demo.lists.slice(0,2))for(let set of list.sets)set.shots.forEach(a=>{
 if(a.demo!=null&&a.theme===(list.name==='Summer trips'?3:0)&&!a.img&&!a.bg&&!a.color&&!a.fg&&a.size===77&&a.effect==='Orbit'&&a.scale===100&&a.layout==='Top'){
 Object.assign(a,themeValues(list.name==='Summer trips'?11:10))
 if(a.demo%2===0&&!a.angle)a.layout='Full device'
 }
 })
 }
 }
 paint()};r.onerror=()=>paint()};open.onerror=()=>paint()}catch{paint()}
}
const apple='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 12.6c0-3.1 2.6-4.6 2.7-4.7-1.5-2.2-3.9-2.5-4.7-2.5-2-.2-3.8 1.2-4.7 1.2-1 0-2.5-1.2-4.1-1.1C3.8 5.6 1.5 8 1.5 12c0 2.5 1 5.4 2.4 7.5 1.1 1.6 2.1 3 3.7 3 1.4 0 2-1 3.9-1s2.4 1 4 1 2.6-1.5 3.6-3c1.2-1.7 1.6-3.4 1.6-3.5-.1 0-3.7-1.2-3.7-3.4M14.1 3.3A5 5 0 0015.3 0c-1.3.1-2.8.9-3.6 1.9-.8.9-1.4 2.2-1.2 3.5 1.3.1 2.7-.8 3.6-2.1"/></svg>'
const play='<svg viewBox="0 0 24 24"><path fill="#32ae6b" d="M3 1L17 9 12 13Z"/><path fill="#45aaf5" d="M3 1L13 12 3 23Z"/><path fill="#f34b46" d="M3 23L13 12 17 15Z"/><path fill="#ffbd23" d="M16 8.4L22 12 16 15.6 12.6 12Z"/></svg>'
const brand='<div class="brand"><svg viewBox="0 0 34 34"><rect x="2" y="8" width="17" height="24" rx="5" fill="#ad99ff" transform="rotate(-14 11 20)"/><rect x="11" y="2" width="20" height="28" rx="5" fill="#6947ef" stroke="white" stroke-width="2" transform="rotate(10 21 16)"/><path d="M17 19l4-5 3 4 3-2" fill="none" stroke="white" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Framekit</span></div>'
function paint(){
 cleanCatalog()
 if(!state.geometryVersion){
 for(const q of state.projects)for(const list of q.lists)for(const set of list.sets)for(const a of set.shots){
 if(a.demo>=100&&a.layout==='Top'&&a.angle===[0,-6,5,0][a.page]&&!a.x&&!a.y&&a.scale===100&&!a.img)a.layout='Full device'
 if(a.demo>=100&&!a.img&&!Object.values(a.local||{}).some(v=>v.img))a.fit='Contain'
 }
 state.geometryVersion=1
 }
 state.studioVersion=3
 sync();familyInit();closePanel();if(p.fonts?.length||state.libraryFonts?.length)ensureFonts().then(()=>refresh())
 if($('#contextTop'))$('header').after($('#contextTop'))
 $('header').innerHTML=btn('menu','','menu','mobile icon','Sidebar')+identity+line+btn('projects','<span class="name">'+esc(p.name)+'</span>'+icon('chevron-down'))+ib('newproject','plus','New project')+'<div class="small row saved">'+icon('hard-drive')+'<span id="status">Saved locally</span></div>'+space+'<div class="row history">'+ib('undo','undo-2','Undo')+ib('redo','redo-2','Redo')+'</div>'+line+btn('preview','Preview','eye','outline')+btn('export','Export','download','primary')
 if(typeof Plans!=="undefined")Plans.mount()
 if(typeof Account!=="undefined")Account.mount()
 $('header [data-act=preview]').setAttribute('aria-label','Preview')
 mountTemplates();setupWorkshop();inspectTemplates();if(p.brand?.lock&&$('.libraryTitle'))$('.libraryTitle').append(Picks.el('small','pickChip','🔒 '+p.brand.font))
 $('nav').innerHTML='<div class="seg">'+btn('os:0',apple+'App Store','',!p.os?'on':'')+btn('os:1',play+'Google Play','',p.os?'on':'')+'</div>'+line+'<div class="modelPick">'+icon([3,6].includes(d.dev)?'tablet':'smartphone')+'<select aria-label="Device model" title="Device model">'+devices.map(([model,x,y],i)=>(i>=4)===!!p.os?'<option value="'+i+'" '+(i===d.dev?'selected':'')+'>'+model+'</option>':'').join('')+'</select></div>'+'<div class="seg">'+btn('orient:0','','smartphone',!d.land?'on':'','Portrait')+btn('orient:1','','rectangle-horizontal',d.land?'on':'','Landscape')+'</div>'+space+'<div class="row">'+ib('minus','minus','Zoom out')+btn('fit',Math.round(zoom*100)+'%','','','Fit to workspace')+ib('plus','plus','Zoom in')+'</div>'+line+'<div class="row pager">'+ib('back','chevron-left','Previous screen')+'<span id="position"></span>'+ib('forward','chevron-right','Next screen')+'</div>'+btn('batch','Import screens','images','outline navadd','Review & import screens')
 $('.modelPick select').onchange=e=>act('dev:'+e.target.value)
 V5.modelButton($('.modelPick'))
 strip.innerHTML=d.shots.map((a,i)=>'<div class="shot '+(i===index?'selected':'')+'" data-i="'+i+'" ><div draggable="true" class="meta">'+icon('grip-vertical')+String(i+1).padStart(2,'0')+'<span class="beat">'+(beatNames[i]||'')+(a.example!=null&&!view(a).img?'<em>Sample</em>':'')+'</span>'+space+fx('writeSubtitle','+ Add subtitle','subEntry')+ib('more:'+i,'ellipsis','Screen actions')+btn('remove:'+i,'','minus','cut','Remove screen '+(i+1))+'</div><div class="poster"><canvas tabindex="0" aria-label="Screen '+(i+1)+'"></canvas><div class="hoverbox" hidden></div></div></div>').join('')+'<div class="endcap '+(!d.shots.length?'empty':'')+'"><div class="meta"></div>'+btn('add','<span>'+icon('plus')+'</span><small>Add screen</small>','','last','Add a screenshot')+'</div>'
 $('footer').innerHTML=[['themes','Templates','layout-grid'],['layout','Layout','panels-top-left'],['text','Text','type'],['badges','Badge','award'],['background','Background','blend'],['frame','Device','smartphone'],['scenes','Scenes','aperture']].map(([cmd,t,i])=>btn(cmd,t,i)).join('')+line+btn('upload','Upload','image-up','upload')
 chromeUI();desk();Workspace.mount();icons();size();refresh();save()
 if(d.shots.length)screenBar()
 if(!document.body.dataset.ready){
 queueMicrotask(bootUI);
 document.body.dataset.ready='true'
 const route=document.body.dataset.screen
 if(route)requestAnimationFrame(()=>{
 if(!d.shots.length && !['projects','newproject','newlist','newlang','settings','shortcuts','workspace:library'].includes(route)){toast('Add a screen to use this tool');return}
 if(route.startsWith('tool:')) tool(route.slice(5),undefined,false)
 else act(route)
 })
 }
}
function size(){if(!d)return;const [w,h]=dims(d),width=strip.clientWidth,cols=d.land?(width<760?1:2):width<530?1:width<860?3:4
 let end=width>850?60:width>560?52:46
 const reserve = width<530 ? 247 : 228
 let val=Math.min((width-44-cols*16-end)/cols,Math.max(205,strip.clientHeight-reserve)*w/h)
 strip.style.setProperty('--end',end+'px')
 strip.style.setProperty('--ph',Math.max(90,val*zoom)*h/w+'px')
 strip.style.setProperty('--w',Math.max(90,val*zoom)+'px');locate();syncLayer()}
window.onresize=()=>{size();if(d)deskUpdate()}
function refresh(all=true){
 updateNav();updateCurrent();deskUpdate();Workspace.update()
 document.querySelectorAll('.shot').forEach((el,i)=>{el.classList.toggle('selected',i===index);if(all||i===index||(['duo','stack'].includes(d.shots[i].composition)&&(i+1)%d.shots.length===index))render(el.querySelector('canvas'),view(d.shots[i]),{...d,lang:p.lang,slot:i},true)})
 $('[data-act=undo]').disabled=!undo.length;$('[data-act=redo]').disabled=!redo.length
}
function reveal(){setTimeout(()=>$('.selected')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'}),30)}
function select(i){let prev=s;index=i;sync();p.lastScreen=index;familyInit();closePanel();refresh(false);if(s!==prev)updateCurrent();if(d.shots.length)screenBar()
 if(!document.body.dataset.ready){
 queueMicrotask(bootUI);
 document.body.dataset.ready='true'
 const route=document.body.dataset.screen
 if(route)requestAnimationFrame(()=>{
 if(!d.shots.length && !['projects','newproject','newlist','newlang','settings','shortcuts','workspace:library'].includes(route)){toast('Add a screen to use this tool');return}
 if(route.startsWith('tool:')) tool(route.slice(5),undefined,false)
 else act(route)
 })
 }}
function closePanel(){hideBar()}
const head=t=>'<div class="row head"><h3>'+esc(t)+'</h3>'+space+ib('close','x','Close')+'</div>'
function modal(t,html,cl=''){dlg._mediaCleanup?.();if(!dlg.open)owner=document.activeElement;closePanel();dlg.className=cl;dlg.innerHTML=head(t)+html;icons();if(!dlg.open)dlg.showModal()
 dlg.setAttribute("aria-label",t);decorateModal(t);extras(t);visualDialog(t);V5.modal5(t)
}
const opts=(arr,v)=>arr.map((a,i)=>'<option value="'+esc(a)+'" '+(v===a?'selected':'')+'>'+esc(a)+'</option>').join('')
const field=(label,html)=>'<label>'+label+html+'</label>',sel=(key,arr,v)=>'<select data-key="'+key+'">'+opts(arr,v)+'</select>',action=(cmd,t)=>btn(cmd,t,'','wide primary'),range=(k,t,min,max,fallback=0)=>field(t+' <span id="val'+k+'">'+(s[k]??fallback)+'</span>','<input type="range" data-key="'+k+'" min="'+min+'" max="'+max+'" value="'+(s[k]??fallback)+'">')
const presets=[['Classic','Top',0,100],['Tilt left','Top',-10,97],['Tilt right','Top',10,97],['Reverse','Bottom',0,100],['Full device','Full device',0,100],['Image only','Image only',0,100]]
function settings(){modal('Project settings',field('Project name','<input id="pn" value="'+esc(p.name)+'">')+field('Listing name','<input id="ln" value="'+esc(l.name)+'">')+action('rename','Save changes')+btn('backup','Download project file','download','outline wide')+(p.li?btn('rmlist','Delete listing','trash','wide danger'):'')+(p.lang!==p.langs[0]?btn('rmlang','Remove '+p.lang,'trash','wide danger'):'')+(state.projects.length>1?btn('rmproject','Delete project','trash','wide danger'):'')+'<div id="mcpBox" class="mcpBox"><p class="small">MCP connection loads after this dialog opens.</p></div><p class="small">Projects are saved in this browser. Download a project file to keep a backup or move to another device.</p>');window.FrameKitMcp?.mount()}
function exportSummary(){
 const used=d.shots.filter(a=>view(a).img).length
 const samples=d.shots.filter(a=>!view(a).img&&a.example!=null).length
 const untranslated=p.lang===p.langs[0]?0:d.shots.filter(a=>loc(a,p.lang).title==null&&a.title).length
 return '<div class="summaryStrip">'+d.shots.map((a,i)=>'<canvas data-export="'+i+'"></canvas>').join('')+'</div><div class="summaryFacts">'+[d.shots.length+' screens',esc(p.lang),used+' uploaded',samples?samples+' samples':'',untranslated?untranslated+' fallback titles':''].filter(Boolean).join(' · ')+'</div>'
}
function preview(){
 const shots=d.shots,labels={howmch:['Scan prices faster','Convert currencies','Pick your currency','Review scans'],dreamthread:['Capture the dream','Save each detail','Find a pattern','Explore meaning'],streakscape:['Build a streak','Follow your routine','See your consistency','Track progress'],koliko:['Know your stock','Weigh each bottle','Review counts','See your usage'],roomfit:['See it in your space','Plan with confidence','Compare your options','Know before you buy'],lipodieta:['A plan made for you','Track your meals','See your progress','Keep your next step clear']}
 const brandInfo={howmch:['Howmch','Price scanner','scan-line','#f45f52'],dreamthread:['DreamThread','Dream journal','moon','#8665f3'],streakscape:['StreakScape','Habit tracker','grid-3x3','#b4ed53'],koliko:['Koliko','Stock management','scale','#ff781e'],roomfit:['RoomFit','AR interior planner','armchair','#38765d'],lipodieta:['LipoDIETA','Recovery companion','heart-pulse','#9d2730']}
 const b=brandInfo[p.kitId]||[p.name,l.name,'smartphone',p.os?'#03654b':'#0969d9'],copyName=esc(l.storeNames?.[p.lang]||b[0]),copySub=esc(b[1]),listingCode=p.langs.findIndex(code=>code===p.lang),localeName=esc(langName(p.lang)),address=esc(listingCode<0?p.langs[0]:p.lang)
 const storeApple=!p.os,iconFill=b[3],iconName=b[2]
 const label=a=>esc(view(a,p.lang).title||labels[p.kitId]?.[a.page??0]||p.name)
 const card='<div class="store-shot"><canvas></canvas></div>'
 const body='<div class="store-preview"><div class="store-device-top"><span class="store-device-time">9:41</span><span>●●●　▰</span></div><div class="store-topbar">'+(storeApple?'<span class="store-back">‹</span><span>App Store</span><span class="store-account">●</span>':'<span class="store-back">‹</span><span class="store-search">Search apps &amp; games</span><span>◉</span>')+'</div><div class="store-marketHead"><div class="store-icon" style="--store-icon:'+iconFill+'">'+icon(iconName)+'</div><div class="store-titleBlock"><strong>'+copyName+'</strong><span>'+copySub+'</span><small>'+esc(p.os?'Android':'iOS')+' · '+localeName+'</small></div><button class="store-get">'+(storeApple?'GET':'Install')+'</button></div><div class="store-submeta"><span><b>'+esc(dims(d).join(' × '))+'</b><small>Screenshot format</small></span><i></i><span><b>'+localeName+'</b><small>Listing language</small></span><i></i><span><b>'+copyName+'</b><small>App name</small></span></div><div class="store-about"><b>'+(storeApple?'Discover '+copyName:'About this app')+'</b><span>'+(storeApple?'Preview your app listing and screenshots in one place.':'Preview your app listing and screenshots in one place.')+'</span></div><div class="store-screens-head">Screenshots <small>'+address+' · '+dims(d).join(' × ')+' px</small></div><div class="store-shots">'+shots.map((a,i)=>card.replace('<canvas></canvas>','<canvas data-store-shot="'+i+'"></canvas>')).join('')+'</div><div class="store-safe">Preview · '+(storeApple?'App Store':'Google Play')+' · '+localeName+'</div></div>'
 modal((storeApple?'App Store':'Google Play')+' listing preview','<div class="store-preview-modes"><button class="on" data-store-mode="listing">Listing</button><button data-store-mode="search">Search results</button></div>'+body,'storeDialog')
 const viewport=$('.store-preview')
 $('.store-preview-modes').onclick=e=>{const button=e.target.closest('[data-store-mode]');if(!button)return;viewport.dataset.mode=button.dataset.storeMode;viewport._market?.();document.querySelectorAll('.store-preview-modes button').forEach(x=>x.classList.toggle('on',x===button))}
 const [assetW,assetH]=dims(d);viewport.style.setProperty('--store-shot-ratio',assetW+' / '+assetH)
 viewport.style.setProperty('--preview-accent',iconFill)
 viewport.dataset.platform=storeApple?'apple':'play'
 const canvases=[...document.querySelectorAll('.store-shot canvas')]
 canvases.forEach((cv,i)=>render(cv,view(shots[i],p.lang),{...d,lang:p.lang,slot:i},2))
 viewport.tabIndex=0
 storePolish();storeTools();V5.store()
 if(!p.mediaKey){p.mediaKey='project-'+Date.now()+'-'+Math.random().toString(36).slice(2);save()}
 Market.mount(viewport,$('.store-shots'),p.os,p.mediaKey,[3,6].includes(d.dev))
 viewport.focus({preventScroll:true})
 dlg.scrollTop=0
 viewport.scrollTop=0
}

function promptName(t,cmd,extra=''){modal(t,'<input id="name" aria-label="Name" placeholder="Name" maxlength="60">'+extra+action(cmd,'Create'));$('#name').focus();$('#name').onkeydown=e=>{if(e.key==='Enter')act(cmd)}}
function upload(mode){uploadMode=mode;$('#upload').multiple=mode==='img';$('#upload').accept=mode==='project'?'.json':'image/png,image/jpeg,image/webp';$('#upload').click()}
async function act(cmd){
 let [k,arg]=cmd.split(':'),n=+arg
 if(k==='export'&&!draftMode&&missingProject().length)return fontAdmin();if(intercept(k,arg,n))return
 if(uiAction(k,n))return
 if(workshopAction(k,arg,n))return
 if(k==='mixscenes')return mixScenes()
 if(k==='unscene')return setLook(0,$('#whole').checked)
 if(k==='clearlook')return setLook(0,false)
 if(k==='scenes'){switchMode('library'); $('#kitFilter [data-filter="3"]').click();$('aside').classList.add('open');return}
 if(k==='variant')return variant(n)
 if(addon(k,arg,n))return
 if(k==='menu'){document.body.classList.remove('collapsed','focusMode');$('aside').classList.toggle('open');return}
 $('aside').classList.remove('open')
 if(k==='close'){dlg.close();closePanel();return}
 if(k==='undo'||k==='redo')return k==='undo'?historyStep(undo,redo):historyStep(redo,undo)
 if(k==='preview')return preview()
 if(k==='prev'||k==='next'){select((index+(k==='prev'?-1:1)+d.shots.length)%d.shots.length);reveal();return preview()}
 if(k==='export')return modal('Export screenshots',exportSummary()+field('Screens','<select id="scope">'+opts(['Current listing','Selected screen','All listings'])+'</select>')+field('Language','<select id="langs">'+opts([p.lang,'All languages',...p.langs.filter(x=>x!==p.lang)])+'</select>')+field('Platform','<select id="platform">'+opts(['App Store','Google Play','Both platforms'],p.os?'Google Play':'App Store')+'</select>')+'<p class="small">PNG · '+dims(d).join(' × ')+' px for this set. Pro groups multiple files in a ZIP by listing, platform and language. Untranslated fields use the primary language.</p>'+action('download','Download'))
 if(k==='download')return download()
 if(k==='draft')return download(false,JSON.parse(dlg.dataset.selection))
 if(k==='backup')return projectBackup()
 if(k==='archived')return modal('Archived projects', '<p class="small">Previous non-mobile or demo projects are preserved here as backups.</p>'+state.archivedProjects.map((q,i)=>btn('archivedfile:'+i,esc(q.name),'download','item')).join(''))
 if(k==='archivedfile')return file(new Blob([JSON.stringify(state.archivedProjects[n])]),safe(state.archivedProjects[n].name)+'.json')
 if(k==='projects')return modal('Projects',state.projects.map((q,i)=>btn('project:'+i,'<span>'+esc(q.name)+'</span>','folder','item '+(i===state.pi?'active':''))).join('')+btn('newproject','New project','plus','primary wide')+btn('import','Import project','upload','outline wide')+(state.archivedProjects?.length?btn('archived','Archived backups','archive','outline wide'):''))
 if(k==='import')return upload('project')
 if(k==='settings')return settings()
 if(k==='newproject')return promptName('New project','makeproject',field('Starting set','<select id="pack">'+setsLibrary.map((v,i)=>'<option value="'+i+'" '+(v.id===s.theme?'selected':'')+'>'+v.name+' · '+v.category+'</option>').join('')+'<option value="-1">Blank screen</option></select>')+'<label class="row"><input type="checkbox" id="useScenes" checked>Include matching photo scenes</label>'+field('Primary language','<select id="primary">'+codes.map(c=>'<option value="'+c+'">'+langName(c)+' · '+c+'</option>').join('')+'</select>'))
 if(k==='newlist')return promptName('New store listing','makelist','<label class="row"><input type="checkbox" id="clone" checked>Copy current listing and translations</label>')
 if(k==='newlang')return modal('Add language',field('Locale','<select id="locale">'+codes.filter(c=>!p.langs.includes(c)).map(c=>'<option value="'+c+'">'+flag(c)+' '+langName(c)+' · '+c+'</option>').join('')+'</select>')+field('Or enter a locale code','<input id="custom" placeholder="e.g. en-IN">')+'<p class="small">Replace titles and images for each language. Screen order and design stay in sync across languages.</p>'+action('makelang','Add language'))
 if(['plus','minus','fit'].includes(k)){zoom=k==='fit'?1:Math.min(2.5,Math.max(.4,+(zoom+(k==='plus'?.1:-.1)).toFixed(1)));$('[data-act=fit]').textContent=Math.round(zoom*100)+'%';size();reveal();return}
 if(k==='more'){select(n);return actionsBar(btn('upload','Replace screenshot','image-up','item')+btn('duplicate','Duplicate','copy','item')+(index?btn('left','Move earlier','move-left','item'):'')+(index<d.shots.length-1?btn('right','Move later','move-right','item'):'')+btn('move:0','Move to start','chevrons-left','item')+btn('move:'+(d.shots.length-1),'Move to end','chevrons-right','item')+btn('single','Download PNG','download','item')+(d.shots.length>1?btn('delete','Delete screen','trash-2','item danger'):''))}
 if(k==='single'){exportChoice=[1,p.lang,p.os];return act('export')}
 if(k==='themes')return gallery()
 if(k==='text')return tool('text','title')
 if(k==='background'){switchMode('studio');return}
 if(['layout','frame'].includes(k))return tab===k?closePanel():tool(k)
 if(k==='batch'){return upload('img')}
 if(k==='upload'||k==='bg')return upload(k==='bg'?'bg':'img')
 if(k==='lang'||k==='list'||k==='project'||k==='os'){
 if(k==='lang'){animateLocale(arg);p.lang=arg};if(k==='list')p.li=n;if(k==='project'){state.pi=n;zoom=1;}if(k==='os')p.os=n
 if(k!=='lang')index=k==='project'?(state.projects[n].lastScreen<state.projects[n].lists[state.projects[n].li].sets[state.projects[n].os].shots.length?state.projects[n].lastScreen:0):0;dlg.close();paint();reveal();return}
 if(k.startsWith('rm'))return modal('Confirm deletion','<p>This removes the selected '+k.slice(2)+' and its content.</p>'+action('confirm:'+k,'Delete'))
 if(['duplicate','add'].includes(k)&&d.shots.length>=(p.os?8:10)){dlg.close();return toast('This set is full')}
 let name=$('#name')?.value.trim()
 if((k==='makeproject'||k==='makelist')&&!name)return invalidField($('#name'),'Enter a name to continue.')
 checkpoint()
 if(k==='makeproject'){workspaceMode='library';zoom=1;const pack=setsLibrary[+$('#pack').value];let q=pack?makeSet(name,pack,true,$('#useScenes').checked):project(name);q.os=+($('#newDevice').value>=4);q.lists[0].sets[q.os].dev=+$('#newDevice').value;q.lists[0].sets[q.os].land=$('#newLand').checked;q.lang=q.langs[0]=$('#primary').value;state.pi=state.projects.push(q)-1;index=0}
 if(k==='makelist'){let q=$('#clone').checked?copy(l):listing(name);newFamily(q);configureCopy(q);q.name=name;p.li=p.lists.push(q)-1;index=0}
 if(k==='makelang'){try{let code=new Intl.Locale($('#custom').value.trim()||$('#locale').value).baseName;if(p.langs.includes(code)||!code.includes('-')||!/^[a-z]{2,3}-([A-Z]{2}|[A-Z][a-z]{3}|[0-9]{3})$/.test(code))throw Error();p.langs.push(code);p.lang=code}catch{return invalidField($('#custom'),'Enter a new locale such as en-IN. Check for duplicates.')}}
 if(k==='rename'){if(!$('#pn').value.trim()||!$('#ln').value.trim())return invalidField(!$('#pn').value.trim()?$('#pn'):$('#ln'),'Name required');saveIdentity();p.name=$('#pn').value.trim()||p.name;l.name=$('#ln').value.trim()||l.name}
 if(k==='confirm'){
 if(arg==='rmproject'){state.projects.splice(state.pi,1);state.pi=0}
 if(arg==='rmlist'){p.lists.splice(p.li,1);p.li=0}
 if(arg==='rmlang'){for(let list of p.lists){if(list.taglines)delete list.taglines[p.lang];for(let set of list.sets)for(let a of [...set.shots,...Object.values(set.formats||{}).flat()])if(a.local)delete a.local[p.lang]}p.langs.splice(p.langs.indexOf(p.lang),1);p.lang=p.langs[0]}}
 if(k==='orient')d.land=!!n
 if(k==='dev')changeDevice(n)
 if(k==='add'){let a=shot(d.shots.length);Object.assign(a,themeValues(s.theme),styleValues(s.theme,a,d.shots.length,brands.find(b=>b.id===p.kitId)),{frame:s.frame,effect:s.effect,font:s.font,size:s.size,color:s.color,fg:s.fg,tone:s.color?s.tone:d.shots.length});if(s.sequence)arrange(a,s.theme,d.shots.length);if(s.scene)applyLook(a,s.scene);if(s.surface){a.surface=copy(s.surface);a.fg=s.fg}index=d.shots.push(a)-1}
 if(k==='duplicate'){if(d.positions)d.positions=positionsFor(d).map((n,i)=>i>index?n+1:n);if(d.positions)d.positions.splice(index+1,0,d.positions[index]+1);d.shots.splice(++index,0,copy(s));requestAnimationFrame(()=>{if(!matchMedia('(prefers-reduced-motion:reduce)').matches) $('.selected .poster')?.animate([{opacity:.4,translate:'-6px 0'},{opacity:1,translate:'0 0'}],180)})}
 if(k==='delete'){removeSlot(index);removed()}
 if(k==='left'||k==='right'||k==='move'){d.shots.splice(index,1);index=k==='move'?n:index+(k==='left'?-1:1);d.shots.splice(index,0,s)}
 if(k==='clearbg'||k==='clearimg')edit(s,k.slice(5),null)
 if(k==='preset'){if(fixedPhoto(s,d))applyLook(s,0);s.copyX=0;s.copyY=0;let [,layout,angle,scale]=presets[n];Object.assign(s,{layout,angle,scale,x:0,y:0,composition:null})}
 if(k==='reset')Object.assign(s,{x:0,y:0,scale:100,angle:0})
 if(k==='apply'){
 if(tab==='background')for(const a of d.shots)if(a!==s){delete a.surface;delete a.previousArt;applyLook(a,s.scene||0)}
 const keys={badges:['badgeStyle'],themes:['theme','effect','fg','color'],layout:['layout','x','y','angle','scale','composition'],text:['font','fg','size','copyX','copyY','subfont','subcolor','subsize','align','leading','tracking'],background:['color','accent','highlight','effect','shade'],frame:['frame','scale','fit','camera']}[tab]
 for(let a of d.shots){for(let key of keys)a[key]=s[key];if(tab==='background'){a.tone=s.tone;a.theme=s.theme;if(!a.manualFg)a.fg=s.fg}if(tab==='badges')edit(a,'badge',view(s).badge||'');if(tab==='background'||tab==='themes')edit(a,'bg',view(s).bg||null)}
 toast('Style applied to this set')}
 if(tab&&['preset','reset','theme','clearbg','clearimg','apply'].includes(k)){refresh();save();return tool(tab,layer,false)}
 dlg.close();paint();reveal();if(k==='add')setTimeout(()=>strip.scrollTo({left:strip.scrollWidth,behavior:'smooth'}),50)
}
document.onclick=e=>{
 if(e.target.closest("[data-fk],.fxControl"))return
 if(swallow||e.target.closest(".editing,.handles,.copyGrip"))return
 const b=e.target.closest('[data-act]');if(b)return act(b.dataset.act)
 if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();return}
 if(e.target.closest('aside'))return
 $('aside').classList.remove('open')
 const card=e.target.closest('.shot');if(card)openCard(card,e)
 else if(!e.target.closest('#panel'))closePanel()
}
bindStrip();bindBar();bindManipulation()
strip.ondragstart=e=>{const card=e.target.closest('.shot');if(card)drag=+card.dataset.i}
strip.ondragover=e=>{
 e.preventDefault()
 if(!e.dataTransfer.types.includes('Files'))return
 strip.classList.add('fileHover')
 const card=e.target.closest('.shot')
 strip.querySelectorAll('.shot').forEach(el=>el.classList.toggle('dropHere',el===card))
}
function endDrop(){strip.classList.remove('fileHover');strip.querySelectorAll('.dropHere').forEach(el=>el.classList.remove('dropHere'))}
strip.ondragleave=e=>{if(!strip.contains(e.relatedTarget))endDrop()}
strip.addEventListener('drop',endDrop)
strip.ondrop=e=>{e.preventDefault();let el=e.target.closest('.shot');if(!el&&e.dataTransfer.files.length){if(d.shots.length&&d.shots.every(a=>a.example!=null&&!view(a).img)){select(0);loadFiles([...e.dataTransfer.files],'img');return}if(d.shots.length+e.dataTransfer.files.length>(p.os?8:10))return toast('Too many screenshots');loadFiles([...e.dataTransfer.files],'append');return}if(el){if(e.dataTransfer.files.length){select(+el.dataset.i);loadFiles([...e.dataTransfer.files],'img')}else if(Number.isInteger(drag)){select(drag);act('move:'+el.dataset.i)}}drag=null}
strip.ondragend=()=>drag=null
document.onkeydown=e=>{
 if(dlg.open||e.defaultPrevented||e.target.closest?.('.pickDialog'))return; if(e.key==="Escape"){if(!$("aside").classList.contains("open")&&panel.hidden){document.body.classList.remove("focusMode");size()}else if($("aside").classList.contains("open"))$("aside").classList.remove("open");else closePanel();return}
 if(!dlg.open&&!e.target.matches('textarea,input,select,[contenteditable]')&&(e.ctrlKey||e.metaKey)){
 const shortcut=({d:'duplicate',e:'export',z:e.shiftKey?'redo':'undo'})[e.key.toLowerCase()]
 if(shortcut){e.preventDefault();if(shortcut!=='duplicate'||d.shots.length)act(shortcut);return}
 }
 if(dlg.open||e.target.matches('textarea,input,select,[contenteditable]'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();act(e.shiftKey?'redo':'undo')}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){select(index+(e.key==='ArrowRight'?1:-1));reveal()}}
$('#upload').onchange=e=>{loadFiles([...e.target.files],uploadMode);e.target.value=''}
function valid(q){
 const hex=v=>v==null||typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v),image=v=>v==null||/^\.\.\/studio\/brands\/(k(04|09|10|15)\.png|d3\.jpg|shirt\.jpg)$/.test(v)||/^\.\.\/landing\/media\/[a-zA-Z0-9._-]+\.webp$/.test(v)||/^data:image\/(jpeg|png|webp);base64,/i.test(v)||/^\/api\/mcp\/assets\/[A-Za-z0-9_-]+$/.test(v)
 return typeof q.name==='string'&&q.langs.includes(q.lang)&&q.langs.every(x=>typeof x==='string'&&new Intl.Locale(x).baseName===x)&&q.lists[q.li]&&[0,1].includes(q.os)&&q.lists.every(list=>typeof list.name==='string'&&list.sets.length===2&&list.sets.every(set=>Number.isInteger(set.dev)&&devices[set.dev]&&Array.isArray(set.shots)&&set.shots.every(a=>(a.surface==null||validSurface(a.surface))&&Number.isInteger(a.theme)&&themes[a.theme]&&Number.isInteger(a.tone)&&['size','scale','x','y','angle'].every(k=>Number.isFinite(a[k]))&&hex(a.color)&&hex(a.fg)&&hex(a.accent)&&hex(a.highlight)&&typeof a.title==='string'&&['badge','subtitle'].every(k=>a[k]==null||typeof a[k]==='string')&&['size','scale','x','y','angle','shade','tracking','leading','subsize','copyX','copyY'].every(k=>a[k]==null||Number.isFinite(a[k]))&&hex(a.subcolor)&&image(a.img)&&image(a.bg)&&Object.values(a.local||{}).every(o=>Object.keys(o).every(k=>editableKey(k)&&!['img','bg'].includes(k)?typeof o[k]==='string':['img','bg'].includes(k)&&image(o[k]))))))
}
async function loadFiles(files,mode,approved=false){
 let quick=fastStart&&mode==='img';fastStart=false;if(!quick&&!approved&&files.length)return intake(files,mode)
 if(!files.length)return
 dlg.close();closePanel()
 try{
 if(mode==='project'){let q=JSON.parse(await files[0].text());if(!valid(q))throw Error();if(state.projects.some(v=>v.name===q.name))q.name+=' copy';checkpoint();state.pi=state.projects.push(q)-1;index=0}
 else{
 let max=quick?10:mode==='bg'?1:(p.os?8:10)-(mode==='append'?d.shots.length:index);if(files.length>max)return toast('Select up to '+max+' images from this position')
 let target=d,lang=p.lang,pos=index
 let imgs=await Promise.all(files.map(async f=>{if(!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error();let value=await new Promise((ok,no)=>{let r=new FileReader;r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});if(!await source(value))throw Error();return value}))
 if(d!==target||lang!==p.lang||pos!==index)return toast('Selection changed. Try upload again.')
 checkpoint();if(quick){state.pi=state.projects.push(project('New screenshots'))-1;index=0;sync()}if(mode==='append'){index=d.shots.length;mode='img'}imgs.forEach((img,i)=>{let fresh=!d.shots[index+i],a=d.shots[index+i]??=shot(index+i);if(fresh)Object.assign(a,themeValues(s.theme),styleValues(s.theme,a,index+i,brands.find(b=>b.id===p.kitId)));if(fresh&&s.sequence)arrange(a,s.theme,index+i);if(fresh&&s.surface){a.surface=copy(s.surface);a.fg=s.fg}if(mode==='bg'){delete a.surface;delete a.previousArt}if(fresh&&s.scene)applyLook(a,s.scene);if(mode==='bg'&&a.scene)applyLook(a,0);if(mode==='img'){a.fit='Contain';if(lang===p.langs[0])a.simulation=false};edit(a,mode,img)})
 }
 paint();reveal();if(quick)return showDirections(true);if(mode!=='project')tool(mode==='bg'?'background':'frame')
 }catch{toast(mode==='project'?'Invalid project file':'Use a valid PNG, JPG or WebP image')}
}
function safe(str){return str.replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,70)||'framekit'}
function file(blob,name){
 if(!blob?.size)throw Error('Empty download')
 const a=document.createElement('a')
 a.download=name
 a.href=URL.createObjectURL(blob)
 a.hidden=true
 document.body.append(a)
 try{
   a.click()
   if(/\.(png|zip)$/i.test(name))lastFile=[blob,name]
 }finally{
   a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
}
async function download(single=false,draft=null){
 if(loading)return
 loading=true
 try{await ensureFonts()}
 catch{return jobEnd('Export failed','Could not load fonts. Check your project fonts and retry.')}
 finally{loading=false}
 const [scope,lang,os]=draft||[single?'Selected screen':$('#scope').value,single?p.lang:$('#langs').value,single?p.os:$('#platform').selectedIndex]
 let q=copy(p),jobs=[]
 q.lists.forEach((list,j)=>{if(scope!=='All listings'&&j!==q.li)return;list.sets.forEach((set,o)=>{if(os!==2&&os!==o)return;for(let code of lang==='All languages'?q.langs:[lang])set.shots.forEach((a,i)=>{if(scope==='Selected screen'&&i!==index)return;let v=view(a,code,q);jobs.push({a:v,d:{...set,lang:code,slot:i},name:(j+1)+'-'+safe(list.name)+'/'+(o?'Google-Play':'App-Store')+'/'+code+'/'+String(i+1).padStart(2,'0')+'-'+dims(set).join('x')+'.png'})})})})
 if(pageFilter)jobs=jobs.filter(j=>pageFilter.has(j.name))
 if(jobs.length&&typeof Plans!=="undefined"&&Plans.blocked(jobs.length))return Plans.offer(true)
 const empty=jobs.find(j=>!j.a.img&&j.a.example==null&&j.a.demo==null&&j.a.composition!=='statement')
 if(!jobs.length||empty)return modal('Missing screenshot','<p>Upload a screenshot for each empty frame.</p><p class="small">'+esc(empty?.name||'No screens found')+'</p>')
 const samples=jobs.filter(j=>!j.a.img&&j.a.example!=null)
 if(!draft&&samples.length){
 dlg.dataset.selection=JSON.stringify([scope,lang,os])
 return modal('Sample screens included','<p>'+samples.length+' of '+jobs.length+' screens still use example images. Replace them before publishing to a store.</p>'+action('draft','Download draft')+btn('close','Back to editor','','outline wide'))
 }
  loading=true;let out=Object.create(null),i=0
 try{
 const ticket=++jobId;modal('Preparing PNGs','<p id="progress" aria-live="polite"></p><progress max="'+jobs.length+'" value="0"></progress>'+fx('cancelJob','Cancel'));let canvas=document.createElement('canvas')
 for(let job of jobs){
 if(!$('#progress')||!dlg.open||ticket!==jobId)return;dlg.querySelector('progress').value=i+1
 $('#progress').textContent=++i+' of '+jobs.length
 await render(canvas,job.a,job.d)
 if(canvas.nodeType===1&&i===1){canvas.style.cssText='width:auto;height:130px;display:block;margin:12px auto';$('#progress')?.before(canvas)}
 let blob=await new Promise(ok=>canvas.toBlob(ok,'image/png'))
 if(!dlg.open||ticket!==jobId||!$('#progress'))return; if(!blob?.size)throw Error('Empty PNG'); if(jobs.length===1)file(blob,safe(q.name)+'-'+job.name.replaceAll('/','-'))
 else out[job.name]=new Uint8Array(await blob.arrayBuffer())
 }
 if(jobs.length>1){$('#progress').textContent='Packing ZIP…';await new Promise(r=>setTimeout(r,80));if(!dlg.open||ticket!==jobId||!$('#progress'))return;file(new Blob([fflate.zipSync(out,{level:0})],{type:'application/zip'}),safe(q.name)+'.zip')}
 jobs.forEach(j=>{lastOutput.set(j.name,signature(j));priorPage.set(j.name,copy(j.a))})
 jobEnd('Download started',jobs.length===1?'1 PNG image':jobs.length+' PNG images in one ZIP archive')
 }catch{jobEnd('Export failed','Try fewer screens or check your source images.')}finally{loading=false}
}

