function themeValues(id){
 const t=themes[id]
 return {theme:id,size:t[7]||77,font:t[6]||'DM',effect:id>=10?'Artwork':'Signature',fg:brands[id-22]?.ink||styleById(id)?.ink||null,color:null,subcolor:null,manualFg:false,composition:null,accent:null,highlight:null}
}
function projectIcon(){
 const b=brands.find(a=>a.id===p.kitId)
 return b?'<div class="appicon" style="background:'+b.base+';color:'+(b.ink==='#ffffff'?b.high:b.accent)+'">'+icon(({howmch:'scan-line',dreamthread:'moon',streakscape:'grid-3x3',koliko:'gauge'})[b.id]||'layers')+'</div>':'<div class="appicon">'+icon('mountain-snow')+'</div>'
}
function gallery(){
 switchMode("library")
 $('aside').classList.add('open')
 $('#findKit').focus();$('#findKit').select()
}
function updateCurrent(){
 if(workspaceMode!=='library'&&(s!==workTarget||d!==workSet||p.lang!==workLang))drawWorkspace()
 if(workspaceMode==='copy')for(const el of document.querySelectorAll('.copyBlock [data-prop]')){
 const v=view(d.shots[+el.closest('.copyBlock').dataset.index])
 if(el!==document.activeElement&&el.value!==(v[el.dataset.prop]||''))el.value=v[el.dataset.prop]||''
 }
 
 if($('#scenes')&&!$('#scenes').hidden)renderLooks()
 for(const el of document.querySelectorAll('.kit')){
 const n=+el.dataset.kit
 const on=n===s.theme&&(!!el.closest('.packs')||(!s.scene&&!s.surface))
 el.classList.toggle('projectOpen',!!brands[n-22]&&brands[n-22].id===p.kitId)
 el.setAttribute('aria-pressed',on)
 }
}
function chooseKit(id,asPack){
 checkpoint()
 if(!d.shots.length){d.shots.push(shot(0));sync()}
 for(const a of ($('#whole').checked?d.shots:[s])){
 const i=d.shots.indexOf(a)
 if(asPack&&$('#whole').checked&&i<4&&a.example!=null&&a.title===a.starterTitle&&!a.img&&!a.bg&&!a.subtitle&&!a.badge&&!Object.keys(a.local||{}).length&&!Object.keys(a).some(k=>k.startsWith('demo_')))fillExample(a,packFor(id),i)
 arrange(a,id,i);if(asPack)stylePack(a,packFor(id),i);edit(a,'bg',null)
 }
 $('aside').classList.remove('open');paint();reveal()
}
function mountTemplates(){
 const side=$('aside')
 if(!$('#kits')){
 const groups=[['Signature sets',setsLibrary.map(v=>v.id)],['Clean & editorial',[0,1,6,11,16,26,27].map(x=>studioStart+x).concat([5,9,13,15,21])],['Depth & light',[2,10,19,20,21,22,23,24].map(x=>studioStart+x).concat([1,2,6,10,12,17,20])],['Organic & lifestyle',[4,5,15,17,18,25].map(x=>studioStart+x).concat([0,3,4,7,11,16,18])],['Bold & playful',[3,7,8,9,12,13,14].map(x=>studioStart+x).concat([8,14,19])]]
 groups.splice(1,0,...Array.from({length:10},(_,i)=>[directions[i*5][2],directions.slice(i*5,i*5+5).map((_,j)=>directionStart+i*5+j)]))
 side.innerHTML='<div id="contextPick"></div><div class="row libraryTitle">Templates'+space+'<small id="total"></small></div><div class="finder">'+icon('search')+'<input type="search" placeholder="Find a style or category" aria-label="Search templates" id="findKit"></div><div id="kitFilter">'+['Sets','Saved','Styles','Scenes'].map((a,i)=>'<button data-filter="'+[0,2,1,3][i]+'" aria-pressed="'+(!i)+'">'+a+'</button>').join('')+'</div><div class="scope"><label><input type="checkbox" id="whole" checked>Apply to all screens</label></div><div id="kits">'+scenePanel()+groups.map(([title,ids],g)=>'<div class="kitgroup '+(g?'':'packs')+'"><div class="kcap">'+title+'</div><div class="kitgrid">'+ids.map(id=>{
 const v=!g&&packFor(id)
 return '<div class="tile"><button data-kit="'+id+'" class="kit" title="'+esc(v?v.category+' · '+themes[id][0]:styleById(id)?.tags||themes[id][0])+'"><div class="kmini" style="background:'+themes[id][1]+'">'+('<canvas></canvas>'.repeat(v?4:2))+'</div><span>'+esc(v?v.name:themes[id][0])+(v?'<small>'+v.category+'</small>':'')+'</span></button><button class="pin" aria-label="Save '+esc(themes[id][0])+'" data-pin="'+id+'">☆</button></div>'
 }).join('')+'</div></div>').join('')+'<div id="noKits" hidden>No matches · '+fx('resetFilter','Clear filters')+'</div></div>'+btn('settings','Project settings','settings-2','item kitsettings')
 const io=new IntersectionObserver(entries=>{
 for(const {target:el,isIntersecting} of entries)if(isIntersecting){
 io.unobserve(el)
 const id=+el.dataset.kit,pack=el.closest('.packs')&&packFor(id)
 const sample=makeSet('',setsLibrary[0],true).lists[0].sets[0];if(d.shots.length)sample.shots=sample.shots.map((a,i)=>copy(view(d.shots[i%d.shots.length])))
 sample.shots.forEach((a,i)=>{arrange(a,id,i);if(pack){if(!d.shots.length)fillExample(a,pack,i);stylePack(a,pack,i)}})
 el.querySelectorAll('canvas').forEach((cv,i)=>cv.dataset.custom||render(cv,sample.shots[i],{...sample,lang:'en-US',slot:i},3))
 }
 },{root:$('#kits'),rootMargin:'80px'})
 side.querySelectorAll('.kit').forEach(el=>{io.observe(el);el.onclick=e=>{e.stopPropagation();tryKit(+el.dataset.kit,!!el.closest(".packs"))}})
 function filter(){
 const f=+$('#kitFilter [aria-pressed=true]').dataset.filter,q=$('#findKit').value.trim().toLowerCase()
 const scenes=f===3
 if(!scenes&&q==='')for(let c of nodes('.kit canvas')){c.hidden=false;delete c.dataset.custom}
 $('#findKit').placeholder=scenes?'Find a scene or material':'Search templates…'
 $('#scenes').hidden=!scenes
 for(const b of $('#workModes')?.querySelectorAll('button')||[])b.classList.toggle('current',b.dataset.act===(scenes?'scenes':'workspace:library'))
 
 if(scenes)renderLooks()
 for(const b of side.querySelectorAll('[data-look]'))b.hidden=!((b.innerText+' '+b.parentElement.previousElementSibling.textContent).toLowerCase().includes(q))
 let count=scenes?side.querySelectorAll('[data-look]:not([hidden])').length:0
 for(const el of side.querySelectorAll('.kit')){
 const n=+el.dataset.kit,pack=packFor(n),pinned=state.favorites?.includes(n),tile=el.parentElement
 const pin=tile.querySelector('.pin');pin.textContent=pinned?'★':'☆';pin.setAttribute('aria-pressed',!!pinned)
 const search=[themes[n][0],styleById(n)?.tags,pack?.name,pack?.category,el.closest('.kitgroup').querySelector('.kcap').textContent].join(' ').toLowerCase()
 tile.hidden=scenes||!!((!f&&!q&&!el.closest('.packs'))||f===2&&!pinned||!search.includes(q))
 if(!tile.hidden)count++
 }
 for(const grid of side.querySelectorAll('.lookGrid'))grid.previousElementSibling.hidden=grid.hidden=!grid.querySelector('[data-look]:not([hidden])')
 for(const el of side.querySelectorAll('.kitgroup'))el.hidden=!el.querySelector('.tile:not([hidden])')
 $('#total').textContent=count;$('#noKits').hidden=!!count;$('#noKits').textContent=f===2&&!q?'Star a style to save it here.':'No matching templates';if(!count)$('#noKits').insertAdjacentHTML('beforeend',fx('resetFilter','Reset filters'));$('#kits').scrollTop=0
 }
 for(const pin of side.querySelectorAll('.pin'))pin.onclick=e=>{
 e.stopPropagation();const id=+pin.dataset.pin,scroll=$('#kits').scrollTop
 const saved=new Set(state.favorites);saved.has(id)?saved.delete(id):saved.add(id);state.favorites=[...saved];save();filter();$('#kits').scrollTop=scroll
 }
 $('#kitFilter').onclick=e=>{
 if(!e.target.matches('button'))return
 for(const el of $('#kitFilter').children)el.setAttribute('aria-pressed',el===e.target)
 $('#findKit').value='';filter()
 }
 $('#findKit').oninput=filter
 filter()
 }
 const picker=(title,cmd,items,plus)=>'<div class="row"><select aria-label="'+title+'" data-switch="'+cmd+'">'+items+'</select>'+ib(plus,'plus','Add '+title)+'</div>'
 const b=brands.find(a=>a.id===p.kitId)
 $('#contextPick').innerHTML=picker('store listing','list',p.lists.map((a,i)=>!a.main?'':'<option value="'+i+'" '+(a.family===l.family?'selected':'')+'>'+esc(baseName(a))+'</option>').join(''),'newlist')+picker('language','lang',p.langs.map(code=>'<option value="'+esc(code)+'" '+(code===p.lang?'selected':'')+'>'+flag(code)+'  '+esc(langName(code))+' · '+esc(code.split('-').at(-1))+'</option>').join(''),'newlang')+(b?'<div class="provenance">'+({Screens:'App screenshots',Mixed:'Screens & concepts',Concept:'Concept previews'})[b.kind]+' · '+esc(b.name)+'</div>':'')
 $('#contextPick').insertAdjacentHTML('beforeend','<div class="variantRow">'+conceptNames.map((name,i)=>'<button data-act="variant:'+i+'" class="'+(l.concept===i?'variantSelected':'')+'" title="'+(p.lists.some(v=>v.family===l.family&&v.concept===i)?'Open ':'Create from current listing · ')+name+'">'+name[0]+(p.lists.some(v=>v.family===l.family&&v.concept===i)?'':' +')+'</button>').join('')+'</div>')
  $('#contextPick').onchange=e=>act(e.target.dataset.switch+':'+e.target.value)
}
