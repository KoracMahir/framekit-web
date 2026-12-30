const filters=document.querySelector('.filters')
if(filters){
 filters.hidden=false
 const items=document.querySelectorAll('.template')
 Array.from(filters.children).forEach((b,i)=>b.onclick=()=>{
  for(const choice of filters.children)choice.setAttribute('aria-pressed',choice===b)
  items.forEach((item,j)=>item.hidden=i!==0&&i!==j+1)
 })
}
const copy=document.querySelector('.lab #copy')
if(copy){
 const sample=document.querySelector('#sample'),poster=document.querySelector('.lab .poster')
 const ideas=[
  ['Sail around Milos','Save this spot'],['Dinner in 20','Make pesto pasta'],
  ['Meet Flux 01','Pick your size'],['See your balance','Check your cash'],
  ['See last night','Your sleep log'],['Run the river','Review your 5K']
 ]
 const title=document.querySelector('.lab strong'),link=document.querySelector('.lab .action')
 function preview(){
  title.textContent=copy.value.trim()
  title.style.fontSize=copy.value.length>21?'8cqw':copy.value.length>15?'10cqw':''
  document.querySelector('#count').textContent=copy.value.length+' / 33'
  link.hidden=!title.textContent
 }
 copy.oninput=preview
 function selectExample(){
  const opt=sample.selectedOptions[0],img=poster.querySelector('img')
  poster.className='poster '+opt.dataset.path
  img.src='../landing/media/demo'+sample.value+'-0.webp'
  img.alt=opt.textContent
  link.href='../landing/index.html?kit='+sample.value+'&screen=1#studio'
  copy.value=opt.dataset.title
  document.querySelector('.suggest').replaceChildren(...[copy.value,...ideas[sample.selectedIndex]].map(t=>{
   const b=document.createElement('button')
   b.textContent=t;b.onclick=()=>{copy.value=t;preview()};return b
  }))
  preview()
 }
 sample.onchange=selectExample
 selectExample()
 link.onclick=e=>{
  try{sessionStorage.setItem('fkHeadline'+sample.value,title.textContent);link.href=link.href.replace('#studio','&draft=1#studio').replace(/(&draft=1)+/,'&draft=1')}
  catch{e.preventDefault();copy.select();document.querySelector('.hint').textContent='Copy this title. Browser storage is disabled. Paste it in the editor after opening the template.';link.onclick=null}
 }
 preview()
}
const list=document.querySelector('.checks')
if(list){
 const boxes=[...list.querySelectorAll('input')],reset=list.querySelector('button')
 function report(){
  const state=boxes.map(b=>b.checked)
  list.querySelector('output').textContent=state.filter(Boolean).length+' of '+state.length+' checked'
  const done=state.filter(Boolean).length
  document.querySelector('progress').value=done
  document.querySelector('.meter strong').textContent=Math.round(100*done/state.length)+'%'
  reset.hidden=!state.some(Boolean)
  try{sessionStorage.setItem('fkChecklist',JSON.stringify(state))}catch{}
 }
 try{const state=JSON.parse(sessionStorage.getItem('fkChecklist'));boxes.forEach((b,i)=>b.checked=state?.[i]===true)}catch{}
 list.onchange=report
 reset.onclick=()=>{boxes.forEach(b=>b.checked=false);report();boxes[0].focus()}
 report()
}
const widthInput=document.querySelector('#width')
if(widthInput){
 const adjust=()=>{
  document.querySelector('.trans output').textContent=widthInput.value+' px'
  document.querySelectorAll('#start .poster').forEach(p=>p.style.maxWidth=widthInput.value+'px')
 }
 widthInput.oninput=adjust
 adjust()
}
const picker=document.querySelector('#files input')
if(picker){
 let batch=0
 picker.onchange=async()=>{
  const id=++batch,results=document.querySelector('#files [role=status]')
  results.replaceChildren()
  const sizes=new Set()
  for(const file of picker.files){
   const line=document.createElement('p'),image=new Image(),url=URL.createObjectURL(file)
   try{
    image.src=url;await image.decode()
    const w=image.naturalWidth,h=image.naturalHeight,size=w+' × '+h
    sizes.add(size)
    line.textContent=file.name+' · '+size+' px · '+(w===h?'Square':w>h?'Landscape':'Portrait')+' · '+Math.ceil(file.size/1024)+' KB'
   }catch{line.textContent=file.name+' · Cannot read this image.'}
   finally{URL.revokeObjectURL(url)}
   if(id!==batch)return
   results.append(line)
  }
  if(sizes.size>1)results.prepend('Mixed dimensions. Check whether these images belong to the same device set.')
 }
}

const planToggle=document.querySelector('.cycle')
if(planToggle){
 const choices=[...planToggle.querySelectorAll('button')]
 choices.forEach((button,i)=>button.onclick=()=>{
  choices.forEach(b=>b.setAttribute('aria-pressed',b===button))
  document.getElementById('amount').textContent=i?'$7':'$9'
  document.getElementById('total').textContent=i?'$84 billed yearly · save $24':'Monthly billing · $108 over 12 months'
 })
}
const question=document.querySelector('#question')
if(question){
 const groups=[...document.querySelectorAll('.answers')]
 const topics=[...document.querySelectorAll('.topics button')]
 const clear=document.querySelector('#clear')
 let selected=0
 function apply(){
  const terms=question.value.toLowerCase().trim().split(/\s+/)
  let count=0
  groups.forEach((group,index)=>{
   let hits=0
   group.querySelectorAll('details').forEach(item=>{
    const words=(item.querySelector('summary').textContent+' '+item.querySelector('p').textContent).toLowerCase()
    item.hidden=!!(selected&&selected!==index+1)||!terms.every(t=>words.includes(t))
    if(!item.hidden)hits++
   })
   group.hidden=!hits;count+=hits
  })
  topics.forEach((b,i)=>b.setAttribute('aria-pressed',i===selected))
  document.querySelector('.resultbar output').textContent=count+' question'+(count===1?'':'s')
  document.querySelector('.empty').hidden=!!count
  clear.hidden=!selected&&!question.value
 }
 function reset(){selected=0;question.value='';apply()}
 topics.forEach((b,i)=>b.onclick=()=>{selected=i;apply()})
 clear.onclick=()=>{reset();question.focus()}
 question.oninput=apply
 function reveal(){
  const entry=document.getElementById(location.hash.slice(1))
  if(entry?.tagName!=='DETAILS')return
  reset();entry.open=true
  entry.scrollIntoView({block:'center'})
  entry.querySelector('summary').focus({preventScroll:true})
 }
 document.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)reveal()})
 window.addEventListener('hashchange',reveal)
 apply();reveal()
}
const appChoice=document.querySelector('#appChoice')
if(appChoice){
 const sets=[...document.querySelectorAll('.draft')]
 const base=sets.map(s=>[...s.querySelectorAll('strong')].map(t=>t.textContent))
 const benefits=[
  ['Find quiet coves','See Oia up close','Take the coast road','Plan your stops','Keep a shortlist'],
  ['Dinner in 20','Plan a brunch','Try fresh toast','Plan a week','Shop in one trip'],
  ['Pick your size','Compare models','Grip for trails','Track releases','Keep favorites'],
  ['Check your cash','See top costs','Stay on budget','Track a goal','See net change'],
  ['Review your rest','See a full week','Plan a routine','Relax with rain','Remember a mood'],
  ['Relive your run','Find your best km','Plan three runs','Track mileage','See what’s left']]
 const asks=[
  ['Where to sail?','Why visit Oia?','Which road?','What’s next?','Go back here?'],
  ['Pasta tonight?','Brunch ideas?','Toast today?','What’s for lunch?','Need basil?'],
  ['Your size?','Prefer silver?','Hitting trails?','When’s the drop?','Your top pair?'],
  ['Cash on hand?','Top expense?','How much left?','Trip coming up?','How was June?'],
  ['How long?','A steady week?','Ready for bed?','Rain tonight?','How do you feel?'],
  ['Where did I run?','Fastest split?','Next session?','How far?','6 km to go?']]
 const voice=document.querySelector('#voice'),audience=document.querySelector('#audience')
 const prompt=document.querySelector('#briefText'),open=document.querySelector('#openDraft'),status=document.querySelector('#copyStatus')
 let titles
 function updateDraft(){
  const index=appChoice.selectedIndex
  const name=appChoice.selectedOptions[0].textContent
  titles=[base,benefits,asks][voice.selectedIndex][index]
  sets.forEach((set,j)=>set.hidden=j!==index)
  sets[index].querySelectorAll('strong').forEach((t,i)=>{t.textContent=titles[i];t.style.fontSize=titles[i].length>13?'10cqw':''})
  document.querySelector('#draftTitle').textContent=name.split(' · ')[0]+' · '+voice.selectedOptions[0].textContent
  prompt.value='Plan five store screenshots for '+name+'. Audience: '+(audience.value.trim()||'first-time users')+'. Tone: '+voice.selectedOptions[0].textContent+'. Keep each title under 24 characters. For each frame, suggest a matching capture and flag anything that needs verification. Use this order:\n'+titles.map((line,i)=>(i+1)+'. '+line).join('\n')
  open.href='../landing/index.html?kit='+appChoice.value+'&screen=1#studio'
  status.textContent=''
 }
 appChoice.onchange=voice.onchange=audience.oninput=updateDraft
 open.onclick=()=>{
  try{
   sessionStorage.setItem('fkOutline'+appChoice.value,JSON.stringify(titles))
   const url=new URL(open.href);url.searchParams.set('outline','1');open.href=url.href
  }catch{status.textContent='Storage unavailable. Opening the original set.'}
 }
 document.querySelector('#copyBrief').onclick=async()=>{
  try{await navigator.clipboard.writeText(prompt.value);status.textContent='Prompt copied.'}
  catch{prompt.focus();prompt.select();status.textContent='Text selected. Use Copy on your device.'}
 }
 updateDraft()
}
const math=document.querySelector('.exportMath')
if(math)math.oninput=()=>{
 const quantities=[...math.querySelectorAll('input,select')].map(el=>Number(el.value))
 const total=quantities.reduce((v,n)=>v*n,1)
 math.querySelector('output').textContent=quantities.every(n=>Number.isSafeInteger(n)&&n>=1)&&Number.isSafeInteger(total)?total.toLocaleString('en')+(total===1?' image':' images'):'Enter positive whole numbers'
}
