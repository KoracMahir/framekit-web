
const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
let code=[...fs.readFileSync('studio/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>fs.readFileSync('studio/'+m[1],'utf8')).join('\n;\n').replace(/\nstart\(\)\s*$/,'')
const empty=()=>{},gradient=()=>({addColorStop:empty}),box=()=>({x:0,y:0,width:900,height:600})
function element(){
 const el={parentElement:{classList:{toggle:empty}},dataset:{},classList:{add:empty,remove:empty,toggle:empty},scrollTo:empty,querySelector:find,querySelectorAll:()=>[],focus:empty,click:empty,setAttribute:empty,remove:empty,style:{setProperty:empty},addEventListener:empty,getBoundingClientRect:box,clientWidth:900,clientHeight:600,scrollWidth:950,scrollHeight:900,firstChild:{style:{}},append:empty}
 let ctx=new Proxy({canvas:el,measureText:s=>({width:String(s).length*11}),createRadialGradient:gradient,createLinearGradient:gradient,createConicGradient:gradient,getTransform:()=>({inverse:empty})},{get:(o,k)=>o[k]??empty})
 el.getContext=()=>ctx;return el
}
const tree={},find=q=>q==='.atCurrent'?null:tree[q]??=element()
let root
const document={...element(),body:element(),fonts:{add:empty,load:empty},createElement:n=>n==='div'?(root=element()):element()}
let ctx=vm.createContext({document,window:element(),structuredClone,console,assert,setTimeout,clearTimeout,location:{search:''},Image:class{width=600;height=800;async decode(){}},FontFace:class{async load(){}},IntersectionObserver:class{disconnect(){}},URLSearchParams,Path2D:class{},innerWidth:1400})
vm.runInContext(code,ctx)
function action(command){root.onclick({target:{closest:()=>({dataset:{a:command}})}})}
function cards(size){assert.equal((root.innerHTML.match(/class="atCard /g)||[]).length,size)}
async function test(){
 vm.runInContext("state.projects=[atlasSample()];sync();familyInit();assert.ok(valid(p));closePanel=()=>{};Atlas.open()",ctx)
 cards(12);action('L:bs-BA');cards(20);action('V:1');cards(15);action('strips');cards(60);action('hide:bs-BA');cards(40);action('restore');cards(60)
 console.log('OK · simulated board · 12 covers, BS 20, B 15, all 60, hide/restore')
 await vm.runInContext(`(async()=>{
 await ready
 for(let id=0;id<50;id++)for(let i=0;i<5;i++){
 let a=copy(d.shots[i]);arrange(a,directionStart+id,i)
 let cv=document.createElement('canvas')
 await render(cv,view(a,'bs-BA'),{...d,slot:i,lang:'bs-BA'},3)
 assert.equal(cv.height,226)
 }
 for(let dev=0;dev<7;dev++)for(let land of [true,false]){
 let set={...d,dev,land,lang:p.lang,slot:0},cv=document.createElement('canvas')
 await render(cv,s,set);assert.deepEqual([cv.width,cv.height],dims(set))
 }
 })()`,ctx)
 console.log('OK · 250 render calls and 14 device dimensions · simulated graphics API')
}
test().catch(e=>{console.error(e);process.exitCode=1})

