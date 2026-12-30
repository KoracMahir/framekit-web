window.L5=(()=>{
 const {el,row,button,select,caption,dialog,split}=Picks
 function poster(n,j,data=edits[n][j]){
  let v=shot(n,j,true);styleShot(v,data,n);return v
 }
 function add(root,name,fn,on,...children){
  let b=button(name,fn,on);b.append(...children);root.append(b);return b
 }
 function markRow(r,i){[...r.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
 function nav(root,n,selected,fn,initial=false){
  let r=row(root);r.classList.add('miniNav')
  edits[n].forEach((a,j)=>add(r,packs[n][1]+' '+(j+1),()=>{markRow(r,j);fn(j)},j===selected,poster(n,j,initial?reset(n,j):a),el('small','',String(j+1))))
  return r
 }
 function modified(n){return edits[n].some((v,j)=>JSON.stringify(v)!==JSON.stringify(reset(n,j)))}
 function changes(root,n,before,after){
  let grid=el('div','changeGrid');root.append(grid)
  for(let arr of [before,after])arr.forEach((a,j)=>{
   let b=add(grid,(arr===before?'Before ':'After ')+(j+1),()=>dialog('Before / after · '+(j+1),q=>split(q,poster(n,j,before[j]),poster(n,j,after[j]))),null,poster(n,j,a))
   b.classList.toggle('changed',JSON.stringify(before[j])!==JSON.stringify(after[j]))
  })
  return grid
 }
 // L001–L008
 const fan=$('.fan'),matrix=$('.atlasFinal'),heroNav=nav($('.hero'),heroPack,featured,j=>pin(j),true)
 $('.chooser').after(heroNav)
 function markPin(j){markRow(heroNav,j);all('.fan .tile').forEach((b,i)=>b.setAttribute('aria-label',packs[heroPack][1]+' screen '+(i+1)+' · '+packs[heroPack][3][i]))}
 const stage=$('.heroStage')
 const play=button('Pause slideshow',()=>{paused=!paused;syncPlayback()})
 play.id='autoHero'
 const controls=el('div','heroPlayback')
 $('#repeatDemo').after(controls);controls.append(play,$('#repeatDemo'))
 let paused=calm.matches, timer, held=false
 function restart(){
  clearTimeout(timer)
  if(!paused&&!document.hidden)timer=setTimeout(()=>{
   if(held||$('dialog[open]')||fan.classList.contains('vFinish')||stage.querySelector(':focus-visible'))return restart()
   move(1)
  },6000)
 }
 function syncPlayback(){
  let label=paused?'Play slideshow':'Pause slideshow'
  play.textContent=paused?'▷ Play':'Ⅱ Pause'
  play.setAttribute('aria-label',label);play.title=label;restart()
 }
 function move(dir){
  stopTour()
  heroPack=heroApps[(heroApps.indexOf(heroPack)+dir+heroApps.length)%heroApps.length]
  order.fill(heroPack)
  all('.fan .tile').forEach((b,i)=>{
   let next=shot(heroPack,i,true)
   b.replaceChildren(next)
   if(!calm.matches)next.animate?.([{opacity:.25,translate:'0 6%'},{opacity:1,translate:'0 0'}],{duration:330,delay:i*38,fill:'backwards'})
   let thumb=heroNav.children[i]
   thumb.firstChild.replaceWith(shot(heroPack,i,true))
   thumb.setAttribute('aria-label',packs[heroPack][1]+' '+(i+1))
  })
  markRow(steps,-1);pin(2);restart()
 }
 arrows[0].setAttribute('aria-label','Previous app')
 arrows[2].setAttribute('aria-label','Next app')
 stage.addEventListener('pointerdown',()=>{held=true;restart()})
 for(let event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>{if(held){held=false;restart()}})
 for(let event of ['click','keydown','pointermove'])stage.addEventListener(event,restart,{passive:true})
 document.addEventListener('visibilitychange',restart)
 calm.addEventListener?.('change',()=>{paused=calm.matches;syncPlayback()})
 syncPlayback();markPin(featured)
 function miniature(k){
  let group=el('span',k?'actionFilm':'actionGrid')
  for(let j=0;j<(k?5:12);j++){let item=el('i');item.style.backgroundColor=['#fc744d','#e1d5ff','#f8c966','#84c9ac'][j%4];group.append(item)}
  return group
 }
 function finishReady(){
  let on=fan.classList.contains('vFinish');matrix.inert=!on;matrix.setAttribute('aria-hidden',!on)
  for(let b of all('.fan .tile'))b.inert=on
 }
 new MutationObserver(finishReady).observe(fan,{attributes:true,attributeFilter:['class']});finishReady()
 Array.from(matrix.children).forEach((v,i)=>{
  let b=button(campaign[i][0],()=>{stopTour();scenario(2);let t=all('.showGrid button')[i];t.click();t.scrollIntoView({block:'center'});t.focus({preventScroll:true})})
  v.replaceWith(b);b.append(v)
 })
 let steps=row(null,controls);steps.classList.add('editSteps')
 function step(j){
  let v=reset(heroPack,2);if(j>0)v.emphasis=true;if(j>1)v.font='Georgia';if(j>2)v.subtitle=heroSubtitle()
  return v
 }
 let previewAll=add(steps,'Howmch · 15 audiences',()=>{move(heroApps.indexOf(7)-heroApps.indexOf(heroPack));markRow(steps,0);fan.classList.add('vFinish');finishReady();matrix.querySelector('button')?.focus()},null,'× 15')
 for(let [i,label] of ['Original','Highlight','Typeface','Subtitle'].entries()){
  let v=el('span','stepGlyph',['↺','Ab','Aa','T+'][i]);if(i===2)v.style.fontFamily='Georgia'
  add(steps,label,()=>{stopTour();pin(2);let a=all('.tile .shot')[2];a._presentation=step(i);styleShot(a,a._presentation,heroPack);markRow(steps,i+1)},false,v)
 }
 const editHero=$('.hero .actions a[href="#studio"]'),launch=$('.hero .launch')
 editHero.prepend(miniature(true));launch.prepend(miniature(false),el('span','entryMark',''))
 function begin(j){
  stopTour()
  function open(data){scenario(0);choose(heroPack);sel=j;if(data){edits[heroPack][j]={...data};track()}refresh();go()}
  let presented=all('.tile .shot')[j]._presentation
  if(!presented||JSON.stringify(presented)===JSON.stringify(reset(heroPack,j)))return open()
  dialog('Choose screen '+(j+1),q=>{
   let r=row(q)
   for(let [label,data] of [['Original',reset(heroPack,j)],['As shown',presented],...(modified(heroPack)?[['Current',edits[heroPack][j]]]:[])])caption(add(r,label,()=>{q.close();open(label==='Current'?null:data)},null,poster(heroPack,j,data)),label)
  })
 }
 let show=el('button','btn storeDemo','Store preview');show.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12Q12 -3 21 12Q12 27 3 12Z"/><circle cx="12" cy="12" r="3"/></svg>')
 show.onclick=()=>{stopTour();choose(heroPack);$('#preview').click()}
 $('.hero .actions').append(show)
 editHero.onclick=e=>{e.preventDefault();begin(featured)}
 arrows[1].onclick=()=>begin(featured)
 all('.fan .tile').forEach((b,i)=>b.onclick=()=>i===featured?begin(i):pin(i))
 let links=all('#nav a')
 if(document.documentElement.dataset.member&&'IntersectionObserver' in window){
  let io=new IntersectionObserver(entries=>{for(let entry of entries)if(entry.isIntersecting)links.forEach(a=>a.classList.toggle('atSection',a.getAttribute('href')==='#'+entry.target.id))},{rootMargin:'-15% 0px -60% 0px'})
  for(let a of links){if(!a.getAttribute('href').startsWith('#'))continue;let target=$(a.getAttribute('href'));if(target)io.observe(target)}
 }
 links.forEach((a,i)=>{a.prepend(el('span','navPic',['✦','▦','◫','▥','◧','☰','?'][i]));a.addEventListener('click',()=>{menu(false);links.forEach(t=>t.classList.toggle('atSection',t===a))})})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').contains(document.activeElement))$('.menu').focus()})
 let link=$('.canvasLink'),mini=el('span','miniBoard')
 link.prepend(mini);link.append(el('small','pickChip','Separate demo'))
 for(let lang of ['Find your next escape','Otkrij novi grad','Dein nächstes Ziel'])for(let i=0;i<4;i++)mini.append(poster(0,0,{...reset(0,0),color:i,title:lang}))
 // L009–L016
 if(document.documentElement.dataset.member&&'IntersectionObserver' in window){
  let io=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;io.disconnect()
   let f=el('iframe');f.title='Canvas demo thumbnails';f.hidden=true
   f.onload=async()=>{try{
    let urls=await f.contentWindow.atlasThumbnails()
    let thumbs=urls.map(url=>{let x=el('img');x.alt='';x.src=url;return x})
    mini.replaceChildren(...thumbs)
    screen.replaceChildren(...thumbs.slice(0,3).map(x=>x.cloneNode()))
   }catch{mini.title='Illustrative preview'}finally{f.remove()}}
   f.src='../studio/index.html?sample=1';document.body.append(f)
  });io.observe(link)
 }
 all('.vModes>div').forEach((v,i)=>{v.className='modeThumb';v.setAttribute('aria-hidden','true');all('#studio .scenario button')[i].prepend(v)})
 $('.vModes').remove()
 let font=$('#font'),angle=$('#angle'),fontBox=select(font,()=>{}),angleBox
 fontBox.classList.add('typeSamples')
 function position(){
  let x=$('#scopeRead');x.textContent=packs[set][1]+' · '+(sel+1)+'/5 ';x.setAttribute('aria-label',x.textContent)
  for(let i=0;i<5;i++)x.append(el('i',i===sel?'active':''))
 }
 all('.align button').forEach((b,i)=>{
  b.dataset.align=b.textContent.toLowerCase();b.setAttribute('aria-label',b.textContent);b.title=b.textContent;b.textContent=''
  let v=el('span','alignLines');v.style.alignItems=['flex-start','center','flex-end'][i];for(let j of [100,60,80]){let line=el('i');line.style.width=j+'%';v.append(line)}b.append(v)
 })
 function refresh(){
  let a=current();position();icon()
  for(let [i,v] of all('.modeThumb').entries()){
   if(i===2||v.dataset.pack===String(set))continue
   v.dataset.pack=String(set)
   v.replaceChildren(...[0,1,2].map(j=>poster(set,i?0:j)))
  }
  if(set===7)all('.atlasFinal .shot').forEach((v,i)=>styleShot(v,campaignStyle(i),7))
  Array.from(fontBox.children).forEach((b,i)=>{
   let data={...a,font:font.options[i].value},x=poster(set,sel,data);let sample=el('span','liveFace',a.title||'Aa');sample.style.fontFamily=data.font||'DM'
   b.replaceChildren(x,sample);caption(b,font.options[i].text)
   b.setAttribute('aria-pressed',data.font===(a.font||''))
  })
  if(angle.options.length>3)angle.remove(3)
  if(![0,-7,7].includes(+a.angle))angle.add(new Option(a.angle+'°',a.angle))
  angle.value=String(a.angle)
  angleBox=select(angle,(b,i,o)=>b.append(poster(set,sel,{...a,angle:+o.value}),el('small','',o.value+'°')),{bare:true})
  for(let b of [$('#accentDemo'),all('.demoType button')[3]]){
   let w=a.title.trim().split(/\s+/)[0];b.disabled=!w;b.setAttribute('aria-pressed',!!a.emphasis);b.setAttribute('aria-label','Highlight first word');b.replaceChildren(el(a.emphasis?'mark':'span','wordProof',w||'Aa'))
  }
  const picker=$('#demoInk')
  picker.disabled=!a.title.trim()
  picker.style.setProperty('--inkChip',a.marker||'#ffdc66')
  picker.title='Marker color · '+(a.marker||'#ffdc66')
  for(const b of [$('#accentDemo'),all('.demoType button')[3]]){
   const sample=b.querySelector('mark')
   if(sample)Ink.paint(sample,a.marker)
  }
  shelves();quota()
 }
 all('.demoType button')[2].onclick=()=>{$('[data-panel="Text"]').click();fontBox.querySelector('[aria-pressed=true]')?.focus()}
 $('#allColor').onclick=()=>{
  let a=edits[set],next=a.map(x=>({...x,color:current().color}))
  dialog('Palette · all five',q=>{
   let r=row(q)
   next.forEach((v,i)=>{let x=poster(set,i,v);r.append(x);if(v.color!==a[i].color)x.append(el('span','dropMark','◕'))})
   add(q,'Apply palette',()=>{q.close();edits[set]=next;let j=sel;choose(set);sel=j;refresh();track()},null,'Apply palette')
  })
 }
 $('#resetSet').addEventListener('click',()=>{let a=edits[set];$('#resetConfirm').before(changes(body,set,a,a.map((v,i)=>reset(set,i))))})
 // L020–L024
 function campaignTray(i){
  let a=campaignStyle(i),name=campaign[i][0],path=scenarioView.querySelector('p')
  $('#campaignRow')?.remove();let r=row(null,path);r.id='campaignRow'
  let pos=0
  function change(j){pos=j;markRow(r,j);path.textContent='15 × 5 = 75 PNGs · '+name+'/'+(store?'Google-Play':'App-Store')+'/en-US/0'+(j+1)+'.png'}
  edits[7].forEach((v,j)=>add(r,'Screen '+(j+1),()=>change(j),!j,poster(7,j,j?v:a),j?'↗':'✎'));change(0)
  scenarioView.querySelector('.btn').onclick=()=>{scenario(0);choose(7);edits[7][0]=a;sel=pos;styleShot(all('.board .shot')[0],a,7);refresh();track()}
 }
 for(let key of ['#platform','#stores'])all(key+' button').forEach((b,i)=>{let x=el('span','storeBadge');x.innerHTML=i?'<svg viewBox="0 0 24 24"><path fill="#2c9" d="M3 1L17 9 12 13Z"/><path fill="#37aee9" d="M3 1L13 12 3 23Z"/><path fill="#eb5246" d="M3 23L13 12 17 15Z"/><path fill="#edb92a" d="M17 9L22 12 17 15 13 12Z"/></svg>':'<svg viewBox="0 0 24 24"><rect x="1" y="1" width="22" height="22" rx="5" fill="#1686ee"/><path d="M6 18L14 5M10 5L18 18M5 14H19" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>';b.prepend(x);b.title=i?'Google Play · Install':'App Store · GET'})
 function icon(){
  let x=$('.inside .icon');x.textContent=['⌖','✓','◔','☾','▥','⌂','△','¤','▦'][set]||packs[set][1][0]
  x.style.borderRadius=store?'50%':'22%'
 }
 function transfer(){
  let t=$('.transfer'),preview=el('div','transferResult'),status=el('small','pickChip','Rendering Studio preview…')
  let frame=el('iframe');frame.hidden=true;frame.title='Isolated preview'
  let data={name:packs[set][1],set,os:store,cards:edits[set].map((v,i)=>({...v,pattern:!v.color&&!!signatures[set],image:set===8&&i===3?null:packs[set][4]?.[i],color:palette[v.color][1]||signatures[set]?.[i][0],fg:palette[v.color][2]||signatures[set]?.[i][1],font:v.font||({10:'Georgia',11:'Tall'}[set])}))}
  frame.onload=async()=>{
   try{
    let images=await frame.contentWindow.landingPreview(data)
    if(!t.isConnected)return
    images.forEach((image,j)=>{
     let img=el('img');img.src=image.url;img.alt='Studio '+(j+1)
     let b=add(preview,img.alt,()=>dialog('Demo / Studio',q=>split(q,poster(data.set,j),img.cloneNode())),null,img)
     caption(b,(image.sample?'▧ Sample':'✓')+' · '+image.angle+'° '+image.font)
    });status.textContent='Studio · '+(data.os?'Google Play':'App Store')
   }catch{status.textContent='Demo above · check final rendering in Studio'}
   finally{frame.remove()}
  }
  if(!document.documentElement.dataset.member){status.textContent='Sign in to open your design in Studio. Your edits will follow you.';t.after(status)}
  else{frame.src='../studio/index.html?sample=1';t.after(status,preview,frame)}
  $('#confirmCarry').prepend(miniature(true));$('#fresh').prepend(miniature(false))
 }
 // L025–L032
 let promptBox=select($('#prompt'),(b,i)=>b.append(poster(i,0,reset(i,0))))
 promptBox.classList.add('briefs')
 function plans(){
  all('#providers button').forEach((b,i)=>{
   b.querySelector('.modelPair')?.remove();let r=el('span','modelPair');b.append(r)
   for(let j of [0,1]){
    let a=reset(brief,j);a.angle=[[0,-7],[-7,0],[7,-7],[0,7]][i][j]
    if(!j&&(i===1||i===3))a.title=leads[brief]
    if(j&&i>=2)a.color=i===2?3:1
    r.append(poster(brief,j,a))
   }
   b.classList.toggle('connectedDemo',connected===i)
  })
 }
 function stop(msg){
  let tray=$('.conversation .film');tray.replaceChildren()
  edits[brief].forEach((a,i)=>{let x=poster(brief,i);x.style.opacity='.4';tray.append(x)})
  let retry=$('#tryPlan');retry.textContent=(msg.includes('lost')?'⚠':'Ⅱ')+' ↻ Retry'
 }
 function approval(){
  let tray=$('#popupBody .planDiff'),one=$('#applyOne'),many=$('#applyPlan')
  let j=[...tray.children].findIndex(b=>b.classList.contains('chosen'))
  ;[...tray.children].forEach((v,i)=>{
   v.tabIndex=0;v.setAttribute('role','button');v.setAttribute('aria-label','Compare '+(i%5+1))
   v.onclick=()=>dialog('Before / after · '+(i%5+1),q=>split(q,poster(brief,i%5),poster(brief,i%5,plan[i%5])))
   v.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();v.click()}}
  })
  for(let b of [one,many]){
   let r=el('span','replaceMarks');b.prepend(r)
   for(let i=0;i<5;i++)r.append(el('i',b===many||i===j?'active':''))
   b.onfocus=b.onpointerenter=()=>[...tray.children].forEach((v,i)=>v.classList.toggle('chosen',b===many||i%5===j))
  }
 }
 function connect(){
  let f=$('#client')
  select(f,(b,i)=>{b.innerHTML=logo(i);if(connected===i)b.append(' ⛓')})
  let flow=$('.connectFlow')
  if(flow){flow.children[2].textContent='▥ Read → ✎ Suggest → ✓ You approve';flow.after(el('small','pickChip','⊘ No publishing · Demo only'))}
 }
 // L033–L040
 function shelves(){
  all('#lookbook article:not(.tease)').forEach(article=>{
   let n=+article.dataset.pack,changed=modified(n),r=article.querySelector('.shelfSwitch')
   function toggle(edited){
    article.classList.toggle('editedShelf',edited)
    ;[...article.querySelectorAll('.five .shot')].forEach((x,i)=>styleShot(x,edited?edits[n][i]:reset(n,i),n))
    if(r)markRow(r,+edited)
   }
   if(!changed){if(r){toggle(false);r.remove()}return}
   if(!r){r=row(null,article.querySelector('.five'));r.classList.add('shelfSwitch')}
   r.replaceChildren()
   for(let i of [0,1]){let b=add(r,i?'Edited':'Original',()=>toggle(!!i),false,poster(n,0,i?edits[n][0]:reset(n,0)));caption(b,b.title)}
   toggle(true)
  })
 }
 let storyBar=row(null,$('.story h3'))
 stories.forEach(([n,name],j)=>add(storyBar,name,()=>exhibit(j),story===j,poster(n,0,reset(n,0))))
 function markStory(){markRow(storyBar,story)}
 $('#inspectWork').onclick=()=>{
  let [n,name]=stories[story],j=0;openBox(name,'<div class="storyFull"></div><button class="btn black" id="tryThis">Edit ↗</button>')
  let v=$('.storyFull'),big=poster(n,0);v.append(big)
  nav(v,n,j,k=>{j=k;big.replaceWith(big=poster(n,k));$('#tryThis').textContent='Edit '+(k+1)+' / 5 ↗'})
  $('#tryThis').onclick=()=>{popup.close();choose(n);sel=j;refresh();go()}
 }
 let assets={0:'vroomfit0.png',1:'vlipodiet1.png',3:'vcijene0.png',4:'vtaxiview0.png',5:'vdigitalplay0.png',6:'vmenuonscan0.png',7:'vmorethanlashes0.png',8:'vsdnailstudio0.png',9:'vhena-em0.png',10:'vsnooker3.png',16:'vvellum-reading-tracker0.jpg',17:'vloop-jumper-code-break0.png',19:'vsap-pair-shopping0.jpg',20:'shirt.jpg',21:'d3.jpg'}
 all('#projects a').forEach((a,i)=>{
  let pic=el('span','projectArt',a.textContent[0]);a.prepend(pic)
  if(assets[i]){let im=el('img');im.loading='lazy';im.alt='';im.src='../studio/brands/'+assets[i];im.onerror=()=>pic.replaceChildren(a.textContent.trim()[0]);pic.replaceChildren(im)}
 })
 let platforms=$('.vPlatforms')
 platforms.children[0].textContent='Desktop · Soon';platforms.children[2].textContent='Mobile · Soon'
 let screen=el('span','webScreen');for(let i=0;i<3;i++)screen.append(poster(9,i));platforms.children[1].prepend(screen)
 for(let q of all('#faq details')){
  let own=q.querySelector('summary').textContent.includes('own screenshots'),save=q.querySelector('summary').textContent.includes('saved')
  if(!own&&!save)continue
  q.querySelector('.backupPath')?.remove()
  function show(){
   if(!q.open||q.querySelector('.pickRow'))return
   let r=row(q)
   if(own){let img=el('img');img.src='media/demo10-0.webp';img.alt='Input';img.width=54;r.append(el('span','emptyDevice','+'),'→',img,'→',poster(10,0))}
   else for(let text of ['⚙ Settings','▣ Project','⇩ JSON'])r.append(el('span','pickChip',text))
  }
  q.addEventListener('toggle',show);show()
 }
 // L041–L048
 function quota(){
  let tray=$('.prices article:first-child .planDiff');tray.replaceChildren()
  for(let i=0;i<5;i++){let n=[...used][i],v=n==null?el('span','emptyDevice','+'):poster(n,0);if(n!=null)v.classList.add('spent');tray.append(v)}
  if(dirty){launch.title='Review your edited set before continuing';launch.querySelector('.entryMark').textContent='▥ → '}
 }
 let free=$('.prices article:first-child .planDiff'),pro=$('.prices .pro .planDiff')
 let sample=row(null,free);sample.append(poster(11,0,reset(11,0)),'→ PNG')
 let zip=button('Preview ZIP',()=>dialog('ZIP · Pro preview',q=>{
  let r=row(q);[...pro.children].forEach((v,i)=>{let b=el('span');b.append(v.cloneNode(true));caption(b,['EN','BS','DE','FR','ES'][i]+'/01.png');r.append(b)})
 }));zip.textContent='▤ ZIP · 5 languages';pro.after(zip)
 all('#cycles button').forEach((b,i)=>{let months=el('span','monthGrid');for(let j=0;j<(i?12:1);j++)months.append(el('i'));b.prepend(months);b.append(el('small','',i?'$84 · $7/mo':'$9/mo'))})
 let bonusTray=$('.perk .planDiff');bonusTray.replaceChildren()
 ;[2,4,1,3,6].forEach((n,i)=>{
  let x={...reset(n,0),color:[2,1,3,5,4][i],font:['Georgia','DM','Inter','DM','Georgia'][i],angle:-7,scale:.9}
  let b=add(bonusTray,packs[n][1],()=>{$('#share').click();all('.bonus button')[i]?.click()},null,poster(n,0,x));b.disabled=true
 })
 document.addEventListener('click',e=>{if(e.target.closest('#confirm'))for(let b of bonusTray.children)b.disabled=false},true)
 function bonus(n,next){
  function apply(){popup.close();edits[n]=next;choose(n);go();track()}
  if(!modified(n))return apply()
  dialog('Replace your edits?',q=>{changes(q,n,edits[n],next);add(q,'Replace',()=>{q.close();apply()},null,'Replace');add(q,'Keep edits',()=>q.close(),null,'Keep edits')})
 }
 let mail='',method=''
 function popupEnhance(title){
  if(!popup.open||body.querySelector('h3')?.textContent!==title||body.querySelector('h3').dataset.ready)return
  body.querySelector('h3').dataset.ready='1'
  if($('#confirmCarry'))transfer()
  if($('#applyOne'))approval()
  if($('#client'))connect()
  if($('#networks')){if(!$('.grant .shot'))$('.grant').prepend(poster(set,0));else all('.grant .shot').forEach((v,i)=>styleShot(v,edits[set][i],set));
   all('#networks button').forEach((b,i)=>{let glyph=['in','𝕏','f'][i];b.prepend(el('strong','network',glyph));b.addEventListener('click',()=>{method=glyph})})
  }
  if($('#confirm')){body.querySelector('h3').prepend(el('strong','network',method));all('#popupBody .planDiff .shot').forEach((v,i)=>styleShot(v,edits[set][i],set))}
  if($('#google')){
   let form=body.querySelector('form'),f=form.querySelector('input')
   form.hidden=true;$('#sso').prepend('▥ ');let b=button('Email',()=>{form.hidden=false;b.hidden=true;f.focus()});b.textContent='✉ Email';form.before(b)
   if(mail)f.value=mail;f.oninput=()=>mail=f.value
   form.after(el('small','pickChip','Demo · no account is created'))
  }
  if($('#magic')||title.includes('expired')){
   let x=el('div','mailState',$('#magic')?'✉ ✓':'✉ ◷');body.querySelector('h3').after(x);body.append(el('small','pickChip','Demo · no email is sent'))
   $('#resend')?.addEventListener('click',()=>{x.textContent='✉ ↻';setTimeout(()=>x.textContent='✉ ✓',550)})
  }
 }
 popup.addEventListener('close',()=>{mail=''})
 refresh();plans();icon()
 if(popup.open)popupEnhance(body.querySelector('h3').textContent)
 return {move,pin:markPin,refresh,position,icon,plans,stop,popup:popupEnhance,campaign:campaignTray,navigator:nav,stories:markStory,quota,bonus}
})()

// Public guides link to a specific sample without touching saved Studio projects.
;(()=>{
 const params=new URLSearchParams(location.search)
 const kit=Number(params.get('kit')),screen=Number(params.get('screen'))
 if(![9,10,11,12,13,14].includes(kit)||!Number.isInteger(screen)||screen<1||screen>5)return
 scenario(0);choose(kit);sel=screen-1
 if(params.get('outline')==='1'){
  try{
   const lines=JSON.parse(sessionStorage.getItem('fkOutline'+kit))
   if(Array.isArray(lines)&&lines.length===5&&lines.every(t=>typeof t==='string'&&t.length<=33&&t.trim())){
    lines.forEach((title,i)=>edits[kit][i].title=title)
    choose(kit);sel=screen-1
   }
  }catch{}
 }
 if(sel===0&&params.get('draft')==='1'){
  try{
   const title=sessionStorage.getItem('fkHeadline'+kit)
   if(title?.trim()&&title.length<=33)current().title=title
  }catch{}
 }
 refresh()
 requestAnimationFrame(()=>{go()})
})()
