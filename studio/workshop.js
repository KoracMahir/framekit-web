let workspaceMode='library',artScope=false,recipeTab='Explore',draftSurface,workTarget,workLang,workSet,frameTick=0
function setupWorkshop(){
 const side=$('aside')
 if(!$('#workModes')){
 $('#contextPick').insertAdjacentHTML('afterend','<div id="workModes">'+[['library','Templates','layout-grid'],['studio','Design','blend'],['copy','Copy','type'],['compare','Variants','columns-2']].map(([id,n,ic])=>btn('workspace:'+id,n,ic)).join('')+'</div><div id="workBody" hidden></div>')
 }
 drawWorkspace()
}
function switchMode(mode){
 document.body.classList.remove('collapsed','focusMode');requestAnimationFrame(size)
 workspaceMode=mode;workTarget=null;drawWorkspace();if(mode==='library'&&$('#kitFilter [data-filter="3"]').getAttribute('aria-pressed')==='true')$('#kitFilter [data-filter="0"]').click()
 $('aside').classList.add('open')
 if(mode==='studio'&&d.shots.length)tool('background',null,false)
 else if(mode==='copy'&&d.shots.length)tool('text','title',false)
}
function drawWorkspace(){
 const side=$('aside'),body=$('#workBody')
 if(!body)return
 side.dataset.mode=workspaceMode
 for(const el of $('#workModes').children)el.classList.toggle('current',el.dataset.act==='workspace:'+workspaceMode)
 body.hidden=workspaceMode==='library'
 if(body.hidden)return
 workTarget=s;workLang=p.lang;workSet=d;body.scrollTop=0
 body.oninput=body.onchange=null
 if(!d.shots.length&&workspaceMode!=='compare'){body.innerHTML=btn('add','Add a screen','plus','outline wide');icons();return}
 if(workspaceMode==='studio'){
 draftSurface=copy(validSurface(s.surface)?s.surface:recipes[0])
 buildStudio()
 }else if(workspaceMode==='copy')copyBoard()
 else compareBoard()
 icons()
}
function buildStudio(){
 const root=$('#workBody'),r=draftSurface
 const mine=state.mySurfaces||[]
 const choices=recipeTab==='Saved'?mine:recipes
 const chips=['Explore','Adjust','Saved'].map(k=>btn('recipes:'+k,k,'',k===recipeTab?'on':'')).join('')
 const slider=(label,key,min,max,suffix='')=>'<label class="adjust"><span>'+label+'<b>'+r[key]+suffix+'</b></span><input type="range" data-param="'+key+'" min="'+min+'" max="'+max+'" value="'+r[key]+'" data-unit="'+suffix+'"></label>'
 const controls='<input id="recipeName" maxlength="36" aria-label="Preset name" placeholder="Name your preset" value="'+esc(r.alias||'')+'"><div class="paletteRow">'+r.colors.map((v,i)=>'<label title="Change color '+(i+1)+'"><input aria-label="Color '+(i+1)+'" type="color" value="'+v+'" data-color="'+i+'"><small>'+v.toUpperCase()+'</small></label>').join('')+'</div><label class="adjust">Pattern<select data-param="kind">'+opts(patterns,r.kind)+'</select></label>'+slider('Angle','angle',-180,180,'°')+slider('Scale','scale',40,210,'%')+slider('Intensity','power',0,100,'%')+slider('Grain','grain',0,60)+'<label class="checkrow"><input data-param="spread" type="checkbox" '+(r.spread?'checked':'')+'>Vary pattern by screen</label><div class="row">'+btn('resetArt','Reset','rotate-ccw','outline')+btn('saveArt','Save preset','bookmark','primary')+'</div>'
 root.innerHTML='<div class="workHead"><b>Background studio</b>'+ib('bg','image-plus','Upload background')+'</div><div class="seg artScope">'+btn('artscope:0','Screen '+(index+1),'',!artScope?'on':'')+btn('artscope:1','All screens','',artScope?'on':'')+'</div><div class="seg artTabs">'+chips+'</div><div class="artQuick">'+btn('remix','Remix','shuffle','outline')+btn('clearArt','Original','undo-2','outline')+ib('matchAll','layers','Apply current backdrop to all screens')+'</div>'+(recipeTab==='Adjust'?controls:'<div class="swatches">'+choices.map((v,i)=>'<div><button class="recipe" data-act="surface:'+i+'"><canvas width="220" height="165"></canvas><span>'+esc(v.name)+'</span></button>'+(recipeTab==='Saved'?ib('forgetArt:'+i,'x','Remove preset'):'')+'</div>').join('')+'</div>'+(!choices.length?'<p class="small">Select a backdrop, then choose Adjust to save your own preset.</p>':''))
 root.querySelectorAll('.recipe').forEach((el,i)=>{
 const cv=el.querySelector('canvas'),c=cv.getContext('2d')
 c.scale(.44,.44);surface(c,500,375,choices[i])
 })
 artExtras(root);highlightRecipe()
 root.oninput=e=>{
 const el=e.target,field=el.dataset.param
 if(el.id==='recipeName'){r.alias=el.value;return}
 if(!field&&el.dataset.color==null)return
 if(!el.dataset.started){checkpoint();el.dataset.started='1'}
 if(field)r[field]=el.type==='range'?+el.value:el.type==='checkbox'?el.checked:el.value
 else{r.colors[+el.dataset.color]=el.value;el.nextElementSibling.textContent=el.value.toUpperCase()}
 if(el.type==='range')el.previousElementSibling.querySelector('b').textContent=el.value+el.dataset.unit
 pushSurface(r)
 }
 root.onchange=e=>delete e.target.dataset.started
 V5.surfaceTools(root,r)
 icons()
}
function highlightRecipe(){
 const choices=recipeTab==='Saved'?state.mySurfaces:recipes
 document.querySelectorAll('.recipe').forEach((x,i)=>x.setAttribute('aria-pressed',!!s.surface&&choices[i]?.name===s.surface.name))
}
function pushSurface(r){
 const targets=artScope?d.shots:[s]
 for(const a of targets){
 if(r){
 if(!a.surface||!a.previousArt)a.previousArt={scene:a.scene,fg:a.fg,manualFg:a.manualFg,subcolor:a.subcolor,font:a.font,preScene:a.preScene}
 if(a.scene)applyLook(a,0)
 a.surface=copy(r);if(!a.manualFg)a.fg=bestInk(r.colors[0]);a.subcolor=null
 }else{
 if(a.previousArt)for(const k of ['scene','fg','manualFg','subcolor','font','preScene'])a[k]=a.previousArt[k]
 delete a.surface;delete a.previousArt
 }
 }
 if(!frameTick)frameTick=requestAnimationFrame(()=>{frameTick=0;refresh(artScope);previewRecipe();save()})
 highlightRecipe()
}
function copyBoard(){
 const root=$('#workBody')
 root.oninput=root.onchange=null
 root.innerHTML='<div class="workHead"><b>Screen copy</b><small>'+esc(p.lang)+'</small></div>'+d.shots.map((a,i)=>{
 const v=view(a),translated=p.lang===p.langs[0]||loc(a,p.lang).title!=null
 return '<div class="copyBlock '+(i===index?'chosen':'')+'" data-index="'+i+'"><div class="row">'+btn('focusShot:'+i,String(i+1).padStart(2,'0')+' · '+(beatNames[i]||'Screen'))+space+'<small>'+(translated?'':esc(p.langs[0]))+'</small></div><textarea aria-label="Headline '+(i+1)+'" placeholder="Headline" rows="2" data-prop="title">'+esc(v.title)+'</textarea><input aria-label="Subtitle '+(i+1)+'" placeholder="Add subtitle" data-prop="subtitle" value="'+esc(v.subtitle||'')+'"></div>'
 }).join('')
 root.querySelector('.workHead').insertAdjacentHTML('beforeend',fx('matrix','Languages'));const focusCopy=e=>{
 const block=e.target.closest('.copyBlock')
 if(!block||!e.target.dataset.prop)return
 const n=+block.dataset.index
 if(index!==n){
 index=n;sync();workTarget=s
 root.querySelectorAll('.copyBlock').forEach(el=>el.classList.toggle('chosen',el===block))
 refresh(false);reveal()
 }
 tool('text',e.target.dataset.prop,false)
 }
 root.querySelectorAll('[data-prop]').forEach(el=>el.onfocus=focusCopy)
 root.oninput=e=>{
 const el=e.target,block=el.closest('.copyBlock')
 if(!block||!el.dataset.prop)return
 if(index!==+block.dataset.index)focusCopy(e)
 const a=d.shots[+block.dataset.index]
 if(!el.dataset.started){checkpoint();el.dataset.started=1}
 edit(a,el.dataset.prop,el.value)
 if(el.dataset.prop==='title')block.querySelector('small').textContent=''
 if(a.layout==='Image only')a.layout='Full device'
 refresh();save()
 }
 root.onchange=e=>delete e.target.dataset.started
}
function compareBoard(){
 const root=$('#workBody')
 root.oninput=root.onchange=null
 root.innerHTML='<div class="workHead"><b>Variations</b>'+ib('newlist','plus','New listing')+'</div>'+btn('fork','Duplicate current set','copy-plus','primary wide')+'<div class="kcap">Saved listings</div>'+p.lists.map((list,i)=>'<button class="compareCard '+(l===list?'chosen':'')+'" data-act="list:'+i+'"><span>'+esc(list.name)+'</span><div>'+list.sets[p.os].shots.slice(0,4).map(()=>'<canvas></canvas>').join('')+'</div></button>').join('')+'<div class="kcap">Create from current</div>'+['Warm editorial','Electric blue','Soft minimal','Night studio'].map((v,i)=>'<button class="forkCard" data-act="fork:'+i+'"><canvas width="120" height="96"></canvas>'+v+space+icon('plus')+'</button>').join('')
 root.querySelector('.workHead').insertAdjacentHTML('beforeend',fx('compare','Compare'));root.querySelectorAll('.forkCard canvas').forEach((cv,i)=>{const c=cv.getContext('2d');c.scale(.24,.24);surface(c,500,400,recipes[[2,5,10,1][i]])})
 root.querySelectorAll('.compareCard').forEach((el,j)=>{
 const set=p.lists[j].sets[p.os]
 el.querySelectorAll('canvas').forEach((cv,i)=>render(cv,view(set.shots[i]),{...set,slot:i,lang:p.lang},3))
 })
}
function forkListing(n){
 checkpoint()
 const fresh=copy(l);newFamily(fresh)
 const ids=[2,5,10,1],styles=[1,14,0,2]
 fresh.name=(Number.isInteger(n)?['Warm editorial','Electric blue','Soft minimal','Night studio'][n]:l.name+' copy')+' · '+(p.lists.length+1)
 if(Number.isInteger(n))for(const set of fresh.sets)set.shots.forEach((a,i)=>{
 arrange(a,studioStart+styles[n],i)
 a.surface=copy(recipes[ids[n]]);a.fg=bestInk(a.surface.colors[0])
 })
 p.li=p.lists.push(fresh)-1;paint();reveal();toast('Variation created')
}
function workshopAction(k,arg,n){
 switch(k){
 case 'workspace':switchMode(arg);break
 case 'adjustArt':recipeTab='Adjust';switchMode('studio');break
 case 'focusShot':select(n);reveal();break
 case 'fork':forkListing(n);break
 case 'recipes':recipeTab=arg;buildStudio();break
 case 'artscope':artScope=!!n;buildStudio();break
 case 'matchAll':artScope=true;checkpoint();pushSurface(draftSurface);buildStudio();toast('Background applied to all screens');break
 case 'surface':checkpoint();draftSurface=copy((recipeTab==='Saved'?state.mySurfaces:recipes)[n]);pushSurface(draftSurface);tool('background',null,false);break
 case 'clearArt':checkpoint();pushSurface(null);drawWorkspace();tool('background',null,false);break
 case 'resetArt':checkpoint();draftSurface=copy(recipes.find(v=>v.name===draftSurface.name)||recipes[0]);pushSurface(draftSurface);buildStudio();break
 case 'remix':{
 checkpoint();rememberArt(s.surface||draftSurface||recipes[0]);const r=copy(s.surface||draftSurface||recipes[0]);if(!lockAngle)r.angle=Math.floor(Math.random()*121)-60;r.seed=(r.seed+1)%10000;if(!lockScale)r.scale=78+Math.floor(Math.random()*62)
 draftSurface=r;pushSurface(r);buildStudio();tool('background',null,false);break}
 case 'saveArt':{
 checkpoint();state.mySurfaces??=[];const r=copy(draftSurface)
 r.name=r.alias?.trim()||'Custom '+(state.surfaceCount=(state.surfaceCount||0)+1)
 state.mySurfaces.unshift(r);save();recipeTab='Saved';buildStudio();toast('Saved to Backdrops');break}
 case 'forgetArt':checkpoint();state.mySurfaces.splice(n,1);save();buildStudio();break
 default:return false
 }
 return true
}
