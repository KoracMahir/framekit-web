const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
all('.launch').forEach(a=>a.href='../studio/index.html')
all('.brand').forEach(a=>a.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#171c1b"/><path d="M7 24V8h18M13 24V14h11" fill="none" stroke="#fff" stroke-width="3.3" stroke-linecap="butt"/><path fill="#ff6536" d="M18 18h6v6h-6z"/></svg>FrameKit')
function menu(open){$('#nav').classList.toggle('open',open);$('.menu').setAttribute('aria-expanded',open)
 $('.menu').setAttribute('aria-label',open?'Close menu':'Menu')
 if(open)$('#nav a')?.focus()}
$('.menu').onclick=()=>menu(!$('#nav').classList.contains('open'));$('#nav').onclick=e=>{
 const target=e.target.closest('a')
 menu(false)
 if(target?.hash){
   const section=document.getElementById(target.hash.slice(1))
   if(section){section.tabIndex=-1;section.focus({preventScroll:true})}
 }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('#nav').classList.contains('open')){menu(false);$('.menu').focus()}})
const pics=['media/0.webp','media/5.webp','media/13.webp','media/11.webp','media/vvellum-reading-tracker0.webp','media/vvellum-reading-tracker1.webp']
const packs=[
['Travel','Field Notes','travel',['Find your next escape','Plan your trip','Save your places']],
['Habits','StreakScape','fitness',['Build better habits','Keep the streak','See your progress'],['media/st0.webp','media/st1.webp','media/st2.webp']],
['Finance','Ledger','cash',['Know where it goes','Track your spending','Save more each month']],
['Sleep','DreamThread','dream',['Capture your dreams','Keep a journal','Explore the meaning'],['media/d0.webp','media/d1.webp','media/d2.webp']],
['Books','Vellum','books',['Read a little more','Find your next book','Build a library']],
['Interiors','RoomFit','room',['Will it fit?','Choose a size','See it at home'],['media/vroomfit0.webp','media/vroomfit3.webp','media/p01.webp','media/vroomfit4.webp']],
['Outdoors','Trailhead','alpine',['Take the long way','Pick a trail','Find a view']]]
packs.forEach((p,i)=>p[3].push(...[['Map every stop','Take it offline'],['Plan tomorrow','Review the week'],['Set a budget','Reach your goal'],['Find a pattern','Revisit a dream'],['Track your pace','Share a favorite'],['Size your wall art','Save your room'],['Check the climb','Save your route']][i]))
packs.push(['Currency','Howmch','how',['Scan a receipt','Point at a price','Which dollar is it?','Pick a currency','Go offline']],['Stock','Koliko','inventory',['Know your stock','Weigh a bottle','Check the result','Review every item','Share a report'],['k04','k15','k10','k04','k09'].map(x=>'../studio/brands/'+x+'.png')])
packs[7][4]=[null,'../studio/brands/shirt.jpg','media/price.webp','media/units.webp','media/offline.webp']
packs[3][4].push('../studio/brands/d3.jpg')
packs.push(
 ['Islands','Riva','riva',['Find a cove','Explore Oia','Drive the coast','Plan each day','Save places']],
 ['Recipes','Zest','zest',['Pasta in 20','Stack it high','Make it fresh','Plan meals','Shop the list']],
 ['Sneakers','Kicklab','kicklab',['Run in red','Meet Alloy','Hit the trail','Next drops','Your picks']]
)
packs.push(
 ['Budget','Tally','tally',['Your balance','See spending','Set a limit','Save for a trip','Review June']],
 ['Sleep log','Luma','luma',['Last night','Spot patterns','Wind down','Play soft rain','Log a mood']],
 ['Running','Stride','stride',['Map your run','Check splits','Plan a week','See distance','Reach 24 km']]
)
const signatures={
 12:[['#075846','#ffffff'],['#b7ef94','#123429'],['#dbf7cc','#113329'],['#142d29','#c7fd9d'],['#89e3bc','#123429']],
 13:[['#222047','#fffaff'],['#b9b1ff','#231c44'],['#393472','#ffffff'],['#fad8ef','#281547'],['#1f1647','#dbd7ff']],
 14:[['#d4ff58','#112823'],['#1c3f36','#d3ff77'],['#fd9c77','#142323'],['#112723','#ffffff'],['#b9f3d4','#112723']],
 9:[['#0755dc','#ffffff'],['#bce7ff','#082873'],['#1047bc','#ffffff'],['#86e5dc','#102e50'],['#ffdc78','#10254a']],
 10:[['#ffd66c','#562716'],['#ffbfa8','#541e08'],['#e0ed90','#223610'],['#ffe8ac','#582315'],['#ac2914','#fff5da']],
 11:[['#17171c','#e0fc3e'],['#c7b6ff','#111125'],['#ddff36','#191920'],['#3025b7','#ffffff'],['#17171c','#e0fc3e']]
}
packs[9][4]=['media/demo9-0.webp', 'media/demo9-1.webp', 'media/demo9-2.webp', 'media/demo9-3.webp', 'media/demo9-4.webp']
packs[10][4]=['media/demo10-0.webp', 'media/demo10-1.webp', 'media/demo10-2.webp', 'media/demo10-3.webp', 'media/demo10-4.webp']
packs[11][4]=['media/demo11-0.webp', 'media/demo11-1.webp', 'media/demo11-2.webp', 'media/demo11-3.webp', 'media/demo11-4.webp']
packs[12][4]=['media/demo12-0.webp', 'media/demo12-1.webp', 'media/demo12-2.webp', 'media/demo12-3.webp', 'media/demo12-4.webp']
packs[13][4]=['media/demo13-0.webp', 'media/demo13-1.webp', 'media/demo13-2.webp', 'media/demo13-3.webp', 'media/demo13-4.webp']
packs[14][4]=['media/demo14-0.webp', 'media/demo14-1.webp', 'media/demo14-2.webp', 'media/demo14-3.webp', 'media/demo14-4.webp']
const palette=[['Original','',''],['Ink','#152626','#fff'],['Peach','#ffb798','#251a16'],['Lilac','#c7b8ff','#1e1635'],['Lime','#d8fa52','#121d15'],['Ocean','#1a63dc','#fff']]
let set=0,sel=0,tone=0,store=0
const reset=(s,i)=>({title:packs[s][3][i],color:0,angle:[0,-7,7,-4,0][i]})
const edits=packs.map((p,s)=>[0,1,2,3,4].map(i=>reset(s,i)))
function app(s,i){
 if(packs[s][4]?.[i]&&!(s===8&&i===3))return '<img alt="" src="'+packs[s][4][i]+'">'
 if(i>=3){
 const pair=[['Stops','Offline guide'],['Tomorrow','Weekly progress'],['Budget','Savings'],['Patterns','My journal'],['Reading pace','Friends'],['My room','Selections'],['Elevation','Saved trails'],['Currency','Offline'],['Inventory','Reports']][s]
 return '<span class="vDetail"><small>9:41　　● ▰</small><b>'+pair[i-3]+'</b><strong>'+[['4 stops','12 places'],['5 tasks','86%'],['$1240','$325'],['7 nights','23 entries'],['21 pages','12 readers'],['18 m²','4 items'],['856 m','8 trails'],['BAM','USD'],['32 items','4 reports']][s][i-3]+'</strong><span class="vBars">'+[34,58,39,71,63,94,80].map((h,j)=>'<i style="height:'+(i===3?h:110-h)+'%"></i>').join('')+'</span>'+['Today','Yesterday','This week'].map((x,n)=>'<small>'+x+'　　'+(i*3-n)+'</small>').join('')+'</span>'
 }
 if(s===7)return i===1?'<img alt="" src="../studio/brands/shirt.jpg">':'<span class="ui currency">9:41<br><b>howmch</b><strong>'+['Receipt','Scan','CA$ · CAD','Currency','Offline'][i]+'</strong><span>'+['179.00 KM','','$40.00','BAM','€25.00'][i]+'</span>↓<span>'+['$98.16','','$27.88','USD','48.90 KM'][i]+'</span></span>'
 if(s!==8)i=i%3
 const p=packs[s],book=s===4,trail=s===6
 if(p[4])return '<img alt="" src="'+p[4][i]+'">'
 let start='<span class="ui"><span class="status"><span>9:41</span><span>● ▰</span></span>'
 if(s===2)return start+['Total balance','This month','Savings'][i]+'<span class="balance">'+['$12,480','$1,352','$8,626'][i]+'</span><svg viewBox="0 0 100 60" class="chart"><path d="M0 52 11 42 20 45 32 24 43 33 56 15 67 21 77 7 88 11 99 1"/></svg>Activity<span class="money">↗ &nbsp; Coffee &nbsp; &nbsp; $4.50</span><span class="money">↙ &nbsp; Salary &nbsp; $3,100</span><span class="money">↗ &nbsp; Train &nbsp; &nbsp; $17.50</span></span>'
 return start+'<strong>'+(book?['Reading','Book club','Library']:trail?['Explore','Trails','Nearby']:['Discover','Itinerary','Saved'])[i]+'</strong><img src="'+pics[book?4+i%2:trail?2:i]+'" alt="">'+(book?'My bookshelf':trail?'Lago di Braies':['The Dolomites','Manarola','Lago di Braies'][i])+'<small>'+(book?'18 books this year':'Italy  ·  ★ 4.9')+'</small><span class="pair"><img alt="" src="'+pics[book?5:1]+'"><img alt="" src="'+pics[book?4:3]+'"></span>For you</span>'
}
function shot(s,i,hero=false){
 const data=hero?reset(s,i):edits[s][i],el=document.createElement('span')
 el.dataset.slot=i;el.className='shot '+packs[s][2]
 el.innerHTML='<span class="headline"></span><span class="phone"><span class="display">'+app(s,i)+'</span></span>'
 styleShot(el,data,s);el.style.setProperty('--face',data.font||'DM')
 return el
}
function styleShot(el,d,s){
 const head=el.firstChild
 head.replaceChildren()
 let body=document.createElement('span');head.append(body)
 let first=d.title.match(/^\s*\S+/)?.[0]||''
 if(d.emphasis){let m=document.createElement('mark');m.textContent=first;Ink.paint(m,d.marker);body.append(m,d.title.slice(first.length))}else body.textContent=d.title
 if(d.subtitle){let sub=document.createElement('small');sub.textContent=d.subtitle;body.append(sub)}
 head.style.fontFamily=d.font||({10:'Georgia',11:'Tall'}[s]||'')
 head.style.textAlign=d.align||'center'
 head.style.justifyContent=d.align==='left'?'flex-start':d.align==='right'?'flex-end':'center'
 el.lastChild.style.scale=d.scale||1
 head.style.fontSize=''
 const size=d.title.length>25?9:d.title.length>21?11:d.title.length>17?13.3:15
 head.style.fontSize=((d.size||size)*(d.subtitle?0.78:1)*(s===1&&!d.font?1.37:s===11&&!d.font?1.22:s===10?0.93:1))+'cqw'
 if(s===5&&d.title==='Will it fit?')head.style.top='2%'
 else head.style.top=''
 el.style.setProperty('--tilt',d.angle+'deg')
 el.classList.toggle("patterned",!d.color&&!!signatures[s])
 const [bg,fg]=signatures[s]?.[el.dataset.slot]||['','']
 el.style.setProperty('--bg',palette[d.color][1]||bg);el.style.setProperty('--fg',palette[d.color][2]||fg);el.style.setProperty('--wash',d.color?'transparent':'')
}
function button(parent,label,fn){
 const b=document.createElement('button');b.setAttribute('aria-label',label);b.onclick=fn;$(parent).append(b);return b
}
function tabs(id,arr,fn){arr.forEach((t,i)=>{const b=button(id,t,()=>fn(i));b.textContent=t})}
function mark(id,n){all(id+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
function go(){
 if($('#scenarioView'))scenario(0)
 const board=$('.board'),card=board.children[sel]
 if(board.scrollWidth>board.clientWidth&&card){
  board.scrollLeft=card.offsetLeft-board.firstChild.offsetLeft-(board.clientWidth-card.offsetWidth)/2+8
 }
 $('#studio').scrollIntoView()
}
const heroApps=[9,10,11,12,13,14,3,1,7]
let heroPack=heroApps[0]
const order=Array(5).fill(heroPack)
const heroSubtitle=()=>({9:'Your island guide',10:'From pan to plate',11:'Built for speed',12:'One month at a time',13:'Your evening routine',14:'Run your route',3:'Rest easy',1:'One rep at a time'}[heroPack]||'Your currency, in seconds')
let featured=2
function pin(i){
 const previous=featured
 featured=(i+5)%5
 if(previous!==featured&&!matchMedia('(prefers-reduced-motion:reduce)').matches)$('#featureName').animate([{opacity:.3,translate:'0 3px'},{opacity:1,translate:'0 0'}],{duration:300})
 all('.tile').forEach((t,j)=>{
 t.classList.toggle('pinned',featured===j)
 t.setAttribute('aria-pressed',featured===j);t.style.zIndex=10-Math.abs(j-featured)
 t.style.setProperty('--delta',j-featured)
 })
 window.L5?.pin(featured);$('#featureName').textContent=packs[order[featured]][1]+'  ↗'
 const offset=matchMedia('(max-width:950px)').matches?2-featured:Math.max(-1,Math.min(1,2-featured))
 $('.fan').style.setProperty('--shift',offset)
}
order.forEach((s,i)=>{
 const b=button('.fan','Try '+packs[s][0],()=>{if(i!==featured)pin(i);else{choose(s);sel=i;refresh();go()}})
 b.className='tile';b.style.setProperty('--i',i-2);b.append(shot(s,i,true));b.onfocus=()=>pin(i)
 b.style.setProperty('--rank',Math.abs(i-2))
 let frame
 b.onpointermove=e=>{
 if(e.pointerType!=='mouse'||innerWidth<=950)return
 if(i!==featured)pin(i)
 if(calm.matches||frame)return
 frame=requestAnimationFrame(()=>{frame=0;const box=b.getBoundingClientRect()
 b.style.setProperty('--lean',((e.clientX-box.left)/box.width-.5)*2.6+'deg')})
 }
 b.onpointerleave=()=>{cancelAnimationFrame(frame);frame=0;b.style.removeProperty('--lean')}
 b.onfocus=()=>{if(b.matches(':focus-visible'))pin(i)}
})
const arrows=all('.chooser button')
arrows[0].onclick=()=>L5.move(-1);arrows[2].onclick=()=>L5.move(1);arrows[1].onclick=()=>{choose(order[featured]);sel=featured;refresh();go()}
window.addEventListener('resize',()=>pin(featured));pin(2)
let tx=0,ty=0
$('.fan').addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true})
$('.fan').addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-ty)*1.2)L5.move(-Math.sign(dx))},{passive:true})
const calm=matchMedia('(prefers-reduced-motion:reduce)')
const accent=$('#promise')
const stroke='<svg aria-hidden="true" viewBox="0 0 300 19" preserveAspectRatio="none"><path pathLength="1" d="M3 15 Q130 -3 296 9" /></svg>'
accent.insertAdjacentHTML('beforeend',stroke)
tabs('#sets',packs.map(p=>p[0]),choose)
palette.forEach(([name,color],i)=>{const b=button('#colors',name,()=>{current().color=i;refresh()});b.className='swatch';b.title=name;b.style.background=color||'linear-gradient(135deg,#fed594,#afcffa,#83cc87)'})
function current(){return edits[set][sel]}
function refresh(){
 const d=current();$('#subdemo').value=d.subtitle||'';$('#accentDemo').setAttribute('aria-pressed',!!d.emphasis);mark('#colors',d.color);mark('.board',sel);$('#angle').value=d.angle
 if($('#title').value!==d.title)$('#title').value=d.title
 styleShot(all('.board .shot')[sel],d,set);syncEditor();window.L5?.refresh()
}
function choose(s){
 set=s;sel=0;mark('#sets',s);const active=all('#sets button')[s];if(innerWidth<=1000)$('#sets').scrollTo({left:active.offsetLeft-($('#sets').clientWidth-active.offsetWidth)/2,behavior:calm.matches?'instant':'smooth'});else $('#sets').scrollTop=active.offsetTop-all('#sets button')[0].offsetTop-160;$('#pack').textContent=packs[s][1];$('.board').replaceChildren()
 edits[s].forEach((d,i)=>button('.board','Edit screen '+(i+1),()=>{sel=i;refresh()}).append(shot(s,i)))
 refresh()
}
$('#title').oninput=e=>{current().title=e.target.value;refresh()}
$('#angle').onchange=e=>{current().angle=+e.target.value;refresh()}
$('.reset').onclick=()=>{edits[set][sel]=reset(set,sel);refresh()}
choose(0)
function preview(i){
 store=i;mark('#stores',i);$('.inside')._release?.();$('.inside').classList.toggle('play',!!i);$('.inside b').textContent=packs[set][1];$('.inside .icon').textContent=packs[set][1][0];window.L5?.icon();$('.chip').textContent=i?'Install':'GET';$('.strip').replaceChildren(...edits[set].map((d,n)=>shot(set,n)))
 const root=$('.inside')
 root.closest('dialog').classList.add('listingDialog')
 $('.marketNav').textContent=i?'←     Google Play                      ⋮':'‹    App Store'
 $('.marketTitle small').textContent=packs[set][0]||'App'
 $('.marketStats').innerHTML=i?'<span>★<br>Reviews</span><span>⇩<br>Downloads</span><span>ⓘ<br>Content rating</span>':'<span>AGE<br>—</span><span>CATEGORY<br></span><span>LANGUAGE<br>EN</span>'
 if(!i)$('.marketStats').children[1].append($('.marketTitle small').textContent)
 $('.marketHeading').textContent=i?'Screenshots':'Preview'
 $('.marketAbout').textContent=(i?'About this app  →':'About '+packs[set][1])+' · '+edits[set].map(x=>x.title).join(' · ')
 $('.strip').classList.toggle('android',!!i)
 $('.strip').scrollLeft=0
 Market.mount(root,$('.strip'),i,'landing-'+set)
 all('.marketModes button').forEach((b,n)=>b.onclick=()=>{root.dataset.mode=n?'search':'listing';mark('.marketModes',n);root._market();$('.strip').scrollLeft=0})
}
tabs('#stores',['App Store','Google Play'],preview)
$('#preview').onclick=()=>{preview(store);$('dialog:not(#popup)').showModal()}
$('#close').onclick=()=>$('dialog:not(#popup)').close()
$('dialog:not(#popup)').onclick=e=>{if(e.target===$('dialog:not(#popup)'))$('dialog:not(#popup)').close()}
function syncEditor(){
 const d=current()
 if($('#scopeRead'))$('#scopeRead').textContent='Screen '+(sel+1)+' of 5 · '+packs[set][1];$('#num').textContent='0'+(sel+1);$('#counter').textContent=(sel+1)+' / 5'
 $('#font').value=d.font||'';$('#size').value=d.size|| (d.title.length>17?13.3:15);$('#scale').value=d.scale||1
 mark('.align',['left','center','right'].indexOf(d.align||'center'))
}
all('[data-panel]').forEach((b,i)=>b.onclick=()=>{
 mark('.editorDock',i);$('#panelName').textContent=b.dataset.panel
 all('[data-tool]').forEach(el=>el.hidden=el.dataset.tool!==b.dataset.panel)
})
mark('.editorDock',0)
for(const key of ['font','size','scale'])$('#'+key).oninput=e=>{current()[key]=e.target.value;refresh()}
all('.align button').forEach(b=>b.onclick=()=>{current().align=b.dataset.align||b.textContent.toLowerCase();refresh()})
$('#allColor').onclick=()=>{edits[set].forEach((d,i)=>{d.color=current().color;styleShot(all('.board .shot')[i],d,set)})}
function os(i){store=i;mark('#platform',i);$('.board').classList.toggle('android',!!i);$('.strip').classList.toggle('android',!!i)}
all('#platform button').forEach((b,i)=>b.onclick=()=>os(i));os(0)
all('#stores button').forEach((b,i)=>b.onclick=()=>{os(i);preview(i)})
const providers=['ChatGPT','Claude','Gemini','Grok']
const logos=['media/openai.svg','media/claude-color.svg','media/gemini-color.svg','media/grok.svg','media/google-color.svg']
const logo=i=>'<img width="23" height="23" alt="" src="'+logos[i]+'">'
const briefs=['Plan a weekend in Italy','Build a daily routine','Understand monthly spending','Remember a dream','Read more books','Check furniture sizes','Find a new trail']
const replies=['I’ll start with the main benefit, then show two ways to use it.','I’ve made the first screen a promise. The next four show how to keep it.','Here are five shots with short headlines and a different camera angle for each.','Five frames, one idea per screen. I kept the app front and center.']
const leads=['Plan an Italian escape','Make habits stick','See every dollar','Wake up and write','Make time to read','Try it in your room','Explore new trails']
let provider=0,brief=0,plan=[],chatTimer,connected=-1
providers.forEach((name,i)=>{let b=button('#providers',name,()=>chat(i));b.innerHTML=logo(i)+name})
function chat(i){
 clearTimeout(chatTimer);provider=i;brief=$('#prompt').selectedIndex;mark('#providers',i)
 $('#agent').innerHTML=logo(i)+providers[i]
 $('#connection').textContent=connected===i?'MCP demo active':'Demo'
 $('#ask').textContent='Make five store screenshots for my '+$('#prompt').value.toLowerCase()+'. Focus on “'+briefs[brief]+'”.'
 $('#answer').innerHTML='<span class="dots">● ● ●</span>';$('.film').innerHTML='<span class="vLoad"></span>'.repeat(5);$('#useChat').disabled=true
 plan=[0,1,2,3,4].map(j=>({...reset(brief,j),angle:[[0,-7,7],[-7,0,7],[7,-7,0],[0,7,-7]][i][j%3]}))
 if(i===1||i===3)plan[0].title=leads[brief]
 if(i===2||i===3)plan[1].color=i===2?3:1
 window.L5?.plans();chatTimer=setTimeout(()=>{
 $('.film').replaceChildren();$('#answer').textContent=replies[i];if(!calm.matches)$('#answer').animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:360})
 plan.forEach((d,j)=>{const el=shot(brief,j,true);styleShot(el,d,brief)
 let b=button('.film','Open concept '+(j+1),()=>approvePlan(j));b.append(el,'0'+(j+1));b.style.animationDelay=j*.1+'s'})
 $('#useChat').disabled=false
 },580)
}
function commitPlan(i){edits[brief]=plan.map(d=>({...d}));choose(brief);sel=i;refresh();go()}
$('#useChat').onclick=()=>approvePlan(0)
$('#send').onclick=()=>chat(provider)
$('#prompt').onchange=()=>chat(provider)
chat(0)
const popup=$('#popup'),body=$('#popupBody')
function openBox(title,html){body.innerHTML='<h3>'+title+'</h3>'+html;popup.setAttribute('aria-label',title);if(!popup.open)popup.showModal();queueMicrotask(()=>window.L5?.popup(title))}
$('.exit').onclick=()=>popup.close()
popup.onclick=e=>{if(e.target===popup)popup.close()}
$('#connect').onclick=()=>{
 openBox('Connect FrameKit MCP','<p>MCP requires FrameKit Pro at $9 / month. Subscribe, create a token in Studio settings, then add FrameKit to Cursor, Claude, ChatGPT or another coding bot.</p><div class="grant row">'+logo(provider)+providers[provider]+' ↔ FrameKit</div><p>The bot can capture screens, compose store images, return them in chat, and send you to framekit.us to review the set.</p><a class="btn black" href="../guides/mcp.html">Open MCP setup →</a> <a class="btn" href="../studio/index.html?plan=pro">Subscribe · $9 / month</a>')
}
let yearly=false
all('#cycles button').forEach((b,i)=>b.onclick=()=>{yearly=!!i;mark('#cycles',i);$('#price').textContent=i?'$7':'$9';$('#bill').textContent=(i?'$84 yearly':'Monthly billing')+' · AI plan sold separately'})
mark('#cycles',0)
function auth(){location.assign('../studio/index.html')}
if(document.documentElement?.dataset?.member){
 $('.login').hidden=true
 const cta=$('header .launch')
 if(cta)cta.firstChild.textContent='Open Studio '
}
all('[data-auth]').forEach(b=>b.onclick=()=>auth(false));$('#upgrade').onclick=()=>location.assign('../studio/index.html?plan=pro')
$('#share').onclick=()=>{
 openBox('Unlock five templates','<p>Choose where you’d share this link. This is a simulation.</p><div class="grant">Try FrameKit for your next launch.<br>'+location.origin+'</div><div id="networks"></div>')
 ;['LinkedIn','X','Facebook'].forEach(n=>{button('#networks',n,()=>{
 openBox('Share on '+n+'?','<p>Simulate a single share to preview your bonus.</p><button id="confirm" class="btn black">Simulate share</button>')
 $('#confirm').onclick=()=>{popup.close();$('.perk b').textContent='5 bonus templates unlocked in the demo';$('.perk p').textContent='One-time bonus applied.';$('#share').textContent='View bonus';$('#share').onclick=()=>{openBox('Your bonus templates','<div class="film bonus"></div>');[2,4,1,3,6].forEach((s,k)=>{
 const bonus=[0,1,2,3,4].map(j=>({...reset(s,j),color:[2,1,3,5,4][k],font:['Georgia','DM','Inter','DM','Georgia'][k],angle:[-7,7,0][j%3],scale:.9}))
 const thumb=shot(s,0,true);styleShot(thumb,bonus[0],s)
 button('.bonus',packs[s][0],()=>L5.bonus(s,bonus)).append(thumb)
 })};$('#share').click()}
 }).textContent=n+' ↗'})
}
const stories=[[5,'RoomFit','Lead with the question shoppers ask before buying furniture. Then show how to choose dimensions and a finish.'],[3,'DreamThread','Pair a night sky with a dark interface. Move from recording a dream to reading its interpretation.'],[1,'StreakScape','Make progress the hero with a bright habit tracker, a consistency map and a weekly recap.'],[4,'Vellum','Warm colors and book photography set the tone for a personal reading library.']]
let story=0
function exhibit(n){
 story=(n+stories.length)%stories.length
 const [s,name,desc]=stories[story]
 $('.workArt').replaceChildren(...[0,1,2,3,4].map(i=>shot(s,i,true)))
 $('.story h3').textContent=name;$('.story p').textContent=desc;window.L5?.stories();$('#position').textContent='0'+(story+1)+' / 04'
 $('#tryWork').onclick=()=>{choose(s);go()}
}
$('#prevWork').onclick=()=>exhibit(story-1);$('#nextWork').onclick=()=>exhibit(story+1);exhibit(0)
const projects=['RoomFit|roomfit','LipoDIETA (LipoAPP)|lipodiet','Koliko|koliko','cijene.me|cijene','TaxiView|taxiview','DigitalPlay|digitalplay','seeQRmenu|menuonscan','More Than Lashes|morethanlashes','SD Nail Studio|sdnailstudio','Hena Em|hena-em','Snooker BiH|snooker','Union Jack Club|unionjack','RogosNautica|rogosnautica','LipoDIETA Inventory','mojafirma.me|https://mojafirma.me','StudioLasso maintenance','Vellum|vellum-reading-tracker','Loop Jumper · Code Break','Vokle Word Game','SAP Pair Shopping|sap-pair-shopping','Howmch|https://howmch.app','DreamThread|https://dreamthread.pro','StreakScape|https://streakscape.pro']
projects.forEach(v=>{let [name,slug]=v.split('|'),a=document.createElement('a');a.href=!slug?'https://www.codeloop.ba/our-work':slug.startsWith('https')?slug:'https://www.codeloop.ba/study-case/'+slug;a.textContent=name+' ↗';a.target='_blank';a.rel='noopener';$('#projects').append(a)})
all('#sets button').forEach((b,i)=>b.prepend(shot(i,0,true)))

document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false)})
const entry=document.body.dataset.entry;
if(entry){
 const dest=document.querySelector('#'+entry)
 if(dest){document.documentElement.style.scrollBehavior='auto';dest.scrollIntoView();requestAnimationFrame(()=>document.documentElement.style.scrollBehavior='')}
 if(entry==='login'){
   if(window.top!==window.self && new URLSearchParams(location.search).has('sample')) location.replace('../studio/index.html'+location.search)
   else auth(false)
 }
 if(entry==='sharing')$('#share').click()
 if(entry==='store')window.addEventListener('DOMContentLoaded',()=>$('#preview').click())
}

function campaignStyle(i){return {...edits[7][0],title:campaign[i][1],subtitle:'',color:[0,1,2][i%3]}}

document.addEventListener('focusin',e=>{
 if($('#nav').classList.contains('open')&&!e.target.closest('header'))menu(false)
})
if(document.documentElement.dataset.catalog && window.top===window.self){
 const links=document.createElement('div')
 links.className='projectLinks'
 links.innerHTML='<a href="../hub.html">All views ↗</a><a href="../system/index.html">Design system ↗</a>'
 $('.intro .actions').after(links)
}
fetch('/api/site-config').then(r=>r.ok?r.json():null).then(d=>{
 const line=d?.settings?.landing_tagline
 const intro=document.querySelector('.hero .intro > p')
 if(line&&intro)intro.textContent=line
}).catch(()=>{})
