// Shared visual controls. Keep native fields as the authoritative values.
const Picks=(()=>{
 function el(tag,cls='',text=''){let a=document.createElement(tag);a.className=cls;if(text)a.textContent=text;return a}
 function row(parent,before){let r=el('div','pickRow');if(before)before.before(r);else parent.append(r);return r}
 function button(label,fn,active){
  let b=el('button','pickTile');b.type='button';b.title=label;b.setAttribute('aria-label',label)
  if(active!=null)b.setAttribute('aria-pressed',active)
  b.onclick=e=>{e.preventDefault();e.stopPropagation();fn?.(b,e)}
  return b
 }
 function caption(b,t){b.append(el('small','pickCaption',t))}
 function select(field,draw,opts={}){
  if(!field)return
  field._picks?.remove()
  let holder=field.closest('label')||field,r=row(null,holder)
  holder.hidden=true;holder.classList.add('pickHidden');field._picks=r
  let group=opts.label||field.getAttribute('aria-label')||field.id||'Options'
  r.setAttribute('role','group');r.setAttribute('aria-label',group)
  Array.from(field.options).forEach((o,i)=>{
   let b=button(o.text,()=>{
    field.selectedIndex=i
    Array.from(r.children).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))
    for(let k of ['input','change'])field.dispatchEvent(new Event(k,{bubbles:true}))
    opts.after?.(i);if(!b.isConnected&&field._picks?.isConnected)field._picks.children[i]?.focus({preventScroll:true})
   },field.selectedIndex===i)
   b.disabled=o.disabled;r.append(b);draw(b,i,o);if(!opts.bare)caption(b,o.text)
  })
  return r
 }
 function dialog(title,draw){
  let d=el('dialog','pickDialog'),top=el('div','pickTop'),x=button('Close',()=>d.close())
  x.textContent='×';top.append(el('strong','',title),x);d.append(top);document.body.append(d)
  d.setAttribute('aria-label',title);d.onclose=()=>d.remove();d.onclick=e=>{if(e.target===d&&e.clientY<d.getBoundingClientRect().top)d.close()}
  draw(d);d.showModal();return d
 }
 function split(box,a,b){
  let wrap=el('div','pickSplit'),range=el('input');range.type='range';range.value=50;range.setAttribute('aria-label','Before and after')
  wrap.append(a,b);box.append(wrap,range)
  range.oninput=()=>{b.style.clipPath='inset(0 0 0 '+range.value+'%)';wrap.style.setProperty('--split',range.value+'%')};range.oninput()
 }
 function page(root,arr,draw,offset=0){
  root.replaceChildren()
  let r=row(root)
  arr.slice(offset,offset+12).forEach((x,i)=>draw(r,x,i+offset))
  if(arr.length>12){
   let n=row(root)
   for(let dir of [-1,1]){
    let b=button(dir<0?'Previous':'Next',()=>page(root,arr,draw,offset+dir*12))
    b.textContent=dir<0?'←':'+'+Math.max(0,arr.length-offset-12)+' →'
    b.disabled=dir<0?!offset:offset+12>=arr.length;n.append(b)
    if(dir<0)n.append(el('small','',offset+1+'–'+Math.min(arr.length,offset+12)+' / '+arr.length))
   }
  }
 }
 return {el,row,button,caption,select,dialog,split,page}
})()
