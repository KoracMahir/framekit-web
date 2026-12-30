const photos=[], cache=new Map()
function source(src){
 if(!cache.has(src)){if(cache.size>32)cache.delete(cache.keys().next().value);const im=new Image;im.src=src;cache.set(src,im.decode().then(()=>im).catch(()=>null))}
 return cache.get(src)
}
const ready=Promise.all([typeReady,...['Manrope','Space','Playfair','Oswald'].map(f=>document.fonts.load('bold 20px '+f)),document.fonts.load('bold 20px DM'),document.fonts.load('bold 20px Inter'),document.fonts.load('20px Inter'),...Array.from({length:14},async(_,i)=>photos[i]=await source(i+'.jpg'))])
const themes=[
 ['Sorbet','#b8a3ff','#ffb17d','#70dbbf','#f9a5c9'],
 ['Glacier','#83bdff','#a7dcff','#8aabff','#94ebf3'],
 ['Noir','#171725','#35333b','#151a23','#383041',1],
 ['Sunrise','#ffcd51','#ff926a','#fda396','#ffc693'],
 ['Botanical','#285543','#487e67','#37635f','#445846',1],
 ['Paper','#f5f2eb','#f3ede6','#f6f6ed','#eeeae3'],
 ['Electric','#4a36ed','#274cdb','#7828d1','#3431ba',1],
 ['Lagoon','#32d7df','#78ecd0','#85ceed','#80ecea'],
 ['Candy','#ffa9db','#dbadff','#ffb5ae','#ff9bbb'],
 ['Gallery','#eeeeef','#eeeeef','#eeeeef','#eeeeef']]
themes.push(...collections)
const devices=[['iPhone 16 Pro Max',1320,2868],['iPhone 15 Pro Max',1290,2796],['iPhone 14 Plus',1284,2778],['iPad Pro 13″',2064,2752],['Pixel 9 Pro',1080,1920],['Galaxy S24 Ultra',1440,2560],['Galaxy Tab S9',1600,2560]]
function dims(d){let a=devices[d.dev].slice(1);return d.land?a.reverse():a}
async function render(canvas,s,d,preview=false){
 if(s.localFont&&typefaces[s.localFont])s={...s,font:s.localFont}
 if(s.localSize)s={...s,size:clamp(+s.localSize||72,16,144)}
 const job=canvas._job=(canvas._job||0)+1
 const neighbour=d.shots?.[((d.slot??0)+1)%d.shots.length]
 const nextShot=neighbour?{...neighbour,...loc(neighbour,d.lang)}:{...s,page:((s.page??0)+1)%4}
 const dual=['duo','stack'].includes(s.composition)
 const [im,bg,kitImage,pairImage,photoBackground,sceneImage]=await Promise.all([s.img&&source(s.img),s.bg&&source(s.bg),artFile(s)?source(artFile(s)):null,dual&&(nextShot.img||artFile(nextShot))?source(nextShot.img||artFile(nextShot)):null,styleById(s.theme)?.art==='photo'&&s.demo===104?source('brands/p01.jpg'):null,lookOf(s)?source(lookOf(s).file||'materials.png'):null,ready])
 if(canvas._job!==job)return
 const [W,H]=dims(d),k=preview?Math.min(1,(preview===4?420:preview===3?226:preview===2?450:1353)/Math.max(W,H)):1
 const land=d.land,tab=[3,6].includes(d.dev),android=d.dev>=4
 const h=land?500:500*H/W,w=land?500*W/H:500
 const tmp=document.createElement('canvas');tmp.width=Math.round(W*k);tmp.height=Math.round(H*k)
 const c=tmp.getContext('2d',{alpha:false});c.scale(tmp.width/w,tmp.height/h);c.imageSmoothingQuality='high'
 const ink='#161720',white='#fff',light='#73757c'
 function rect(x,y,a,b,r,color,stroke=0){c.beginPath();c.roundRect(x,y,a,b,r);if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}}
 function circle(x,y,r,col){rect(x-r,y-r,r*2,r*2,r,col)}
 const hits=[]
 function mark(key,x,y,width,height,initial='',rows=1){
 if(preview!==true&&preview!==4)return
 const m=c.getTransform()
 hits.unshift({key,x,y,width,height,initial,rows,font:c.font,color:typeof c.fillStyle==='string'?c.fillStyle:'#ffffff',align:c.textAlign,spacing:c.letterSpacing,inverse:m.inverse(),matrix:m})
 }
 let inDemo=false
 function txt(t,x,y,size,col=ink,b=true,align='left',font='Inter',max=9999){
 c.font=(b?'bold ':'')+size+'px '+font+', sans-serif';c.textAlign=align;c.fillStyle=col
 if(inDemo&&!['♥','‹','♡','•••'].includes(t)){
 const key='demo_'+(land?'l':'p')+'_'+Math.round(x)+'_'+Math.round(y)
 let start=c.measureText(t).width,initial=t
 t=s[key]??t
 max=Math.min(max,align==='center'?376:align==='right'?Math.min(x-12,Math.max(116,start*1.3)):Math.min(388-x,Math.max(start,start*1.3)))
 let length=Math.max(20,Math.min(max,c.measureText(t||initial).width))
 mark(key,x-(align==='center'?length/2:align==='right'?length:0)-3,y-size,length+6,size*1.24,initial)
 }
 naturalText(c,t,x,y,max)
 }
 function pic(img,x,y,a,b,r=0,fit=false){if(!img)return;c.save();rect(x,y,a,b,r,fit?'#070709':'#f3f3f6');c.clip();const box=imagePlacement(img.width,img.height,a,b,fit);if(img===im&&!fit&&s.cropZoom>1){box.width*=s.cropZoom;box.height*=s.cropZoom;box.x=(a-box.width)/2;box.y=(b-box.height)/2}c.drawImage(img,x+box.x*(img===im&&!fit?1+(s.panX||0)/100:1),y+box.y*(img===im&&!fit?1+(s.panY||0)/100:1),box.width,box.height);c.restore()}
 function grad(x,y,a,b,...colors){let g=c.createLinearGradient(x,y,a,b);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g}
 function line(points,col,width){c.beginPath();for(let p of points)c.lineTo(...p);c.lineWidth=width;c.strokeStyle=col;c.stroke()}
 function shadow(n){c.shadowColor='#100b2745';c.shadowBlur=n*tmp.width/w;c.shadowOffsetY=n*.65*tmp.width/w}
 const theme=themes[s.theme],color=s.color||brands[s.theme-22]?.base||theme[1+s.tone%4],fg=s.fg||brands[s.theme-22]?.ink||(theme[5]?white:'#141320')
 rect(0,0,w,h,0,color)
 const procedural=validSurface(s.surface)
 const styled=!procedural&&s.theme>=10&&s.effect==='Artwork'&&!bg,ctx={c,w,h,s,color,photos,pic,rect,grad,circle,line,land,photoBackground,slot:d.slot,total:d.shots?.length}
 if(procedural)surface(c,w,h,s.surface,d.slot,s.layout==="Bottom",land)
 else if(styled&&s.theme>=directionStart)directionArt(ctx,styleById(s.theme))
 else if(styled&&styleById(s.theme))paintStudio(ctx)
 else if(styled&&s.theme>=22)drawBrand(ctx)
 else if(styled)art(ctx)
 else if(s.effect!=='Solid'&&!bg){
 let g=c.createRadialGradient(w*.24,h*.09,10,w*.24,h*.09,h*.85);g.addColorStop(0,theme[5]?'#ffffff15':'#ffffff52');g.addColorStop(1,'#ffffff00');rect(0,0,w,h,0,g)
 if(s.effect==='Orbit'){for(let j=0;j<3;j++)rect(-w*.4-j*35,h*.4+j*27,w*1.85,w*1.85,w,'#ffffff48',2);circle(w*.95,h*.94,h*.57,'#ffffff20')}
 if(s.effect==='Waves'){for(let j=0;j<4;j++){c.beginPath();c.moveTo(0,h*(.33+j*.08));c.bezierCurveTo(w*.5,h*.7,w*.7,h*.2,w,h*.3+j*79);c.lineTo(w,h);c.lineTo(0,h);c.fillStyle='#ffffff25';c.fill()}}
 }
 if(!procedural&&bg){
 pic(bg,0,0,w,h)
 if(s.shade)rect(0,0,w,h,0,'rgba(0,0,0,'+s.shade/100+')')
 }else if(!procedural&&s.theme<22&&(styled||s.effect==='Signature'))finishBackdrop(ctx)
 if(s.dim)rect(0,0,w,h,0,"rgba(0,0,0,"+clamp(s.dim,0,95)/100+")")
 if(!procedural&&s.sequence&& !bg&&s.effect!=='Solid'&&s.layout!=='Image only'){
 const base=themes[s.theme][5]?'#090b20':'#fffaf5'
 const intensity=themes[s.theme][5]?'b8':'c9'
 if(land){const x=s.layout==='Bottom'?w:0;rect(0,0,w,h,0,grad(x,0,w/2,0,base+intensity,base+'00'))}
 else if(s.layout==='Bottom')rect(0,h*.68,w,h*.32,0,grad(0,h*.68,0,h*.84,base+'00',base+intensity))
 else if(styleById(s.theme)?.art==='panorama')rect(0,0,w,h*.36,0,grad(0,0,0,h*.36,base+'cc',base+'00'))
 }
 const bottom=s.layout==='Bottom',full=s.layout==='Full device',solo=s.layout==='Image only',composition=s.composition
 const {a,b,ratio,r,t}=deviceGeometry(d.dev,land,s.frame==='None')
 const tilt=Math.abs(s.angle)*Math.PI/180
 const span=Math.cos(tilt)+Math.sin(tilt)/ratio
 let pw=land?Math.min(w*.55,350*ratio):Math.min(404,h*.818/ratio)
 if(!land&&!full&&!solo&&tilt>0){
 const room=styled&&s.theme===11?.65:.688
 pw=Math.min(pw,458/(Math.cos(tilt)+ratio*Math.sin(tilt)),h*room/(ratio*span))
 }
 if(full)pw=land?Math.min(w*.54,405*ratio):Math.min(416,h*(styled&&s.theme===11?.64:.675)/(ratio*span),451/(Math.cos(tilt)+ratio*Math.sin(tilt)))
 if(land)pw=Math.min(pw,w*.573/span,h*.88/(Math.cos(tilt)/ratio+Math.sin(tilt)))
 if(solo)pw=land?Math.min(w*.91/span,h*.93/(Math.cos(tilt)/ratio+Math.sin(tilt))):Math.min(w*.91/(Math.cos(tilt)+ratio*Math.sin(tilt)),h*.93/ratio/span)
 // The four project cards share one physical scale, including tilted views.
 const shared=s.demo>=100&&full
 if(shared){
 const rot=Math.max(tilt,Math.PI/30), dx=Math.cos(rot)+ratio*Math.sin(rot),dy=ratio*Math.cos(rot)+Math.sin(rot)
 pw=land?Math.min(w*.54,350*ratio,h*.88*ratio/dx):Math.min(416,h*(styled&&s.theme===11?.64:.677)/dy,451/dx)
 }
 if(composition==='duo'&&!land)pw=Math.min(pw,w*.57)
 if(composition==='stack'&&!land)pw=Math.min(pw,w*.67)
 if(composition==='detail'&&!land)pw=Math.min(pw,w*.69,h*.63/ratio)
 if(composition==='crop'&&!land)pw=Math.max(pw,w*.84)
 if(composition==='bleed'&&!land)pw=Math.min(w,h/ratio)
 // Bottom-led cards need a deliberate text zone below the device. Keep the full device inside its canvas and preserve a clean gap for the headline.
 if(bottom&&!land)pw=Math.min(pw,h*.68/ratio)
 pw*=s.scale/100
 let ph=land?pw/ratio:pw*ratio
 let X=(solo||!land?w/2:bottom?w*.317:w*.683)+w*s.x/100,Y=(solo||land?h/2:bottom?h*.04+ph/2:full?h*(styled&&s.theme===11?.638:.614):h*(styled&&s.theme===11?.318:.279)+ph/2)+h*s.y/100
 if(shared&&!land)Y=h*(styled&&s.theme===11?.638:.614)+h*s.y/100
 else if(!land&&!full&&!solo&&tilt>0)Y+=(bottom?-1:1)*ph*(span-1)*.5
 if(composition==='duo'&&!land){X=w*.60+w*s.x/100;Y=h*.65+h*s.y/100}
 if(composition==='stack'&&!land){X=w*.55+w*s.x/100;Y=h*.66+h*s.y/100}
 if(composition==='detail'&&!land){X=w*.56+w*s.x/100;Y=h*.66+h*s.y/100}
 if(composition==='crop'&&!land)Y=h*.79+h*s.y/100
 function demo(i){
 const lang=d.lang?.split('-')[0], tr=(en,de,fr,es,bs)=>({de,fr,es,bs}[lang]||en)
 const green='#066954'
 function heart(x,y,col){circle(x,y,15,'#ffffffc9');txt('♥',x,y+6,18,col,true,'center','Arial')}
 function map(){
 rect(0,0,400,900,0,'#f6f3ea')
 for(let j=0;j<36;j++)circle((j*361)%417,(j*191)%900,j%4*13+11,'#d8ead3')
 for(let j=0;j<75;j++)line([[0,(j*141)%1040-100],[400,(j*141)%1040-195+j%7*48]],white,j%5?3:7)
 for(let j=0;j<30;j++)line([[j*21-100,0],[j*21-280+j%5*90,900]],white,5)
 const river=[[370,0],[296,145],[309,240],[182,333],[156,433],[205,500],[176,573],[71,624],[93,760],[34,900]]
 c.lineJoin='round';line(river,'#a5dffc',29)
 txt('Trastevere',32,475,16,'#948c79');txt('Rome',205,375,30,'#7b7164');txt('Prati',53,220,15,light);txt('Monti',318,451,15,light)
 let route=[[80,320],[155,284],[215,301],[282,218],[345,295],[307,388],[344,470],[259,521],[143,575]]
 line(route,white,12);line(route,'#147966',7)
 ;[[90,292,10],[281,197,5],[302,470,8],[130,550,2]].forEach(([x,y,n])=>{shadow(8);circle(x,y,43,white);shadow(0);pic(photos[n],x-38,y-38,76,76,38);circle(x,y+48,7,green)})
 rect(15,632,370,178,26,white);pic(photos[5],32,652,92,90,13);txt('Italian summer',140,681,23);txt('6 stops  ·  8 days',140,711,16,light,false)
 }
 if(i===2)map()
 else if(i===1){
 pic(photos[5],0,0,400,610);rect(0,0,400,150,0,grad(0,0,0,150,'#0009','#0000'))
 rect(0,355,400,240,0,grad(0,355,0,595,'#0000','#000b'))
 txt('Manarola',24,505,44,white,true,'left','DM');txt('Cinque Terre, Italy',26,537,20,white,false)
 rect(0,576,400,500,32,white);txt('★ 4.9',25,624,20);txt('(1,284 reviews)',91,624,18,light,false)
 txt(tr('Your itinerary','Dein Reiseplan','Itinéraire','Tu itinerario','Plan puta'),25,682,27)
 for(let j=0;j<3;j++)pic(photos[[10,8,2][j]],24+j*121,708,110,109,16)
 }else{
 rect(0,0,400,950,0,white)
 txt(i===0?tr('Discover','Entdecken','Découvrir','Descubre','Istraži'):tr('Saved trips','Reiseziele','Favoris','Favoritos','Sačuvano'),22,107,38,ink,true,'left','DM')
 pic(photos[3],332,67,45,45,25)
 if(i===0){
 rect(22,136,356,52,26,'#f3f4f6');rect(43,153,16,16,8,light,2);line([[56,167],[63,174]],light,2)
 txt(tr('Where to?','Wohin?','Où aller ?','¿Adónde?','Kuda?'),78,169,17,light,false)
 txt(tr('Popular places','Beliebte Orte','Destinations','Destinos','Popularno'),22,239,24);txt(tr('See all','Alle','Tout','Ver','Sve'),372,238,16,green,true,'right')
 pic(photos[0],22,260,356,306,25);rect(22,405,356,161,[0,0,25,25],grad(0,405,0,565,'#0000','#000b'))
 txt('Lago di Braies',43,510,29,white);txt('Dolomites, Italy',44,539,17,white,false);heart(343,295,ink)
 txt(tr('For you','Für dich','Pour vous','Para ti','Za tebe'),22,619,25);[8,4].forEach((n,j)=>pic(photos[n],22+j*185,640,171,166,18))
 }else{
 let names=['Santorini','Kyoto','Venice','Bali','Cappadocia','Dolomites']
 txt(tr('All places','Alle Orte','Tous','Todos','Sva mjesta'),23,158,17,green);txt(tr('Collections','Listen','Collections','Colecciones','Kolekcije'),139,158,17,light,false);rect(22,171,88,3,2,green)
 ;[2,4,10,6,3,9].forEach((n,j)=>{let x=20+j%2*186,y=195+Math.floor(j/2)*257;pic(photos[n],x,y,173,202,19);heart(x+146,y+27,'#ef535c');txt(names[j],x+2,y+231,19)})
 }}
 if(i===1||i===2){circle(43,91,23,white);txt('‹',43,101,33,ink,false,'center');circle(355,91,23,white);txt(i===1?'♡':'•••',355,99,22,ink,true,'center','Arial')}
 let bar=i===1?white:ink;txt('9:41',41,36,16,bar);for(let j=0;j<4;j++)rect(304+j*5,35-3*j,3.7,4+3*j,1,bar)
 rect(343,26,23,12,3,bar,1);rect(345,28,19,8,2,bar);circle(333,34,3,bar)
 }
 function screen(a,b,t,r,primary){
 c.save();rect(t,t,a-t*2,b-t*2,Math.max(0,r-t),'#f6f6fa');c.clip()
 const capture=!primary&&nextShot.img?pairImage:im
 if(capture){
 rect(t,t,a-2*t,b-2*t,0,'#070709')
 pic(capture,t,t,a-2*t,b-2*t,0,s.fit!=='Cover')
 }
 else if(Number.isInteger(s.example)&&s.example>0&&setsLibrary[s.example]){
 inDemo=primary
 c.translate(t,t);c.scale((a-t*2)/400,(a-t*2)/400)
 sampleScreen({c,s:primary||!nextShot.example||!setsLibrary[nextShot.example]?s:nextShot,rect,circle,txt,pic,photos,grad,sh:400*(b-2*t)/(a-2*t)})
 }
 else if(s.demo>=100&&brands[s.demo-100]){
 inDemo=primary;c.translate(t,t);c.scale((a-t*2)/400,(a-t*2)/400)
 brandScreen({c,s:!primary&&pairImage?nextShot:s,rect,circle,grad,txt,pic,img:!primary&&pairImage?pairImage:kitImage,sh:400*(b-2*t)/(a-2*t),land})
 }
 else if(s.demo!=null){inDemo=primary;c.translate(t,t);if(land){c.scale((a-t*2)/400,(a-t*2)/400);if(s.demo===2)demo(2);else{let screenH=(b-2*t)*400/(a-2*t);pic(photos[[0,5,9,2][s.demo]],0,0,400,screenH);rect(0,0,400,screenH,0,'#0003');txt(['Dolomites','Manarola','Rome','Santorini'][s.demo],200,screenH/2+12,36,white,true,'center')}}else{c.scale((a-t*2)/400,(a-t*2)/400);demo(!primary&&nextShot.demo!=null&&nextShot.demo<4?nextShot.demo:s.demo)}}
 else {txt('＋',a/2,b/2-12,34,light,false,'center');txt('Upload screenshot',a/2,b/2+22,18,light,false,'center')}
 c.restore()
 inDemo=false
 }
 function drawDevice(cx,cy,width,angle,primary){
 c.save();c.translate(cx,cy);c.rotate(angle*Math.PI/180);c.scale(width/426,width/426)

 c.translate(-a/2,-b/2);if(primary)mark('frame',0,0,a,b)
 let metal=s.frame==='Black'?['#333','#666','#1a1b1c','#333','#080808']:s.frame==='Gold'?['#856951','#fff3d0','#b49870','#fee1ac','#87704e']:['#585858','#fff','#969699','#eee','#656565']
 shadow(s.shadowPower??36);rect(0,0,a,b,r,'#141323');shadow((s.shadowPower??36)/4);rect(0,0,a,b,r,'#111');shadow(0)
 if(t){
 let edge=grad(0,0,a*.22,b,...metal,...metal.slice().reverse(),...metal)
 if(!land&&!tab)for(let [x,y,l] of (android?[[424,255,102],[424,384,66]]:[[-3,175,36],[-3,248,68],[-3,332,68],[424,270,107]]))rect(x,y,5,l,2,grad(x,y,x+5,y,...metal))
 let q=land?1/ratio:1
 rect(0,0,a,b,r,edge)
 rect(q,q,a-2*q,b-2*q,r-q,'#1c1c20',1.45*q)
 rect(2.4*q,2.4*q,a-4.8*q,b-4.8*q,r-2.4*q,grad(0,0,a,b,'#ffffffdb','#ffffff40','#ffffffcd','#ffffff42'),1.4*q)
 let z=4.8*q;rect(z,z,a-2*z,b-2*z,r-z,'#080809')
 rect(z,z,a-2*z,b-2*z,r-z,'#17171c',1.25*q)
 if(land&&!tab){for(let xx of [a*.1,a*.9])for(let yy of [0,b-2])rect(xx,yy,3,2,0,'#0005')}

 if(!land&&!tab){for(let xx of [0,421])for(let yy of [87,b-93])rect(xx,yy,5,6,1,'#38383bba')
 rect(a/2-32,4.8,64,2.7,1.35,'#333337')}
 }
 screen(a,b,t,r,primary)
 if(t&&!tab&&s.camera!==false){c.save();if(land){c.translate(0,b);c.rotate(-Math.PI/2);c.scale(1/ratio,1/ratio)}
 let mid=213
 if(android)circle(mid,37,10,'#080808')
 else if(d.dev===2)rect(mid-84,9,168,37,15,'#000')
 else rect(mid-61,23,122,34,20,'#030303')
 circle(mid+(android?0:42),android?37:40,6,'#13131e');circle(mid+(android?0:43),android?36:39,3,'#242944');c.restore()}
 if(!land&&!im&&s.demo!=null&&s.demo<100&&!android&&t&&s.demo!==1&&!tab){rect(a*.32,b-t-13,a*.36,5,3,'#15151b')}
 c.restore()
 }
 const fixed=drawLook(c,w,h,s,d,sceneImage,rect,grad,mark,screen)
 if(!fixed){
 if((composition==='duo'||composition==='stack')&&!land){
 const width=pw*(composition==='duo'?.82:.88)
 drawDevice(w*.30+w*s.x/100,Y+h*.035,width,s.angle-12,false)
 }
 if(composition!=='statement')drawDevice(X,Y,pw,s.angle,true)
 if(composition==='detail'&&!land){
 const bx=w*.035,by=h*.705,bw=w*.66,bh=h*.103
 const detail=document.createElement('canvas');detail.width=tmp.width;detail.height=tmp.height;detail.getContext('2d').drawImage(tmp,0,0);c.save();c.shadowBlur=16;c.shadowColor='#15152a35';rect(bx,by,bw,bh,18,'#ffffff');c.shadowBlur=0
 const kx=tmp.width/w,ky=tmp.height/h,srcW=pw*.91,srcH=srcW*(bh-12)/(bw-12)
 c.save();rect(bx+6,by+6,bw-12,bh-12,13,'#fff');c.clip()
 c.drawImage(detail,(X-srcW/2)*kx,(Y-ph*.22-srcH/2)*ky,srcW*kx,srcH*ky,bx+6,by+6,bw-12,bh-12)
 c.restore()
 c.restore()
 }
 }
 if(!sceneImage&&styled&&s.theme<22)art({...ctx,front:true})
 if(fixed||!solo)renderCopy({s:fixed?{...s,composition:'hero'}:s,c,fg,w,h,land,bottom:!fixed&&bottom,styled:!sceneImage&&styled,mark,rect,grad})
 canvas.hits=hits;canvas.dataset.lines=tmp.dataset.lines||"";canvas.dataset.fitSize=tmp.dataset.fitSize||""
 canvas.width=tmp.width;canvas.height=tmp.height;canvas.getContext('2d',{alpha:false}).drawImage(tmp,0,0)
 if(preview===true&&canvas.closest('.selected')){syncLayer();placeSub(canvas)}
}
