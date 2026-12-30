// Interactive previews. No account, external messages or charges.
const actionCard=(id,text)=>`<button id="${id}" class="btn small">${text}</button>`
let lastFocus,used=new Set(),dirty=false
document.addEventListener('click',e=>{if(!e.target.closest('dialog'))lastFocus=e.target.closest('button,a')},true)
all('dialog').forEach(el=>el.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))lastFocus?.focus({preventScroll:true})}))
$('#studio .lab').insertAdjacentHTML('afterend',`<div class="flowBar"><span><b id="scopeRead">Screen 1 of 5</b><small>Keep your headlines and styling in a new Studio project. Check sample artwork before export.</small></span>${actionCard('resetSet','Reset set')}${actionCard('carry','Continue with design ↗')}</div>`)
function track(){dirty=true;queueMicrotask(()=>window.L5?.quota());if(used.has(set)||used.size>=5)return;used.add(set);document.dispatchEvent(new Event('trialUsed'));$('#quota').textContent=Math.max(0,5-used.size)+' of 5 demo variations left'}
$('.lab').addEventListener('input',track)
$('.lab').addEventListener('click',e=>{if(e.target.closest('#colors,.align,.reset'))track();window.L5?.position()})
$('#resetSet').onclick=()=>{openBox('Reset all five screens?',actionCard('resetConfirm','Restore originals')+actionCard('cancelReset','Keep edits'));$('#resetConfirm').onclick=()=>{edits[set]=[0,1,2,3,4].map(j=>reset(set,j));choose(set);popup.close()};$('#cancelReset').onclick=()=>popup.close()}
function carry(){
 if(window.top!==window.self&&!window.landingReview){
   openBox('Preview only','<p>Open the landing page to transfer a design to your workspace.</p><a class="btn black" target="_blank" rel="noopener" href="../landing/index.html#studio">Open editor demo ↗</a>')
   return
 }
 openBox('Continue in Studio','<p>Start a new project with five screens for each store. Your headlines, angles and supported styles carry over. Replace sample images before exporting.</p><div class="film transfer"></div>'+actionCard('confirmCarry','Create local project')+actionCard('fresh','Open without edits'))
 edits[set].forEach((v,i)=>{let el=shot(set,i,true);styleShot(el,v,set);if(!packs[set][4]?.[i]||set===8&&i===3)el.classList.add('sampleCopy');$('.transfer').append(el)})
 $('#fresh').onclick=()=>location.assign('../studio/index.html')
 $('#confirmCarry').onclick=async e=>{try{
 let mediaKey='landing-'+set
 if(!window.landingReview){
  const trigger=e.currentTarget
  trigger.disabled=true
  trigger.textContent='Preparing your set…'
  trigger.setAttribute('aria-busy','true')
  try{mediaKey=await Market.fork(mediaKey)}catch{if(!confirm('Media could not be copied. Continue with the design only?')){trigger.disabled=false;trigger.textContent='Create local project';trigger.removeAttribute('aria-busy');return}mediaKey=null}
  if(!popup.open||$('#confirmCarry')!==trigger)return
 }
 let payload=JSON.stringify({mediaKey,name:packs[set][1],set,os:store,cards:edits[set].map((v,i)=>({...v,pattern:!v.color&&!!signatures[set],image:set===8&&i===3?null:packs[set][4]?.[i],color:palette[v.color][1]||signatures[set]?.[i][0],fg:palette[v.color][2]||signatures[set]?.[i][1],font:v.font||({10:'Georgia',11:'Tall'}[set])}))});if(window.landingReview){window.reviewTransfer=payload;return}sessionStorage.setItem("fkTransfer",payload);location.assign('../studio/index.html?continue=1')}catch{openBox('Storage unavailable','<p>Keep this tab open. Enable browser storage to transfer edits.</p>'+actionCard('retryCarry','Try again')+actionCard('backToSet','Back to editor'))
 $('#retryCarry').onclick=carry
 $('#backToSet').onclick=()=>popup.close()}}
}
$('#carry').onclick=carry
all('.launch').forEach(a=>a.onclick=e=>{if(dirty){e.preventDefault();carry()}})
$('#useChat').insertAdjacentHTML('afterend','<div class="demoActions">'+actionCard('stopPlan','Stop')+actionCard('tryPlan','Retry')+actionCard('errorPlan','Test error')+'</div>')
$('#answer').setAttribute('aria-live','polite')
function stopPlan(message){clearTimeout(chatTimer);all('.film .vLoad').forEach(x=>x.remove());window.L5?.stop(message);$('#answer').textContent=message;$('#useChat').disabled=true}
$('#stopPlan').onclick=()=>stopPlan('Generation stopped. Your design is unchanged.')
$('#errorPlan').onclick=()=>stopPlan('Demo connection lost. Retry to rebuild the set.')
$('#tryPlan').onclick=()=>chat(provider)
function approvePlan(i){
 openBox('Apply this plan?',`<p>Choose what to replace in ${packs[brief][1]}. Other sets stay intact.</p>${actionCard('applyOne','Replace screen '+(i+1))}${actionCard('applyPlan','Replace all 5')}`)
 let previewTray=document.createElement('div');previewTray.className='planDiff';body.insertBefore(previewTray,$('#applyOne'))
 for(let j=0;j<5;j++)previewTray.append(shot(brief,j))
 for(let j=0;j<5;j++){let card=shot(brief,j,true);styleShot(card,plan[j],brief);previewTray.append(card)}
 previewTray.children[i].classList.add('chosen');previewTray.children[i+5].classList.add('chosen')
 $('#applyOne').onclick=()=>{popup.close();edits[brief][i]={...plan[i]};choose(brief);sel=i;refresh();track();go()}
 $('#applyPlan').onclick=()=>{popup.close();commitPlan(i);track()}
}
$('#connect').onclick=()=>{
 openBox('Connect a chat app',`<p>Pro · Local permission preview. No API key required.</p><label>Client<select id="client">${providers.map((n,i)=>'<option '+(i===provider?'selected':'')+'>'+n+'</option>').join('')}</select></label><p>Read the current set and propose edits. Changes require your approval. No publishing access.</p>${actionCard('grantAccess','Allow demo')+actionCard('denyAccess','Decline')+(connected>=0?actionCard('disconnect','Disconnect '+providers[connected]):'')}`)
 $('#grantAccess').onclick=()=>{connected=$('#client').selectedIndex;chat(connected);openBox('Demo connected','<p>'+providers[connected]+' can now propose a sample plan.</p>'+actionCard('openPlan','View plan'));$('#openPlan').onclick=()=>{popup.close();$('.chat').scrollIntoView({block:'center'})}}
 $('#denyAccess').onclick=()=>openBox('Access declined','<p>No new permissions granted.</p>'+actionCard('retryConnect','Try again'))
 if($('#disconnect'))$('#disconnect').onclick=()=>{connected=-1;chat(provider);openBox('Disconnected',actionCard('retryConnect','Reconnect'))}
}
body.addEventListener('click',e=>{if(e.target.id==='retryConnect')$('#connect').click();if(e.target.id==='retryAuth')auth(false)})
function addAuthSteps(){
 if($('#magic')&&!$('#expired')){
 body.insertAdjacentHTML('beforeend',actionCard('expired','Preview expired link')+actionCard('resend','Resend'))
 $('#expired').onclick=()=>openBox('This link expired',actionCard('retryAuth','Request another link'))
 $('#resend').onclick=e=>{e.target.disabled=true;e.target.textContent='Sending…';setTimeout(()=>e.target.textContent='Demo link sent',550)}
 }
 if($('#corp')&&!$('#cancelSSO')){body.insertAdjacentHTML('beforeend',actionCard('cancelSSO','Cancel sign-in'));$('#cancelSSO').onclick=()=>{auth(false);$('#sso')?.focus()}}
}
new MutationObserver(addAuthSteps).observe(body,{childList:true})
$('.prices').insertAdjacentHTML('beforebegin','<div class="quota"><b id="quota">5 of 5 demo variations left</b> · One variation is an edited set. A template is a starting style. PNG and ZIP are export formats. Sharing unlocks five styles once.</div>')
$('#projects').insertAdjacentHTML('beforebegin','<p class="flowLabel">CodeLoop portfolio · Mobile and web projects ↗</p>')
$('#tryWork').insertAdjacentHTML('afterend',actionCard('inspectWork','View mobile set'))
$('#inspectWork').onclick=()=>{openBox(stories[story][1],'<div class="film transfer"></div>'+actionCard('tryThis','Try this set'));for(let i=0;i<3;i++)$('.transfer').append(shot(stories[story][0],i,true));$('#tryThis').onclick=()=>{popup.close();$('#tryWork').click()}}
const answers=[['local','Where is my work saved?','Studio saves to this browser. Use Project settings → Download project file to back up or move a project.'],['move','Which edits transfer?','Use Continue with design. Studio recreates supported text and style settings with sample artwork.'],['cost','Does Pro include AI usage?','No. Provider subscriptions and usage charges are separate. The demo makes no provider calls.'],['tablet','Can I use my phone capture on a tablet?','Use a phone image as a draft. Replace it with the tablet capture before submitting.']]
$('#faq details').parentElement.insertAdjacentHTML('beforeend',answers.map(([id,q,a])=>`<details id="faq-${id}"><summary>${q}</summary><p>${a} <a href="#faq-${id}">Permalink</a></p></details>`).join(''))
function openHash(){let item=document.getElementById(location.hash.slice(1));if(item?.matches('details')){item.open=true;item.scrollIntoView();item.querySelector('summary').focus({preventScroll:true})}}
window.addEventListener('hashchange',openHash);openHash()

if(entry==='connect')$('#connect').click()
