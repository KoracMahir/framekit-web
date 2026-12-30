// Stable IDs follow the legacy gallery. Reference branding stays out of rendered artwork.
const directionStart=themes.length
directions.forEach(([name,brand,topic,link,iconURL,spec],n)=>{
 let [base,accent,high,ink,font,art,flow,photo]=spec.split(' ')
 ;[base,accent,high,ink]=[base,accent,high,ink].map(x=>'#'+x)
 let aliases=['trip mapa ruta dostava','video photo edit','productivity ai','tools utility','money novac','shop sell','fitness habits','learning study','chat community','movies content'][Math.floor(n/5)]
 let tags=[brand,topic,aliases,art,n===1?'crna black ruta dostava':'',flow.includes('D')?'compare':'',flow.includes('Z')?'show a result':'tell a story'].join(' ')
 studioStyles.push({id:themes.length,name,base,accent,high,ink,font,art,flow,photo:+photo,brand,tags,topic,link,iconURL,composition:'hero'})
 themes.push([name,base,accent,high,ink,ink==='#ffffff'||ink==='#fffaf3'?1:0,font,font==='Oswald'?83:73])
})
function applyDirection(a,id,i){
 const t=styleById(id),n=id-directionStart,j=i%5,beat=t.flow[j]
 Object.assign(a,themeValues(id),{color:t.base,fg:t.ink,accent:t.accent,highlight:t.high,layout:beat==='F'?'Full device':j===3&&!['D','Z'].includes(beat)?'Bottom':'Top',composition:({Z:'detail',D:'duo',T:'statement'})[beat]||'hero',align:[3,9,13,20,21,25,26,36,40,45].includes(n)?'left':'center',tone:j,sequence:beat,styleSlot:j,x:0,y:0,copyX:0,copyY:0,angle:beat==='L'?-7:beat==='R'?7:0,scale:beat==='F'?93:100,font:t.font,tracking:-1.8,leading:104,subfont:'Inter',subsize:26,badgeStyle:'Pill',frame:'Titanium'})
}
function directionArt(ctx,t){
 const {c,w,h,s,color,photos,pic,rect,circle,grad}=ctx
 const A=s.accent||t.accent,B=s.highlight||t.high,I=s.fg||t.ink,u=s.tone%5,y=h*.33
 const tile=(x,z,W,H,k=0,r=18)=>pic(photos[(t.photo+u+k)%14],x,z,W,H,r)
 const stripe=(x,z,W,H,col=A,r=12)=>rect(x,z,W,H,r,col)
 const wave=(col,off=0,width=5)=>{c.beginPath();c.moveTo(-10,h*.73+off);c.bezierCurveTo(w*.15,y+off,w*.53,h*.95+off,w+15,h*.32+off);c.lineWidth=width;c.strokeStyle=col;c.stroke()}
 const many=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
 const tilt=(degrees,fn)=>{c.save();c.translate(w/2,h/2);c.rotate(degrees*Math.PI/180);c.translate(-w/2,-h/2);fn();c.restore()}
 const glow=(x,z,r,col)=>{let g=c.createRadialGradient(x,z,0,x,z,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');circle(x,z,r,g)}
 const grid=(n,m,sy,dh,gap=9)=>many(n*m,i=>tile(i%n*w/n+gap/2,sy+Math.floor(i/n)*dh,w/n-gap,dh-gap,i,12))
 const rings=(x,z,col,amount=8)=>many(amount,i=>{c.beginPath();c.arc(x,z,60+i*29,0,7);c.strokeStyle=col;c.lineWidth=2;c.stroke()})
 const full=()=>tile(0,0,w,h,0,0)
 const fade=(a=.9)=>{c.save();c.globalAlpha=a;stripe(0,0,w,h,grad(0,0,0,h,color,color+'44',color),0);c.restore()}
 c.save();stripe(0,0,w,h,color,0)
 switch(t.art){
 case 'route':tile(0,y,w,h*.44);wave(A);circle(41,h*.59,13,A);circle(41,h*.59,5,B);break
 case 'windows':many(3,i=>tile(w*(.07+i*.3),h*(.13+i*.05),w*.26,h*.68,i,65));stripe(0,h*.32,w,h*.31,color+'e8',0);break
 case 'arch':stripe(w*.05,h*.27,w*.9,h,A+'20',w*.45);break
 case 'horizon':full();fade();wave(A,45,9);break
 case 'ticket':rings(w*.9,h*.52,A+'68');many(32,i=>stripe(i*w/32,h*.29,8,2,B));break
 case 'film':tile(w*.04,y,w*.92,h*.49);many(6,i=>tile(i*w*.18-20,h*.76,w*.17,h*.1,i,8));break
 case 'stagewide':stripe(0,y,w,h*.23,A,0);tile(13,y+13,w-26,h*.23-26,0,8);break
 case 'aperture':glow(w*.88,h*.72,w*.68,A);rings(w*.7,h*.79,B+'56',4);break
 case 'tiles':grid(3,4,y,h*.18);fade(.72);break
 case 'labels':full();fade();many(4,i=>stripe(i%2?w*.72:0,h*(.32+i*.12),w*.28,40,i%2?A:B,22));break
 case 'wash':glow(60,h*.66,w*.91,A);glow(w,h*.83,w,B);break
 case 'portrait':full();stripe(0,0,w,h,grad(0,0,0,h,color+'44',color+'ed',color+'92'),0);break
 case 'star':many(4,i=>tilt(45+i*90,()=>stripe(w*.48,h*.23,w*.04,h*.58,i%2?A:B)));break
 case 'inbox':many(6,i=>{stripe(12,y+83*i,w-24,74,'#ffffff');circle(37,y+36+83*i,14,i%2?A:B)});break
 case 'pair':tilt(10,()=>grid(2,2,y,h*.29));fade(.7);break
 case 'spectrum':stripe(25,y-50,w-50,h*.68,grad(0,y,w,h,A,B,'#fff3a4','#ff795b'),60);stripe(30,y-45,w-60,h*.68-10,color,56);break
 case 'pill':many(4,i=>stripe(i%2?-90:w*.62,y+i*h*.17,w*.55,65,i%2?A:B,35));break
 case 'shield':circle(w*.5,h*.58,w*.48,B);rings(w/2,h*.58,A+'42',6);break
 case 'pulse':glow(10,h*.85,w,B);many(8,i=>wave(A+'67',i*7,2));break
 case 'contour':many(32,i=>wave(I+'55',i*18-210,1));break
 case 'currency':tilt(-9,()=>many(4,i=>stripe(-20,h*(.32+.15*i),w+40,h*.115,i%2?B:A+'66',50)));break
 case 'card':tilt(-12,()=>{stripe(-18,y,w,h*.42,A,35);stripe(14,y+37,w,h*.42,B,35)});break
 case 'ledger':many(7,i=>stripe(6,h*.93-i*73,w-12,60,i===4?A:B+'66'));break
 case 'split':stripe(w*.09,h*.28,w,h*.54,A,38);tile(-33,h*.54,w*.75,h*.39);break
 case 'fabric':full();fade();many(9,i=>wave(B+'77',i*11,3));break
 case 'closet':tilt(-9,()=>{tile(-45,h*.52,w*.47,h*.43);tile(w*.67,h*.07,w*.44,h*.35,1)});wave(A,200,12);break
 case 'shelf':tile(20,10,w-40,h*.32);grid(2,1,h*.67,h*.31);break
 case 'rail':many(4,i=>tile(i*w*.3-38,y,w*.28,w*.38,i));stripe(0,y+w*.39,w,10,A);break
 case 'focus':full();fade();c.lineWidth=4;c.strokeStyle=B;c.strokeRect(27,y,w-54,h*.48);break
 case 'paper':tilt(12,()=>grid(2,3,-10,h*.36));stripe(12,h*.26,w-24,h*.43,color,3);break
 case 'orbit':tile(0,h*.49,w,h*.51);fade();rings(w/2,h*.67,A+'55');break
 case 'routine':many(5,i=>stripe(13,y+i*h*.125,w-26,h*.112,[A,B,'#ffc58c','#a3abef','#b7dbfa'][i],21));break
 case 'track':glow(w,h,w*1.1,A);wave(A,35,6);wave(B,55,3);break
 case 'scan':many(2,i=>many(2,j=>{stripe(i?w-68:14,j?h*.82:y,54,5,I);stripe(i?w-19:14,j?h*.82-49:y,5,54,I)}));break
 case 'trail':wave(A,h*.27,40);wave(B,h*.32,9);break
 case 'languages':many(7,i=>{stripe(13,y+i*81,w-26,70,i===1?B:'#e6eee8');stripe(28,y+16+i*81,42,35,A)});break
 case 'mosaic':tilt(14,()=>{grid(3,1,-35,h*.29);grid(3,1,h*.75,h*.32)});break
 case 'keys':many(10,i=>{stripe(i*w*.1,h*.65,w*.097,h*.37,i===5?B:'#fff',4);if(i%3)stripe(i*w*.1-13,h*.65,25,h*.22,'#171721')});break
 case 'grid':grid(3,4,5,h*.25);stripe(0,h*.27,w,h*.41,color+'f2',0);break
 case 'quiz':tilt(-8,()=>many(4,i=>stripe(i%2*w*.52-3,y+Math.floor(i/2)*h*.3,w*.5,h*.28,[A,B,'#fa5482','#3778fb'][i])));break
 case 'beats':many(3,i=>stripe(0,y+i*22,70+i*30,12,A));circle(w,h*.81,w*.5,B);break
 case 'marker':tilt(-3,()=>stripe(0,h*.29,w,41,A,3));break
 case 'browse':grid(2,3,y,h*.23,14);fade(.56);break
 case 'speed':tilt(-15,()=>many(18,i=>stripe((i%4)*-42,y+i*35,w*(.4+.1*(i%5)),5,B+'87')));break
 case 'chat':many(4,i=>{stripe(i%2?-12:w-143,y+i*h*.15,159,69,i%2?A:B,32);circle(i%2?17:w-21,y+34+i*h*.15,10,I)});break
 case 'moment':full();fade();c.strokeStyle=I+'96';c.strokeRect(w*.075,y,w*.85,h*.56);break
 case 'wall':tilt(-14,()=>grid(3,5,-100,h*.26));stripe(0,h*.31,w,h*.32,color+'ef',0);break
 case 'feature':glow(w/2,h*.64,w,A);stripe(0,h*.36,w,58,B,3);break
 case 'live':glow(w*.5,h*.76,w*.64,A);many(3,i=>tile(i*w*.34,h*.38,w*.32,h*.38,i,60));break
 case 'glow':tile(0,y,w,h*.67);fade();glow(w,h,w,A+'a0');break
 }
 c.restore()
}
