
$('#subdemo').oninput=e=>{current().subtitle=e.target.value;refresh()}
$('#demoInk').onclick=()=>{
 const a=current()
 Ink.open({word:a.title.trim().split(/\s+/)[0]||'Aa',style:false,value:a.marker,remove:!!a.emphasis,commit:color=>{
 a.emphasis=!!color;if(color)a.marker=color;refresh();track()
 }})
}
$('#accentDemo').onclick=()=>{current().emphasis=!current().emphasis;refresh();track()}
$('.lab').insertAdjacentHTML('beforebegin','<div class="scenario"><button>Design</button><button>Localize</button><button>Scale × 15</button></div><div id="scenarioView" hidden></div>')
const scenarioView=$('#scenarioView')
function scenario(i){
 mark('.scenario',i)
 $('.lab').hidden=!!i;$('.flowBar').hidden=!!i;scenarioView.hidden=!i
 if(!i)return
 const batch=i===2
 scenarioView.innerHTML='<h3>'+(batch?'One cover for each audience':'One layout in three languages')+'</h3><div class="showGrid '+(batch?'batch':'local')+'"></div><p></p><button class="btn small black">'+(batch?'Edit Howmch':'Edit this set')+' ↗</button>'
 let grid=scenarioView.querySelector('.showGrid')
 let translations=[
 ['Find your next escape','Pronađi novi odmor','Finde dein Reiseziel'],['Build better habits','Izgradi bolje navike','Bessere Routinen'],['Know where it goes','Prati troškove','Ausgaben im Blick'],['Capture your dreams','Zabilježi snove','Träume festhalten'],['Read a little more','Čitaj malo više','Mehr lesen'],['Will it fit?','Da li će stati?','Passt es?'],['Take the long way','Kreni dužim putem','Nimm den langen Weg'],['Scan a receipt','Skeniraj račun','Beleg scannen'],['Know your stock','Prati zalihe','Bestand im Blick']]
 if(batch){
 scenarioView.querySelector('h3').textContent='Howmch · 15 store pages'
 campaign.forEach(([name,title],j)=>{
 let el=shot(7,0,true),b=document.createElement('button')
 styleShot(el,campaignStyle(j),7)
 b.append(el,name);b.style.setProperty('--delay',j*16+'ms');grid.append(b)
 b.onclick=()=>{all('.showGrid button').forEach(x=>x.setAttribute('aria-pressed',x===b));scenarioView.querySelector('p').textContent='15 × 5 = 75 PNGs · '+name+'/App-Store/en-US/01.png';L5.campaign(j)}
 });grid.firstChild.click()
 }else miniMatrix(grid,translations)
}
all('.scenario button').forEach((b,i)=>b.onclick=()=>scenario(i));scenario(0)
$('#examples').insertAdjacentHTML('beforebegin','<section id="lookbook" class="section wrap"><div class="eye">Template library</div><h2>Five screens. <em>One story.</em></h2><a class="guideLink" href="../guides/screenshot-examples.html">Explore the design of each set →</a></section>')
function shelf(n,tease=false){
 let block=document.createElement('article');$('#lookbook').append(block)
 block.innerHTML='<div class="row between"><h3>'+packs[n][1]+'</h3><button class="btn small">Use this set ↗</button></div><div class="five"></div>'
 let gallery=block.lastChild;block.dataset.pack=n
 const fill=()=>{gallery.classList.add('filled');for(let j=0;j<5;j++){
 let b=document.createElement('button');b.append(shot(n,j,true));b.setAttribute('aria-label','Edit '+packs[n][1]+' screen '+(j+1));b.onclick=()=>{scenario(0);choose(n);sel=j;refresh();go()};gallery.append(b)
 }}
 block.querySelector('button').onclick=()=>gallery.firstChild?.click()
 if(tease){fill();block.className='tease';block.firstChild.remove();gallery.inert=true;block.insertAdjacentHTML('beforeend','<a class="btn black" href="../studio/index.html?directions=1">Explore '+new Set(directions.map(x=>x[0])).size+' styles ↗</a>')}
 else if(n!==7&&'IntersectionObserver' in window){let io=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){io.disconnect();fill()}},{rootMargin:'450px'});io.observe(block)}
 else fill()
}
;[9,10,11,12,13,14,3,1,7,8,5].forEach(n=>shelf(n));shelf(6,true)
$('.chooser').insertAdjacentHTML('afterend','<button id="repeatDemo">↻ Replay edit</button>')
let demoTimers=[]
function stopTour(e){if(e?.target?.closest?.('.atlasFinal'))return;$('.fan').classList.remove('vFinish','vStack');demoTimers.forEach(clearTimeout);demoTimers=[]}
function tour(reduced=calm.matches){
 stopTour()
 all('.editSteps button').forEach(b=>b.setAttribute('aria-pressed','false'))
 let card=all('.tile .shot')[2],data=reset(heroPack,2)
 styleShot(card,data,heroPack);card._presentation={...data}
 function step(props){Object.assign(data,props);styleShot(card,data,heroPack);card._presentation={...data}}
 if(reduced)return step({emphasis:true,font:'Georgia',subtitle:heroSubtitle()})
 ;[{emphasis:true},{font:'Georgia'},{subtitle:heroSubtitle()}].forEach((v,i)=>demoTimers.push(setTimeout(()=>step(v),700+i*880)));if(heroPack===7)demoTimers.push(setTimeout(()=>$('.fan').classList.add('vStack'),3000),setTimeout(()=>$('.fan').classList.add('vFinish'),3900),setTimeout(()=>$('.fan').classList.remove('vFinish','vStack'),6800))
}
$('#repeatDemo').onclick=()=>{pin(2);tour()}
for(let event of ['pointerdown','focusin','pointermove'])$('.fan').addEventListener(event,stopTour)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()})
for(let k of ['pointerdown','keydown','input','wheel'])document.addEventListener(k,stopTour,{capture:true,passive:true})

