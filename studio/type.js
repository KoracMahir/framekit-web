const typefaces={DM:'DM Sans',Manrope:'Manrope',Inter:'Inter',Space:'Space Grotesk',Poppins:'Poppins',Montserrat:'Montserrat',Nunito:'Nunito',Playfair:'Playfair Display',Editorial:'Playfair Italic',Fraunces:'Fraunces',Oswald:'Oswald',Barlow:'Barlow Condensed',Caveat:'Caveat',Georgia:'Georgia',Arial:'Arial',monospace:'Monospace'}
const extraFonts={Montserrat:'Montserrat',Poppins:'Poppins',Nunito:'Nunito',Fraunces:'Fraunces',Caveat:'Caveat',Barlow:'BarlowCondensed',Editorial:'PlayfairDisplay'}
const typeReady=Promise.all(Object.entries(extraFonts).map(async([key,file])=>{
 const face=new FontFace(key,'url('+file+'_700Bold'+(key==='Editorial'?'_Italic':'')+'.ttf)',{weight:'700'})
 document.fonts.add(face);await face.load().catch(()=>null)
}))
function renderCopy({s,c,fg,w,h,land,bottom,styled,mark,rect,grad}){
 const isTravel=styled&&s.theme===11
 const center=s.composition==='statement'?w*.5:land?w*(bottom?.808:.192):w*.5
 const statement=s.composition==='statement'
 const baseline=statement?h*.47:land?h/2:h*(bottom?.858:isTravel?.13:.14)
 const maxW=statement?w*.8:land?w*.321:w*.872
 const align=s.align||'center',x=center+(align==='left'?-maxW/2:align==='right'?maxW/2:0)
 const badge=s.badge?.trim(),sub=s.subtitle?.trim()||'',title=s.title.trim()
 const font=s.font||'DM',k=land?Math.min(1,w/1220):Math.min(1,h/995)
 const roomy=['Oswald','Playfair','Editorial','Barlow','Fraunces'].includes(font)
 const maxH=statement?h*.64:land?h*.82:h*(isTravel?.196:.220)
 const spacing=s.tracking??(roomy?-.8:-2.1)
 const tracking=n=>Math.max(-n*.07,spacing*n/74)
 const capSize=(s.subsize||26)*k
 const gap=12*k
 function wrap(str,size,face,bold,extra=0){
 c.font=faceWeight(face,face===font?(s.weight||700):bold?700:400)+' '+size+'px '+face+',sans-serif'
 c.letterSpacing=extra+'px'
 const lines=[]
 for(let block of str.split('\n')){
 let buf=''
 for(let word of block.split(' ')){
 let next=buf?buf+' '+word:word
 if(buf&&c.measureText(next).width>maxW){lines.push(buf);buf=word}else buf=next
 }
 lines.push(buf)
 }
 return str?lines:[]
 }
 let rich=formats(s,'title').length,richSub=formats(s,'subtitle').length
 let size=s.size*k*(statement?1.65:1),rows,leading,subrows,cs=capSize,bh,needed
 for(let step=0;step<120;step++){
 rows=rich?lineModel(c,s,'title',maxW,size,font,s.weight!==400,tracking(size)):wrap(title,size,font,s.weight!==400,tracking(size))
 leading=(rich?Math.max(size,...rows.map(v=>v.h)):size)*(s.leading?s.leading/100:roomy?1.08:1)
 let longest=Math.max(0,...rows.map(l=>rich?l.w:c.measureText(l).width))
 subrows=richSub?lineModel(c,s,'subtitle',maxW,cs,s.subfont||'Inter',false,0):wrap(sub,cs,s.subfont||'Inter',s.subfont&&s.subfont!=='Inter')
 bh=badge?Math.min(54*k,Math.max(35*k,size*.72)):0
 needed=bh+(bh?gap:0)+rows.length*leading+(subrows.length?gap+subrows.length*cs*1.23:0)
 if(needed<=maxH&&longest<=maxW||size<=7)break
 size*=.96
 if(needed>maxH&&cs>size*.37)cs*=.96
 }
 c.canvas.dataset.lines=rows.length;const scale=Math.min(1,maxH/Math.max(needed,1));c.canvas.dataset.fitSize=Math.round(size*scale/k)
 c.save();c.translate((s.copyX||0)*w/100,(s.copyY||0)*h/100);c.translate(center,baseline);c.scale(scale,scale);c.translate(-center,-baseline)
 let top=baseline-needed/2
 if(badge){
 const style=s.badgeStyle||'Laurel'
 const height=bh
 c.save();c.letterSpacing=.7*k+'px';c.font='bold '+height*.54+'px Inter,sans-serif'
 let label=badge.replaceAll('\n',' '),tw=Math.min(c.measureText(label).width,maxW-height*2.3)
 let gold=grad(0,top,0,top+height,'#fff7c7','#f4c66a','#ffe8a4')
 let fill=style==='Gold'?gold:fg
 let pill=['Pill','Gold','Outline'].includes(style)
 if(pill){
 let dark=style==='Gold'||['#ffffff','#fff'].includes(fg)
 rect(center-tw/2-height*.55,top,tw+height*1.1,height,height/2,fill,style==='Outline'?1.7:0)
 if(style!=='Outline')fill=dark?'#191727':'#ffffff'
 }else if(style==='Stars'){
 for(let sign of [-1,1])for(let i=0;i<2;i++){
 c.beginPath()
 for(let u=0;u<10;u++){
 let rad=height*(u%2?.105:.215),a=-Math.PI/2+u*Math.PI/5
 c.lineTo(center+sign*(tw/2+height*(.39+.42*i))+Math.cos(a)*rad,top+height*.5+Math.sin(a)*rad)}
 c.fillStyle=fill;c.fill()
 }
 }else{
 for(let sign of [-1,1]){
 c.save();c.translate(center+sign*(tw/2+height*.2),top+height);c.scale(sign*height/50,height/50)
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(19,-4,28,-22,22,-45);c.lineWidth=1.5;c.strokeStyle=fg;c.stroke()
 for(let i=0;i<6;i++){
 let a=i*.235+.09
 c.save();c.translate(26*Math.sin(a),-39*(1-Math.cos(a))-2-i*1.9);c.rotate(-a)
 for(let dir of [-1,1]){c.beginPath();c.ellipse(4,dir*4.3,7.3,2.6,dir*.7,0,2*Math.PI);c.fillStyle=fg;c.fill()}
 c.restore()
 }c.restore()
 }}
 c.fillStyle=fill;c.textAlign='center';naturalText(c,label,center,top+height*.695,tw)
 mark('badge',center-tw/2-height,top,tw+2*height,height)
 c.restore();top+=bh+gap
 }
 c.textAlign=align
 c.direction=/^[\u0590-\u08ff]/.test(title.replace(/^[^\p{L}]+/u,""))?'rtl':'ltr'
 if(styled&&themes[s.theme][5]&&!s.fg){c.shadowColor='#170a4528';c.shadowBlur=6*c.getTransform().a;c.shadowOffsetY=2*c.getTransform().a}
 c.font=faceWeight(font,s.weight||700)+' '+size+'px '+font+',sans-serif';c.letterSpacing=tracking(size)+'px';c.fillStyle=fg
 if(rich)paintRuns(c,rows,x,top+leading*.5+size*.34,leading,align,fg,maxW);else rows.forEach((l,i)=>naturalText(c,l,x,top+leading*(i+.5)+size*.34,maxW))
 if(rows.length)mark('title',center-maxW/2,top,maxW,leading*rows.length,'',rows.length)
 top+=leading*rows.length+gap
 if(subrows.length){
 c.fillStyle=s.subcolor||fg;c.font=faceWeight(s.subfont||'Inter',s.subfont&&s.subfont!=='Inter'?700:400)+' '+cs+'px '+(s.subfont||'Inter')+',sans-serif';c.letterSpacing='0px'
 if(richSub)paintRuns(c,subrows,x,top+cs*.92,cs*1.23,align,s.subcolor||fg,maxW);else subrows.forEach((l,i)=>naturalText(c,l,x,top+cs*(1.23*i+.92),maxW))
 mark('subtitle',center-maxW/2,top,maxW,subrows.length*cs*1.23,'',subrows.length)
 }
 c.restore()
}
