// Small, offline DOM simulation for exercising the real FrameKit control handlers.
// No layout engine or native canvas. Use v5-review.html for browser validation.
process.chdir(__dirname)
if(!process.argv[2]){
 const run=require('child_process').execFileSync
 for(let dir of ['studio','landing'])run(process.execPath,[__filename,dir],{stdio:'inherit'})
 process.exit(0)
}
const fs=require('fs'),vm=require('vm'),assert=require('assert')
const noop=()=>{},parent=n=>n.parentElement
function parse(html){
 let root=new E('root'),x=root
 for(let [,closing,tag,attrs,txt] of html.matchAll(/<(\/?)([\w-]+)([^>]*)>|([^<]+)/g)){
  if(txt){if(txt.trim())x.append(txt);continue}
  if(closing){while(x!==root&&x.localName!==tag)x=x.parentElement;if(x!==root)x=parent(x);continue}
  let b=new E(tag);x.append(b)
  for(let [,n,v,w,u] of attrs.matchAll(/([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))b.setAttribute(n,v??w??u??'')
  if(!/^(img|input|br|hr|meta|link|path|stop|circle|rect|source)$/.test(tag)&&!attrs.endsWith('/'))x=b
 }
 return root.childNodes.slice()
}
function matches(x,q){
 if(!x||typeof x==='string')return false
 if(q.includes(','))return q.split(',').some(s=>matches(x,s.trim()))
 let parts=q.replace(/>/g,' > ').split(/\s+/)
 function simple(x,t){
  if(!x)return false
  let ok=true
  t=t.replace(/:not\((.*?)\)/g,(_,s)=>{if(matches(x,s))ok=false;return ''}).replace(/:(first-child|last-child|checked|focus-visible)/g,(_,n)=>{if(n==='first-child'?parent(x)?.firstElementChild!==x:n==='last-child'?parent(x)?.lastElementChild!==x:!x.checked)ok=false;return ''})
  t=t.replace(/\[([\w-]+)(?:([*^$]?=)["']?([^"'\]]*)["']?)?\]/g,(_,k,op,v)=>{let a=x.getAttribute(k);if(a==null||(op&&!(op==='='?a==v:op==='^='?a.startsWith(v):a.includes(v))))ok=false;return ''})
  t=t.replace(/([#.])([\w-]+)/g,(_,m,k)=>{if(m==='.'?!x.classList.contains(k):x.id!==k)ok=false;return ''})
  return ok&&(!t||t===x.localName||t==='*')
 }
 let i=parts.length-1;if(!simple(x,parts[i--]))return false
 while(i>=0){x=parent(x);if(parts[i]==='>'){if(!simple(x,parts[--i]))return false}else{while(x&&!simple(x,parts[i]))x=parent(x);if(!x)return false}i--}return true
}
const cap=k=>k.replace(/-(.)/g,(_,l)=>l.toUpperCase())
class E{
 constructor(tag){this.localName=tag;this.tagName=tag.toUpperCase();this.nodeType=1;this.className='';this.attrs={};this.dataset={};this.childNodes=[];this.style={setProperty:noop,removeProperty:noop};this.events={};this.classList={contains:k=>this.className.split(' ').includes(k),add:(...a)=>this.className+=' '+a.join(' '),remove:(...a)=>this.className=this.className.split(' ').filter(s=>!a.includes(s)).join(' '),toggle:(k,v=!this.classList.contains(k))=>v?this.classList.add(k):this.classList.remove(k)}}
 setAttribute(n,v){v=String(v);this.attrs[n]=v;if(n.startsWith('data-'))this.dataset[cap(n.slice(5))]=v;else if(n==='class')this.className=v;else if(n==='checked'||n==='selected'||n==='hidden')this[n]=true;else if(!n.startsWith('aria'))this[n]=v}
 getAttribute(n){return n.startsWith('data-')?this.dataset[cap(n.slice(5))]:n==='class'?this.className:this.attrs[n]??this[n]}
 get children(){return this.childNodes.filter(x=>typeof x!=='string')}
 get firstChild(){return this.childNodes[0]}get lastChild(){return this.childNodes.at(-1)}
 get firstElementChild(){return this.children[0]}get lastElementChild(){return this.children.at(-1)}
 get nextElementSibling(){return parent(this)?.children[parent(this).children.indexOf(this)+1]}
 get previousElementSibling(){return parent(this)?.children[parent(this).children.indexOf(this)-1]}
 get options(){return this.children}get selectedOptions(){return [this.children[this.selectedIndex]]}
 get selectedIndex(){return this.idx??Math.max(0,this.children.findIndex(x=>x.selected))}
 set selectedIndex(i){this.idx=i}
 get value(){return this.localName==='select'?this.selectedOptions[0]?.value||'':this._value??(this.localName==='option'?this.text:'')}
 set value(v){if(this.localName==='select')this.idx=this.children.findIndex(x=>x.value==v);else this._value=String(v)}
 get text(){return this.textContent}set textContent(t){this.replaceChildren(String(t))}get textContent(){return this.childNodes.map(x=>typeof x==='string'?x:x.textContent).join('')}
 get innerText(){return this.textContent}
 get innerHTML(){return this.textContent}set innerHTML(t){this.replaceChildren(...parse(t))}
 get isConnected(){return true}
 remove(i){if(i!=null)return this.children[i]?.remove();if(parent(this))parent(this).childNodes=parent(this).childNodes.filter(x=>x!==this)}
 insert(i,...a){for(let x of a){if(typeof x==='object'){x.remove();x.parentElement=this}this.childNodes.splice(i++,0,x)}}
 append(...a){this.insert(this.childNodes.length,...a)}prepend(...a){this.insert(0,...a)}
 replaceChildren(...a){this.childNodes=[];this.append(...a)}
 before(...a){parent(this).insert(parent(this).childNodes.indexOf(this),...a)}
 after(...a){parent(this).insert(parent(this).childNodes.indexOf(this)+1,...a)}
 replaceWith(...a){this.before(...a);this.remove()}
 insertBefore(a,b){b?b.before(a):this.append(a)}
 insertAdjacentHTML(pos,s){this[({afterbegin:'prepend',beforeend:'append',beforebegin:'before',afterend:'after'})[pos]](...parse(s))}
 querySelectorAll(q){let arr=[];function go(x){for(let z of x.children){if(matches(z,q))arr.push(z);go(z)}}go(this);return arr}
 querySelector(q){return this.querySelectorAll(q)[0]||null}
 matches(q){return matches(this,q)}closest(q){return this.matches(q)?this:parent(this)?.closest(q)}
 addEventListener(k,f){(this.events[k]??=[]).push(f)}
 removeEventListener(){}scrollIntoView(){}scrollTo(){}focus(){}animate(){}select(){}setSelectionRange(){}showModal(){this.open=true}close(){this.open=false}
 dispatchEvent(e){if(!e.target)e.target=this;this['on'+e.type]?.(e);for(let f of this.events[e.type]||[])f(e);if(e.bubbles)parent(this)?.dispatchEvent(e)}
 click(){this.dispatchEvent({type:'click',stopPropagation:noop,preventDefault:noop})}
 add(x){this.append(x)}
 getBoundingClientRect(){return {top:1,bottom:60,left:0,right:50,x:0,y:0,width:50,height:60}}
 getContext(){return new Proxy({canvas:this,createImageData:()=>({data:new Uint8Array(64)}),measureText:s=>({width:String(s).length*10}),createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),getTransform:()=>({inverse:noop})},{get:(o,k)=>o[k]??noop})}
}
let dir=process.argv[2]||'landing',html=fs.readFileSync(dir+'/index.html','utf8')
let d=new E('document');d.innerHTML=html;d.body=d.querySelector('body');d.documentElement=d.querySelector('html');d.createElement=k=>new E(k);d.fonts={load:noop,add:noop};d.getElementById=k=>d.querySelector('#'+k)
let pending=[],w={assert,structuredClone,console,document:d,Event:class{constructor(type,p){Object.assign(this,{type},p)}},Image:class extends E{constructor(){super('img')}async decode(){}},Option:class extends E{constructor(t,v){super('option');this.textContent=t;this.value=v}},location:{search:'',hash:''},history:{},matchMedia:()=>({matches:true}),MutationObserver:class{observe(){}},IntersectionObserver:class{observe(){}disconnect(){}},FontFace:class{async load(){}},innerWidth:1366,innerHeight:850,requestAnimationFrame:noop,cancelAnimationFrame:noop,setTimeout:noop,clearTimeout:noop,addEventListener:noop,queueMicrotask:f=>pending.push(f),URLSearchParams,Intl,DOMPoint:class{constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}},Node:E}
w.window=w;w.top=w;w.self=w;let ctx=vm.createContext(w)
for(let m of html.matchAll(/<script src="([^"]+)"/g)){let src=fs.readFileSync(dir+'/'+m[1],'utf8').replace(/\nstart\(\)\s*$/,'');vm.runInContext(src,ctx,{filename:m[1]})}
function run(code){vm.runInContext(code,ctx);while(pending.length)pending.shift()()}
run("assert(Market.valid('header',3840,1646));assert(!Market.valid('header',3840,1645));assert(Market.valid('search',1920,1280));assert(Market.valid('search',3840,2560));assert(!Market.valid('search',3840,2559));assert(Market.valid('universal',5244,2950));assert(Market.valid('graphic',1024,500))")
if(dir==='landing'){
run("preview(0);assert.equal(all('.mediaSlot').length,5);assert.equal(all('.strip .shot').length,5);all('.marketModes button')[1].click();assert.equal($('.inside').dataset.mode,'search');preview(1);assert.equal(all('.mediaSlot').length,3);assert.equal(all('.mediaTray').length,1);preview(0);all('.marketModes button')[0].click()")
run("assert(L5);assert.equal(all('.atlasFinal button').length,15);assert.equal(all('.miniBoard .shot').length,12)")
run("assert.equal(set,9);arrows[2].click();assert.equal(heroPack,10);assert.equal(all('.fan .zest').length,5);assert.equal(set,9);arrows[0].click();assert.equal(heroPack,9);choose(7)")
run("scenario(1);assert.equal(all('.showGrid button').length,6);all('.showGrid button')[1].click();scenarioView.querySelector('.btn').click();scenario(1);assert.equal(all('.showGrid button').length,6)")
run("assert.equal(all('.showGrid .headline')[0].textContent,'Scan a receipt');assert.equal(all('.showGrid .headline')[1].textContent,'Skeniraj račun')")
run("scenario(2);all('.showGrid button')[7].click();assert.equal(all('#campaignRow button').length,5);scenarioView.querySelector('.btn').click()")
run("assert.equal(current().title,campaign[7][1]);assert.equal(current().color,1);assert.equal($('#scopeRead').textContent.includes('1/5'),true)")
run("$('#allColor').click();$('#resetSet').click();$('#cancelReset').click()")
run("$('#connect').click()")
run("$('#prompt').selectedIndex=2;chat(2);approvePlan(2)")
run("assert.equal(all('#popupBody .planDiff .shot').length,10)")
run("$('#applyOne').click()")
run("$('#share').click();$('#networks button').click();$('#confirm').click()")
run("assert.equal(all('.bonus button').length,5);assert.equal(all('.perk .planDiff .shot').length,5)")
run("$('#inspectWork').click();$('#tryThis').click();carry()")
run("assert.equal(all('.transfer .shot').length,5);assert.equal(all('#projects a').length,23);assert.equal(all('#providers .modelPair').length,4);assert.equal(all('.modeThumb').length,3)")
run("preview(0)")
w.URL={createObjectURL:()=> 'blob:local',revokeObjectURL:noop}
const create=d.createElement
d.createElement=k=>{
 const a=create(k)
 if(k==='video'||k==='img')Object.defineProperty(a,'src',{set(v){
  this._url=v
  if(k==='video'){this.videoWidth=886;this.videoHeight=1920;this.duration=22;this.onloadedmetadata?.()}
  else{this.naturalWidth=3840;this.naturalHeight=1646;this.onload?.()}
 },get(){return this._url}})
 return a
}
run("let filePick=all('.mediaSlot input');filePick[0].files=[{name:'demo.mp4',size:300000}];filePick[0].onchange();filePick[1].files=[{name:'page.png',type:'image/png'}];filePick[1].onchange()")
setImmediate(()=>{
 run("assert($('.marketLead video').controls);assert.equal($('.strip').firstChild,$('.marketLead'));assert(!$('.marketArt').hidden);all('.marketModes button')[1].click();assert($('.marketArt').hidden);all('.mediaSlot button')[0].click();assert($('.marketLead').hidden)")
 console.log('OK · simulated video, artwork, search and removal')
})
console.log('OK · simulated landing controls, campaigns, locale isolation, AI, bonus, gallery and transfer')
}else{
run("state.projects=[atlasSample()];sync();familyInit();icons=()=>{};closePanel=()=>{};refresh=()=>{};reveal=()=>{};save=()=>{}")
for(let x of ['commands()','vault()','brandKit()','mountTemplates()','filters()','newBatch()','pagesUI()','fontAdmin()','localGrid()','outBatch()','l.sourceKey=1;p.lists[1].parentKey=1;syncBatch()', 'act("projects")','act("newproject")','act("export")','preview()','setupWorkshop();recipeTab="Adjust";workspaceMode="studio";drawWorkspace()','Atlas.open()'])run(x)
}

if(dir==='studio'){
run("assert.equal(nodes('.atCard').length,12);assert.equal($('#atSlot')._picks.children.length,5)")
run("assert.equal(V5.format(100,169),'Tablet');assert.equal(V5.format(170,100),'Phone');assert.deepEqual(V5.diff({surface:{x:0,y:1}},{surface:{y:1,x:0}}),[])")
run("for(let k of ['subtitle','subcolor','fg','panX','panY','cropZoom','surface'])assert(V5.diff({}, {[k]:1}).length)")
run("let local={title:'Keep',local:{de:{title:'Halten'}}};let result=V5.syncCopy(local,0);assert.equal(result.title,'Keep');assert.equal(result.local.de.title,'Halten')")
run("let pager=document.createElement('div');Picks.page(pager,Array.from({length:75},(_,i)=>i+1),(r,v)=>r.append(Picks.el('span','test',v)));for(let n=0;n<6;n++)pager.lastChild.lastChild.click();assert.equal(pager.querySelectorAll('.test').length,3);assert.equal(pager.querySelectorAll('.test')[2].textContent,'75')")
run("for(let k=0;k<3;k++){const q=Editions.make(k,false);for(const set of q.lists[0].sets){assert.equal(set.shots.length,5);for(const frame of set.shots){assert(validSurface(frame.surface));assert.equal(frame.surface.kind,['Tracks','Pools','Groove'][k])}}assert(!Editions.make(k,true).lists[0].sets[0].shots[0].surface)}")
run("for(let i=0;i<15;i++){let dest=landingProject({name:'Test',set:i,os:i%2,cards:Array.from({length:5},(_,j)=>({title:String(j),angle:7,subtitle:'Check',color:'#123456'}))});let cards=dest.lists[0].sets[dest.os].shots;assert.equal(cards.length,5);assert.equal(cards[4].title,'4');assert.equal(cards[1].angle,7)}")
run("for(let key of ['frame','layout','badges']){panel.innerHTML=stripTools(key);V5.tools(key);assert(panel.querySelector('.pickTile'))}")
run("assert(nodes('#workBody .patternSwatch').length>5)")
run("let testNav=Picks.el('div');testNav.append(Picks.el('select'));document.body.append(testNav);V5.modelButton(testNav);testNav.querySelector('button').click();assert.equal(nodes('.frameArt').length,p.os?3:4)")
run("strip.innerHTML='<div class=selected><canvas></canvas></div>';fontMenu();assert.equal(nodes('.faceGroups button').length,7);nodes('.faceGroups button')[4].click();assert.equal(nodes('#fontRows [data-face]').length,4);$('#cancelFont').click()")
console.log('OK · simulated Studio dialogs, filters, crop, translation, sync, 75-image paging, 15 transfers and visual controls')
}
