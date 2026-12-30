// Original art directions. Gallery labels describe broad design techniques, not copied artwork.
const studioStart=themes.length
const studioStyles=[
 ['Quiet Minimal','Minimalist','f4f3ef e6e2da 252923 18221d','Manrope','quiet','hero'],
 ['Modern Editorial','Modern','f2f0eb ffa785 121c37 151c2e','Fraunces','editorial','editorial'],
 ['Dimensional Stage','3D','17172b 9487ff 5654df ffffff','Space','stage','duo'],
 ['Pixel Arcade','Pixel Art','15243f f4dc51 67d4c7 ffffff','Space','pixel','hero'],
 ['Handmade Notes','Hand-drawn','f7ead5 f9c455 3b624f 262c22','Caveat','sketch','stack'],
 ['Watercolor Wash','Watercolor','fce9e6 b0c9ea f4aeac 382c48','Playfair','wash','hero'],
 ['Function First','Functional','f2f5f8 d7e3ec 496a85 162c3b','Inter','functional','detail'],
 ['Flat Illustrations','2D · Flat Design','f9d556 13684f ff8f61 1c2820','Poppins','flat','hero'],
 ['Comic Panels','Comic','ffec72 284fea f2758b 202a39','Barlow','comic','detail'],
 ['Retro Print','Retro','f9dcc4 d24d3f 24524d 382627','Oswald','retro','editorial'],
 ['After Hours','Dark Mode','0c1327 223c75 9e98ff ffffff','Space','dark','hero'],
 ['Swiss Brutal','Brutalist · Edgy','f4f2e9 f14638 243bff 171818','Oswald','brutal','editorial'],
 ['Colour Carnival','Maximalism · Colorful','462cd4 ff9d50 ffe554 ffffff','Poppins','max','duo'],
 ['Soft Play','Whimsical · Cartoon','e8e4ff af9af8 ffc8c0 342451','Nunito','cartoon','hero'],
 ['Statement Type','Bold','162a27 caff4c 275d48 ffffff','Oswald','bold','crop'],
 ['Cut Paper Collage','Collage','e9d6c1 7396ba e5aa52 362a26','Fraunces','collage','stack'],
 ['Mono Studio','Monochromatic','e6e7e6 b4b8b8 373c3b 1c2120','Inter','mono','hero'],
 ['Lifestyle Photo','Photographic','1d332c 53796b f3d9a3 ffffff','Manrope','photo','editorial'],
 ['Organic Flow','Organic','f0e6ce 75976d c8dbaa 234737','Fraunces','organic','hero'],
 ['Aurora Mesh','Gradient','15133a 7149ee e966ac ffffff','Space','mesh','hero'],
 ['Panorama','Continuous background','1b253f 6d63ef cdd5ff ffffff','DM','panorama','hero'],
 ['Glass Card','Glassmorphism','233158 7799fc d3e4ff ffffff','Manrope','glass','detail'],
 ['Floating Pair','Multiple devices','e3edfb 4989e9 95dabf 193a51','Space','float','duo'],
 ['Edge to Edge','Full bleed','172a34 83e8d6 4e9eaa ffffff','DM','edge','bleed'],
 ['Feature Zoom','Feature callout','e8efff 6a72e8 a5c7ff 283356','Inter','focus','detail'],
 ['Alternating Layout','Asymmetric composition','f7e3db df6e63 575ab2 302b45','Fraunces','split','alternating'],
 ['Gallery Grid','Bento · Modular','e9e7e2 a3b9b0 383b3a 202524','Manrope','grid','stack'],
 ['Story Statement','Text-only · Editorial sequence','243b2b c7ed70 e4ead2 ffffff','Fraunces','statement','statement']
].map(([name,tags,pal,font,art,composition],i)=>{
 const [base,accent,high,ink]=pal.split(' ').map(x=>'#'+x)
 themes.push([name,base,accent,high,ink,ink==='#ffffff'?1:0,font,font==='Oswald'?84:72])
 return {id:studioStart+i,name,tags,base,accent,high,ink,font,art,composition}
})
const styleById=id=>studioStyles[id-studioStart]
const mobileIDs=new Set(['howmch','dreamthread','streakscape','koliko','roomfit','lipodieta'])
const isMobileKit=i=>mobileIDs.has(brands[i]?.id)
const projectPlans={
 howmch:[0,19,24,20],dreamthread:[10,5,21,25],streakscape:[14,2,26,20],koliko:[6,10,24,16],roomfit:[17,1,22,25],lipodieta:[18,5,6,21]
}
const conceptNames=['A · Clarity','B · Expression','C · Feature focus','D · Campaign']
function styleValues(id,a,i,brand=null){
 const t=styleById(id)
 if(!t)return {composition:null}
 const b=brand
 const dark=t.ink==='#ffffff'
 // Match app accents while retaining the intended light/dark hierarchy.
 const branded=b?{accent:b.accent,highlight:b.high,color:dark?(b.ink==='#ffffff'?b.base:t.base):(b.ink!=='#ffffff'?b.base:t.base),fg:dark?'#ffffff':(b.ink!=='#ffffff'?b.ink:t.ink)}:{accent:t.accent,highlight:t.high,color:t.base,fg:t.ink}
 const mode=t.composition
 const bottom=mode==='alternating'?i%2===1:['hero','editorial'].includes(mode)&&i%2===1
 const align=mode==='editorial'?(i%2?'right':'left'):'center'
 return {...branded,composition:mode,styleSlot:i%4,layout:mode==='bleed'?'Image only':bottom?'Bottom':'Full device',angle:mode==='duo'?[0,-8,8,0][i%4]:0,x:0,y:0,scale:100,frame:mode==='bleed'?'None':a.frame==='None'?'Titanium':a.frame,align,copyX:0,copyY:0}
}
function applyStudio(a,id,i,b=null){
 Object.assign(a,themeValues(id),styleValues(id,a,i,b))
}
function ensureMobileCatalog(){
 if(state.galleryVersion)return
 const active=state.projects[state.pi]
 const reject=q=>q.kitId&&!mobileIDs.has(q.kitId)||q.name==='Roam Travel'&&!q.kitId&&!q.lists.some(l=>l.sets.some(set=>set.shots.some(a=>a.img||Object.values(a.local||{}).some(v=>v.img))))
 state.archivedProjects??=[]
 const kept=state.projects.filter(q=>!reject(q))
 state.archivedProjects.push(...state.projects.filter(reject))
 state.projects=kept
 for(let i=0;i<brands.length;i++)if(isMobileKit(i)&&!kept.some(q=>q.kitId===brands[i].id))kept.push(projectTemplate(i))
 for(const q of kept){
 const b=brands.find(a=>a.id===q.kitId)
 if(!b)continue
 const plans=projectPlans[b.id]
 if(!plans)continue
 const original=q.lists[0]
 for(let i=0;i<4;i++){
 if(q.lists.some(l=>l.concept===i||l.name===conceptNames[i]))continue
 const l=copy(original);l.name=conceptNames[i];l.concept=i
 for(const set of l.sets)set.shots.forEach((a,j)=>{
 applyStudio(a,studioStart+plans[i],j,b);a.bg=null
 for(const local of Object.values(a.local||{}))if(local.bg)local.bg=null
 })
 q.lists.push(l)
 }
 }
 state.pi=Math.max(0,kept.indexOf(active));state.galleryVersion=1
}
function paintStudio(ctx){
 const {c,w,h,s,color,rect,circle,grad,photos,pic,land,photoBackground,slot,total}=ctx,t=styleById(s.theme)
 const ac=s.accent||t.accent,hi=s.highlight||t.high,fg=s.fg||t.ink
 const art=t.art,idx=(slot??s.styleSlot??s.tone)%4,W=500,H=500*h/w
 const alpha=(v,a)=>v+a
 c.save();c.scale(w/W,w/W)
 function path(points,fill){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill()}
 function ellipse(x,y,rx,ry,fill,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);c.fillStyle=fill;c.fill()}
 function ring(x,y,r,col,weight=1){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=weight;c.stroke()}
 function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');circle(x,y,r,g)}
 const lo=H*.34
 rect(0,0,W,H,0,color)
 switch(art){
 case 'quiet':rect(24,lo,W-48,H-lo-34,55,alpha(ac,'22'));break
 case 'editorial':rect(0,H*.325,W,H*.675,0,ac+'38');rect(24,H*.31,452,1,0,fg+'48');circle(418,H*.82,130,hi+'55');break
 case 'stage':glow(250,H*.55,390,ac+'aa');ellipse(250,H*.93,235,60,grad(0,H*.88,0,H,'#ffffff44','#080a1722'));for(let i=0;i<3;i++)ring(250,H*.68,200+i*34,hi+'44',1.4);break
 case 'pixel':for(let x=0;x<20;x++)for(let y=0;y<Math.ceil(H/25);y++){let seed=(x*53+y*37+idx*43)%17;if(y>H*.29/25&&seed<5)rect(x*25,y*25,23,23,2,seed%2?ac+'99':hi+'77')}break
 case 'sketch':for(let i=0;i<8;i++){c.beginPath();c.moveTo(-30,H*(.38+i*.065));c.bezierCurveTo(80,H*(.28+i*.065),420,H*(.7+i*.05),540,H*(.55+i*.05));c.strokeStyle=(i%2?ac:hi)+'aa';c.lineWidth=2;c.stroke()}circle(430,H*.38,46,ac+'66');break
 case 'wash':for(let i=0;i<12;i++)glow((i*143)%500,H*(.35+(i%5)*.14),130+(i%3)*60,(i%2?ac:hi)+'57');break
 case 'functional':for(let x=24;x<500;x+=38)rect(x,lo,1,H-lo-24,0,hi+'26');for(let y=lo;y<H;y+=38)rect(24,y,452,1,0,hi+'26');rect(24,lo,452,H-lo-24,26,ac+'30',1);break
 case 'flat':circle(450,H*.52,195,hi);circle(32,H*.83,180,ac);rect(35,H*.63,430,H*.33,145,ac+'66');break
 case 'comic':path([[0,lo],[500,H*.49],[500,H],[0,H]],hi);for(let i=0;i<18;i++)for(let j=0;j<12;j++)if((i+j)%2===0)circle(i*31,j*31+H*.62,4,fg+'50');path([[25,H*.32],[120,H*.32],[52,H*.51]],ac);break
 case 'retro':for(let i=0;i<4;i++){c.save();c.translate(250,H*.68);c.rotate(-.38);rect(-320+i*46,-330,26,660,13,i%2?hi:ac);c.restore()}circle(455,H*.76,170,hi+'60');break
 case 'dark':glow(340,H*.71,375,ac+'aa');for(let i=0;i<6;i++)ring(250,H*.715,187+i*30,hi+'30');break
 case 'brutal':rect(18,lo,464,H-lo-18,0,hi+'1e');rect(18,lo,464,H-lo-18,0,fg,2);rect(0,H*.86,500,H*.14,0,ac);rect(18,H*.86,464,2,0,fg);break
 case 'max':for(let i=0;i<12;i++){let x=((i*137)%530)-20,y=H*(.37+((i*17)%60)/100);ellipse(x,y,50+i%3*48,75+i%3*30,i%2?ac:hi,i*.5)}break
 case 'cartoon':for(let i=0;i<9;i++){let x=(i*97)%540-20,y=H*(.41+((i*19)%55)/100);circle(x,y,42+i%3*21,i%2?ac:hi)}break
 case 'bold':path([[0,H*.35],[500,H*.45],[500,H],[0,H]],ac);for(let i=0;i<5;i++)rect(16+i*13,H*.85,5,H*.13,2,fg+'50');break
 case 'collage':for(let i=0;i<5;i++){c.save();c.translate(i*120,H*(.39+i*.11));c.rotate(i%2?.23:-.22);rect(-90,-35,235,260,2,i%2?ac:hi);c.restore()}break
 case 'mono':rect(0,lo,500,H-lo,0,grad(0,lo,500,H,ac,hi));break
 case 'photo':pic(photoBackground||photos[[0,2,5,9][idx]],0,H*.32,W,H*.68);rect(0,H*.32,W,H*.68,0,grad(0,H*.32,0,H,color+'ff',color+'50',color+'00'));break
 case 'organic':ellipse(170,H*.65,285,H*.43,ac,.42);ellipse(475,H*.85,210,H*.38,hi,-.6);break
 case 'mesh':glow(450,H*.45,350,ac+'ed');glow(40,H*.84,400,hi+'c7');glow(450,H*.96,250,ac+'ab');break
 case 'panorama':{const offset=(slot??idx)*W,span=W*Math.max(1,total||4);const g=grad(-offset,0,span-offset,H,color,ac,hi,color);rect(0,0,W,H,0,g);c.save();c.translate(-offset,0);for(let i=0;i<4;i++){c.beginPath();c.moveTo(0,H*(.52+i*.08));c.bezierCurveTo(span*.35,H*(.2+i*.08),span*.65,H*(.98+i*.04),span,H*(.35+i*.08));c.strokeStyle='#ffffff52';c.lineWidth=22;c.stroke()}c.restore();rect(0,0,W,H*.37,0,grad(0,0,0,H*.37,color+'de',color+'00'));break}
 case 'glass':glow(420,H*.48,330,ac+'ba');glow(50,H*.92,400,hi+'85');rect(20,lo,460,H-lo-20,40,'#ffffff20');rect(20,lo,460,H-lo-20,40,'#ffffff66',1);break
 case 'float':ellipse(250,H*.68,295,370,ac+'50',.25);circle(439,H*.38,65,hi);break
 case 'edge':glow(250,H*.55,400,ac+'99');break
 case 'focus':rect(20,lo,460,H-lo-20,35,ac+'32');ring(250,H*.69,205,hi+'88',2);ring(250,H*.69,220,hi+'55',1);break
 case 'split':path([[0,H*.45],[500,H*.25],[500,H],[0,H]],ac+'76');break
 case 'statement':ellipse(470,H*.87,260,260,ac+'34',.2);rect(28,28,W-56,H-56,34,hi+'55',1.5);break
 case 'grid':for(let i=0;i<6;i++){let col=i%2,row=Math.floor(i/2);rect(15+col*242,lo+row*(H-lo)/3,228,(H-lo)/3-12,28,(i%2?ac:hi)+'4d')}break
 }
 // Fine finish marks give each gallery direction a distinct signature at full export size.
 c.save();c.lineCap='round';c.lineJoin='round'
 switch(art){
  case 'quiet': for(let i=0;i<4;i++)ring(444,H*.8,28+i*22,28+i*22,ac+'45',1);circle(55,H*.79,3,hi+'c8');break
  case 'editorial': rect(32,H*.39,64,2,0,ac+'bb');rect(32,H*.405,36,1,0,fg+'68');rect(421,H*.79,38,1,0,fg+'60');break
  case 'stage': for(let i=0;i<4;i++){c.beginPath();c.ellipse(250,H*.91,126+i*37,18+i*5,0,0,Math.PI*2);c.strokeStyle=i%2?hi+'61':ac+'63';c.lineWidth=1.2;c.stroke()}break
  case 'pixel': for(let i=0;i<12;i++){let x=((i*83)%480),y=H*(.43+(i*29%49)/100);rect(x,y,8+(i%3)*3,8+(i%3)*3,0,i%2?hi+'c0':ac+'c0')}break
  case 'sketch': c.setLineDash([4,6]);c.strokeStyle=fg+'78';c.lineWidth=1.3;c.beginPath();c.arc(426,H*.77,28,0,Math.PI*1.7);c.stroke();c.setLineDash([]);for(let i=0;i<4;i++){let x=55+i*12;c.beginPath();c.moveTo(x,H*.86);c.lineTo(x+7,H*.84);c.strokeStyle=ac+'ba';c.lineWidth=1.5;c.stroke()}break
  case 'wash': for(let i=0;i<4;i++){c.beginPath();c.ellipse(427,H*.78,18+i*13,9+i*9,-.3,0,Math.PI*2);c.strokeStyle=i%2?ac+'50':hi+'52';c.lineWidth=1.2;c.stroke()}break
  case 'functional': for(let i=0;i<5;i++){let y=H*(.42+i*.035);rect(32,y,5,1,0,fg+'66');rect(42,y,58+(i%3)*12,1,0,fg+'38')}rect(405,H*.87,62,1,0,ac+'9c');break
  case 'flat': for(let i=0;i<8;i++){let a=i*Math.PI/4,x=440+Math.cos(a)*28,y=H*.79+Math.sin(a)*28;c.beginPath();c.moveTo(440+Math.cos(a)*38,H*.79+Math.sin(a)*38);c.lineTo(440+Math.cos(a)*55,H*.79+Math.sin(a)*55);c.strokeStyle=fg+'78';c.lineWidth=2;c.stroke()}break
  case 'comic': for(let i=0;i<6;i++){let y=H*(.42+i*.025);c.beginPath();c.moveTo(23,y);c.lineTo(23+28+(i%3)*13,y);c.strokeStyle=fg+'72';c.lineWidth=i%2?1:2;c.stroke()}break
  case 'retro': for(let i=0;i<25;i++){let x=378+(i%5)*13,y=H*.78+Math.floor(i/5)*13;circle(x,y,1.6,fg+'69')}rect(28,H*.42,22,1,0,ac+'c8');rect(28,H*.42,1,22,0,ac+'c8');break
  case 'dark': for(let i=0;i<28;i++){let x=(i*71)%490,y=H*(.4+(i*31%54)/100);circle(x,y,i%6===0?2.4:1.1,hi+'b0')}break
  case 'brutal': rect(24,H*.39,18,18,0,fg,1);rect(458,H*.39,18,18,0,fg,1);rect(24,H*.91,18,18,0,fg,1);rect(458,H*.91,18,18,0,fg,1);break
  case 'max': for(let i=0;i<9;i++){let x=38+i*53,y=H*(.91+(i%2)*.03);c.beginPath();c.moveTo(x,y);c.lineTo(x+22,y-7);c.lineTo(x+37,y);c.strokeStyle=i%2?hi+'cb':ac+'cb';c.lineWidth=2.5;c.stroke()}break
  case 'cartoon': for(let i=0;i<6;i++){let x=35+i*81,y=H*(.89+(i%2)*.025);circle(x,y,4,fg+'85');circle(x+11,y-7,2,fg+'75')}break
  case 'bold': rect(28,H*.9,108,4,0,fg);rect(28,H*.917,54,2,0,fg+'75');break
  case 'collage': for(let i=0;i<4;i++){let x=65+i*101;c.save();c.translate(x,H*.88);c.rotate(i%2?.09:-.09);rect(-12,-4,26,10,2,hi+'c9');c.restore()}break
  case 'mono': for(let i=0;i<7;i++){let y=H*(.42+i*.035);c.beginPath();c.moveTo(0,y);c.bezierCurveTo(135,y-26,310,y+21,500,y-9);c.strokeStyle=i%2?'#ffffff35':fg+'2b';c.lineWidth=1.1;c.stroke()}break
  case 'photo': rect(17,H*.35,466,H*.62,0,'#ffffff4d',1);rect(24,H*.365,452,H*.59,0,'#ffffff2d',1);break
  case 'organic': for(let i=0;i<5;i++){let x=430+i*12,y=H*(.65+i*.045);c.beginPath();c.ellipse(x,y,21,8,-.6,0,Math.PI*2);c.fillStyle=i%2?ac+'82':hi+'84';c.fill();c.beginPath();c.moveTo(x-17,y+8);c.quadraticCurveTo(x,y+2,x+17,y-8);c.strokeStyle='#ffffff6b';c.lineWidth=1;c.stroke()}break
  case 'mesh': for(let i=0;i<20;i++){let x=25+(i*43)%455,y=H*(.4+(i*17%54)/100);circle(x,y,1.4,i%2?'#ffffff88':ac+'b0')}break
  case 'panorama': c.beginPath();c.moveTo(0,H*.92);c.bezierCurveTo(120,H*.83,300,H*.99,500,H*.84);c.strokeStyle='#ffffff65';c.lineWidth=1.4;c.stroke();for(let i=0;i<4;i++)circle((slot??idx)*95+i*56,H*(.87+(i%2)*.045),2.3,'#ffffffb5');break
  case 'glass': rect(30,H*.39,440,H*.54,32,'#ffffff18',1);rect(36,H*.4,2,62,1,'#ffffffa0');rect(42,H*.4,54,1,0,'#ffffff80');break
  case 'float': for(let i=0;i<3;i++){c.beginPath();c.ellipse(425,H*.75,40+i*18,18+i*10,-.4,0,Math.PI*2);c.strokeStyle=i%2?hi+'7a':ac+'7a';c.lineWidth=1.2;c.stroke()}break
  case 'edge': for(let i=0;i<4;i++){let q=20+i*8;c.beginPath();c.moveTo(q,H*.41);c.lineTo(q,H*.41+18);c.moveTo(q,H*.41);c.lineTo(q+18,H*.41);c.moveTo(500-q,H*.92);c.lineTo(500-q,H*.92-18);c.moveTo(500-q,H*.92);c.lineTo(500-q-18,H*.92);c.strokeStyle=hi+'bb';c.lineWidth=1.3;c.stroke()}break
  case 'focus': for(let i=0;i<3;i++){let x=422+i*11;c.beginPath();c.arc(x,H*.78,8+i*7,Math.PI*.72,Math.PI*1.8);c.strokeStyle=i%2?hi+'88':ac+'88';c.lineWidth=1.1;c.stroke()}break
  case 'split': c.beginPath();c.moveTo(22,H*.9);c.lineTo(478,H*.73);c.strokeStyle=fg+'54';c.lineWidth=1;c.stroke();for(let i=0;i<5;i++)circle(45+i*14,H*(.89-i*.005),1.5,ac+'bb');break
  case 'statement': rect(32,H*.38,32,2,0,hi+'ce');rect(32,H*.39,2,26,0,hi+'ce');rect(436,H*.9,32,2,0,hi+'ce');rect(466,H*.875,2,27,0,hi+'ce');break
  case 'grid': for(let i=0;i<6;i++){let x=28+(i%2)*242,y=H*(.39+Math.floor(i/2)*.17);rect(x+12,y+12,36,2,0,fg+'62');circle(x+212,y+13,2.3,ac+'c9')}break
 }
 c.restore()
 c.restore()
}
