// Stable display positions leave deliberate gaps in comparison strips.
function positionsFor(set){
 let last=-1
 return set.shots.map((_,i)=>last=Math.max(last+1,set.positions?.[i]??0))
}
function removeSlot(i){
 d.positions=positionsFor(d);d.positions.splice(i,1);d.shots.splice(i,1)
}
function recommendFirst(){
 if(!d.shots.length)return
 let box=$("#quickLooks")
 if(!box){box=document.createElement('div');box.id='quickLooks';$('#kits').prepend(box)}
 box.replaceChildren()
 for(let n of [6,10,0]){
 let id=directionStart+n,a=copy(view(d.shots[0])),b=document.createElement('button')
 arrange(a,id,0);b.innerHTML='<canvas></canvas>'+['Bold','Soft','Clean'][[6,10,0].indexOf(n)]
 b.title='Preview '+themes[id][0];b.onclick=e=>{e.stopPropagation();tryKit(id,false)}
 box.append(b);render(b.firstChild,a,{...d,slot:0,lang:p.lang},3)
 }
}
function boundsOf(cv,key){
 const h=cv.hits?.find(t=>t.key===key)
 if(!h)return
 const pts=[0,1,2,3].map(i=>new DOMPoint(h.x+(i%2)*h.width,h.y+(i>>1)*h.height).matrixTransform(h.matrix))
 return {x:Math.min(...pts.map(p=>p.x)),r:Math.max(...pts.map(p=>p.x)),y:Math.min(...pts.map(p=>p.y)),b:Math.max(...pts.map(p=>p.y))}
}
function clash(cv){
 let f=boundsOf(cv,'frame')
 if(f)for(let k of ['title','subtitle']){
 let t=boundsOf(cv,k)
 if(t&&Math.min(f.r,t.r)>Math.max(f.x,t.x)&&Math.min(f.b,t.b)>Math.max(f.y,t.y)+1)return Math.max(t.y,f.y)
 }
}
async function localeProof(el,v,i,c){
 let cv=el.querySelector('canvas'),input=el.querySelector('[data-property=localSize]'),tag=el.querySelector('.onlyLocal')
 if(!tag){tag=document.createElement('small');tag.className='onlyLocal';input.after(tag)}
 tag.textContent=input.value?'Only '+c.split('-')[0].toUpperCase():''
 await render(cv,{...v,titleRuns:el._marked||v.titleRuns,img:el._image||v.img},{...d,slot:i,lang:c},4)
 let y=clash(cv)
 cv.title=y!=null?'Text overlaps device · Compare fit':''
 if(y!=null){V5.clashMark(cv);let ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,y-3,cv.width,6);ctx.fillStyle='#dd3322';ctx.fillRect(0,y-2,cv.width,4)}
}
function syncLegend(){
 let rows=p.lists.filter(q=>l.sourceKey&&q.parentKey===l.sourceKey)
 dlg.insertAdjacentHTML('beforeend','<details open class="syncKey"><summary>↗ Linked　✎ Different　·　Cover titles and translations stay local</summary>'+rows.map(q=>'<p><b>'+esc(q.name)+'</b> '+d.shots.map((a,i)=>{let v=q.sets[p.os].shots[i];return '<span>'+ (i+1)+'　'+['title','img','theme'].map((k,j)=>(v&&a[k]===v[k]?'↗':'✎')+['Title','Image','Style'][j]).join(' ')+'</span>'}).join('')+'</p>').join('')+'</details>')
}
function markIssue(issues){
 requestAnimationFrame(()=>{
 let cv=$('.selected canvas');if(!cv)return
 cv.focus({preventScroll:true});cv.scrollIntoView({block:'center',inline:'center'})
 let el=document.createElement('span');el.className='issueSpot';el.textContent='⚠ '+issues.join(' · ');cv.parentNode.append(el)
 function place(){
 let b=boundsOf(cv,/title|font|text|subtitle/i.test(el.textContent)?(/subtitle/i.test(el.textContent)?'subtitle':'title'):'frame')
 if(b)Object.assign(el.style,{left:b.x/cv.width*100+'%',top:b.y/cv.height*100+'%',width:(b.r-b.x)/cv.width*100+'%',height:(b.b-b.y)/cv.height*100+'%'})
 }
 place();setTimeout(place,350);setTimeout(()=>el.remove(),5000)
 })
}
function animateLocale(lang){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 nodes('.shot canvas').forEach((cv,i)=>{
 let a=d.shots[i],u=view(a),v=view(a,lang)
 for(let key of ['title','subtitle','frame']){
 let k=key==='frame'?'img':key,b=boundsOf(cv,key)
 if(!b||v[k]===u[k])continue
 let clip=cv.cloneNode(false);clip.getContext('2d').drawImage(cv,0,0)
 let rect=cv.getBoundingClientRect()
 clip.style.cssText='pointer-events:none;position:fixed;z-index:5;left:'+rect.x+'px;top:'+rect.y+'px;width:'+rect.width+'px;height:'+rect.height+'px;clip-path:inset('+b.y/cv.height*100+'% '+(100-b.r/cv.width*100)+'% '+(100-b.b/cv.height*100)+'% '+b.x/cv.width*100+'%)'
 document.body.append(clip);clip.animate([{opacity:1},{opacity:0}],180).onfinish=()=>clip.remove()
 }
 })
}
document.addEventListener('click',e=>{
 let blank=e.target.matches('#space,#strip')
 document.body.classList.toggle('wholeSet',blank)
 if(blank&&d.shots.length)requestAnimationFrame(()=>actionsBar(fx('atlas','Canvas')+fx('matrix','Languages')+fx('compare','Variants')+fx('pages','Listings')))
},true)
function raiseText(){
 let area=$('.editing:focus')
 if(area){area.style.translate='';let dy=area.getBoundingClientRect().bottom-(window.visualViewport?.height||innerHeight)-(window.visualViewport?.offsetTop||0)+18;if(dy>0)area.style.translate='0 -'+dy+'px'}
}
window.visualViewport?.addEventListener('resize',raiseText)
document.addEventListener('focusin',e=>{if(e.target.matches('.editing'))requestAnimationFrame(raiseText)})


if(window.top!==window&&location.search.includes('sample=1')&&location.search.includes('qa=1'))window.studioReview=async(report,resize,transfer,show)=>{
 if(db)throw Error('Temporary workspace required')
 await ready
 let pause=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))),rect=q=>$(q).getBoundingClientRect(),cv=document.createElement('canvas'),original=file,blob
 if(!takeLanding(transfer.data))throw Error('Transfer failed')
 try{
 file=b=>blob=b
 await download(false,['Current listing',p.lang,p.os])
 if(!blob)throw Error(dlg.textContent)
 let entries=fflate.unzipSync(new Uint8Array(await blob.arrayBuffer())),names=Object.keys(entries)
 report(280,names.length===5&&names.every((x,i)=>x.includes('/0'+(i+1)+'-')&&entries[x][0]===137&&transfer.cards[i].includes(d.shots[i].title)),names.map(v=>v.split('/').pop().slice(0,2)).join(' → ')+' · '+Math.round(blob.size/1024)+' KB')
 dlg.close()
 let src=document.createElement('canvas');src.width=500;src.height=1050
 let g=src.getContext('2d');g.fillStyle='white';g.fillRect(0,0,500,1050);g.fillStyle='#ff00ff';g.beginPath();g.arc(250,520,162,0,7);g.fill()
 Object.assign(s,{img:src.toDataURL(),layout:'Full device',fit:'Contain',angle:0,composition:null,scene:0,scale:90,title:'Circle',subtitle:'',effect:'Solid',color:'#ededed',theme:5})
 paint();await pause()
 function circleSize(c){
 let {width:w,height:h}=c,px=c.getContext('2d').getImageData(0,0,w,h).data,L=w,R=0,T=h,B=0
 for(let n=0;n<px.length;n+=4)if(px[n]>240&&px[n+1]<20&&px[n+2]>240){let x=n/4%w,y=Math.floor(n/4/w);L=Math.min(L,x);R=Math.max(R,x);T=Math.min(T,y);B=Math.max(B,y)}
 return [R-L+1,B-T+1]
 }
 let live=$('.selected canvas');await render(live,view(s),{...d,slot:0},true);tool('frame');await pause()
 let grip=$('.handles .se'),ratio=()=>{let r=rect('.handles');return r.width/r.height},before=ratio(),oldScale=s.scale,r=grip.getBoundingClientRect()
 const send=(el,name,x,y)=>el.dispatchEvent(new PointerEvent('pointer'+name,{pointerId:34,bubbles:true,clientX:x,clientY:y}))
 send(grip,'down',r.x,r.y);send(strip,'move',r.x+18,r.y+28);send(strip,'up',r.x+18,r.y+28);await pause()
 report(74,Math.abs(before-ratio())<.003&&s.scale!==oldScale,'Corner drag · '+oldScale+' → '+s.scale+'% · '+ratio().toFixed(3))
 let handlesVisible=!!$(".handles");await download(true,['Selected screen',p.lang,p.os]);dlg.close()
 let bitmap=await createImageBitmap(blob);cv.width=bitmap.width;cv.height=bitmap.height;cv.getContext('2d').drawImage(bitmap,0,0)
 let a=circleSize(live),b=circleSize(cv)
 report(277,[a,b].every(([w,h])=>w>12&&Math.abs(w-h)<3),a.join('×')+' → '+b.join('×'))
 let clean=document.createElement('canvas');await render(clean,view(s),{...d,lang:p.lang,slot:0})
 report(278,cv.toDataURL()===clean.toDataURL()&&handlesVisible,'PNG equals clean renderer with editor handles active')
 for(let n of [1,2]){
 let item=copy(s);applyLook(item,n);item.angle=-30;await render(cv,item,d,4);let url=cv.toDataURL();item.angle=30;await render(cv,item,d,4)
 if(!fixedPhoto(item,d)||url!==cv.toDataURL())throw Error('Hand scene shifted')
 }
 report(136,true,'Both hand scenes locked at ±30°')
 }finally{file=original}
 Atlas.sample();await pause()
 let heads=nodes('.atDesign')
 report(265,heads.length===4&&rect('.atDesign').left>0&&heads.at(-1).getBoundingClientRect().right<=1440,'1440 · '+heads.length+' variants')
 await resize(768,1024)
 report(263,nodes('.atRow').length>=2&&nodes('.atRow')[1].getBoundingClientRect().top<1024&&!!$('[data-act=menu]'),'768 · language rows + library toggle')
 await resize(720,480)
 report(270,nodes('.atLabel').every(b=>b.scrollWidth<=b.clientWidth+2),'200% equivalent · 720 CSS px')
 report(269,!!$('.atCurrent')&&!!$('.atCaption')&&!!$('[data-a=issues]'),'Selection check, captions and review control')
 $('[data-a=close]').click();await resize(390);await pause()
 await act('preview');await pause()
 let shots=nodes('.store-shot'),width=rect('.store-shots').right-shots[1].getBoundingClientRect().left,w=rect('.store-shot').width
 report(198,width>0&&width<w,'Next card · '+Math.round(width)+' px of '+Math.round(w))
 report(261,width>0&&w>160&&width<w,'390 · store preview '+Math.round(w)+' px')
 dlg.close()
 report(268,['.cut','.last'].every(q=>rect(q).width>=44&&rect(q).height>=44),'Add / remove · '+Math.round(rect('.cut').width)+' × '+Math.round(rect('.cut').height))
 await resize(320,640);visualRail();await pause()
 report(262,['#lensClose','#lensDo'].every(q=>rect(q).left>=0&&rect(q).right<=321)&&document.documentElement.scrollWidth<=320,'320 · close & apply')
 $('#lensClose').click();await resize(1024,800);select(0);strip.scrollLeft=0;visualRail();await pause()
 report(264,rect('.selected .poster').right<=rect('#visualRail').left,'1024 · device rail')
 $('#lensClose').click()
 report(267,!!$('.seeKit')&&!!$('.kit')&&$('.kit').tabIndex===0&&$('.seeKit').tabIndex===0,'Template focus and touch preview')
 await resize(390,360);tool('text','title');await pause();raiseText()
 report(266,!!$('.editing')&&rect('.editing').bottom<=360&&rect('.editing').top>=0,'Keyboard simulation · 360 px available')
 hideBar();await resize(1440);localGrid()
 let sizeBox=$('[data-property=localSize][aria-label*="de-DE"]');sizeBox.value='60';sizeBox.dispatchEvent(new Event('input'))
 report(167,sizeBox.nextElementSibling.textContent==='Only DE','Locale size chip · '+sizeBox.nextElementSibling.textContent);dlg.close()
 showDirections();let logo=nodes('dialog img').find(v=>v.hasAttribute('width'));report(275,!!logo&&logo.width>0&&logo.height>0,'Reserved reference icon dimensions');dlg.close()
 await pause();animateLocale('de-DE')
 report(273,document.getAnimations().some(a=>a.effect.getTiming().duration===180&&a.effect.target.matches('canvas')),'180 ms · changed layers only')
 await resize(1024);index=1;zoom=1.3;paint();await pause();strip.scrollLeft=45;let left=strip.scrollLeft,old=s.title
 await act('preview');dlg.close();checkpoint();edit(s,'title','One edit');refresh(false);await pause()
 report(274,!$('.selected .poster').getAnimations().length,'Typing · no poster replay')
 await act('undo');await pause()
 report(279,index===1&&zoom===1.3&&s.title===old&&document.activeElement===$('.selected canvas')&&Math.abs(left-strip.scrollLeft)<2,'Preview / edit / undo · '+index+' · '+zoom+' · '+left+' → '+strip.scrollLeft)
 await resize(1440);let issues=[]
 for(let n=0;n<50;n++){
 for(let i=0;i<5;i++){
 let a=copy(view(d.shots[i]));arrange(a,directionStart+n,i)
 await render(cv,a,{...d,lang:p.lang,slot:i},4);show(cv,directions[n][0]+' / '+(i+1));if(clash(cv)!=null)issues.push(n+'.'+i)
 }
 if(n%5===0)await pause()
 }
 report(276,!issues.length,'250 layouts · '+issues.length+' collisions '+issues.slice(0,20).join(' '))
 Atlas.open(true)
}

