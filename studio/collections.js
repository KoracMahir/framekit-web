// Four beats per set. The gallery references stable IDs so older documents keep their palettes.
const setsLibrary=[
 ['Field Notes','Travel',17,'HLFR','Find your next escape|Plan each day|Map your route|Save your favourites'],
 ['Night Shift','Finance',10,'HTZF','Know where it goes|Sort every payment|Spot spending patterns|Stay on budget'],
 ['Daylight','Productivity',0,'HFBR','Clear your day|Capture a task|Set priorities|Finish on time'],
 ['Pulse','Fitness',14,'RZHL','Train your way|Build a routine|Track every rep|See your progress'],
 ['Sunday','Wellness',18,'HBFL','Make space for calm|Choose a session|Breathe at your pace|Build a daily habit'],
 ['Orbit','AI tools',20,'HDLF','Turn ideas into drafts|Start with a prompt|Refine every detail|Share the result'],
 ['Showroom','Shopping',22,'DLZF','Find your style|Browse collections|Compare details|Save your picks'],
 ['Playground','Education',13,'LHZR','Speak with confidence|Learn new words|Hear each phrase|Practice every day'],
 ['In Focus','Photography',1,'FHRB','Edit like a pro|Choose a look|Fine-tune the light|Save in full detail'],
 ['Workbench','Utilities',6,'HZBF','Scan in seconds|Catch every detail|Organise your files|Share a clean PDF']
].map(([name,category,id,flow,copy])=>({name,category,id:id+studioStart,flow,titles:copy.split('|')}))
const rhythms=['HLBR','FZHL','HRBL','LFRH','HBFL','FHBR','RDHL','LHBH','HZRL','FHBZ','HDFR','HLFR','HZBF','FBLH','RZHL','HBLF','LRHF','DHZR','FLBH','RHLF','HDBF','FZBH']
const galleryRhythms=['HFBR','FHRB','DHRD','RHDL','SLHF','HBLF','HZBF','LHFR','RZHL','FLBH','HTZF','LFRH','DHRL','LHZR','RZHL','SHLF','FHBH','HLFR','HBFL','RHLF','HDLF','HZRL','DLZF','EEEE','ZHFL','HBLB','SFZH','THBF']
const faces=['Nunito','Manrope','Space','Barlow','Fraunces','Editorial','Space','DM','Poppins','Inter']
const beatNames=['Main benefit','How it works','Key detail','Outcome']
const packFor=id=>setsLibrary.find(v=>v.id===id)
function arrange(a,id,i){
 delete a.surface;delete a.previousArt
 if(a.scene)applyLook(a,0)
 if(id>=directionStart)return applyDirection(a,id,i)
 const t=styleById(id),j=i%4
 const flow=packFor(id)?.flow||galleryRhythms[id-studioStart]||rhythms[id]
 if(!flow)return
 const beat=flow[j],font=faces[id]||themes[id][6],editorial=['Fraunces','Editorial','Playfair'].includes(font)
 const angle=({L:-6,R:6,D:-3,S:3})[beat]||0
 const comp=({D:'duo',S:'stack',Z:'detail',E:'bleed'})[beat]||'hero'
 Object.assign(a,themeValues(id),styleValues(id,a,i),{
  tone:j,styleSlot:j,composition:comp,layout:beat==='B'?'Bottom':beat==='E'?'Image only':'Full device',
  frame:beat==='E'?'None':a.frame==='None'?'Titanium':a.frame,angle,x:0,y:0,scale:beat==='F'?94:100,
  font,size:(['Barlow','Oswald'].includes(font)?94:editorial?72:76)+(j===0?5:0),
  align:editorial||beat==='T'||t?.art==='brutal'?(j===3?'right':'left'):'center',
  tracking:editorial?-1:['Oswald','Barlow','Caveat'].includes(font)?0:-2.4,
  leading:editorial?108:102,copyX:0,copyY:0,subfont:'Inter',subsize:25,badgeStyle:editorial?'Outline':'Pill',sequence:beat
 })
}
function fillExample(a,pack,i){
 a.demo=pack===setsLibrary[0]?i:null
 a.example=setsLibrary.indexOf(pack)
 a.starterTitle=a.title=pack.titles[i]
}
function stylePack(a,pack,i){
 const scene=[3,2,1,2,1,4,4,3,1,2][setsLibrary.indexOf(pack)]
 if(i%4===0)applyLook(a,scene)
 else if(i%4===3)applyLook(a,scene+4)
 else{
 a.surface=copy(recipes[[0,1,20,5,4,3,6,2,10,17][setsLibrary.indexOf(pack)]])
 a.fg=bestInk(a.surface.colors[0])
 }
 }
function makeSet(name,pack,examples=false,styledSet=false){
 const q=project(name)
 for(const set of q.lists[0].sets)set.shots=pack.titles.map((title,i)=>{
 const a=shot(i);a.title=title;a.starterTitle=title
 if(examples)fillExample(a,pack,i)
 arrange(a,pack.id,i)
 if(styledSet)stylePack(a,pack,i)
 return a
 })
 q.lists[0].concept=0
 return q
}
function cleanCatalog(){
 if(state.collectionVersion)return
 const active=state.projects[state.pi]
 state.archivedProjects??=[]
 state.projects=state.projects.filter(q=>{
 if(!q.kitId&&!(q.name==='Roam Travel'&&q.lists[0].sets[0].shots.some(a=>a.demo!=null)))return true
 state.archivedProjects.push(q);return false
 })
 if(!state.projects.length)state.projects.push(makeSet('Untitled',setsLibrary[0],true,true))
 state.pi=Math.max(0,state.projects.indexOf(active));state.collectionVersion=1
}
function variant(n){
 const found=p.lists.findIndex(v=>v.family===l.family&&v.concept===n)
 if(found>=0)return act('list:'+found)
 checkpoint()
 const next=copy(l);next.name=baseName(l)+" · "+conceptNames[n];next.concept=n;next.main=false
 const id=studioStart+[0,2,24,20][n]
 for(const set of next.sets)set.shots.forEach((a,i)=>arrange(a,id,i))
 p.li=p.lists.push(next)-1;index=0;paint();reveal()
}
function sampleScreen({c,s,rect,circle,txt,pic,photos,grad,sh}){
 const i=s.example,j=s.tone%4
 const [title,value,labels,tint,shade]=[
 [],
 ['Overview','$8,420.50','Spending|Income|Savings','#b4ff8f','#132e29'],
 ['Today','6 of 8 tasks','Write proposal|Design review|Plan next week','#ffb866','#2b3441'],
 ['Activity','8,612 steps','Running|Walking|Cycling','#dbff42','#19251c'],
 ['Daily calm','12 min','Meditation|Sleep|Breathing','#ffd8ab','#204338'],
 ['Workspace','Ask anything','Summarise notes|Draft a reply|Brainstorm','#cfc2ff','#35306b'],
 ['Collection','New arrivals','Essentials|Accessories|Trending','#fec6b0','#4a2835'],
 ['Spanish','Hola, Ana','Greetings|Conversation|Vocabulary','#fff593','#5c38ac'],
 ['My edits','Golden hour','Exposure|Contrast|Highlights','#e4e2dc','#22232a'],
 ['Documents','24 files','Invoices|Receipts|Archive','#8ad3ff','#1c3059']
 ][i]
 rect(0,0,400,sh,0,'#f8f8f6');txt('9:41',28,32,14);txt('•••',344,32,14)
 const items=labels.split('|')
 const screens=[[],['Payments','Spending','Budget'],['Inbox','Priorities','Completed'],['My routine','Workout','Progress'],['Sessions','Breathe','My week'],['New prompt','Editor','Share'],['Browse','Compare','Wishlist'],['Vocabulary','Listen','Practice'],['Looks','Adjust','Export'],['Scanner','Folders','Share PDF']][i]
 if(sh<480){
 rect(0,0,400,sh,0,shade)
 txt(j?screens[j-1]:title,24,52,25,'#fff')
 txt(value,24,100,29,tint)
 for(let n=0;n<9;n++)rect(220+n*18,sh-24-32-n*6,10,32+n*6,5,tint)
 return
 }
 txt(j?screens[j-1]:title,24,108,32);circle(352,96,21,shade);txt('+',352,103,22,'#fff',true,'center')
 rect(18,140,364,310,33,shade)
 if(j===1){
 rect(18,140,364,310,30,shade)
 txt(items[0],44,203,31,'#fff')
 for(let n=0;n<3;n++){
 const y=238+n*60
 rect(40,y,320,50,15,n?'#ffffff16':tint)
 txt(items[n],62,y+32,18,n?'#fff':shade)
 txt(n?'›':'✓',316,y+32,18,n?'#fff':shade)
 }
 }else if(j===2){
 txt(screens[1],44,197,20,tint)
 txt(i===1?'$1,246.20':items[1],44,253,35,'#fff')
 for(let n=0;n<3;n++){
 rect(44,300+n*40,310,18,9,'#ffffff20')
 rect(44,300+n*40,[244,173,84][n],18,9,tint)
 }
 }else if(j===3){
 c.save()
 c.lineWidth=22;c.lineCap='round'
 for(const end of [2,1.56]){
 c.beginPath();c.arc(200,294,108,-Math.PI/2,Math.PI*(end-.5))
 c.strokeStyle=end===2?'#ffffff20':tint;c.stroke()
 }
 c.restore()
 txt(i===1?'78%':'✓',200,310,46,'#fff',true,'center')
 }else if([4,6,8].includes(i)){pic(photos[[2,5,0,9][j]],18,140,364,310,33);rect(18,140,364,310,33,grad(0,150,0,440,'#00000000','#111723ce'));txt(value,40,413,33,'#fff')}
 else{
 txt(['This week','Overview','Details','Summary'][j],42,189,17,tint)
 txt(value,42,245,37,'#fff')
 if(i===5||i===7){for(let n=0;n<18;n++)circle(200,344,65-n*3,n%2?tint:shade)}
 else for(let n=0;n<14;n++){const h=32+((n*41+j*25)%92);rect(40+n*23,412-h,15,h,8,n%4?tint:tint+'77')}
 }
 txt(['At a glance','Recent','Breakdown','Summary'][j],24,506,25)
 items.forEach((_,n)=>{
 const label=items[(n+j)%3]
 const y=530+84*n
 rect(20,y,360,74,19,'#ffffff');circle(61,y+37,23,tint);txt('0'+(n+1),61,y+43,15,shade,true,'center');txt(label,102,y+44,20,shade);txt('›',344,y+44,24,shade)
 })
 rect(62,sh-62,276,44,22,shade);for(let n=0;n<4;n++)circle(103+n*64,sh-40,8,n===j?tint:'#ffffff68')
}
