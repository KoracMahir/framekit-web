const Account=(()=>{
 const id=document.documentElement?.dataset?.member
 let closed=false
 function lock(){
 if(closed)return
 closed=true
 document.documentElement.style.visibility='hidden'
 location.replace('/account/index.html?next='+encodeURIComponent(location.pathname+location.search+location.hash))
 }
 async function check(){
 try{
 const r=await fetch('/account/session',{cache:'no-store'})
 const data=await r.json()
 if(!id||data.user?.id!==id){lock();return}
 return data.user
 }catch{lock()}
 }
 async function open(){
 const user=await check()
 if(!user)return
 modal('Your account',note(esc(user.email))+note('Projects are stored in this browser for this account. Save a project file before changing devices.')+'<button id="signOut" class="wide outline">Sign out</button>')
 if(document.documentElement.dataset.catalog){
   $('#signOut').insertAdjacentHTML('beforebegin','<div class="catalogLinks"><a href="../hub.html">All views ↗</a><a href="../system/index.html">Design system ↗</a></div>')
 }
 const signOut=$('#signOut')
 signOut.onclick=async()=>{
 signOut.disabled=true
 signOut.textContent='Signing out…'
 try{
 const r=await fetch('/account/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
 if(!r.ok)throw Error()
 closed=true
 try{sessionStorage.removeItem('fkTransfer');sessionStorage.removeItem('fkProPreview:'+id)}catch{}
 try{localStorage.setItem('fkSignedOut',String(Date.now()))}catch{}
 location.replace('/landing/index.html')
 }catch{signOut.disabled=false;signOut.textContent='Retry sign out';toast('Could not sign out. Please retry.')}
 }
 }
 function mount(){
 if(!id||window.self!==window.top)return
 const a=document.createElement('button')
 a.id='myAccount';a.title='Your account';a.setAttribute('aria-label','Your account')
 a.innerHTML=icon('user-round');a.onclick=open
 $('#planEntry')?.before(a)
 if(!a.isConnected)$('header [data-act=preview]').before(a)
 }
 if(id){
 setInterval(()=>{if(!document.hidden&&!closed)check()},30000)
 addEventListener('pageshow',e=>{if(e.persisted)check()})
 addEventListener('storage',e=>{if(e.key==='fkSignedOut')check()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
 }
 return {mount,open}
})()
