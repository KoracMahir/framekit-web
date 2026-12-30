// Simulate the catalog DOM and validate every generated local resource.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict')
class Element {
  constructor(){this.children=[];this.style={}}
  append(...items){this.children.push(...items)}
  prepend(...items){this.children.unshift(...items)}
  replaceChildren(...items){this.children=items}
  setAttribute(k,v){this[k]=v}
  get firstChild(){return this.children[0]}
  focus(){}
}
const elements={}
const document={documentElement:{dataset:{member:"test"}},addEventListener(){},createElement:()=>new Element(),getElementById:id=>elements[id]??=new Element()}
const context=vm.createContext({document,localStorage:{setItem(){},getItem(){}},URLSearchParams,location:{search:'',pathname:'/hub.html',hash:''},
 history:{replaceState(){}},fetch:async file=>({json:async()=>JSON.parse(fs.readFileSync(file,'utf8'))})})
;(async()=>{
 for(const file of ['assets/directions.js','assets/hub.js'])await vm.runInContext(fs.readFileSync(file,'utf8'),context)
 const {list,filters,find,reset}=elements
 assert.equal(list.children.length,143)
 function validate(node){
   for(const url of [node.href,node.src].filter(Boolean)){
     const {pathname,hash}=new URL(url,'http://localhost/')
     assert(fs.existsSync('.'+pathname),url)
     if(pathname==='/wireframes/index.html')assert(fs.existsSync(hash.slice(1)+'.html'),url)
   }
   node.children.forEach(validate)
 }
 validate(list)
 const choose=name=>filters.children.find(x=>x.textContent===name).onclick()
 choose('Varijante')
 assert.equal(list.children.length,66)
 for(const [i,n] of [[1,6],[2,10],[3,50],[0,66]]){
   elements.types.children[i].onclick()
   assert.equal(list.children.length,n)
 }
 list.firstChild.children.at(-1).onclick()
 choose('Favoriti')
 assert.equal(list.children.length,1)
 list.firstChild.children.at(-1).onclick()
 assert.equal(list.children.length,0)
 choose('Varijante')
 find.value='Sola free';find.oninput()
 assert.equal(list.children.length,1)
 find.value='no match 999';find.oninput()
 assert.equal(reset.hidden,false)
 reset.onclick()
 choose('Design system')
 assert.equal(list.children.length,23)
 find.value='pristupacnost';find.oninput()
 assert.equal(list.children.length,1)
 console.log('OK · 143 entries, all local resources, filters, accent-insensitive search and empty state')
})()
