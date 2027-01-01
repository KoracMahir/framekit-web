// Shared Studio UI. Keep all changes in the current browser.
const fx=(k,label,cls='')=>`<button type="button" data-fk="${k}" class="fkBtn ${cls}">${label}</button>`
const nodes=(q,r=document)=>[...r.querySelectorAll(q)],note=v=>`<p class="fkNote">${v}</p>`,fxRow=v=>`<div class="fkRow">${v}</div>`
const opt=(arr,i)=>arr.map((v,j)=>`<option value="${j}" ${j===i?'selected':''}>${esc(v)}</option>`).join('')
const pickFx=(id,label,arr,i)=>field(label,`<select id="${id}">${opt(arr,i)}</select>`)
const tick=(id,label,on=true)=>`<label class="fkTick"><input id="${id}" type="checkbox" ${on?'checked':''}>${label}</label>`
const inputFx=(id,label,v='')=>field(label,`<input id="${id}" maxlength="100" value="${esc(String(v))}">`)
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2)
const letter=v=>'ABCD'[v.concept]||'A',baseName=v=>p.lists.find(a=>a.family===v.family&&a.concept===0)?.name||v.name
const family=()=>p.lists.filter(a=>a.family===l.family)
let jobId=0,lastFile,exportChoice,returnPreview,lockAngle=false,lockScale=false,notice='',busy=false,fixing=false,owner,afterAct,filesNow=[],modeNow,runFx={},lastDevice,keepScroll,conflict=false
function newFamily(a){a.family=uid();a.concept=0;a.main=true}
function familyInit(){
 let group
 for(const a of p.lists){
 if(!a.family){if(a.concept==null||a.concept===0||!group){newFamily(a);group=a.family}else a.family=group}
 if(!p.lists.some(b=>b.family===a.family&&b.main))a.main=true;else if(a.main&&p.lists.find(b=>b.family===a.family&&b.main)!==a)a.main=false
 }
}
function invalidField(el,msg){$('#badInput')?.remove();el.setAttribute('aria-invalid','true');el.insertAdjacentHTML('afterend',`<small id="badInput" role="alert">${msg}</small>`);el.focus();el.oninput=()=>{el.removeAttribute('aria-invalid');$('#badInput')?.remove()}}
function finish(msg){dlg.close();paint();reveal();if(msg)toast(msg)}
function ask(title,html,label,yes){afterAct=yes;modal(title,html+fxRow(fx('dismiss','Cancel')+fx('yes',label,'primary')))}
function renderStrip(arr,set=d,lang=p.lang){
 return '<div class="fkFilm">'+arr.map((_,i)=>`<canvas aria-label="Screen ${i+1}"></canvas>`).join('')+'</div>'
}
function fillStrip(root,arr,set=d,lang=p.lang){nodes('canvas',root).forEach((cv,i)=>render(cv,view(arr[i],lang),{...set,shots:arr,lang,slot:i},2))}
function removed(){let a=view(s);toast('Screen removed');let cv=document.createElement('canvas');cv.style.cssText='height:48px;width:auto';$('output').prepend(cv);render(cv,a,{...d,slot:index,lang:p.lang},3);$('output').insertAdjacentHTML('beforeend',fx('undo','Undo'))}
function signalSave(t){
 busy=t==='Saving…';notice=t
 let n=$('#fkSave')
 if(!n)return
 n.textContent=conflict?'Another tab is open':t
 n.classList.toggle('warn',conflict||/failed|only/.test(t))
 document.body.classList.toggle('fkWarning',n.classList.contains('warn'))
}
window.addEventListener('beforeunload',e=>{if(busy||notice==='Save failed'){e.preventDefault();e.returnValue=''}})
if(window.top===window&&window.BroadcastChannel){try{let bus=new BroadcastChannel('framekit-studio-presence');bus.onmessage=e=>{conflict=e.data!=='bye';signalSave(notice);if(e.data==='hello')bus.postMessage('here')};bus.postMessage('hello');window.addEventListener('pagehide',()=>bus.postMessage('bye'))}catch{}}
function desk(){
 $('#fkDesk')?.remove()
 $('nav').insertAdjacentHTML('afterend',`<div id="fkDesk">${fx("atlas",icon("grid-2x2")+"Board","boardLink")}${fx("visual","Devices")}${fx('context','','contextBtn')}<button data-fk="storage" id="fkSave" aria-live="polite"></button><div class="fkHist">${fx('undo',icon('undo-2'))+fx('redo',icon('redo-2'))}</div>${fx('pages',icon('files')+'Store pages')+fx('matrix',icon('languages')+'Localize')+fx('compare',icon('columns-2')+'Compare','deskWide')+fx('batchStyle',icon('square-check')+'Select','deskWide')+fx('commands',icon('command')+'Tools')}${btn('focus','Exit focus','','fkExit')}</div>`)
 $('#fkDesk [data-fk=undo]').setAttribute('aria-label','Undo');$('#fkDesk [data-fk=redo]').setAttribute('aria-label','Redo')
 $('#fkDesk [data-fk=commands]').setAttribute('aria-label','Commands and project tools')
 nodes('.shot').forEach((el,i)=>{
 let v=view(d.shots[i])
 if(!v.img&&v.example==null&&v.demo==null&&v.composition!=='statement')el.querySelector('.poster').insertAdjacentHTML('beforeend',btn('replaceAt:'+i,'Choose a screenshot<small>Drop or paste · PNG, JPG, WebP<br>'+dims(d).join(' × ')+' px poster</small>','image-up','fkDrop'))
 })
 if(d.shots.length>=(p.os?8:10))$('.last small').textContent='Limit '+d.shots.length
 if(!$('#fkHub'))$('#workModes').insertAdjacentHTML('beforeend','<button id="fkHub" data-fk="commands">'+icon('command')+'Tools</button>')
 if(!$('#libPrefs'))$('#findKit').parentElement.insertAdjacentHTML('afterend','<div id="libPrefs">'+fx('wall','50 styles')+fx('filters','Filters')+fx('vault','My sets')+'</div>')
}
function deskUpdate(){
 const bar=$('#fkDesk');if(!bar)return
 const title=[innerWidth<540?baseName(l).slice(0,7):baseName(l),letter(l),innerWidth<540?p.lang.split('-')[0]:p.lang,p.os?'Play':'iOS',d.shots.length?`${index+1}/${d.shots.length}`:'Empty'].join(' · ')
 let b=bar.querySelector('.contextBtn');b.title=baseName(l)+' · '+letter(l)+' · '+p.lang;b.setAttribute('aria-label',b.title);b.textContent=innerWidth<800 ? letter(l)+' · '+p.lang+' · '+(d.shots.length?(index+1)+'/'+d.shots.length:'Empty') : title;b.dataset.fk='context'
 bar.querySelector('[data-fk=undo]').disabled=!undo.length;bar.querySelector('[data-fk=redo]').disabled=!redo.length
 nodes('.shot .poster>canvas').forEach((cv,i)=>{const a=view(d.shots[i]);let sub=cv.closest('.shot').querySelector('.subEntry');if(sub)sub.hidden=!!a.subtitle||i!==index;cv.setAttribute('aria-label',`Screen ${i+1} · ${a.title} · ${a.img?'Uploaded':a.composition==='statement'?'Text only':a.example!=null||a.demo!=null?'Sample':'Missing'}`);cv.setAttribute('aria-current',String(index===i))})
 if(fixing){b.textContent='← Return to export';b.dataset.fk='resume'}
}
function contextUI(){
 modal('Current workspace',note(esc(p.name)+' · '+esc(baseName(l)))+fxRow(family().map(v=>fx('openList:'+p.lists.indexOf(v),letter(v)+(v.main?' · Main':''),v===l?'primary':'')).join(''))+fxRow(p.langs.map(c=>btn('lang:'+c,esc(c),'',c===p.lang?'primary':'outline')).join(''))+p.lists.map((a,i)=>a.main?btn('list:'+i,esc(baseName(a)),'folder','item'):'').join('')+fxRow(btn('newlist','New listing','plus')+btn('newlang','Language','plus')+fx('compare','Compare')))
}
function offerText(key,target){ask('Show text on this screen?',note('Image only hides text. Switch to Full device to add a headline or badge. Other languages share this layout.' )+renderStrip([s,{...s,layout:'Full device',composition:'hero'}]),'Show text',()=>{checkpoint();s.layout='Full device';s.composition='hero';finish();tool(key,target)});fillStrip($('.fkFilm'),[s,{...s,layout:'Full device',composition:'hero'}])}
function changeDevice(n){
 let tablet=[3,6].includes(n),old=[3,6].includes(d.dev)
 if(tablet!==old){d.formats??={};d.formats[old?'tablet':'phone']=copy(d.shots);d.shots=d.formats[tablet?'tablet':'phone']||d.shots.map(a=>({...copy(a),simulation:tablet}));index=Math.min(index,Math.max(0,d.shots.length-1))}
 d.dev=n
}
function configureCopy(q){
 if(!$('#clone').checked)return
 for(let set of q.sets){delete set.formats;set.shots=set.shots.map((a,i)=>{
 let o=$('#withStyle').checked?a:{...shot(i),title:a.title,subtitle:a.subtitle,badge:a.badge,img:a.img,local:a.local}
 if(!$('#withLocales').checked)delete o.local
 for(let v of [o,...Object.values(o.local||{})]){
 if(!$('#withImages').checked){delete v.img;delete v.bg;delete v.example;delete v.demo}
 if(!$('#withText').checked){v.title='';v.subtitle='';v.badge=''}
 }
 return o
 })}
}
function saveIdentity(){p.category=$('#fkCategory').value.trim();l.storeNames??={};l.storeNames[p.lang]=$('#localApp').value.trim();l.taglines??={};l.taglines[p.lang]=$('#fkSub').value.trim();if(iconDraft)p.appIcon=iconDraft}
let iconDraft
function extras(t){
 const top=dlg.querySelector('.head')
 if(t==='Projects'){if(state.projects.length===1&&p.name==='Untitled'&&!p.updated)top.insertAdjacentHTML('afterend',note('No personal projects yet. Explore the sample or create a new project.'))
 top.insertAdjacentHTML('afterend',fxRow('<input type="search" aria-label="Search projects" placeholder="Find a project" id="projectQuery"><select aria-label="Sort" id="sortProjects"><option>Recent</option><option>Name</option></select>')+'<div id="projectGrid"></div><p hidden id="noProject">No matching projects. Clear your search.</p>')
 const cards=nodes('[data-act^="project:"]',dlg)
 const ref=b=>state.projects[+b.dataset.act.split(':')[1]]
 cards.forEach(b=>{let a=ref(b);b.querySelector('span').insertAdjacentHTML('beforeend','<small>'+(a.os?'Google Play':'App Store')+' · '+esc(a.lang)+' · '+(a.updated?new Date(a.updated).toLocaleDateString():'New')+'</small>')})
 const filter=()=>{cards.sort((a,b)=>$('#sortProjects').selectedIndex?ref(a).name.localeCompare(ref(b).name):(ref(b).updated||0)-(ref(a).updated||0)).forEach(b=>{b.hidden=!ref(b).name.toLowerCase().includes($('#projectQuery').value.trim().toLowerCase());$('#projectGrid').append(b)});$('#noProject').hidden=cards.some(b=>!b.hidden)}
 $('#sortProjects').onchange=$('#projectQuery').oninput=filter;filter()
 }
 if(t==='New project'){
 $('#name').setAttribute('aria-label','Project name');$('#name').placeholder='Project name'
 $('#name').insertAdjacentHTML('afterend',pickFx('newDevice','Device',devices.map(a=>a[0]),d.dev)+tick('newLand','Landscape',d.land))
 let change=$('#pack').onchange
 $('#pack').onchange=$('#newLand').onchange=$('#newDevice').onchange=$('#useScenes').onchange=()=>{
 change();let dev=+$('#newDevice').value,land=$('#newLand').checked,pack=setsLibrary[+$('#pack').value]
 let sizeLabel=$('#newDimensions')
 if(!sizeLabel){
   sizeLabel=document.createElement('small')
   sizeLabel.id='newDimensions'
   $('#newDevice').closest('label').append(sizeLabel)
 }
 sizeLabel.textContent=dims({dev,land}).join(' × ')+' px'
 if(pack){let set=makeSet('',pack,true,$('#useScenes').checked).lists[0].sets[+(dev>=4)];fillStrip($('.newSample'),set.shots,{...set,dev,land})}
 }
 $('#pack').onchange()
 }
 if(t==='New store listing'){
 $('#name').setAttribute('aria-label','Listing name')
 $('#clone').parentElement.insertAdjacentHTML('afterend',note('From '+esc(l.name)+' · Uncheck Copy for an empty listing.')+fxRow(tick('withImages','Images')+tick('withText','Copy')+tick('withStyle','Style')+tick('withLocales','Translations')))
 $('#clone').onchange=()=>nodes('.fkTick input',dlg).forEach(e=>e.disabled=!$('#clone').checked)
 }
 if(t==='Project settings'){
 iconDraft=null;top.insertAdjacentHTML('afterend',fx('fontAdmin','Manage fonts'))
 $('[data-act=rename]').insertAdjacentHTML('beforebegin',inputFx('localApp','App name · '+p.lang,l.storeNames?.[p.lang]||p.name)+inputFx('fkCategory','Category',p.category||'')+inputFx('fkSub','Subtitle · '+p.lang,l.taglines?.[p.lang]||'')+field('App icon','<input type="file" id="appIconFile" accept="image/png,image/jpeg,image/webp">'))
 $('#appIconFile').onchange=()=>{let f=$('#appIconFile').files[0];if(!f)return;if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>2000000)return invalidField($('#appIconFile'),'Choose a PNG, JPG or WebP under 2 MB.');let r=new FileReader;r.onload=()=>iconDraft=r.result;r.readAsDataURL(f)}
 $('[data-act=backup]').insertAdjacentHTML('beforebegin',note('Primary language · '+esc(p.langs[0])+'<br>The first listing and primary language are protected.')+fxRow(fx('storage','Storage')+fx('versions','Versions')+fx('brand','Brand kit')))
 }
 if(t==='Export screenshots'){fixing=false;deskUpdate();
 if(typeof Plans!=='undefined'&&!exportChoice&&Plans.blocked(2)&&!p.proEdition)exportChoice=[1,p.lang,p.os]
 if(exportChoice){$('#scope').selectedIndex=exportChoice[0];$('#langs').value=exportChoice[1];$('#platform').selectedIndex=exportChoice[2];exportChoice=null;$('#scope').onchange()}
 if(V5.returnPath){
  let n=fixRows.findIndex(x=>x.dir+x.name===V5.returnPath);delete V5.returnPath
  let b=dlg.querySelector('[data-fk="fix:'+n+'"]')
  if(b){b.closest('details').open=true;b.focus();b.scrollIntoView({block:'nearest'})}
 }
 }
 if(dlg.classList.contains('inspector')){
 top.insertAdjacentHTML('afterend',fxRow(fx('actual','Fit / 100%')+(returnPreview?fx('returnStore','Back to listing'):'')+fx('review','Review')))
 }
 if(t==='All screens'){nodes('.overviewGrid button span',dlg).forEach((el,i)=>el.textContent+=' · '+languageState(d.shots[i],p.lang))}
 if(t==='All screens')top.insertAdjacentHTML('afterend',fxRow(fx('batchStyle','Select multiple')+fx('matrix','Translations')+fx('compare','Compare')))
}
function intercept(k,arg,n){
 if(!d.shots.length&&['apply','single'].includes(k))return true; if(k==='fork'&&dlg.open)dlg.close();if(k==='variant'&&!family().some(v=>v.concept===n)){ask('Create '+conceptNames[n]+'?',note('Copy '+esc(l.name)+' in all languages and restyle both platforms. Your source stays unchanged.'),'Create concept',()=>{dlg.close();variant(n)});return true}
 if(k==='dev'||k==='orient'){
 let dest={...d,[k==='dev'?'dev':'land']:k==='dev'?n:!!n}
 if((d.shots.some(a=>fixedPhoto(a,d)&&!fixedPhoto(a,dest)))||[3,6].includes(dest.dev)!==[3,6].includes(d.dev)){
 ask('Review device change',note('Photo frames switch to standard artwork on tablet or landscape. Phone and tablet keep separate images. Check all placeholders before export.')+renderStrip(d.shots),'Switch format',()=>{checkpoint();if(k==='dev')changeDevice(n);else d.land=!!n;finish()})
 fillStrip($('.fkFilm'),d.shots,dest);$('.modelPick select').value=d.dev;return true}
 }
 if(['preview','overview','zoomAt','export'].includes(k)&&!d.shots.length){if(dlg.open)dlg.close();toast('Add a screen first');return true}
 if(k==='apply'){batchStyle(tab);return true}
 if(k==='variant'&&dlg.open)dlg.close();if(k.startsWith('rm')){ask('Delete '+(k==='rmproject'?'project':k==='rmlang'?'language':'listing')+'?',note(esc(k==='rmproject'?p.name:k==='rmlang'?p.lang:l.name)+' · '+(k==='rmlist'?[l]:p.lists).reduce((v,a)=>v+a.sets.reduce((x,y)=>x+y.shots.length,0),0)+' screens · '+(k==='rmlang'?1:p.langs.length)+' language(s)'),'Delete',()=>act('confirm:'+k));return true}
 return false
}

function inspectChoice(){return [$('#scope').selectedIndex,$('#langs').value,$('#platform').selectedIndex]}
let fixRows=[],lastSelection
function inventory(scope,lang,platform){
 let rows=[]
 p.lists.forEach((list,j)=>{
 if(scope!==2&&j!==p.li)return
 list.sets.forEach((set,o)=>{
 if(platform!==2&&o!==platform)return
 for(let code of lang==='All languages'?p.langs:[lang]){
 const dir=(j+1)+'-'+safe(list.name)+'/'+(o?'Google-Play':'App-Store')+'/'+code+'/'
 let entries=scope===1?[index]:set.shots.length?set.shots.map((_,i)=>i):[0]
 for(let i of entries){
 const a=set.shots[i],issues=[],v=a&&view(a,code)
 let block=!a||(!v.img&&v.example==null&&v.demo==null&&a.composition!=='statement')
 if(block)issues.push(!a?'No matching screen':'Missing image')
 if(v){
 if(!v.img&&(v.example!=null||v.demo!=null)&&a.composition!=='statement')issues.push('Sample')
 if(customMissing(v).length)issues.push('Missing font · fallback');if(v.simulation)issues.push('Check tablet capture')
 if(code!==p.langs[0]){
 const fields=['title','subtitle','badge','img','bg'].filter(k=>a[k]&&loc(a,code)[k]==null)
 if(fields.length)issues.push('Inherited '+fields.join(', '))
 }
 if(v.fit==='Cover')issues.push('Review crop')
 if(/#1|best app|of the year|top rated/i.test(v.badge||''))issues.push('Verify award')
 }
 rows.push({j,o,code,i,dir,issues,block,name:String(i+1).padStart(2,'0')+'-'+dims(set).join('x')+'.png'})
 }
 }
 })
 })
 return rows
}
function preflight(){
 $('#preflight')?.remove()
 lastSelection=inspectChoice();fixRows=inventory(...lastSelection)
 const invalid=fixRows.filter(a=>a.block),notices=fixRows.filter(a=>a.issues.length),go=$('[data-act=download]')
 go.disabled=!!invalid.length||!fixRows.length
 let path=''
 const lines=fixRows.map((a,i)=>{
 let h=a.dir===path?'':'<strong>'+esc(a.dir)+'</strong>';path=a.dir
 return h+fx('fix:'+i,esc(a.name)+'<small>'+esc(a.issues.join(' · ')||'Ready')+'</small>',a.block?'missing':a.issues.length?'check':'ready')
 }).join('')
 go.insertAdjacentHTML('beforebegin',`<div id="preflight"><details ${invalid.length?'open':''}><summary>${invalid.length} blocked · ${notices.length-invalid.length} to review · File list</summary><div class="fkTree">${lines}</div></details>${fxRow(fx('remember','Save preset')+fx('recall','Use preset'))}${lastSelection[2]===2&&invalid.length?fx('oneOS','Use active platform'):''}</div>`)
 V5.preflight5(fixRows)
 if(notices.some(a=>a.issues.some(k=>k.startsWith('Inherited')))&&!invalid.length){$('#preflight').insertAdjacentHTML('beforeend',tick('acceptInherited','I reviewed inherited images and text',false));$('#acceptInherited').onchange=e=>go.textContent=e.target.checked&&!notices.some(a=>a.issues.some(k=>!k.startsWith('Inherited')))?'Download reviewed files':'Download draft'}
 if(notices.length&&!invalid.length)go.textContent='Download draft · '+(fixRows.length>1?'ZIP':'PNG')
 if(notices.length&&!invalid.length)go.onclick=e=>{e.stopPropagation();download(false,[$('#scope').value,$('#langs').value,$('#platform').selectedIndex])};else go.onclick=null
 if(!go.disabled&&typeof Plans!=='undefined'&&Plans.blocked(fixRows.length)){
 go.textContent=p.proEdition?'✦ Export Pro design':'✦ Export ZIP with Pro'
 go.onclick=e=>{e.stopPropagation();Plans.offer(true)}
 }
}
function jobEnd(title,msg){
 const done=lastFile&&title==='Download started'
 const info=done?'<div class="fileReceipt"><strong>'+esc(lastFile[1])+'</strong>'+note(msg+' · '+(lastFile[0].size/1048576).toLocaleString(undefined,{maximumFractionDigits:2})+' MB')+'</div>'+note('Check your downloads. If the file is missing, save it again without rendering a second time.'):note(msg)
 modal(done?'Your export is ready':title,info+fxRow(fx('resume','Export options')+(done?fx('again','Download again','primary'):'')))
}
function intake(files,mode){
 if(mode==='project'&&files[0].size>256*1024*1024)return toast('Project exceeds 256 MB');if(mode==='project')return files[0].text().then(raw=>{
 let q;try{q=JSON.parse(raw)}catch{return modal('Unreadable file',note('Choose an intact JSON backup.')+btn('import','Choose again','upload'))}
 try{if(!valid(q))throw Error()}catch{return modal('Unsupported project',note('Choose a compatible FrameKit backup.')+btn('import','Choose again','upload'))}
 ask('Import a copy',note(esc(q.name)+' · '+q.lists.length+' listings · '+esc(q.langs.join(', '))+(state.projects.some(a=>a.name===q.name)?'<br>Same name found. A separate copy will be added.':'')),'Import copy',()=>loadFiles(files,mode,true));film(dlg,q.lists[q.li].sets[q.os],q.lang)
 })
 if(files.some(f=>!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>32*1024*1024))return toast('Choose PNG, JPG or WebP up to 32 MB per image')
 if(mode==='bg'||(files.length===1&&mode!=='append'&&!view(s).img))return loadFiles(files,mode,true)
 filesNow=files;modeNow=mode;drawFiles()
}
let urls=[]
function clearUrls(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
function drawFiles(){
 clearUrls();let start=modeNow==='append'?d.shots.length:index
 const n=Math.min(filesNow.length,d.shots.length-start),over=start+filesNow.length>(p.os?8:10)
 modal('Import screenshots',note(esc(l.name)+' · '+p.lang+' · Replace '+n+' · Add '+(filesNow.length-n))+fxRow(fx('replace','Replace from '+(index+1),modeNow==='img'?'primary':'')+fx('append','Append',modeNow==='append'?'primary':''))+filesNow.map((f,i)=>{let src=URL.createObjectURL(f);urls.push(src);return fxRow(`<img width="35" height="60" style="object-fit:contain" alt="" src="${src}"><span>${start+i+1} · ${esc(f.name)}</span>`+(i?fx('earlier:'+i,'↑'):'')+fx('skip:'+i,'Remove'))}).join('')+(over?note('Limit '+(p.os?8:10)+' screens. Remove files to continue.'):fx('commitFiles','Import '+filesNow.length,'primary')))
 nodes('dialog .fkRow img').forEach((img,i)=>{
 let a=d.shots[start+i]||s,cv=document.createElement('canvas');cv.style.cssText='width:auto;height:86px;object-fit:contain';img.after(cv);render(cv,{...view(a),img:img.src},{...d,slot:start+i,lang:p.lang},3)
 img.onerror=()=>{let label=document.createElement('label');label.className='uploadFont';label.innerHTML='Replace unreadable file<input type=file hidden accept="image/*">';img.replaceWith(label);label.firstChild.nextSibling.onchange=e=>{if(e.target.files[0]){filesNow=Array.from(filesNow);filesNow[i]=e.target.files[0];drawFiles()}}}
 })
}
function languageState(a,code){
 let v=view(a,code)
 if(!v.img&&a.composition!=='statement')return v.example!=null||v.demo!=null?'Sample':'Missing image'
 if(!v.title&&v.layout!=='Image only')return 'Check copy'
 return code!==p.langs[0]&&['title','img','badge','subtitle','bg'].some(k=>a[k]&&loc(a,code)[k]==null)?'Inherited':'Own'
}
function matrix(){
 modal('Translation coverage',fxRow(fx('needs','Needs review')+btn('newlang','Add language','plus'))+`<div class="fxScroll"><table><thead><tr><th>Screen</th>${p.langs.map(c=>'<th>'+esc(c)+'</th>').join('')}</tr></thead><tbody>${d.shots.map((a,i)=>'<tr><th>'+String(i+1).padStart(2,'0')+'</th>'+p.langs.map((c,j)=>{let status=languageState(a,c);return '<td>'+fx('translate:'+i+','+j,status,status==='Own'?'ready':'check')+'</td>'}).join('')+'</tr>').join('')}</tbody></table></div>`,'fxLarge')
}
function translate(i,j){
 let a=d.shots[i],c=p.langs[j],v=view(a,c)
 modal('Screen '+(i+1)+' · '+c,note('Primary · '+p.langs[0]+' / Editing · '+c)+renderStrip([a,v])+['title','subtitle','badge'].map(k=>field(k+' · '+(j&&loc(a,c)[k]==null?'Inherited':'Own'),(j?`<small dir="auto">${esc(a[k]||'—')}</small>`:'')+`<textarea dir="auto" data-trans="${k}">${esc(v[k]||'')}</textarea>`)+(j?fx('resetTrans:'+k,'Reset to primary'):'')).join('')+fxRow(fx('matrix','Back')+(j?fx('primaryImage','Use primary image'):'')+fx('localUpload','Replace image')+fx('saveCopy','Save','primary')))
 nodes('.fkFilm canvas').forEach((cv,k)=>render(cv,k?v:a,{...d,slot:i,lang:k?c:p.langs[0]},2))
 nodes('[data-trans]').forEach(el=>el.oninput=()=>el.dataset.mode='own')
 let resetImage=false
 runFx.primaryImage=()=>{resetImage=true;render(nodes('.fkFilm canvas')[1],{...v,img:a.img},{...d,slot:i,lang:c},2)}
 runFx.resetTrans=k=>{let el=$('[data-trans='+k+']');el.value=a[k]||'';el.dataset.mode='reset'}
 const commit=()=>{checkpoint();p.lang=c;index=i;for(let el of nodes('[data-trans]')){let k=el.dataset.trans;if(el.dataset.mode==='own')edit(a,k,el.value);if(el.dataset.mode==='reset')delete loc(a,c)[k]}if(resetImage)delete loc(a,c).img;finish()}
 runFx.localUpload=()=>{commit();upload('img')};runFx.saveCopy=commit
}
function compare(){
 let sets=family().sort((a,b)=>a.concept-b.concept)
 modal('Compare concepts',fx('atlas','▦ Compare all languages')+note(esc(baseName(l))+' · '+p.lang+' · '+(p.os?'Google Play':'App Store'))+fxRow(pickFx('compareIndex','Screen',Array.from({length:Math.max(1,...sets.map(v=>v.sets[p.os].shots.length))},(_,i)=>'Screen '+(i+1)),index)+btn('fork','Duplicate as new listing','copy'))+'<div class="fxCols"></div>','fxLarge')
 let show=()=>{let i=+$('#compareIndex').value
 $('.fxCols').innerHTML=conceptNames.map((name,n)=>{
 let v=sets.find(a=>a.concept===n),j=p.lists.indexOf(v),a=v?.sets[p.os].shots[i]
 return '<div><strong>'+name+'</strong>'+(a?'<canvas></canvas>':note(v?'No matching screen':'Not created'))+(v?fx('openList:'+j,'Open '+name[0])+fx('main:'+j,v.main?'✓ Main':'Set as main'):btn('variant:'+n,'Create '+name[0],'plus'))+'</div>'
 }).join('')
 nodes('.fxCols>div').forEach((el,n)=>{let set=sets.find(a=>a.concept===n)?.sets[p.os];if(el.querySelector('canvas'))render(el.querySelector('canvas'),view(set.shots[i]),{...set,slot:i,lang:p.lang},2)})
 }
 $('#compareIndex').onchange=show;show()
}
function storeTools(){
 redirectProof()
 let store=$('.store-preview')
 store.insertAdjacentHTML('beforebegin','<div class="fkSwitch">'+pickFx('storeList','Listing / concept',p.lists.map(a=>baseName(a)+' · '+letter(a)),p.li)+pickFx('storeLang','Locale',p.langs,p.langs.indexOf(p.lang))+pickFx('storeOS','Store',['App Store','Google Play'],p.os)+pickFx('storeSize','View',['Phone','Tablet'],+[3,6].includes(d.dev))+'</div>')
 $('.fkSwitch').onchange=e=>{
 if(e.target.id==='storeSize'){dlg.classList.toggle('tabletView',!!+e.target.value);return}
 let size=$('#storeSize').selectedIndex,mode=store.dataset.mode;p.li=+$('#storeList').value;p.lang=p.langs[+$('#storeLang').value];p.os=+$('#storeOS').value;paint();preview();$('#storeSize').selectedIndex=size;dlg.classList.toggle('tabletView',!!size);[...$('#storeSize')._picks.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===size));if(mode==='search')$('[data-store-mode=search]').click()
 }
 dlg.classList.toggle('tabletView',[3,6].includes(d.dev));store.insertAdjacentHTML('beforebegin',note('Simulation · '+dims(d).join(' × ')+' px · '+esc(p.lang)))
 if(/^data:image\/(png|jpeg|webp);base64,/.test(p.appIcon||'')){const img=new Image();img.src=p.appIcon;img.alt=p.name;img.style.width='100%';$('.store-icon').replaceChildren(img)}
 $('.store-titleBlock strong').textContent=l.storeNames?.[p.lang]||p.name
 const rail=$('.store-shots'), chosen=nodes('.store-shot')[index]
 if(rail&&chosen)rail.scrollLeft=Math.max(0,chosen.offsetLeft-rail.firstElementChild.offsetLeft)
}
function tryKit(id,asPack){
 let all=$('#whole').checked,origin=copy(d.shots)
 if(!origin.length)return chooseKit(id,asPack)
 let name=themes[id][0]
 modal('Try '+name,note('Preview with my screens · '+(all?origin.length+' screens':'Screen '+(index+1))+' · Shared style across languages')+fxRow(fx('before','Before')+fx('after','After'))+renderStrip(origin)+fxRow(tick('useType','Fonts')+tick('usePalette','Colors')+tick('useLayout','Layout')+tick('keepBG','Keep my background',origin.some(a=>view(a).bg)))+note('Your screenshots, translations and copy stay in place.')+fxRow(fx('dismiss','Cancel')+fx('useKit','Use style only','primary')),'fxLarge')
 const build=()=>origin.map((v,i)=>{
 let a=copy(v);if(!all&&i!==index)return a
 arrange(a,id,i);if(asPack)stylePack(a,packFor(id),i);if(p.brand?.lock)a.font=p.brand.font
 for(let [sel,keys] of [['useType','font size tracking leading subfont subsize'],['usePalette','fg color subcolor accent highlight'],['useLayout','layout angle x y scale composition frame copyX copyY']])if(!$('#'+sel).checked)keys.split(' ').forEach(k=>a[k]=v[k])
 if($('#keepBG').checked&&view(v).bg){delete a.scene;delete a.surface;a.bg=v.bg}else if($('#keepBG').checked){for(let k of ['bg','surface','scene','effect','previousArt','preScene'])a[k]=v[k]}else edit(a,'bg',null)
 return a
 })
let originalFilm=$('.fkFilm').cloneNode(true);originalFilm.classList.add('atBefore')
 $('.fkFilm').insertAdjacentElement('afterend',originalFilm)
 originalFilm.insertAdjacentHTML('beforebegin',note('Original · same scale'))
 fillStrip(originalFilm,origin)
 runFx.before=()=>fillStrip($('.fkFilm'),origin);runFx.after=()=>fillStrip($('.fkFilm'),build())
 nodes('.fkTick input',dlg).forEach(el=>el.onchange=runFx.after)
 runFx.useKit=()=>{checkpoint();d.shots=build();state.recent=[id,...(state.recent||[]).filter(x=>x!==id)].slice(0,8);$('aside').classList.remove('open');finish('Style applied')}
 runFx.after();proofKits();nodes('.fkTick',dlg).forEach(x=>x.classList.add('proofToggle'))
}


const groupsFX={text:'font weight fg size copyX copyY subfont subcolor subsize align tracking leading',layout:'x y scale layout angle composition',frame:'frame camera fit panX panY scale',badges:'badgeStyle',background:'bg scene surface effect shade color theme accent highlight tone'}
function batchStyle(key='text'){
 let count=d.shots.length
 modal('Apply from screen '+(index+1),note('Style affects every language. Copy stays local. Mixed values will be replaced for the checked groups.')+fxRow(Object.keys(groupsFX).map(k=>tick('prop'+k,k,key===k)).join(''))+fxRow(fx('allTargets','All / none')+'<b id="targetCount"></b>')+`<div class="fxTargets">${d.shots.map((a,i)=>`<label><canvas></canvas><input type="checkbox" ${i!==index?'checked':'disabled'}> ${i+1}</label>`).join('')}</div>`+fx('bulk','Apply selected','primary'),'fxLarge')
 fillStrip($('.fxTargets'),d.shots)
 const list=nodes('.fxTargets input')
 const update=()=>{
 const targets=d.shots.filter((a,i)=>list[i].checked)
 $('#targetCount').textContent=targets.length+' of '+count+' selected'
 for(let k in groupsFX){const el=$('#prop'+k),mixed=groupsFX[k].split(' ').some(key=>targets.some(a=>JSON.stringify(a[key])!==JSON.stringify(s[key])))
 el.parentElement.lastChild.textContent=k+(mixed?' · Mixed':'')}
 $('[data-fk=bulk]').disabled=!targets.length
 }
 list.forEach(e=>e.onchange=update);update()
 runFx.allTargets=()=>{let on=list.some(e=>!e.disabled&&!e.checked);list.forEach(e=>e.checked=on&&!e.disabled);update()}
 runFx.bulk=()=>{checkpoint();list.forEach((e,i)=>{if(e.checked)for(let k in groupsFX)if($('#prop'+k).checked)for(let name of groupsFX[k].split(' '))edit(d.shots[i],name,copy(view(s)[name]))});finish('Applied to selection')}
}
function photoContrast(cv,v){
 if(!v.img&&!v.bg&&!v.scene)return ''
 try{
 let ctx=cv.getContext('2d'),w=cv.width,h=cv.height,pixels=ctx.getImageData(0,0,w,h).data
 let y0=Math.floor(h*(v.layout==='Bottom'?.77:.06)),y1=Math.min(h,y0+Math.floor(h*.14))
 let c=v.fg||themes[v.theme][5]&&'#ffffff'||'#141320'
 let luma=(r,g,b)=>[r,g,b].reduce((sum,n,i)=>{let x=n/255;return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)},0)
 let f=luma(...[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))),weak=0,total=0
 for(let y=y0;y<y1;y+=4)for(let x=5;x<w;x+=6){let i=4*(y*w+x),b=luma(...pixels.slice(i,i+3));total++;if((Math.max(f,b)+.05)/(Math.min(f,b)+.05)<3)weak++}
 return weak/total>.3?'Check contrast near the headline. ':''
 }catch{return ''}
}
function fine(){
 let a=view(s),v=copy(a),current=tab,next=d.shots[(index+1)%d.shots.length],cv=$('.selected canvas')
 if(!d.shots.length){dlg.close();return toast('Add a screen first')}
 let screen=cv.dataset.fitSize
 const slide=(k,name,min,max)=>`<label>${name} <b>${v[k]||0}</b><input type="range" min="${min}" max="${max}" value="${v[k]||0}" data-fine="${k}"></label>`
 const num=(k)=>`<label>${k.toUpperCase()}<input type="number" value="${v[k]||0}" min="-100" max="100" data-fine="${k}"></label>`
 modal('Screen '+(index+1)+' · Fine adjustments',`<div class="fxFine"><div class="fxCanvas"><canvas></canvas></div><div>${note('Shared design · all languages<br>Content · '+p.lang)}<details open><summary>Position & crop</summary>${fxRow(num('x')+num('y')+tick('locked','Lock drag',!!s.locked))}${fxRow(fx('center','Center')+fx('guides','Guides')+fx('alignPrev','Match previous'))}${note('Poster '+dims(d).join(' × ')+' · '+devices[d.dev][0])}<div id="sourceInfo"></div><div id="cropMap"></div>${fxRow(fx('contain','Original')+fx('cover','Fill / crop')+fx('bare','No frame')+fx('cutout','Camera'))}${slide('panX','Crop X',-100,100)+slide('panY','Crop Y',-100,100)}</details>
 <details ${current==='text'?'open':''}><summary>Typography</summary>${note('Headline · '+s.size+' requested / '+(screen||'auto')+' fitted')}<div id="weightOptions"></div><label>Headline · ${esc(p.lang)}<textarea id="fineTitle" dir="auto">${esc(v.title)}</textarea></label>${fxRow(fx('breakLine','Balance lines')+fx('shorten','Shorten draft'))}<div class="fontList">${Object.keys(typefaces).map(f=>`<button style="font-family:${f};font-size:18px;font-weight:700" data-fk="font:${f}">${esc(v.title||'Čćžšđ')}<small>${typefaces[f]} · Čćžšđ</small></button>`).join('')}</div>${fxRow(fx('dark','Dark text')+fx('light','Light text')+fx('resetType','Template style'))}${slide('shade','Overlay',0,100)}<small id="contrastHint"></small></details>
 <details ${current==='layout'?'open':''}><summary>Composition</summary>${note('Second device · '+esc(view(next).title)+' · Text only retains your image.')}<div class="fxTargets">${['hero','duo','stack','detail','statement','bleed'].map(k=>fx('composition:'+k,'<canvas></canvas>'+k)).join('')}</div></details></div></div>`+fxRow(fx('dismiss','Cancel')+fx('commitFine','Apply','primary')),'fxLarge')
 let out=$('.fxCanvas canvas')
 $('#fineTitle').oninput=e=>{v.title=e.target.value;draw()}
 runFx.breakLine=()=>{let words=v.title.trim().split(/\s+/);if(words.length<2)return;const cut=Math.ceil(words.length/2);v.title=words.slice(0,cut).join(' ')+'\n'+words.slice(cut).join(' ');$('#fineTitle').value=v.title;draw()}
 runFx.shorten=()=>{let text=v.title.split(/[.!?·,]/)[0].trim().split(/\s+/).slice(0,5).join(' ');v.title=text||v.title;$('#fineTitle').value=v.title;draw()}
 runFx.weight=w=>{v.weight=+w;draw()}
 function draw(){
 let regular=['Inter','Georgia','Arial','monospace'].includes(v.font)
 if(!regular)v.weight=700
 $('#weightOptions').innerHTML=fxRow((regular?fx('weight:400','Regular 400',v.weight===400?'primary':''):'')+fx('weight:700','Bold 700',v.weight!==400?'primary':''))
 if(a.img)source(a.img).then(img=>{if(img)cropMap(img,v)})
 render(out,v,{...d,slot:index,lang:p.lang},2).then(()=>{
 if(!$('#contrastHint'))return
 let color=v.fg||'#151515',bg=v.color||v.surface?.colors?.[0]||themes[v.theme][1]
 let lum=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).reduce((sum,x,i)=>sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4),0)
 let A=lum(color),B=lum(bg),ratio=(Math.max(A,B)+.05)/(Math.min(A,B)+.05)
 let sample=photoContrast(out,v);$('#contrastHint').textContent=sample+`${+out.dataset.fitSize<36?'Small headline · ':''}Base contrast ${ratio.toFixed(1)}∶1 · ${ratio<4.5?'Try a stronger contrast. ':''}Check text over photos separately.`
 })
 }
 if(a.img)source(a.img).then(img=>{if(img&&$('#sourceInfo'))$('#sourceInfo').textContent=`Source ${img.width} × ${img.height} · ${img.width<dims(d)[0]*.5?'Low resolution · ':''}Check status bar and crop. Panel ratio 1∶${bodies[d.dev][2].toFixed(2)}.`})
 nodes('[data-fine]').forEach(el=>el.oninput=()=>{v[el.dataset.fine]=clamp(+el.value,+el.min,+el.max);if(el.type==='range')el.previousElementSibling.textContent=el.value;draw()})
 nodes('.fxFine .fxTargets canvas').forEach(el=>render(el,{...v,composition:el.parentElement.dataset.fk.split(':')[1]},{...d,lang:p.lang,slot:index},3))
 const setV=(o)=>{Object.assign(v,o);nodes('[data-fine]').forEach(el=>{el.value=v[el.dataset.fine]||0});draw()}
 Object.assign(runFx,{font:font=>setV({font}),composition:composition=>setV({composition,layout:composition==='bleed'?'Image only':'Full device'}),resetType:()=>setV({font:themes[s.theme][6]||'DM',size:themes[s.theme][7]||77,tracking:-2,leading:102}),alignPrev:()=>{let a=d.shots[Math.max(0,index-1)];setV({x:a.x,y:a.y,angle:a.angle,scale:a.scale})},dark:()=>setV({fg:'#141714'}),light:()=>setV({fg:'#ffffff'}),center:()=>setV({x:0,y:0}),guides:()=>$('.fxCanvas').classList.toggle('guides'),contain:()=>setV({fit:'Contain'}),cover:()=>setV({fit:'Cover'}),bare:()=>setV({frame:'None'}),cutout:()=>setV({camera:v.camera===false}),commitFine:()=>{checkpoint();if(v.title!==a.title)edit(s,'title',v.title);for(let k of 'weight x y angle scale panX panY fit camera frame layout composition fg font size tracking leading shade'.split(' '))s[k]=v[k];s.locked=$('#locked').checked;finish()}})
 draw()
}
function artExtras(root){
 root.querySelector('.workHead').insertAdjacentHTML('afterend','<div class="miniArt"><canvas aria-label="Active screen" id="miniSurface"></canvas>'+fx('closeArt','Done')+'</div>');previewRecipe();runFx.closeArt=()=>{$('aside').classList.remove('open');closePanel()};if(recipeTab!=='Adjust')return
 let r=draftSurface
 root.insertAdjacentHTML('beforeend',`<div class="artExtra">${tick('lockAngle','Lock angle',lockAngle)+tick('lockScale','Lock scale',lockScale)}${note('Remix preserves your palette.')}${fxRow(fx('artColors','Reset palette')+fx('artForm','Reset shapes')+fx('artTexture','No grain')+fx('flat','Base only')+fx('artHistory','Compare remixes')+fx('undo','Previous')+fx('updateRecipe','Update saved'))}</div>`)
 $('#lockAngle').onchange=e=>lockAngle=e.target.checked;$('#lockScale').onchange=e=>lockScale=e.target.checked
 let base=recipes.find(a=>a.name===r.name)||recipes[0]
 function change(o){checkpoint();Object.assign(r,copy(o));pushSurface(r);buildStudio()}
 Object.assign(runFx,{artColors:()=>change({colors:base.colors}),artForm:()=>change({angle:base.angle,scale:base.scale,power:base.power}),artTexture:()=>change({grain:0}),flat:()=>change({grain:0,power:0}),updateRecipe:()=>{const n=(state.mySurfaces||[]).findIndex(a=>a.name===r.name);if(n<0)return toast('Save a new preset first');checkpoint();state.mySurfaces[n]=copy(r);save();toast('Preset updated')}})
}
function versions(){
 const a=state.versions||[]
 modal('Project versions',note('Stored in this browser · Restore creates a separate project.')+inputFx('versionName','Checkpoint',p.name)+fx('snapshot','Save version','primary')+a.map((v,i)=>fxRow('<canvas style="width:40px"></canvas><span>'+esc(v.name)+'<small>'+new Date(v.time).toLocaleString()+'</small></span>'+fx('diff:'+i,'Compare')+fx('restore:'+i,'Restore copy'))).join(''))
 nodes('canvas',dlg).forEach((cv,i)=>{let q=a[i].project,set=q.lists[q.li].sets[q.os];if(set.shots.length)render(cv,view(set.shots[0],q.lang,q),{...set,lang:q.lang,slot:0},3)})
}
function review(){
 modal('Review · Local demo',note(esc(l.name)+' · '+p.lang+' · Screen '+(index+1)+' · Read only artwork')+renderStrip([s])+field('Feedback','<textarea id="feedback"></textarea>')+fxRow(fx('comment','Save note','primary')+fx('expire','Preview expired link'))+(s.comments||[]).map(c=>note(esc(c))).join(''))
 fillStrip($('.fkFilm'),[s])
}
function brandKit(){
 modal('Brand kit',note('Project colors and typography · Set the logo in Project settings.')+field('Primary color',`<input type="color" id="kitColor" value="${esc(p.brand?.color||'#156551')}">`)+field('Headline font',typeSelect('kitFont',p.brand?.font||s.font))+tick('lockBrand','Keep brand font when switching templates',!!p.brand?.lock)+fxRow(fx('fontAdmin','Upload font')+fx('saveBrand','Save kit')+fx('useBrand','Apply to set','primary')))
}
function vault(){
 modal('My sets',inputFx('presetTitle','Name',p.name)+tick('includeContent','Include images and copy',false)+fx('saveSet','Save current set','primary')+note('Saved in this browser')+(state.personal||[]).map((v,i)=>fx('useSet:'+i,esc(v.name)+' · '+v.shots.length)).join('')+note('Recently used')+(state.recent||[]).map(id=>fx('recent:'+id,esc(themes[id][0]))).join(''))
}
function storageUI(){queueMicrotask(storageMeter);modal('Local storage','<p id="meter"></p>'+note(esc(notice||'Local project')+' · '+esc(p.name)+'<br>'+(p.updated?'Last edit '+new Date(p.updated).toLocaleString():'No recent edit')+'<br>Use one tab to avoid conflicting changes. If space runs out, download a backup before closing.')+fxRow(fx('retry','Retry')+btn('backup','Download backup','download','primary')))}
function commands(){
 let actions=[['pages','Store pages'],['directions','Style references'],['fontAdmin','Manage fonts'],['projects','Projects'],['newproject','New project'],['introduction','Start here'],['import','Import JSON'],['matrix','Languages'],['compare','Compare A/B/C/D'],['batchStyle','Multi-select'],['fine','Fine adjustments'],['brand','Brand kit'],['vault','My sets'],['versions','Versions'],['review','Review notes'],['storage','Storage & backup'],['settings','Settings'],['focus','Focus mode'],['shortcuts','Shortcuts'],['preview','Preview'],['export','Export']]
 modal('Tools','<input type="search" aria-label="Find a tool" placeholder="Find a tool or page…" id="fkSearch"><div class="commandList">'+actions.map(([k,label])=>fx(k,label)).join('')+'</div>')
 const search=$('#fkSearch'), list=$('.commandList')
 if(document.documentElement.dataset.catalog && window.self===window.top){
   list.insertAdjacentHTML('afterbegin','<a href="../hub.html">All views ↗</a><a href="../system/index.html">Design system ↗</a><a href="../system/lab.html">UI states ↗</a><a href="../landing/index.html">Landing ↗</a>')
 }
 list.insertAdjacentHTML('afterend','<div id="toolEmpty" role="status" hidden>No tools found. Try “export” or “fonts”.</div>')
 search.focus()
 search.oninput=()=>{
   const term=search.value.trim().toLowerCase()
   let count=0
   for(const item of nodes('.commandList :is(button,a)')){
     item.hidden=!item.textContent.toLowerCase().includes(term)
     if(!item.hidden) count++
   }
   $('#toolEmpty').hidden=count!==0
 }
 const visible=()=>nodes('.commandList :is(button,a):not([hidden])')
 search.onkeydown=e=>{
   if(e.isComposing)return
   if(e.key==='Enter'&&search.value.trim()){
     e.preventDefault()
     visible()[0]?.click()
   }
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault()
     visible().at(e.key==='ArrowDown'?0:-1)?.focus()
   }
 }
 list.onkeydown=e=>{
   if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
   e.preventDefault()
   const items=visible(), i=items.indexOf(e.target)
   const next=e.key==='Home'?0:e.key==='End'?items.length-1:i+(e.key==='ArrowDown'?1:-1)
   ;(items[next]||search).focus()
 }
}
function intro(){modal('Start a screenshot set',note('Sample project · Changes are saved in this browser.')+fx('begin','Create screenshots','primary wide')+fx('matrix','Localize a set','wide')+fx('pages','Create store pages','wide')+btn('newproject','Start with a template','layout-grid','outline wide')+fx('dismiss','Explore sample','wide')+btn('import','Import project','upload','wide'))}
function filters(){
 modal('Library filters',pickFx('filterDevice','Artwork',['All','Phone','Tablet'],0)+pickFx('filterOrientation','Orientation',['Any','Portrait','Landscape'],0)+pickFx('filterCount','Preview length',['Any','1 screen','2 screens','4 screens'],0)+inputFx('filterStyle','Style or category',$('#findKit').value)+note('Modular styles fit every size. Fixed photo frames require a portrait phone.')+fx('doFilter','Show compatible styles','primary'))
}
function takeLanding(sample){
 let raw;try{raw=sessionStorage.getItem('fkTransfer')}catch{}
 if(window.top===window&&location.search.includes('directions=1')){if(!s){toast('Add a screen before trying styles');return true}showDirections();return true}if(sample&&window.studioReview)raw=sample;if(!raw||window.top!==window&&!sample||!location.search.includes('continue=1'))return
 try{
 const o=JSON.parse(raw);if(!Array.isArray(o.cards)||![3,5].includes(o.cards.length))return
 let q=landingProject(o)
 if(!sample){
   const base=q.name
   let suffix=1
   while(state.projects.some(other=>other.name===q.name))q.name=base+' '+(++suffix)
   try{history.replaceState(null,'',location.pathname)}catch{}
 }
 if(!sample)sessionStorage.removeItem("fkTransfer");checkpoint();state.pi=state.projects.push(q)-1;index=0;paint();toast('Copy and style imported · Review sample images');return true
 }catch{return false}
}


Object.assign(runFx,{
 commands,brand:brandKit,versions,review,vault,storage:storageUI,filters,context:contextUI,matrix,compare,fine,introduction:()=>welcomeDesk(),batchStyle:()=>batchStyle(),
 dismiss:()=>dlg.close(),yes:()=>afterAct?.(),retry:()=>{dlg.close();save();if(!db)toast('Storage unavailable · Download a backup')},
 blank:()=>{act('newproject');$('#pack').value='-1';$('#pack').onchange()},
 needs:()=>nodes('tbody tr',dlg).forEach(el=>{if(!el.querySelector('.check'))el.hidden=!el.hidden}),
 translate:v=>translate(...v.split(',').map(Number)),
 main:i=>{checkpoint();family().forEach(v=>v.main=v===p.lists[i]);nodes('[data-fk^="main:"]').forEach(b=>{let on=b.dataset.fk==='main:'+i;b.textContent=on?'★ Main':'Set as main';b.classList.toggle('primary',on)});save()},
 openList:i=>{index=+($('#compareIndex')?.value||0);p.li=+i;finish()},
 fix:n=>{let a=fixRows[n];V5.returnPath=a.dir+a.name;fixing=true;p.li=a.j;p.os=a.o;p.lang=a.code;index=a.i;finish(a.issues.join(' · ')||'Review screen');markIssue(a.issues)},
 resume:()=>{fixing=false;exportChoice=lastSelection;deskUpdate();act('export')},
 oneOS:()=>{$('#platform').selectedIndex=p.os;$('#platform').onchange()},
 cancelJob:()=>{jobId++;jobEnd('Export cancelled','No new files were downloaded.')},
 again:()=>{try{if(lastFile)file(...lastFile)}catch{toast('Check your browser download settings and try again.')}},
 earlier:i=>{let a=filesNow.splice(+i,1)[0];filesNow.splice(i-1,0,a);drawFiles()},
 skip:i=>{filesNow.splice(i,1);filesNow.length?drawFiles():dlg.close()},
 append:()=>{modeNow='append';drawFiles()},replace:()=>{modeNow='img';drawFiles()},commitFiles:()=>loadFiles(filesNow,modeNow,true),
 actual:()=>{let on=dlg.classList.toggle('actual');render($('.overviewGrid canvas'),view(s),{...d,slot:index,lang:p.lang},!on)},
 returnStore:()=>{let mode=returnPreview;returnPreview=null;preview();if(mode==='search')$('[data-store-mode=search]').click()},
 undo:()=>act('undo'),redo:()=>act('redo'),
 snapshot:()=>{state.versions??=[];state.versions.unshift({name:$('#versionName').value,time:Date.now(),project:copy(p)});save();versions()},
 restore:i=>{checkpoint();let q=copy(state.versions[i].project);q.name+=' · Restored';state.pi=state.projects.push(q)-1;index=0;finish()},
 comment:()=>{let v=$('#feedback').value.trim();if(!v)return;checkpoint();(s.comments??=[]).push(p.lang+' · '+v);save();review()},
 expire:()=>modal('Review link expired',note('Ask the owner for a fresh review link. No link was sent in this demo.')+fx('review','Back')),
 saveBrand:()=>{checkpoint();p.brand={color:$('#kitColor').value,font:$('[data-key=kitFont]').value,lock:$('#lockBrand').checked};finish('Brand saved')},
 useBrand:()=>{runFx.saveBrand();for(let a of d.shots){a.font=p.brand.font;a.color=p.brand.color;a.fg=bestInk(a.color);a.effect='Solid';a.bg=null;a.scene=null;a.surface=null}paint()},
 saveSet:()=>{let arr=copy(d.shots);if(!$('#includeContent').checked)for(let a of arr){for(let k of Object.keys(a))if(['img','bg','local','comments','example','demo','starterTitle','title','subtitle','badge'].includes(k)||k.startsWith('demo_'))delete a[k];a.title='Your headline'};(state.personal??=[]).push({name:$('#presetTitle').value||p.name,shots:arr});save();vault()},
 useSet:i=>ask('Use saved set?',note('Replace this platform’s screens and localized content. Undo restores the original.'),'Replace',()=>{checkpoint();d.shots=copy(state.personal[i].shots).slice(0,p.os?8:10);index=0;finish()}),
 recent:i=>tryKit(+i,!!packFor(+i)),
 resetFilter:()=>{$('#findKit').value='';$('#findKit').oninput()},
 doFilter:()=>{let fixed=$('#filterDevice').value==='2'||$('#filterOrientation').value==='2',count=+$('#filterCount').value;let query=$('#filterStyle').value;dlg.close();$('#kitFilter [data-filter="'+(count===3?0:1)+'"]').click();$('#findKit').value=query;$('#findKit').oninput();let dev=+$('#filterDevice').value===2?(p.os?6:3):+$('#filterDevice').value===1?(p.os?4:0):d.dev;let land=$('#filterOrientation').value==='0'?d.land:$('#filterOrientation').value==='2';let sample={...d,dev,land};let badge=$('#chosenFilter');if(!badge){badge=document.createElement('small');badge.id='chosenFilter';badge.className='pickChip';$('.libraryTitle').after(badge)}
 badge.textContent=devices[dev][0]+' '+(land?'↔':'↕')+' · '+$('#filterCount').selectedOptions[0].text
 let items=nodes('.tile:not([hidden]) .kit');for(let b of items){if(b.closest('.kitgroup').hidden)continue;let id=+b.dataset.kit;let max=count===1?1:count===2?2:4;let pack=packFor(id)||setsLibrary[0],arr=makeSet('',pack,true).lists[0].sets[p.os].shots;arr.forEach((a,i)=>arrange(a,id,i));nodes('canvas',b).forEach((cv,i)=>{cv.hidden=i>=max;cv.dataset.custom='yes';if(i<max)render(cv,arr[i],{...sample,shots:arr,slot:i,lang:'en-US'},3)})}$('.libraryTitle').title='Preview only. Apply uses the current project device.';toast((fixed?'Scalable · ':'')+devices[dev][0]+(land?' · landscape':' · portrait'))}
})
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-fk]');if(!b||b.disabled)return
 e.preventDefault();e.stopPropagation()
 let [k,v]=b.dataset.fk.split(':')
 if(!d.shots.length&&['fine','review','batchStyle','compare','brand'].includes(k)){dlg.close();return toast('Add a screen first')}
 if(Object.hasOwn(runFx,k))runFx[k](v)
 else{if(dlg.open)dlg.close();act(k)}
},true)
document.addEventListener('keydown',e=>{
 if(!dlg.open&&!e.target.matches('textarea,input,select,[contenteditable]')){
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();commands()}
 if(e.altKey&&e.key.startsWith('Arrow')&&d.shots.length&&!s.locked){e.preventDefault();let horiz=['ArrowLeft','ArrowRight'].includes(e.key),key=horiz?'x':'y';if(!e.repeat)checkpoint();s[key]=clamp((s[key]||0)+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1),-100,100);refresh();save()}
 }
},true)
dlg.addEventListener('close',()=>{if(!dlg.open){clearUrls();returnPreview=null;if(owner?.isConnected)owner.focus({preventScroll:true})}})
dlg.addEventListener('cancel',()=>{if($('#progress'))jobId++})
let moveTouch
strip.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.meta')
 if(e.pointerType==='mouse'||!el||e.target.closest('button')||!el.closest('.shot'))return
 moveTouch={from:+el.closest('.shot').dataset.i,x:e.clientX};el.setPointerCapture(e.pointerId)
})
strip.addEventListener('pointermove',e=>{
 if(!moveTouch)return
 if(Math.abs(e.clientX-moveTouch.x)<9&&!moveTouch.active)return
 moveTouch.active=true
 let edge=strip.getBoundingClientRect();if(e.clientX<edge.left+40)strip.scrollLeft-=18;if(e.clientX>edge.right-40)strip.scrollLeft+=18
 const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.shot')
 if(target){moveTouch.to=+target.dataset.i;nodes('.shot').forEach(el=>el.classList.toggle('dropHere',target===el))}
})
strip.addEventListener('pointerup',()=>{if(moveTouch?.active&&moveTouch.to!=null&&moveTouch.to!==moveTouch.from){select(moveTouch.from);act('move:'+moveTouch.to)}moveTouch=null;endDrop()})
strip.addEventListener('pointercancel',()=>{moveTouch=null;endDrop()})
window.visualViewport?.addEventListener('resize',()=>{if(document.activeElement?.classList.contains('editing'))document.activeElement.scrollIntoView({block:'center'})})
function openTemplate(template){
   act('newproject')
   $('#pack').value=template
   $('#useScenes').checked=false
   $('#newDevice').value='0'
   $('#newLand').checked=false
   $('#pack').dispatchEvent(new Event('change',{bubbles:true}))
   $('#name').value=setsLibrary[+template].name
   $('#name').select()
}
async function resumeServerProject(){
 const id=new URLSearchParams(location.search).get('server_project')
 if(!id)return false
 try{
  const res=await fetch('/api/mcp/projects/'+encodeURIComponent(id),{cache:'no-store'})
  const data=await res.json()
  if(!res.ok||!data.project?.document){toast(data.error||'Could not open MCP project');return true}
  let q=data.project.document
  if(typeof q==='string')q=JSON.parse(q)
  if(!valid(q)){toast('Unsupported MCP project');return true}
  checkpoint()
  const existing=state.projects.findIndex(p=>p.mcpProjectId===id)
  if(existing>=0)state.pi=existing
  else{
   q.mcpProjectId=id
   if(state.projects.some(v=>v.name===q.name))q.name+=' · MCP'
   state.pi=state.projects.push(q)-1
  }
  index=0
  paint()
  toast('Opened MCP project · '+q.name)
  try{history.replaceState(null,'',location.pathname+location.hash)}catch{}
  return true
 }catch{toast('Could not open MCP project');return true}
}
async function bootUI(){
 if(window.top!==window||document.body.dataset.screen)return
 if(await resumeServerProject())return
 if(typeof Plans!=="undefined"&&Plans.resume())return
 if(Showroom.resume())return
 const template = new URLSearchParams(location.search).get('template')
 if (/^[0-9]$/.test(template) && setsLibrary[+template]) {
   openTemplate(template)
   try {history.replaceState(null,'',location.pathname)} catch {}
   return
 }
 if(location.search.includes('demo=atlas'))return Atlas.sample();if(location.search.includes('atlas=1'))return Atlas.open();if(takeLanding())return
 try{if(!localStorage.getItem('fkWelcome:'+document.documentElement.dataset.member)&&p.name==='Untitled'){localStorage.setItem('fkWelcome:'+document.documentElement.dataset.member,'seen');welcomeDesk()}}catch{}
}



if(window.top!==window&&location.search.includes('sample=1')&&location.search.includes('qa=1')){
 window.frameKitTest=async()=>{
 if(db)throw Error('Demo must use temporary data')
 const check=(ok,x)=>{if(!ok)throw Error(x)}
 await ready;await act('duplicate');check(d.shots.length===5,'Duplicate');await act('undo');check(d.shots.length===4,'Undo')
 const a=s.title;p.langs.push('bs-BA');p.lang='bs-BA';edit(s,'title','Čuvaj cijenu');check(view(s).title!==a&&s.title===a,'Translation')
 variant(1);check(l.concept===1,'Concept B')
 await act('export');$('#langs').selectedIndex=1;$('#platform').selectedIndex=2;$('#platform').onchange()
 check(fixRows.length===16,'Export selection');dlg.close()
 await act('preview');check($('.fkSwitch')&&$('.store-shot'),'Store');dlg.close()
 for(let fn of [commands,matrix,compare,fine,versions,storageUI,filters,review,brandKit,vault]){fn();check(dlg.open,fn.name);dlg.close()}
 let captured
 const original=file
 try{
 file=(blob,name)=>{captured={blob,name}}
 await download(false,['Selected screen',p.lang,0])
 check(captured?.name.endsWith('.png'),'PNG')
 let img=await createImageBitmap(captured.blob);check(img.width===dims(d)[0]&&img.height===dims(d)[1],'PNG dimensions');img.close()
 await download(false,['Selected screen','All languages',0])
 check(captured?.name.endsWith('.zip'),'ZIP')
 let map=fflate.unzipSync(new Uint8Array(await captured.blob.arrayBuffer()));check(Object.keys(map).length===2,'ZIP count')
 }finally{file=original;dlg.close()}
 }
}


function rememberExport(){
 p.exportPreset={selection:inspectChoice(),count:fixRows.length,paths:fixRows.map(a=>a.dir+a.name)}
 save();$('#preflight summary').textContent='Preset saved · '+fixRows.length+' files'
}
function recallExport(){
 const old=p.exportPreset
 if(!old)return $('#preflight summary').textContent='Save a preset first'
 exportChoice=old.selection.slice()
 if(!p.langs.includes(exportChoice[1])&&exportChoice[1]!=='All languages')exportChoice[1]=p.lang
 act('export')
 const prev=old.paths||[],next=fixRows.map(a=>a.dir+a.name)
 let changes=[...prev.filter(v=>!next.includes(v)).map(v=>'− '+v),...next.filter(v=>!prev.includes(v)).map(v=>'+ '+v)]
 $('#preflight').insertAdjacentHTML('afterbegin',note('Previous '+old.count+' · Current '+next.length)+(changes.length?'<details><summary>Changed paths and formats · '+changes.length+'</summary>'+changes.map(v=>note(esc(v))).join('')+'</details>':note('Same file paths and sizes')))
}
runFx.remember=rememberExport
runFx.recall=recallExport
runFx.diff=v=>{
 const version=state.versions[v],q=version.project,set=q.lists[q.li].sets[q.os]
 const diff=Math.max(d.shots.length,set.shots.length)
 let html=note(esc(p.name)+' / '+esc(version.name)+' · '+new Date(version.time).toLocaleString())
 for(let i=0;i<diff;i++){
 const a=d.shots[i],b=set.shots[i]
 const keys=a&&b?['title','img','font','size','composition','theme','bg','angle','local','surface'].filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])):['Screen count']
 html+=note((i+1)+' · '+(keys.join(', ')||'Same key properties'))
 }
 modal('Current vs saved',fxRow(fx('versions','Back')+fx('restore:'+v,'Restore as copy','primary'))+'<div class="fkFilm"><canvas></canvas><canvas></canvas></div>'+html)
 let cv=nodes('.fkFilm canvas')
 if(s&&d.shots.length)render(cv[0],view(s),{...d,lang:p.lang,slot:index},2)
 if(set.shots[index])render(cv[1],view(set.shots[index],q.lang,q),{...set,lang:q.lang,slot:index},2)
}
function cropMap(img,v){
 const code=$('#cropMap');if(!code)return
 const w=img.width,h=img.height,ratio=bodies[d.dev][2],boxW=d.land?ratio:1,boxH=d.land?1:ratio
 const fit=imagePlacement(w,h,boxW,boxH,v.fit!=='Cover')
 const cw=Math.min(100,100*boxW/fit.width),ch=Math.min(100,100*boxH/fit.height)
 const x=(100-cw)*(1+(v.panX||0)/100)/2,y=(100-ch)*(1+(v.panY||0)/100)/2
 code.innerHTML='<div style="position:relative;display:inline-block;overflow:hidden;line-height:0"><img alt="Original screenshot" style="height:115px;max-width:100%"><i style="position:absolute;inset:'+y+'% auto auto '+x+'%;width:'+cw+'%;height:'+ch+'%;border:2px solid #86ffc7;box-shadow:0 0 0 200px #152521aa"></i></div>'+note(v.fit==='Cover'?'Green area stays in the panel.':'Entire source visible · empty edges are retained where ratios differ.')
 code.querySelector('img').src=img.src;if(likelyFrame(img))code.insertAdjacentHTML('beforeend',note('Possible existing dark frame. Try No frame and toggle the camera cutout.'))
}
function storageMeter(){
 if(!navigator.storage?.estimate)return
 navigator.storage.estimate().then(({usage,quota})=>{
 if(!quota)return
 const info=Math.round(usage/1048576)+' MB used of '+Math.round(quota/1048576)+' MB'
 if($('#meter'))$('#meter').textContent=info
 if(usage/quota>.85&&$('#fkSave')){$('#fkSave').textContent='Storage nearly full';$('#fkSave').classList.add('warn')}
 }).catch(()=>{})
}
function previewRecipe(){
 let cv=$('#miniSurface')
 if(cv&&d.shots.length)render(cv,view(s),{...d,lang:p.lang,slot:index},2)
}
function likelyFrame(img){
 try{
 let cv=document.createElement('canvas');cv.width=cv.height=64;let c=cv.getContext('2d')
 c.drawImage(img,0,0,64,64);let data=c.getImageData(0,0,64,64).data
 let edge=0,inside=0
 for(let j=2;j<62;j++)for(let n of [0,63]){
 for(let pos of [j*64+n,n*64+j]){let i=pos*4;if(data[i+3]<150||Math.max(data[i],data[i+1],data[i+2])<48)edge++}
 let i=(j*64+(n===0?5:58))*4;if(Math.max(data[i],data[i+1],data[i+2])>70)inside++
 }
 return edge>209&&inside>35
 }catch{return false}
}
let remixLog=[]
function rememberArt(recipe){
 if(!recipe)return
 remixLog=[copy(recipe),...remixLog].slice(0,6)
}
function showArtHistory(){
 let list=[draftSurface,...remixLog].filter(Boolean).map(r=>({...copy(s),scene:null,surface:r}))
 modal('Recent remixes',note('Current first · Select a previous look to restore it.')+'<div class="fxTargets">'+list.map((v,i)=>fx('recoverArt:'+i,'<canvas></canvas>'+(i?'Previous '+i:'Current'))).join('')+'</div>','fxLarge')
 fillStrip($('.fxTargets'),list)
 runFx.recoverArt=i=>{checkpoint();draftSurface=copy(list[i].surface);pushSurface(draftSurface);dlg.close();buildStudio()}
}
runFx.artHistory=showArtHistory




function landingProject(o){
 let q=makeSet(String(o.name).slice(0,64),setsLibrary[[0,3,1,4,7,6,0,2,1][o.set]||0],true,false)
 q.os=o.os===1?1:0
 if(/^project-[0-9]+-[a-z0-9]+$/.test(o.mediaKey||''))q.mediaKey=o.mediaKey
 for(const set of q.lists[0].sets){
 if(o.cards.length===5){while(set.shots.length<5){let extra=copy(set.shots[2]);extra.example=9;extra.demo=null;set.shots.push(extra)}}set.shots=set.shots.slice(0,o.cards.length)
 set.shots.forEach((a,i)=>{let v=o.cards[i];a.title=String(v.title).slice(0,180);a.subtitle=String(v.subtitle||'').slice(0,180);if(v.emphasis)markFirst(a,v.marker);if(/^\.\.\/studio\/brands\/k(04|09|10|15)\.png$/.test(v.image))a.img=v.image;if([9,10,11,12,13,14].includes(o.set)){a.example=null;a.demo=null;a.layout='Top';a.effect='Solid'}if(o.set===7){arrange(a,directionStart+6,i);a.color='#ff5947';a.fg='#181818';a.effect='Solid';if(i===1)a.img='../studio/brands/shirt.jpg'}if(v.image==='../studio/brands/d3.jpg')a.img=v.image;if(/^media\/[a-zA-Z0-9._-]+\.webp$/.test(v.image))a.img='../landing/'+v.image;a.align=["left","right","center"].includes(v.align)?v.align:"center";a.scale=clamp(Math.round((+v.scale||1)*100),25,190);if(v.size)a.size=clamp(Math.round(+v.size*5),16,144);a.angle=clamp(+v.angle||0,-60,60);for(let k of ['color','fg']){
 const value=String(v[k]||'')
 if(/^#[a-f0-9]{6}$/i.test(value))a[k]=value
 if(/^#[a-f0-9]{3}$/i.test(value))a[k]='#'+value.slice(1).split('').map(c=>c+c).join('')
 }
 if(v.pattern===true&&[9,10,11,12,13,14].includes(o.set)){
  const type=[0,1,2,0,1,0][o.set-9]
  a.surface=Editions.starter(type,i)
  a.surface.colors[0]=a.color
  a.surface.power=43
 }
 if(v.color)a.effect='Solid';if(v.font==='Tall')a.font='Barlow';else if(v.font&&Object.hasOwn(typefaces,v.font))a.font=v.font})
 }
 return q
}
async function landingPreview(o){
 let q=landingProject(o),t=q.lists[0].sets[q.os]
 return Promise.all(t.shots.map(async(a,i)=>{
  let c=document.createElement('canvas');await render(c,a,{...t,slot:i,lang:q.lang},2)
  return {url:c.toDataURL(),sample:!a.img,font:a.font,angle:a.angle}
 }))
}
