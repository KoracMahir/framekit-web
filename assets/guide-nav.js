(()=>{
 const rail=document.querySelector('.rail aside')
 if(!rail)return
 const selector=document.createElement('select')
 selector.setAttribute('aria-label','Prikaži dio design sistema')
 selector.className='guideSelect'
 let target=selector
 for(const item of rail.children){
   if(item.matches('b')){
     target=document.createElement('optgroup')
     target.label=item.textContent
     selector.append(target)
   }else if(item.matches('a')){
     const current=item.classList.contains('active')
     const opt=new Option(item.textContent,item.href,current,current)
     target.append(opt)
     if(current){
       item.setAttribute('aria-current','page')
       requestAnimationFrame(()=>{if(rail.clientHeight)rail.scrollTop=Math.max(0,item.offsetTop-rail.clientHeight/3)})
     }
   }
 }
 selector.onchange=()=>location.assign(selector.value)
 rail.before(selector)
 addEventListener('pageshow',()=>{selector.value=rail.querySelector('[aria-current]')?.href||selector.value})
})()
