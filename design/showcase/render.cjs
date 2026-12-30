// Run from FrameKit with node design/showcase/render.cjs (requires sharp).
const sharp=require('sharp')
const fs=require('node:fs')
const art=fs.readFileSync(__dirname+'/photos.png')
const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const label=(x,y,t,sz,c,b=700,face='DejaVu Sans',anchor='start')=>`<text x="${x}" y="${y}" font-family="${face}" font-size="${sz}" fill="${c}" font-weight="${b}" text-anchor="${anchor}" letter-spacing="${sz>26?-1.35:0}">${t}</text>`
async function draw(k,j){
 const dark=k===2, bg=['#fbfbf8','#fff9ec','#141519'][k],ink=dark?'#ffffff':'#142021',tone=['#0658d6','#a62b16','#d5fc39'][k],muted=dark?'#aaaeb8':'#56615f'
 const title=[['Milos','Santorini','The coast','Island route','Saved places'],['Pesto pasta','Berry stack','Avo toast','My week','Groceries'],['FLUX 01','ALLOY 02','VOLT 03','DROPS','MY PICKS']][k][j]
 const sub=[['Cyclades, Greece','Oia, Greece','Amalfi, Italy','May 16 – 19','Summer in Europe'],['Basil, burrata, rigatoni','Blueberry, maple, oat','Avocado, egg, radish','3 meals planned','Pesto pasta  ·  2 servings'],['Road running    $148','Track series    $172','All terrain    $160','Spring collection','3 styles saved']][k][j]
 let body=rect(0,0,390,844,0,bg),n=0
 const photo=async(i,x,y,w,h,r)=>{
  let pic=await sharp(art).extract({left:i*418+4,top:k*418+4,width:408,height:408}).resize(w,h).jpeg({quality:95}).toBuffer()
  const id='mask'+(++n)
  return `<clipPath id="${id}">${rect(x,y,w,h,r,'white')}</clipPath><image x="${x}" y="${y}" width="${w}" height="${h}" clip-path="url(#${id})" xlink:href="data:image/jpeg;base64,${pic.toString('base64')}"/>`
 }
 const text=(x,y,t,size=16,c=ink)=>label(x,y,t,size,c)
 const pill=(x,y,w,t,c,fg)=>rect(x,y,w,39,19,c)+label(x+w/2,y+25,t,13,fg,700,'DejaVu Sans','middle')
 const headline=(y,size)=>label(21,y,title,size,ink,700,k===1?'DejaVu Serif':'DejaVu Sans')
 body+=text(28,32,'9:41',14)+text(301,31,'▴  ▰',15)
 body+=label(21,92,['riva.','Zest','KICKLAB'][k],32,tone,700,k===1?'DejaVu Serif':'DejaVu Sans')+text(305,89,'♡   ≡',24)
 if(j<3){
  if(k===0){
    body+=await photo(j,14,118,362,450,29)+pill(32,140,104,'★  4.9   /  5','#ffffff',ink)
    body+=headline(625,45)+text(24,660,sub,18,muted)+pill(22,688,150,'+ Add to trip',tone,'white')+pill(181,688,108,'Map view','#e2ecff',tone)
  }else if(k===1){
    body+=headline(168,44)+text(24,205,sub,16,muted)
    body+=await photo(j,18,230,354,354,50)
    body+=pill(18,602,97,[ '20 min','15 min','8 min'][j],'#ffe4c2',ink)+pill(126,602,118,'2 servings','#ffe4c2',ink)+pill(255,602,104,'Easy','#ffe4c2',ink)
    body+=text(22,698,'Ingredients',25)+text(301,698,'See all',15,tone)+text(22,739,['Fresh basil   ·   2 cups','Rolled oats   ·   1 cup','Ripe avocado   ·   1'][j],17,muted)
  }else{
    body+=await photo(j,0,119,390,390,0)+pill(22,140,84,'NEW',ink,bg)
    body+=headline(578,52)+text(24,618,sub,19,muted)+text(24,677,'US SIZE',16)
    for(let i=0;i<5;i++)body+=pill(21+i*71,698,63,''+(7+i),i===2?tone:'#303238',i===2?bg:ink)
  }
 }else{
  body+=headline(169,38)+text(24,204,sub,16,muted)
  const rows=[['Milos','Oia','Amalfi'],['Pesto pasta','Berry stack','Avo toast'],['FLUX 01','ALLOY 02','VOLT 03']][k]
  if(k===1&&j===4){
   body+=await photo(0,22,235,346,172,22)
   ;['Fresh basil','Rigatoni','Burrata','Tomatoes','Olive oil'].forEach((t,i)=>{body+=rect(22,443+60*i,26,26,8,i<2?tone:'#efdcc6')+text(64,464+60*i,t,20)+text(300,464+60*i,['2 cups','250 g','1 ball','12','3 tbsp'][i],15,muted)})
  }else if(j===3){
   for(let i=0;i<3;i++){
    const y=244+i*166
    body+=rect(17,y,356,147,22,dark?'#24262b':k===1?'#f7ead5':'#eaf1fa')+await photo(i,26,y+9,128,129,16)
    body+=text(171,y+39,[['DAY 01','DAY 02','DAY 03'],['MONDAY','TUESDAY','FRIDAY'],['MAY 01','MAY 08','MAY 24']][k][i],13,tone)+text(171,y+79,rows[i],23)+text(171,y+113,['View route →','View recipe →','Notify me +'][k],15,muted)
   }
  }else{
   body+=await photo(2,18,232,354,210,24)+text(21,477,rows[2],22)
   for(let i=0;i<2;i++)body+=await photo(i,18+182*i,505,172,172,21)+text(19+182*i,712,rows[i],20)
  }
 }
 body+=rect(20,767,350,60,30,dark?tone:ink)
 ;[['Explore','Trips','Saved'],['Recipes','Planner','List'],['SHOP','DROPS','BAG']][k].forEach((t,i)=>body+=label(78+116*i,804,t,15,dark?bg:'white',700,'DejaVu Sans','middle'))
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="780" height="1688" viewBox="0 0 390 844">${body}</svg>`
 await sharp(Buffer.from(svg)).webp({quality:87}).toFile('landing/media/demo'+(9+k)+'-'+j+'.webp')
}
;(async()=>{for(let k=0;k<3;k++)for(let j=0;j<5;j++)await draw(k,j)})()
