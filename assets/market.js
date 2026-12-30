// Separate binary storage: keep movies out of undo snapshots and PNG exports.
const Market=(()=>{
 const {el,button}=Picks, cache=new Map()
 const specs={
 header:['Page header','3840 × 1646 · PNG',3840,1646],
 search:['Search artwork','1920 × 1280 – 3840 × 2560 · 3:2 · PNG / JPG',1920,1280],
 universal:['Universal','5244 × 2950 · PNG',5244,2950],
 graphic:['Feature graphic','1024 × 500 · JPG / opaque PNG',1024,500],
 icon:['App icon','512 × 512 · PNG · ≤ 1 MB',512,512],
 iosIcon:['App icon','1024 × 1024 · PNG',1024,1024]
 }
 function valid(k,w,h){
  const [,,x,y]=specs[k]
  return k==='search'?w>=x&&w<=3840&&w*2===h*3:w===x&&h===y
 }
 function db(key,value){
  return new Promise((resolve,reject)=>{
   let req=indexedDB.open('FrameKit-Market-1:'+(document.documentElement.dataset.member||'landing'),1)
   req.onupgradeneeded=()=>req.result.createObjectStore('media')
   req.onerror=req.onblocked=()=>reject()
   req.onsuccess=()=>{
    const base=req.result,t=base.transaction('media',value===undefined?'readonly':'readwrite'),s=t.objectStore('media')
    let r=value===undefined?s.get(key):value===null?s.delete(key):s.put(value,key)
    t.oncomplete=()=>{base.close();resolve(r.result)}
    t.onabort=()=>{base.close();reject()}
   }
  })
 }
 function mount(root,strip,platform,key,tablet=false){
  root._release?.()
  let play=!!platform,scope=key+'/'+Number(play)+'/',modal=root.closest('dialog'),urls=[],dead=false
  let slots=play?['video','graphic','icon']:['video','header','search','universal','iosIcon']
  if(modal){modal._mediaCleanup?.();modal._mediaCleanup=release}
  let tray=el('details','mediaTray'),summary=el('summary','','＋  Video & artwork'),grid=el('div','mediaGrid'),note=el('small','mediaNote')
  let head=root.querySelector(play&&root.classList.contains('inside')?'.row':'.store-marketHead')||root.querySelector('.row')
  let badge=head.querySelector('.store-icon')||head.querySelector('.icon'),original=badge.innerHTML
  let art=el('img','marketArt'),media=el('div','marketLead'),data={},boxes={}
  art.alt='';art.hidden=true;media.hidden=true;head.before(art);strip.prepend(media)
  tray.append(summary,grid,note);root.before(tray)
  function release(){
   if(dead)return
   dead=true;urls.forEach(u=>URL.revokeObjectURL(u));tray.remove();art.remove();media.remove()
   badge.innerHTML=original
   root._release=null;root._market=null
   if(modal)modal._mediaCleanup=null
   modal?.removeEventListener?.('close',release)
  }
  root._release=release;modal?.addEventListener('close',release)
  function url(f){let u=URL.createObjectURL(f);urls.push(u);return u}
  function paint(){
   if(dead)return
   let search=root.dataset.mode==='search',file=data[search?'search':'header']||data.universal
   art.hidden=!file;if(file){art.src=file.src;art.style.aspectRatio=search?'3 / 2':'21 / 9';art.style.objectPosition=search?'center':'center 38%'}
   badge.innerHTML=original
   let ic=data.icon||data.iosIcon
   if(ic){let img=el('img');img.alt='App icon';img.src=ic.src;badge.replaceChildren(img)}
   media.replaceChildren();media.hidden=!(data.video||data.graphic)
   if(data.video){
    let v=el('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.muted=true;v.src=data.video.src
    if(data.graphic)v.poster=data.graphic.src
    else if(data.video.poster)v.poster=data.video.poster
    v.onerror=()=>{note.textContent='Playback unavailable. Try H.264 MP4.';tray.open=true}
    media.style.aspectRatio=play?'16/9':data.video.w+'/'+data.video.h
    v.setAttribute('aria-label','App preview');media.append(v)
    media.classList.toggle('wide',play||data.video.w>data.video.h)
   }else if(data.graphic){
    let g=el('img');g.src=data.graphic.src;g.alt='Feature graphic';media.style.aspectRatio='1024/500';media.classList.add('wide');media.append(g)
   }
   summary.textContent=(Object.keys(data).length?'▸  Media · '+Object.keys(data).length:'＋  Video & artwork')
  }
  root._market=paint
  async function put(k,file){
   try{await db(scope+k,file);cache.delete(scope+k)}catch{cache.set(scope+k,file);note.textContent='Temporary preview only · browser storage unavailable'}
  }
  async function read(k,f,save){
   if(dead||!f)return
   let box=boxes[k],movie=k==='video',src=url(f),a=el(movie?'video':'img'),ticket=++box.version
   try{
    await new Promise((ok,no)=>{if(movie){a.preload='metadata';a.onloadedmetadata=ok}else a.onload=ok;a.onerror=no;a.src=src})
    if(dead||ticket!==box.version)return
    let w=a.videoWidth||a.naturalWidth,h=a.videoHeight||a.naturalHeight,issues=[]
    if(movie){
     if(!play){
      if(a.duration<15||a.duration>30)issues.push('15–30 s')
      if(f.size>500000000)issues.push('≤ 500 MB')
      if([Math.min(w,h),Math.max(w,h)].join('x')!==(tablet?'1200x1600':'886x1920'))issues.push(tablet?'1200 × 1600':'886 × 1920')
      if(!/\.(mp4|mov|m4v)$/i.test(f.name))issues.push('MP4, MOV or M4V')
     }
    }else{
     if(!valid(k,w,h))issues.push(specs[k][1])
     if(!['graphic','search'].includes(k)&&f.type!=='image/png')issues.push('PNG')
     if(k==='icon'&&f.size>1048576)issues.push('≤ 1 MB')
     if(k==='graphic'&&f.type==='image/png'&&new Uint8Array(await f.slice(25,26).arrayBuffer())[0]!==2)issues.push('24-bit RGB PNG')
    }
    data[k]={src,w,h}
    if(movie&&!play&&a.duration>0){
     a.onseeked=()=>{
      if(dead||ticket!==box.version)return
      try{
       let c=el('canvas');c.width=Math.min(w,640);c.height=Math.round(c.width*h/w)
       c.getContext('2d').drawImage(a,0,0,c.width,c.height)
       data.video.poster=c.toDataURL('image/jpeg',.88)
       let player=media.querySelector('video');if(player)player.poster=data.video.poster
      }catch{}
     }
     a.currentTime=Math.min(5,a.duration*.5)
    }
    box.thumb.replaceChildren(a);box.del.hidden=false
    box.info.textContent=w+' × '+h+(movie?' · '+a.duration.toFixed(1)+' s':'')+(issues.length?' ⚠ '+issues.join(' · '):'')
    box.info.classList.toggle('warn',!!issues.length);paint()
    if(movie||k==='graphic')strip.scrollLeft=0
    if(save)await put(k,f)
   }catch{note.textContent='Cannot decode '+f.name+' in this browser. Try '+(movie?'H.264 MP4.':'PNG or JPG.')}
  }
  for(let k of slots){
   let movie=k==='video',[label,hint]=movie?['Preview video',play?'Local test · publish via YouTube':(tablet?'1200 × 1600':'886 × 1920')+' ↻ · 15–30 s · ≤ 500 MB']:specs[k]
   let item=el('div','mediaSlot'),pick=el('label'),input=el('input'),thumb=el('span','mediaThumb',movie?'▷':'＋'),info=el('small','',hint)
   input.type='file';input.accept=movie?'video/mp4,video/quicktime,video/x-m4v,.mov,.m4v':(['graphic','search'].includes(k)?'image/jpeg,image/png':'image/png')
   input.setAttribute('aria-label',label);input.onchange=()=>{read(k,input.files[0],true);input.value=''}
   let del=button('Remove '+label,()=>{boxes[k].version++;delete data[k];thumb.textContent=movie?'▷':'＋';info.textContent=hint;info.classList.remove('warn');del.hidden=true;paint();put(k,null)})
   del.textContent='×';del.hidden=true;pick.append(input,thumb,el('strong','',label),info);item.append(pick,del);grid.append(item)
   boxes[k]={thumb,del,info,version:0}
   let id=scope+k
   if(cache.has(id))read(k,cache.get(id))
   else if(typeof indexedDB!=='undefined')db(id).then(f=>{if(!boxes[k].version)read(k,f)}).catch(()=>{})
  }
  note.textContent=play?'Local only · Play Console uses a YouTube URL.':'Local only · Universal fills missing artwork. Size checks only. Try H.264 MP4.'
 }
 async function fork(from){
  const key='project-'+Date.now()+'-'+Math.random().toString(36).slice(2)
  if(typeof indexedDB==='undefined')return key
  await Promise.all(['0/video','0/header','0/search','0/universal','0/iosIcon','1/video','1/graphic','1/icon'].map(async suffix=>{
   let src=from+'/'+suffix
   const file=cache.has(src)?cache.get(src):await db(src)
   if(file)await db(key+'/'+suffix,file)
  }))
  return key
 }
 return {mount,valid,fork}
})()
