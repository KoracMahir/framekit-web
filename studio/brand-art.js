function drawBrand(ctx){
 const {c,w,h,s,color,grad,circle,rect,land}=ctx
 const brand=brands[s.theme-22],{base,high,accent,motif,ink}=brand
 const light=ink!=='#ffffff',i=s.tone%4
 const A=[accent,high,accent,high][i],B=i%2?accent:high
 const x=500,y=500*h/w
 c.save();c.scale(w/500,w/500)
 if(s.layout==='Bottom'){if(land){c.translate(x,0);c.scale(-1,1)}else{c.translate(0,y);c.scale(1,-1)}}
 function glow(u,v,r,col,opacity){
 let g=c.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,col+opacity);g.addColorStop(1,col+'00');circle(u,v,r,g)
 }
 function ring(u,v,r,col,weight=1){
 c.beginPath();c.arc(u,v,r,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=weight;c.stroke()
 }
 rect(0,0,x,y,0,color)
 glow(380,.64*y,480,A,light?'70':'92')
 glow(40,.85*y,365,B,light?'60':'87')
 if(motif==='stars'){
 glow(i%2?450:0,.36*y,310,A,'ba')
 glow(i%2?20:500,y*.93,370,'#566aff','e6')
 let seed=1024+i
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 for(let k=0;k<220;k++){
 let u=rand()*500,v=rand()*y
 if(v<.23*y&&u>59&&u<440)continue
 let r=.35+rand()**5*2.5
 circle(u,v,r,'#fffeffcb');if(r>2.25)glow(u,v,r*6,'#eab6ff','90')
 }
 for(let k=0;k<24;k++){
 c.beginPath();c.moveTo(-45,y*(.28+i*.04)+k*3);c.bezierCurveTo(155,y*(.33+i*.04)+k*3,280,y*(.93-i*.08)+k*3,570,y*(.63+i*.03)+k*2.8)
 c.strokeStyle=grad(0,0,500,0,'#ffdafb65','#9890ff08','#deb5ff89');c.lineWidth=k%6===0?1.6:.55;c.stroke()
 }
 if(!land){const u=i%2?54:445,v=y*(i%2?.82:.264)
 glow(u,v,80,'#ffe7cc','65')
 c.save();c.translate(u,v);c.rotate(-.65);c.beginPath();c.arc(0,0,28,-.8,Math.PI+.8);c.bezierCurveTo(-27,12,27,12,28*Math.cos(-.8),28*Math.sin(-.8));c.fillStyle='#fff3cd';c.fill();c.restore()}
 }else if(motif==='grid'){
 const step=24
 for(let k=0;k<22;k++)for(let r=0;r<y/step;r++){
 let v=r*step+4,limit=.42+.14*Math.sin(k*.35+i)+.055*Math.cos(k*2)
 let f=Math.sin(k*8+r*5+i)+Math.cos(k+r*8),col=f>.7?accent:f<-.6?high:'#ffffff'
 if(v<y*limit&&v<.22*y)continue
 c.globalAlpha=v<y*limit?.055:v<y*limit+step?.94:Math.max(.08,.6-(v/y-limit)*.72)
 rect(k*step-12,v,20,20,4,col)
 } c.globalAlpha=1
 }else if(motif==='gauge'){
 let u=250,v=y*.63
 for(let j=0;j<5;j++)ring(u,v,222+19*j,accent+(j%2?'4a':'9a'),j%2?1:2)
 for(let k=0;k<144;k++){
 c.save();c.translate(u,v);c.rotate(Math.PI*k/72)
 rect(212,0,k%6?12:30,k%6?1.5:3,1,k%6?high+'bc':accent)
 c.restore()
 }
 glow(10,y*.4,188,accent,'8a')
 for(let k=0;k<12;k++)rect(0,y*.83+k*10,500,1,0,high+'3d')
 }else if(motif==='scan'){
 c.save();c.translate(245,y*.64);c.rotate(i%2?.23:-.24)
 rect(-420,-238,850,480,82,A)
 for(let j=0;j<18;j++)rect(-420,-246-j*8,850,492+j*16,68,A+'70',1)
 c.restore()
 for(let j=0;j<78;j++)rect(8+j*6.3,y*.92,1+(j*7%4),y*.12,0,ink+'44')
 for(let j=0;j<2;j++){
 c.save();if(j){c.translate(500,y*1.2);c.rotate(Math.PI)}
 c.lineWidth=6;c.lineCap='round';c.strokeStyle=ink;c.beginPath();c.moveTo(27,y*.32+39);c.arcTo(27,y*.32,65,y*.32,15);c.lineTo(65,y*.32);c.stroke();c.restore()
 }
 }else if(motif==='balls'){
 for(let j=0;j<9;j++){
 let u=j%2?484:13,v=y*(.32+j*.088),r=24+(j*11)%46
 const g=c.createRadialGradient(u-r*.32,v-r*.44,2,u,v,r)
 g.addColorStop(0,'#fff');g.addColorStop(.23,j%3?A:B);g.addColorStop(1,'#051512');circle(u,v,r,g)
 }
 }else if(motif==='petal'){
 c.save();c.translate(250,y*.71);c.rotate(.4*i)
 for(let k=0;k<18;k++){c.rotate(Math.PI/9);c.beginPath();c.ellipse(166,0,158,56,0,0,Math.PI*2);c.fillStyle=grad(20,-45,270,44,A+'50',B+'b0','#ffffff62');c.fill();c.strokeStyle='#ffffff9d';c.lineWidth=1;c.stroke()}c.restore()
 }else if(motif==='blueprint'){
 for(let r=0;r<30;r++){rect(r*25,0,1,y,0,A+'24');rect(0,r*40,500,1,0,A+'32')}
 rect(35,y*.32,430,y*.55,3,A,2);ring(35,y*.32,8,A,2);ring(465,y*.87,8,A,2)
 }else{
 for(let r=0;r<56;r++){c.beginPath();c.moveTo(0,y*.32+r*11);c.bezierCurveTo(168,y*.3+r*7,375,y*.67+r*8,500,y*.42+r*11);c.lineWidth=1.7;c.strokeStyle=r%4?A+'80':B;c.stroke()}
 }
 rect(0,0,x,y,0,land?grad(0,0,232,0,color,color+'ed',color+'00'):grad(0,0,0,y*.31,color+'c0',color+'00'))
 c.restore()
}
function brandScreen({c,s,rect,circle,grad,txt,pic,img,sh,land}){
 const b=brands[s.demo-100],i=s.page,ref=b.files[i],isLight=b.ink!=='#ffffff'
 const bg=isLight?'#fffdf9':'#111421',fg=isLight?'#1e2027':'#ffffff',soft=isLight?'#f2f1ee':'#202536',muted=isLight?'#65707e':'#b6bfd0',ac=b.accent
 rect(0,0,400,sh,0,bg)
 const center=(v,y,n,col=fg,font='DM')=>txt(v,200,y,n,col,true,'center',font,340)
 if(img&&img.height/img.width>1.86){
 pic(img,0,0,400,sh,0,s.fit!=='Cover')
 return
 }
 if(img&&land){pic(img,0,0,400,sh,0,true);return}
 if(land){center(b.name,sh*.33,25,fg);center(b.features[i],sh*.61,29,ac);return}
 if(img&&['roomfit','vellum','sap'].includes(b.id)){
 pic(img,0,0,400,sh)
 rect(0,0,400,sh,0,grad(0,0,0,sh,'#00000050','#00000000','#00000000','#00000077'))
 rect(18,sh-120,364,90,23,'#ffffffed');txt(b.name,37,sh-82,22,'#171717');txt(b.features[i],37,sh-52,17,'#515158',false)
 circle(337,sh-75,23,ac);txt('✓',337,sh-66,23,'#ffffff',true,'center')
 return
 }
 txt('9:41',36,36,15,fg);rect(331,25,26,12,4,fg);for(let r=0;r<4;r++)rect(302+r*5,33-r*2,3.5,4+r*2,1,fg)
 txt(b.name,23,105,b.name.length>14?27:33,fg,true,'left','DM',305)
 circle(352,92,22,ac);txt(b.name[0],352,99,19,b.ink,true,'center')
 if(b.id==='howmch'){
 if(i===1){
 txt('Calculator',22,168,23);rect(18,194,364,194,24,'#f2f3e9')
 txt('USD',38,258,19);txt('$89.99',357,263,44,fg,true,'right','DM');rect(38,292,324,1,0,'#cfcec4')
 txt('BAM',38,345,19);txt('160.15 KM',357,351,40,ac,true,'right','DM')
 for(let k=0;k<12;k++){let u=k%3*124+19,v=413+Math.floor(k/3)*89;rect(u,v,114,78,20,k===11?ac:'#f1f2ec');txt(['1','2','3','4','5','6','7','8','9','.','0','⌫'][k],u+57,v+49,29,fg,true,'center')}
 }else{
 txt(i===2?'Choose currency':'History',22,179,29)
 const rows=i===2?['USD|US Dollar','EUR|Euro','BAM|Convertible mark','GBP|British Pound','JPY|Japanese Yen','CHF|Swiss Franc']:['$89.99|160.15 KM','€24.50|47.92 KM','€8.00|15.65 KM','€15.00|29.34 KM','€9.50|18.58 KM']
 rows.forEach((r,k)=>{const [a,z]=r.split('|'),y=215+k*93;rect(19,y,362,81,19,k===0?ac:'#f2f3e9');txt(a,36,y+50,21);txt(z,354,y+50,18,fg,false,'right')})
 }
 return
 }
 if(b.id==='vokle'){
 const words=['CLOUD','PEARL','TRAIL','TRAIN','','']
 words.forEach((word,k)=>{for(let j=0;j<5;j++){let u=33+68*j,v=180+k*68;rect(u,v,61,61,9,k===3||k===2&&j<4?ac:k<3&&j===1?b.high:soft);txt(word[j]||'',u+30,v+41,30,fg,true,'center')}})
 center(b.features[i],645,23);center('Q W E R T Y U I O P',723,20,muted)
 return
 }
 const heading=b.features[i]
 txt(heading,24,166,22,fg,true,'left','Inter',348)
 if(img){
 rect(15,192,370,257,21,'#ffffff');pic(img,24,206,352,229,10,true)
 }else if(ref==='time'||ref==='calendar'){
 rect(17,192,366,257,21,soft);txt('September',38,235,24,fg)
 for(let k=0;k<28;k++){let u=54+k%7*48,v=275+38*Math.floor(k/7);if(k===16)circle(u,v-5,17,ac);txt(String(k+1),u,v,15,fg,true,'center')}
 }else{
 rect(17,192,366,257,21,soft)
 txt(ref==='metrics'?'Weekly overview':'Overview',36,232,18,muted)
 for(let k=0;k<7;k++){let u=37+k*47,val=41+((k*71+31*i)%103);rect(u,394-val,30,val,9,k===4?b.high:ac);txt('MTWTFSS'[k],u+15,424,14,muted,false,'center')}
 }
 b.features.forEach((t,k)=>{let v=474+k*77;rect(17,v,366,66,18,soft);circle(51,v+33,14,k%2?b.high:ac);txt(t,80,v+40,18,fg,true,'left','Inter',235);txt('›',350,v+42,26,muted)})
}
