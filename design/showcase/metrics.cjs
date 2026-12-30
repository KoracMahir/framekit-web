// Run with Node + sharp from the FrameKit folder.
const sharp=require('sharp')
const apps=[
 ['Tally','#f4f6f0','#102c26','#b3f299','#09614d',[
 ['Balance','$4,860','Available today','Recent activity','Grocery market|−$42','Train ticket|−$18','Studio fee|+$920'],
 ['Spending','$620','June so far','Groceries · 50%','Groceries|$310','Transport|$186','Other|$124'],
 ['Budget','$380','Left in June','June limit · $1,000','Spent|$620','Remaining|$380','Reset|July 1'],
 ['Savings','$1,500','Trip fund','Goal · $2,000','Saved|75%','Still to go|$500','Next deposit|$100'],
 ['Review','+$300','Net change in June','Monthly summary','Income|$920','Spending|$620','Saved|$300']]],
 ['Luma','#14132c','#fcf7ff','#353166','#c8b6ff',[
 ['Last night','7h 42m','Thursday, June 18','Your night','Bedtime|23:00','Wake up|06:42','Journal|Calm'],
 ['My week','7h 18m','Nightly average','Last seven days','Longest|8h 12m','Shortest|6h 30m','Entries|7 of 7'],
 ['Evening','22:30','Start winding down','Your routine','Read|15 min','Rain sounds|10 min','Lights off|23:00'],
 ['Sounds','Soft rain','Forest collection','Sleep timer','Night rain|Playing','Ocean|12 min','Pine trees|18 min'],
 ['Journal','Calm','Morning check-in','Saved notes','Today|Easy start','Wednesday|Quiet evening','Tuesday|Late coffee']]],
 ['Stride','#14201e','#f2fffa','#284139','#ceff60',[
 ['River loop','5.00 km','Morning run','Session summary','Moving time|25:00','Avg. pace|5:00 /km','Elevation|32 m'],
 ['Splits','4:50','Fastest km','Kilometre pace','Km 1|5:10','Km 2|5:03','Km 3|4:50'],
 ['Training','18 km','This week','Week plan','Tue · Easy|5 km','Thu · Tempo|5 km','Sun · Long|8 km'],
 ['Last month','72 km','Distance in May','Monthly totals','Runs|12','Longest|12 km','Active weeks|4'],
 ['My goal','75%','18 of 24 km','This week','Completed|18 km','Remaining|6 km','Next run|Sunday']]]
]
for(const [n,[brand,bg,ink,panel,accent,rows]] of apps.entries())for(const [i,[title,value,sub,section,...lines]] of rows.entries()){
 const box=(x,y,w,h,c,r=10)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const text=(x,y,t,size=14,color=ink,weight=600,anchor='start')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${t}</text>`
 const ring=(r,c,w,p=1)=>`<circle cx="180" cy="295" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${p*6.283*r} 1000" transform="rotate(-90 180 295)"/>`
 let graph=''
 if(n===2&&!i){
 graph='<g stroke="#44685c" stroke-width="2" fill="none">'+Array.from({length:16},(_,j)=>`<path d="M${j*24} 200 l-85 195 M15 ${212+j*14} l330 -48"/>`).join('')+'</g><path d="M50 390Q210 330 235 282T320 210" fill="none" stroke="#457885" stroke-width="23"/><path d="M107 333L76 269L160 240L195 268L260 245L284 282L220 347L107 333" stroke="#ceff60" stroke-width="6" stroke-linejoin="round" fill="none"/><circle cx="107" cy="333" r="8" fill="white"/>'
 }else if(n===1&&i===0){
 graph='<circle cx="180" cy="295" r="70" fill="#e2d8ff"/><circle cx="206" cy="271" r="62" fill="#353166"/>'+Array.from({length:24},(_,j)=>`<circle cx="${38+(j*131)%288}" cy="${222+(j*23)%144}" r="${1+j%3}" fill="#fff4c3"/>`).join('')
 }else if(n===0&&i===0){
 graph='<path d="M30 343L65 315L96 327L126 279L170 298L206 272L225 286L260 242L285 266L325 229V370H30Z" fill="#94de92"/><path d="M30 343L65 315L96 327L126 279L170 298L206 272L225 286L260 242L285 266L325 229" fill="none" stroke="#09614d" stroke-width="6"/>'+text(35,382,'JUN 01',11)+text(280,382,'JUN 18',11)
 }else if((!n&&i!==4)||(n&&i===4)||(n===1&&i===2)){
 let percent=n===1?(i===2?30:3):!n?[0,50,62,75][i]:75
 graph=ring(72,bg,18)+ring(72,accent,18,n===1?percent/60:percent/100)+text(180,304,n===1?(i===2?'30 min':'3 notes'):percent+'%',26,ink,700,'middle')
 }else{
 const values=n===1&&i===3?Array.from({length:33},(_,j)=>20+120*Math.abs(Math.sin(j*.42)*Math.cos(j*.8))):n===1?[118,137,125,129,132,138,120]:!n?[138,93,45]:i===1?[126,119,95,113,121]:i===2?[84,84,135]:[90,120,150,90]
 const step=282/values.length
 graph=values.map((v,j)=>box(39+step*j,values.length>10?295-v/2:365-v,step*.7,v,j%2?accent:ink,Math.min(step*.32,9))).join('')
 }
 const tags=[['Home','Budget','Goals'],['Night','Routine','Notes'],['Run','Training','Goals']][n]
 const svg=`<svg width="720" height="1560" viewBox="0 0 360 780" xmlns="http://www.w3.org/2000/svg" font-family="DejaVu Sans">${box(0,0,360,780,bg,0)}${text(24,26,'9:41',12)}${text(334,26,'●  ▰',12,ink,700,'end')}${box(20,51,20,20,accent,6)}${text(48,68,brand,22)}${text(336,67,title,15,ink,500,'end')}${text(22,141,value,49)}${text(24,173,sub,16,ink,400)}${box(15,196,330,200,panel,23)}${graph}${text(22,449,section,20)}
 ${lines.map((line,j)=>{const y=500+j*64;const [l,r]=line.split('|');return box(21,y-21,30,30,panel)+text(36,y,l[0],13,accent,700,'middle')+text(64,y,l,15,ink,500)+text(335,y,r,15,ink,700,'end')+box(22,y+24,315,1,panel,0)}).join('')}
 ${box(16,689,328,57,panel,30)}${tags.map((t,j)=>text(74+j*105,723,t,14,j===Math.floor(i/2)?accent:ink,700,'middle')).join('')}${box(128,763,104,4,ink)}</svg>`
 sharp(Buffer.from(svg)).resize(540).webp({quality:91}).toFile('landing/media/demo'+(12+n)+'-'+i+'.webp')
}
