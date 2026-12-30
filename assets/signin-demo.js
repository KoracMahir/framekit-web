// Interactive UI specimen only. Never call the account service.
(() => {
 const get=id=>document.getElementById(id)
 const heading=document.querySelector('h1')
 const title=heading.innerHTML, intro=get('intro').textContent
 document.querySelectorAll('button').forEach(b=>b.disabled=false)
 get('email').value='preview@example.test'
 get('google').onclick=()=>get('error').textContent='Google sign-in is disabled in this preview.'
 get('send').onsubmit=e=>{
   e.preventDefault()
   get('methods').hidden=true
   get('verify').hidden=false
   get('error').textContent=''
   get('intro').textContent='Use 123456 to preview a successful sign-in for '+get('email').value+'.'
   heading.innerHTML='Enter your <em>code.</em>'
   get('code').value=''
   get('code').focus()
 }
 get('verify').onsubmit=e=>{
   e.preventDefault()
   get('error').textContent=''
   if(get('code').value==='123456')get('notice').textContent='Preview complete. Your session is unchanged.'
   else{get('error').textContent='Invalid code. Try 123456.';get('code').select()}
 }
 get('back').onclick=()=>{
   heading.innerHTML=title
   get('intro').textContent=intro
   get('notice').textContent='Preview only. No emails will be sent.'
   get('error').textContent=''
   get('methods').hidden=false
   get('verify').hidden=true
   get('email').focus()
 }
 get('resend').onclick=()=>{
   get('error').textContent=''
   get('notice').textContent='The preview code is 123456. No email was sent.'
   get('code').select()
 }
})()
