const looks=[
 {name:'Sunroom',font:'Fraunces',ink:'#321f14',base:'#ffeacf',file:'handheld.png',box:[166,326,283,605],side:0},
 {name:'Blue hour',font:'Space',ink:'#ffffff',base:'#030a1d',file:'handheld.png',box:[183,327,283,605],side:1},
 {name:'Tidal',font:'Manrope',ink:'#05354c',base:'#97eaff',file:'podium.png',box:[158,339,310,691],side:0},
 {name:'Mercury',font:'DM',ink:'#ffffff',base:'#190539',file:'podium.png',box:[158,339,311,691],side:1},
 {name:'Silk',font:'Fraunces',ink:'#38251e',base:'#ffeedb'},
 {name:'Carbon',font:'Space',ink:'#ffffff',base:'#041229'},
 {name:'Laguna',font:'Manrope',ink:'#052e41',base:'#9cecff'},
 {name:'Opal',font:'DM',ink:'#291939',base:'#e7d2ff'}
]
const lookOf=a=>Number.isInteger(a.scene)?looks[a.scene-1]:null
const fixedPhoto=(a,set)=>!!lookOf(a)?.box&&!set.land&&![3,6].includes(set.dev)
function applyLook(a,id){
 if(id&&a.surface){delete a.surface;delete a.previousArt}
 const look=looks[id-1]
 if(look&&!a.scene)a.preScene={fg:a.fg,font:a.font,manualFg:a.manualFg,subcolor:a.subcolor}
 if(!look){if(a.preScene)for(const key of ['fg','font','manualFg','subcolor'])a[key]=a.preScene[key];delete a.preScene;delete a.scene;return}
 Object.assign(a,{scene:id,font:look.font,fg:look.ink,subcolor:null,manualFg:false})
}
function mixScenes(){
 const anchor=lookOf(s)?s.scene:1
 const pair=(anchor-1)%4+1
 const sequence=[pair,pair+4,pair+4,pair]
 checkpoint()
 if(!d.shots.length){d.shots.push(shot(0));sync()}
 d.shots.forEach((a,i)=>{
 const slot=(i-index+d.shots.length)%d.shots.length%4
 applyLook(a,sequence[slot])
 if(slot===1||slot===2)Object.assign(a,{composition:slot===1?'hero':'detail',layout:'Full device',angle:slot===1?-6:0,x:0,y:0,scale:100,frame:'Titanium'})
 })
 $('aside').classList.remove('open');paint();reveal()
}
function setLook(id,whole){
 checkpoint()
 if(!d.shots.length){d.shots.push(shot(0));sync()}
 const group=whole?d.shots:[s]
 group.forEach(a=>applyLook(a,id))
 paint();reveal()
 if(fixedPhoto(s,d))tool('frame',null,false)
 else if(lookOf(s)?.box)toast('Photo scenes use a matching backdrop for landscape and tablet sizes.')
}
function drawLook(c,w,h,s,d,img,rect,grad,mark,screen){
 const look=lookOf(s)
 if(!look||!img)return false
 const photo=fixedPhoto(s,d)
 if(photo){
 const [x,y,bw,bh]=look.box,half=img.width/2
 const factor=Math.max(h*(s.scene<3?.576:.596)/bh,w/(2*Math.min(x+bw/2,half-x-bw/2)))
 const left=w/2-(x+bw/2)*factor,top=h*.291-y*factor
 rect(0,0,w,h,0,look.base)
 c.drawImage(img,look.side*half,0,half,img.height,left,top,half*factor,img.height*factor)
 const sx=left+x*factor,sy=top+y*factor,sw=bw*factor,sh=bh*factor
 c.save();c.translate(sx,sy);c.scale(factor,factor)
 mark('frame',0,0,bw,bh)
 rect(-3,-3,bw+6,bh+6,35,'#070709')
 screen(bw,bh,0,32,true)
 c.restore()
 c.save();rect(sx,sy,sw,sh,32*factor,'#ffffff20',.8);c.clip()
 rect(sx,sy,sw,sh,0,grad(sx,sy,sx+sw,sy+sh,'#ffffff0e','#ffffff00','#00000005'))
 c.restore()
 }else if(look.box){
 const half=img.width/2
 rect(0,0,w,h,0,look.base)
 c.save();c.filter='blur('+Math.round(w*.052*c.getTransform().a)+'px)'
 c.drawImage(img,look.side*half,0,half,img.height*.208,-w*.18,-h*.18,w*1.36,h*1.36);c.restore()
 }else{
 const n=s.scene-5,side=img.width/2,ht=img.height/2,scale=Math.max(w/side,h/ht)
 const dx=(side*scale-w)*(.25+.16*(s.tone%4))
 c.drawImage(img,n%2*side,Math.floor(n/2)*ht,side,ht,-dx,(h-ht*scale)/2,side*scale,ht*scale)
 }
 const bottom=!photo&&s.layout==='Bottom',base=look.base
 const fade=grad(0,bottom?h:0,0,bottom?h*.68:h*.31,base+'ef',base+'c9',base+'00')
 if(d.land)rect(0,0,w,h,0,grad(bottom?w:0,0,w*.52,0,base+'f0',base+'00'))
 else if(photo||s.layout!=='Image only')rect(0,bottom?h*.68:0,w,h*.32,0,fade)
 return photo
}
function scenePanel(){
 return '<div id="scenes" hidden>'+btn('mixscenes','Mix scenes across set','shuffle','mixScenes')+['In hand','Studio','Materials'].map((name,j)=>'<div class="kcap">'+name+'</div><div class="lookGrid">'+looks.map((v,i)=>(j===Math.min(2,Math.floor(i/2)))?'<button class="look" data-look="'+(i+1)+'"><canvas></canvas><span>'+v.name+'</span></button>':'').join('')+'</div>').join('')+btn('unscene','Remove scene','rotate-ccw','outline wide')+'</div>'
}
function renderLooks(){
 for(const button of document.querySelectorAll('[data-look]')){
 const id=+button.dataset.look;const alternate=looks[id-1].box&&(d.land||[3,6].includes(d.dev));button.querySelector('span').textContent=looks[id-1].name+(alternate?' · Backdrop':'')
 button.setAttribute('aria-pressed',id===s.scene)
 button.onclick=e=>{e.stopPropagation();$('aside').classList.remove('open');setLook(id,$('#whole').checked)}
 const cv=button.querySelector('canvas')
 const current=view(s)
 if(cv.lookSource===s&&cv.lookTitle===current.title&&cv.lookImage===current.img&&cv.lookLang===p.lang&&cv.format===d.dev+'-'+d.land)continue
 cv.format=d.dev+'-'+d.land;cv.lookSource=s;cv.lookTitle=current.title;cv.lookImage=current.img;cv.lookLang=p.lang
 const a={...current,layout:'Full device',composition:'hero',angle:0,x:0,y:0,scale:100,copyX:0,copyY:0,bg:null}
 if(!a.img&&a.demo==null&&!a.example)a.demo=0
 applyLook(a,id);render(cv,a,{dev:d.dev,land:d.land,slot:0,lang:p.lang},3)
 }
}
