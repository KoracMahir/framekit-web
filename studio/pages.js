const campaign=[["travel", "See prices in your currency"], ["menu", "Read the menu in your money"], ["receipt", "Scan the total"], ["offline", "Convert prices offline"], ["markets", "Read a handwritten price"], ["shopping", "Know the price before you buy"], ["cad", "Which dollar is it?"], ["home", "Set your home currency"], ["trip", "Pick your trip currency"], ["privacy", "Your scans stay on your phone"], ["grocery", "Check the shelf price"], ["cafe", "What does that coffee cost?"], ["gifts", "Price a souvenir in seconds"], ["weekend", "One weekend, two currencies"], ["first-scan", "Point at a price tag"]];

let draftMode=false,fastStart=false
function markFirst(a,color){
 const match=/\S+/.exec(a.title)
 if(match)a.titleRuns=rangeChange(a,{key:'title',start:match.index,end:match.index+match[0].length},{marker:Ink.normalize(color)||'#ffdc66'})
}
function fontUsage(){
 let m={}
 p.lists.forEach(q=>q.sets.forEach(set=>set.shots.forEach((a,i)=>p.langs.forEach(c=>new Set(usedFonts(view(a,c))).forEach(id=>(m[id]??=[]).push(q.name+' / '+c+' / '+(i+1)))))))
 return m
}
function missingProject(){return Object.keys(fontUsage()).filter(k=>!ownFonts.has(k))}
function projectBackup(){
 modal('Portable project',note('Include font files only if your license allows sharing.')+tick('bundle','Include used font files',false)+fx('portable','Download JSON','primary'))
 runFx.portable=()=>{let q=copy(p);q.fonts=fontRecords().filter(x=>fontUsage()[x.id]).map(x=>$('#bundle').checked?x:{id:x.id,name:x.name});file(new Blob([JSON.stringify(q)]),safe(q.name)+'.json');dlg.close()}
}
function fontAdmin(){
 let m=fontUsage(),missing=missingProject()
 modal('Project fonts',fxRow('<label class="uploadFont">+ Upload font<input type=file hidden accept=".ttf,.otf,.woff,.woff2" multiple></label>'+tick('dupFont','Keep both',false))+note('Duplicates use the existing font by default.')+[...new Set([...Object.keys(m),...fontRecords().map(x=>x.id)])].map(id=>fxRow('<strong>'+esc(fontRecords().find(x=>x.id===id)?.name||id)+'</strong>'+esc(m[id]?.[0]||'Unused')+' · '+(m[id]?.length||0)+(missing.includes(id)?'<label class="uploadFont">Locate<input hidden type=file data-id="'+esc(id)+'"></label>':m[id]?fx('fontSwap','Change font'):fx('dropFont:'+id,'Remove')))).join('')+fxRow(fx('retryFont','Retry')+(missing.length?fx('draftFont','Export draft with fallback'):'')+fx('portableOpen','Backup')))
 nodes('dialog input[type=file]').forEach(el=>el.onchange=async()=>{try{await importFace(el.files,false,el.dataset.id);fontAdmin()}catch(e){el.closest('label').firstChild.textContent='Choose another';toast(e.message)}})
 V5.fonts(Object.keys(m))
 runFx.dropFont=id=>{if(m[id])return;for(let [q,k] of [[state,'libraryFonts'],[p,'fonts']])q[k]=(q[k]||[]).filter(x=>x.id!==id);delete typefaces[id];ownFonts.delete(id);save();fontAdmin()}
}
function showDirections(short=false){
 modal(short?'Choose a starting point':'50 style references',short?'':fxRow('<input type=search id=refFind placeholder="Uber, travel, compare…" aria-label="Find a style">'+fx('intent:compare','Compare')+fx('intent:show a result','Show a result')+fx('intent:tell a story','Tell a story'))+'<p class="small">Independent designs · Reference icons stay out of your export.</p>','fxLarge')
 if(!short)dlg.insertAdjacentHTML('beforeend',fx('wall','View 50 × 5 filmstrips','primary'));let box=document.createElement('div');box.className='coverGrid';dlg.append(box)
 const clean=()=>{box.remove();dlg.removeEventListener('close',clean)};dlg.addEventListener('close',clean)
 function list(q=''){
 box.replaceChildren()
 box.classList.remove('oneReference')
 directions.forEach(([name,brand,topic,url,iconURL],i)=>{
 let id=directionStart+i,t=styleById(id),pos=[1,7,0].indexOf(i)
 if(short?pos<0:!(name+' '+t.tags).toLowerCase().includes(q.toLowerCase()))return
 let item=document.createElement('article');box.append(item)
 item.innerHTML=fx('testStyle:'+id,'<canvas></canvas>'+esc(short?['Minimal','Bold','In context'][pos]:name))+(short?'':'<a target="_blank" rel="noopener" href="'+esc(url)+'"><img alt="" loading="lazy" width="18" height="18" src="'+esc(iconURL)+'">'+esc(brand)+' ↗</a>')
 if(!short)item.querySelector('img').onerror=e=>e.target.remove()
 let a=copy(view(s));arrange(a,id,0);render(item.querySelector('canvas'),a,{...d,slot:0,lang:p.lang},3)
 })
 if(!box.children.length)box.textContent='Try a different keyword.'
 if(!short&&box.children.length===1){
   const item=box.firstElementChild
   const id=Number(item.querySelector('[data-fk]').dataset.fk.split(':')[1])
   const pos=id-directionStart
   const [name,brand,topic,,,spec]=directions[pos]
   box.classList.add('oneReference')
   const info=document.createElement('div')
   info.className='refInfo'
   const colors=spec.split(' ').slice(0,4).map(x=>'<i style="background:#'+x+'" title="#'+x+'"></i>').join('')
   info.innerHTML='<small>'+esc(topic)+' · '+(pos+1)+' / '+directions.length+'</small><strong>'+esc(name)+'</strong><div class="refColors">'+colors+'</div>'+fx('testStyle:'+id,'Preview on my screens','primary')+'<div class="refNav"><button type="button">← Previous</button><button type="button">Next →</button></div>'
   info.append(item.querySelector('a'))
   item.append(info)
   const controls=info.querySelectorAll('.refNav button')
   controls.forEach((btn,k)=>btn.onclick=()=>{
     const next=(pos+(k?1:-1)+directions.length)%directions.length
     const input=$('#refFind')
     input.value=directions[next][0]
     list(input.value)
     ;(box.querySelectorAll('.refNav button')[k]||input).focus({preventScroll:true})
   })
 }
 }
 if(!short){$('#refFind').oninput=e=>list(e.target.value);runFx.intent=v=>list($('#refFind').value=v)}
 runFx.testStyle=v=>{clean();if(short)$('#whole').checked=true;tryKit(+v,false)}
 const params=new URLSearchParams(location.search)
 const ref=params.get('ref')
 if(!short&&params.get('directions')==='1'&&/^\d{1,2}$/.test(ref)&&directions[+ref]){
   $('#refFind').value=directions[+ref][0]
   history.replaceState(null,'',location.pathname)
   list($('#refFind').value)
 }else list()
}
function parsePageRows(text){
 let rows=[],cell='',row=[],quote=false,sep=text.includes('\t')?'\t':','
 for(let i=0;i<=text.length;i++){let c=text[i]||'\n'
 if(c==='"'){if(quote&&text[i+1]==='"'){cell+='"';i++}else quote=!quote}
 else if(!quote&&(c===sep||c==='\n')){row.push(cell.trim());cell='';if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}}
 else cell+=c}
 if(/^(slug|name|key|page|listing)$/i.test(rows[0]?.[0]))rows.shift()
 return rows.map(([name,title])=>[name,title||''])
}
function pagesUI(){
 modal('Store pages',fxRow(fx('atlas','▦ Canvas')+fx('newBatch','Create pages','primary')+fx('syncBatch','Sync from source')+fx('outBatch','Export pages'))+note(esc(p.name)+' · '+d.shots.length+' screens · '+esc(p.lang)+' · '+dims(d).join(' × '))+'<div class="coverGrid">'+p.lists.map((q,j)=>fx('jumpPage:'+j,'<canvas></canvas>'+esc(q.name)+' · '+letter(q)+(q.parentKey?(q.linked?' ↗ Linked':' · Independent'):''),j===p.li?'active':'')).join('')+'</div>','fxLarge')
 nodes('dialog .coverGrid canvas').forEach((c,j)=>{let t=p.lists[j].sets[p.os];if(t.shots[0])render(c,view(t.shots[0]),{...t,lang:p.lang,slot:0},3)})
 V5.relations()
}
function newBatch(){
 modal('Create store pages',fxRow(pickFx('basis','Source',p.lists.map(x=>x.name),p.li)+btn('import','Import project')+fx('sampleRows','15 Howmch examples'))+'<textarea id="rowsPaste" rows="4" placeholder="Example · travel, See prices in your currency"></textarea>'+fxRow('<label class="uploadFont">CSV<input hidden type=file accept=".csv,.tsv"></label>'+fx('addRow','+ Row')+fx('asRows','Table')+fx('asCovers','Covers')+fx('reviewRows','Review'))+tick('liveCopy','Link matching copy and images to source',true)+'<div id="editRows"></div>'+fxRow(fx('makeRows','Create','primary')+fx('pages','Back')),'fxLarge')
 let photosByRow=new Map(),rows=[['','']],covers=true,filter=false
 const base=()=>p.lists[$('#basis').selectedIndex],bad=i=>!rows[i].every(Boolean)||rows.filter(x=>safe(x[0]).toLowerCase()===safe(rows[i][0]).toLowerCase()).length>1||p.lists.some(x=>safe(x.name).toLowerCase()===safe(rows[i][0]).toLowerCase())
 function count(){let n=rows.filter((_,i)=>!bad(i)).length,b=$('[data-fk=makeRows]');b.disabled=!n||!base().sets[p.os].shots.length;b.textContent='Create '+n+' ready · '+(rows.length-n)+' need review';nodes('#editRows article').forEach(el=>{let i=+el.dataset.row;el.classList.toggle('invalid',bad(i));el.dataset.warning='Review · #'+(1+rows.findIndex(r=>safe(r[0]).toLowerCase()===safe(rows[i][0]).toLowerCase()))})}
 function draw(){
 let root=$('#editRows');root.className=covers?'coverGrid':'rowList';root.replaceChildren()
 rows.forEach((r,i)=>{if(filter&&!bad(i))return
 let el=document.createElement('article');root.append(el);el.dataset.row=i
 el.innerHTML=(covers?'<canvas></canvas>':'')+r.map((v,j)=>'<input aria-label="'+(j?'Headline':'Page name')+'" placeholder="'+(j?'Cover headline':'Page name')+'" value="'+esc(v)+'">').join('')+fx('cutRow:'+i,'−')
 let t=base().sets[p.os],preview=()=>{if(covers&&t.shots[0])render(el.firstChild,{...view(t.shots[0]),title:r[1],...(photosByRow.has(r)?{img:photosByRow.get(r)}:{})},{...t,slot:0,lang:p.lang},3)}
 nodes('input',el).forEach((e,j)=>e.oninput=()=>{r[j]=e.value.trim();count();preview()});preview()
 if(covers){
 let pair=Picks.button('Compare names',()=>{
  let key=s=>safe(s).toLowerCase(),name=key(r[0])
  Picks.dialog('Matching names',box=>{
   let line=Picks.row(box)
   rows.forEach((x,k)=>{if(key(x[0])===name&&t.shots[0])line.append(V5.cv({...view(t.shots[0]),title:x[1],img:photosByRow.get(x)||t.shots[0].img},t,0),'#'+(k+1))})
   for(let q of p.lists)if(key(q.name)===name){let z=q.sets[p.os];line.append(V5.cv(z.shots[0],z,0),q.name)}
  })
 });pair.classList.add('conflictPick');pair.textContent='⚠ ⇄';el.append(pair)
 let cv=el.firstChild;cv.tabIndex=0;cv.setAttribute('aria-label','Edit cover '+(i+1));cv.onclick=()=>{let t=nodes('input',el)[1];t.focus();t.select()};cv.onkeydown=e=>{if(e.key==='Enter')cv.click()}
 el.insertAdjacentHTML('beforeend','<label class="uploadFont">Image<input hidden type=file accept="image/jpeg,image/webp,image/png"></label>')
 el.querySelector('[type=file]').onchange=e=>{let reader=new FileReader;reader.onload=()=>{photosByRow.set(r,reader.result);preview()};if(e.target.files[0])reader.readAsDataURL(e.target.files[0])}
 }
 });count()}
 let manual=false;$('#basis').onchange=draw
 $('#rowsPaste').oninput=e=>{rows=parsePageRows(e.target.value);if(!manual)covers=true;filter=false;draw()}
 $('dialog input[type=file]').onchange=async e=>{rows=parsePageRows(await e.target.files[0].text());if(!manual)covers=true;draw()}
 Object.assign(runFx,{sampleRows(){rows=copy(campaign);covers=true;filter=false;draw()},asRows(){manual=true;covers=filter=false;draw()},asCovers(){manual=true;covers=true;filter=false;draw()},addRow(){rows.push(['','']);draw()},cutRow(i){rows.splice(+i,1);draw()},reviewRows(){filter=!filter;draw()},makeRows(){
 let source=base(),ready=rows.filter((r,i)=>!bad(i));checkpoint();source.sourceKey??=uid()
 ready.forEach(row=>{let [name,title]=row;let q=copy(source);newFamily(q);q.name=name;q.parentKey=source.sourceKey;q.linked=$('#liveCopy').checked;q.sourceKey=uid();q.coverLang=p.lang;q.sets.forEach(t=>{if(t.shots[0]){edit(t.shots[0],'title',title);if(photosByRow.has(row))edit(t.shots[0],'img',photosByRow.get(row))}});p.lists.push(q)})
 paint();pagesUI()
 }})
 draw()
}


function syncBatch(){
 let children=p.lists.filter(x=>l.sourceKey&&x.parentKey===l.sourceKey)
 if(!children.length)return modal('Sync pages',note('Select the original page to update its copies.')+fx('pages','Choose source'))
 modal('Sync from '+l.name,pickFx('syncScope','Screens',['Only cover','Screens 1–2','Selected screens','Entire page'],0)+d.shots.map((a,i)=>tick('pick'+i,String(i+1),i===index)).join('')+note('Explicit sync · Preserve custom cover titles and translations. Other screen edits will be replaced.')+fx('pushPages','Sync','primary'))
 let chosen=()=>d.shots.map((_,i)=>i).filter(i=>[!i,i<2,$('#pick'+i).checked,true][$('#syncScope').selectedIndex])
 function count(){let b=$('[data-fk=pushPages]');b.textContent='Replace '+chosen().length*children.length+' screens · '+children.length+' pages'}
 nodes('dialog input,dialog select').forEach(e=>e.onchange=count);count()
 syncFilm();V5.syncPick(children,chosen);runFx.pushPages=()=>{checkpoint();children.forEach(q=>chosen().forEach(i=>{let t=q.sets[p.os];t.shots[i]=V5.syncCopy(t.shots[i],i)}));finish('Pages synced')}
}
let pageFilter=null
const lastOutput=new Map(),priorPage=new Map()
function motionHint(ms){
 if(typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)strip.animate?.([{opacity:.72},{opacity:1}],{duration:ms})
}
function explainDiff(key,a){
 let old=priorPage.get(key)
 if(!old||!a)return 'Design changed'
 let reasons=['font','title','subtitle','img'].filter(k=>old[k]!==a[k])
 return esc(reasons.length?reasons.map(k=>k==='img'?'New image':k+' · '+(old[k]||'—')+' → '+(a[k]||'—')).join(' / '):'Layout or style changed')
}
function signature(job){
 let value=JSON.stringify([job.a,job.d.dev,job.d.land,job.d.lang,job.d.slot,['duo','stack'].includes(job.a.composition)?job.d.shots[(job.d.slot+1)%job.d.shots.length]:null]),n=0
 for(let i=0;i<value.length;i++)n=Math.imul(31,n)+value.charCodeAt(i)|0
 return n
}
function outBatch(){
 modal('Export pages',fxRow(tick('changes','Only changed since last export',false)+pickFx('batchOS','Platform',['App Store','Google Play','Both'],p.os)+pickFx('batchLang','Language',[...p.langs,'All languages'],p.langs.indexOf(p.lang)))+'<div id="batchStatus"></div><div class="atFilm" id="vBatch"></div><details><summary>File paths</summary><div id="paths"></div></details>'+fx('makeZip','Download ready pages','primary'),'fxLarge')
 function update(){
 let os=$('#batchOS').selectedIndex,code=$('#batchLang').selectedOptions[0].textContent,rows=inventory(2,code,os),blocked=new Set(rows.filter(r=>r.block).map(r=>r.j)),ready=new Set(),sample=false
 $('#paths').innerHTML=rows.map(r=>{
 let t=p.lists[r.j].sets[r.o],a=t.shots[r.i],key=r.dir+r.name
 let old=lastOutput.get(key),diff=a&&old!==signature({a:view(a,r.code),d:{...t,slot:r.i,lang:r.code}})
 if(!blocked.has(r.j)&&(!$('#changes').checked||diff)){ready.add(key);if(r.issues.length)sample=true}
 return '<div>'+esc(key)+' · '+letter(p.lists[r.j])+' · '+(blocked.has(r.j)?'Review page':old==null?'New':diff?explainDiff(key,a&&view(a,r.code)):'Unchanged')+' '+esc(r.issues.join(', '))+'</div>'
 }).join('')
 batchBefore(rows,ready);$('#batchStatus').textContent=(p.lists.length-blocked.size)+' ready · '+blocked.size+' need review · '+ready.size+' PNGs'+(sample?' · Draft includes warnings':'')
 $('[data-fk=makeZip]').disabled=!ready.size
 runFx.makeZip=async()=>{pageFilter=ready;try{await download(false,['All listings',code,os])}finally{pageFilter=null}}
 }
 nodes('dialog input,dialog select').forEach(el=>el.onchange=update);update()
}
function matchImages(){
 modal('Match a folder',note('Use folders like de-DE/03.webp. Drop files here or choose a folder.')+'<label class="uploadFont">Choose folder<input type=file webkitdirectory multiple hidden></label><div id="matches"></div>'+fx('mapImages','Apply matches','primary'))
 function match(files){
 let rows=[...files].map(f=>{let parts=(f.webkitRelativePath||f.name).split('/'),code=p.langs.find(c=>parts.includes(c)),i=parseInt(parts.at(-1))-1;return {f,code,i}})
 let ok=[]
 $('#matches').innerHTML=rows.map(r=>{let yes=r.code&&d.shots[r.i]&&/^image\/(jpeg|png|webp)$/.test(r.f.type)&&rows.filter(x=>x.code===r.code&&x.i===r.i).length===1;if(yes)ok.push(r);return note(esc(r.f.name)+' → '+(yes?esc(r.code)+' / '+(r.i+1):'Review · skipped'))}).join('')
 runFx.mapImages=async()=>{let imgs=await Promise.all(ok.map(({f})=>new Promise(done=>{let reader=new FileReader();reader.onload=()=>done(reader.result);reader.onerror=()=>done(null);reader.readAsDataURL(f)})));checkpoint();ok.forEach(({i,code},j)=>{if(imgs[j]){let a=d.shots[i];if(code===p.langs[0])a.img=imgs[j];else {a.local??={};a.local[code]??={};a.local[code].img=imgs[j]}}});finish('Matched '+imgs.filter(Boolean).length+' files')}
 }
 $('dialog input[type=file]').onchange=e=>match(e.target.files)
 dlg.ondragover=e=>e.preventDefault();$('#matches').parentElement.ondrop=e=>{e.preventDefault();e.stopPropagation();match(e.dataTransfer.files)}
}
function localGrid(){
 modal('Localize a set',fxRow(fx('atlas','▦ Canvas')+btn('newlang','Add language','plus')+fx('matchImages','Match folder')+fx('coverage','Review coverage')+fx('saveGrid','Save translations','primary'))+note('Blank fields inherit the original. Select translated words in Studio to add emphasis.')+'<div class="fxScroll"><table><thead><tr>'+p.langs.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+d.shots.map((a,i)=>'<tr>'+p.langs.map((c,j)=>{let v=view(a,c);return '<td class="localeCell" data-cell="'+i+','+j+'"><canvas></canvas>'+['title','subtitle','localSize'].map(k=>'<input aria-label="'+k+' '+c+'" data-property="'+k+'" placeholder="'+esc(k==='localSize'?'Size · '+a.size:a[k]||k)+'" value="'+esc(String((j?loc(a,c):a)[k]??''))+'">').join('')+'<select data-property="localFont" aria-label="Local font"><option value="">Project font</option>'+Object.keys(typefaces).map(f=>'<option value="'+esc(f)+'" '+(v.localFont===f?'selected':'')+'>'+esc(typefaces[f])+'</option>').join('')+'</select></td>'}).join('')+'</tr>').join('')+'</tbody></table></div>','fxLarge')
 nodes('.localeCell').forEach(el=>{let [i,j]=el.dataset.cell.split(',').map(Number),c=p.langs[j],a=d.shots[i],v={...view(a,c)}
 function draw(){localeProof(el,v,i,c)}draw()
 nodes('[data-property]',el).forEach(b=>b.oninput=()=>{b.dataset.dirty=1;v[b.dataset.property]=b.dataset.blank?'':b.value||a[b.dataset.property];draw()})})
 matrixStatus();runFx.saveGrid=()=>{checkpoint();nodes('.localeCell').forEach(el=>{let [i,j]=el.dataset.cell.split(',').map(Number),a=d.shots[i],target=j?((a.local??={})[p.langs[j]]??={}):a
 if(el._image)target.img=el._image;nodes('[data-dirty]',el).forEach(b=>{let k=b.dataset.property;if(!b.value&&(j||k==='localSize')&&!b.dataset.blank)delete target[k];else target[k]=k==='localSize'?String(clamp(+b.value||72,16,144)):b.value;delete target[k+'Runs']});if(el._marked)target.titleRuns=el._marked});finish('Translations saved')}
}
function welcomeDesk(){
  const templates=[0,4,7,3].map(id=>
    '<button class="starterCover" data-starter="'+id+'"><img src="../landing/covers/p'+id+'.webp" alt=""><span>'+esc(setsLibrary[id].name)+'</span></button>'
  ).join('')
  modal('Start designing',
    '<div class="startFlow"><div class="startActions">'+
      '<p>Free workspace · Edit your set and export individual PNGs. Projects stay in this browser.</p>'+
      btn('newproject','New project','plus','primary wide')+
      fx('begin',icon('image-up')+'Use my screenshots','wide')+
      btn('import','Import project','folder-open','outline wide')+
      fx('dismiss',p.name==='Untitled'?'Explore the sample →':'Continue · '+esc(p.name),'wide resumeDesign')+
      '<button id="discoverPlans">✦ Compare Free &amp; Pro</button>'+
    '</div><div class="starterSets"><strong>Start with a template</strong><div>'+templates+'</div></div></div>')
  if(document.documentElement.dataset.catalog) $('.startActions').insertAdjacentHTML('beforeend','<div class="catalogLinks"><a href="../hub.html">All views ↗</a><a href="../system/index.html">Design system ↗</a></div>')
  $('#discoverPlans').onclick=()=>Plans.browse()
  for(const item of dlg.querySelectorAll('[data-starter]')){
    item.onclick=()=>openTemplate(item.dataset.starter)
  }
}
Object.assign(runFx,{fontSwap(){dlg.close();tool('text','title');fontMenu()},pages:pagesUI,begin(){modal('Create screenshots',note('Choose, paste or drop screenshots to start a new project.')+fx('selectFiles','Choose files','primary')+btn('import','Import project'));fastStart=true;dlg.ondragover=e=>e.preventDefault();dlg.ondrop=e=>{if(fastStart){e.preventDefault();loadFiles([...e.dataTransfer.files],'img')}};runFx.selectFiles=()=>{fastStart=true;upload('img')};dlg.addEventListener('close',()=>fastStart=false,{once:true})},
 jumpPage(i){checkpoint();p.li=+i;index=0;finish('Page selected')},newBatch,syncBatch,outBatch,matrix:localGrid,coverage:matrix,matchImages,directions:()=>showDirections(),fontAdmin,portableOpen:projectBackup,retryFont:async()=>{await ensureFonts();fontAdmin()},draftFont(){draftMode=true;try{act('export')}finally{draftMode=false}},homeDesk:welcomeDesk})
document.addEventListener('paste',e=>{if(!fastStart||!dlg.open)return;let files=[...e.clipboardData.files].filter(f=>f.type.startsWith('image/'));if(files.length){e.preventDefault();loadFiles(files,'img')}})
dlg.addEventListener('close',()=>{dlg.ondragover=dlg.ondrop=null})

