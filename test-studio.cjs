// Node tests for shared state and render geometry. Browser APIs stubbed for these tests only.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const path=require('path')
process.chdir(__dirname)
const scripts=dir=>[...fs.readFileSync(dir+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>fs.readFileSync(dir+'/'+m[1],'utf8')).join('\n;\n')
new vm.Script(scripts('landing'));new vm.Script(scripts('studio'))
const noop=()=>{}
const stub={addEventListener:noop,querySelector:()=>stub,querySelectorAll:()=>[],fonts:{load:noop,add:noop},dataset:{},classList:{remove:noop,add:noop},close:noop}
const ctx=vm.createContext({URLSearchParams,location:{search:""},console,document:stub,window:stub,FontFace:class{async load(){}},Image:class{async decode(){}},structuredClone,assert,setTimeout,clearTimeout,URL,Blob,TextEncoder,TextDecoder,queueMicrotask})
let src=scripts('studio').replace(/\nstart\(\)\s*;?\s*$/,'')
vm.runInContext(src,ctx)

vm.runInContext(`
{
assert.equal(directions.length,50)
assert.equal(new Set(directions.map(a=>a[0])).size,50)
const spare=()=>{},ctx2=new Proxy({}, {get:(o,k)=>k==='createRadialGradient'?()=>({addColorStop:spare}):spare})
for(let i=0;i<50;i++)for(let j=0;j<5;j++){
 let a=shot(0);a.title='Čitaj cijenu';let id=directionStart+i;arrange(a,id,j)
 assert.equal(a.theme,id);assert.equal(a.title,'Čitaj cijenu')
 let t=styleById(id);assert.ok(typefaces[t.font],t.font)
 directionArt({c:ctx2,w:620,h:1330,s:a,color:t.base,photos:[],pic:spare,rect:spare,circle:spare,grad:spare},t)
}
let a=shot(0);a.title='See your money';markFirst(a);assert.equal(formats(a,'title').length,3)
let r=rangeChange(a,{key:'title',start:4,end:8},{font:'DM'});a.titleRuns=r;assert.equal(formats(a,'title')[6].font,'DM')
assert.equal(formats({...a,title:'Drugi naslov'},'title').length,0)
assert.equal(parsePageRows('name,title\\na,"hello, world"')[0][1],'hello, world')
assert.equal(parsePageRows(campaign.map(x=>x.join('\\t')).join('\\n')).length,15)
let before=p;p=project('Campaign')
p.lists=campaign.map(x=>{let q=listing(x[0],true);q.sets.forEach(t=>t.shots.push(copy(t.shots[0])));return q})
assert.equal(inventory(2,p.lang,0).length,75)
p.langs=['en-US','bs-BA','de-DE'];assert.equal(inventory(2,'All languages',2).length,450)
p=before
console.log('OK · 50 designs × 5 beats · rich text, CSV/TSV, 75 and 450 output paths')
}
`,ctx)


vm.runInContext(`
paint=()=>{sync();familyInit()};reveal=()=>{};save=()=>{}
paint()
assert.equal(d.shots.length,4)
{
 const previous=state,wasToast=toast
 state=copy(previous);window.top=window;location.search='?continue=1';toast=()=>{}
 globalThis.sessionStorage={getItem:()=>JSON.stringify({os:0,name:'Howmch',set:7,cards:campaign.slice(0,5).map(([key,title])=>({title,subtitle:key,emphasis:true}))}),removeItem:()=>{}}
 assert.equal(takeLanding(),true)
 assert.equal(d.shots.length,5);assert.equal(d.shots[4].subtitle,campaign[4][0]);assert.equal(valid(p),true)
 assert.ok(formats(d.shots[4],'title').length)
 state=previous;location.search='';toast=wasToast;paint()
 console.log('OK · 5 demo titles, subtitles, emphasis and JSON round trip')
}
const firstFamily=l.family
variant(1)
assert.equal(l.family,firstFamily);assert.equal(family().filter(v=>v.main).length,1)
let b1=l
const next=copy(p.lists[0]);next.name="Summer";newFamily(next)
p.li=p.lists.push(next)-1;paint();variant(1)
assert.notEqual(l.family,firstFamily);assert.notEqual(b1,l)
p.langs.push('bs-BA');p.lang='bs-BA'
let original=s.title
edit(s,'title','Čuvaj cijenu')
assert.equal(s.title,original);assert.equal(view(s).title,'Čuvaj cijenu')
assert.equal(inventory(0,'All languages',2).length,16)
assert.equal(inventory(1,p.lang,0).length,1)
const baseShot=d.shots[0].title;changeDevice(3);sync()
assert.ok(s.simulation);s.title='Tablet';changeDevice(0);sync();assert.equal(s.title,baseShot)
changeDevice(3);sync();assert.equal(s.title,'Tablet');changeDevice(0);sync()
for(let dim of [[828,1792],[1320,2868],[2064,2752],[2868,1320]]){
 for(let fit of [true,false])for(let dev=0;dev<devices.length;dev++)for(let land of [true,false]){
 const {a,b,t}=deviceGeometry(dev,land,false),box=imagePlacement(...dim,a-2*t,b-2*t,fit)
 assert.ok(Math.abs(box.width/box.height-dim[0]/dim[1])<1e-8)
 }}
index=3;l.sets[1].shots.length=2;assert.ok(inventory(1,p.lang,2).some(v=>v.block))
assert.ok(valid(JSON.parse(JSON.stringify(p))))
console.log('OK · scripts, separate concepts, translation, export count, tablet recovery, 112 placements, platform mismatch, JSON')
`,ctx)

vm.runInContext(`
(async()=>{
 index=0;sync()
 let artifact
 const mock={width:0,height:0,toBlob:fn=>fn(new Blob(['canvas-test']))}
 document.createElement=()=>mock;modal=()=>{dlg.open=true};jobEnd=(t)=>assert.equal(t,'Download started')
 render=async(cv,item,set)=>{[cv.width,cv.height]=dims(set)}
 file=(blob,name)=>artifact={blob,name}
 await download(false,['Selected screen','All languages',0])
 assert.ok(artifact.name.endsWith('.zip'))
 let z=fflate.unzipSync(new Uint8Array(await artifact.blob.arrayBuffer()))
 assert.equal(Object.keys(z).length,2)
 assert.ok(Object.keys(z).some(k=>k.includes('bs-BA')))
 assert.ok(Object.keys(z).some(k=>k.includes('en-US')))
 await download(false,['Selected screen',p.lang,0]);assert.ok(artifact.name.endsWith('.png'))
 let failed=false
 mock.toBlob=fn=>fn(null)
 jobEnd=t=>{failed=t==='Export failed'}
 file=()=>assert.fail('empty export')
 await download(false,['Selected screen',p.lang,0])
 assert.ok(failed&&!loading)
 console.log('OK · batch ZIP contents and single filename with stubbed PNG renderer')
})()
`,ctx).catch(e=>{console.error(e);process.exitCode=1})
