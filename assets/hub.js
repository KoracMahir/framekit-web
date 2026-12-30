const designPages={
  "index": "Pregled",
  "colors": "Boje i kontrast",
  "fonts": "Tipografija",
  "spacing": "Mjere i mreža",
  "controls": "Kontrole",
  "states": "Stanja i dijalozi",
  "motion": "Pokret",
  "accessibility": "Pristupačnost",
  "icons": "Ikone",
  "media": "Slike i logotipi",
  "surfaces": "Pozadine",
  "devices": "Uređaji i export",
  "buttons": "Dugmad",
  "inputs": "Tekst i validacija",
  "select": "Izbornik",
  "scope": "Opseg primjene",
  "range": "Klizač",
  "segments": "Segmentirani izbor",
  "modal": "Dijalog potvrde",
  "feedback": "Poruke i status",
  "disclosure": "Otkrivanje sadržaja",
  "palette": "Izbor boje"
};
(async function catalog(){
 const el=id=>document.getElementById(id)
 const find=el('find'), list=el('list'), count=el('count')
 const groups=['Sve','Studio','Landing','Varijante','Design system','Provjere','Favoriti']
 const types=['Sve varijante','Kolekcije','Predlošci','Stilovi']
 const key='fkFavorites:'+document.documentElement.dataset.member
 let favorites=new Set()
 try{
   const items=JSON.parse(localStorage.getItem(key)||'[]')
   if(Array.isArray(items))favorites=new Set(items.filter(x=>typeof x==='string'))
 }catch{}
 const params=new URLSearchParams(location.search)
 let group=groups.find(x=>x===params.get('group'))||groups[0]
 let kind=types.find(x=>x===params.get('type'))||types[0]
 find.value=(params.get('q')||'').slice(0,100)
 const entries=[]
 function link(label,url){
   const a=document.createElement('a')
   a.href=url
   a.textContent=label
   return a
 }
 function add(category,title,url,links=[],keywords=''){
   const card=document.createElement('article')
   const main=link(title+' ↗',url)
   const tag=document.createElement('small')
   tag.textContent=category
   main.prepend(tag)
   card.append(main)
   if(links.length){
     const row=document.createElement('div')
     row.className='row'
     for(const [label,target] of links) row.append(link(label,target))
     card.append(row)
   }
   const type=category!=='Varijante'?'':url.includes('edition=')?types[1]:url.includes('template=')?types[2]:types[3]
   const star=document.createElement('button')
   star.className='pin'
   star.setAttribute('aria-label','Favorit · '+title)
   function draw(){
     const on=favorites.has(url)
     star.setAttribute('aria-pressed',String(on))
     star.textContent=on?'★':'☆'
     star.title=on?'Ukloni iz favorita':'Dodaj u favorite'
   }
   star.onclick=()=>{
     if(favorites.has(url))favorites.delete(url)
     else favorites.add(url)
     try{localStorage.setItem(key,JSON.stringify([...favorites]))}
     catch{el('saveHint').hidden=false;el('saveHint').textContent='Favoriti vrijede samo dok je ova stranica otvorena.'}
     draw()
     if(group==='Favoriti'){
       const i=[...list.children].indexOf(card)
       show()
       const next=list.children[Math.min(i,list.children.length-1)]
       if(next)next.querySelector('.pin').focus()
       else el('reset').focus()
     }
   }
   draw()
   card.append(star)
   entries.push({category,card,url,type,text:normalize([category,title,url,keywords,type].join(' '))})
   return main
 }
 function normalize(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj')}
 function show(){
   const words=normalize(find.value.trim()).split(/\s+/)
   const hits=entries.filter(e=>(group==='Sve'||group===e.category||(group==='Favoriti'&&favorites.has(e.url)))&&(group!=='Varijante'||kind===types[0]||kind===e.type)&&words.every(w=>e.text.includes(w)))
   el('types').hidden=group!=='Varijante'
   for(const b of el('types').children)b.setAttribute('aria-pressed',String(kind===b.textContent))
   list.replaceChildren(...hits.map(e=>e.card))
   for(const b of el('filters').children)b.setAttribute('aria-pressed',String(group===b.textContent))
   count.textContent=hits.length?hits.length+' / '+entries.length+' · Pregledi ekrana koriste probne podatke. Free i Pro kolekcije otvaraju novi projekat.':'Nema rezultata. Probaj kraći naziv ili ukloni filter.'
   if(group==='Favoriti'&&!favorites.size)count.textContent='Još nema favorita. Odaberi zvjezdicu uz prikaz koji često koristiš.'
   el('reset').hidden=!!hits.length&&!find.value
   const query=new URLSearchParams()
   if(group!=='Sve')query.set('group',group)
   if(group==='Varijante'&&kind!==types[0])query.set('type',kind)
   if(find.value)query.set('q',find.value)
   history.replaceState(null,'',location.pathname+(query.size?'?'+query:'')+location.hash)
 }
 try{
   const response=await fetch('assets/pages.json')
   const map=await response.json()
   for(const dir of ['studio','landing']){
     for(const [key,title] of Object.entries(map[dir])){
       const path=dir+'/'+key
       const view='wireframes/index.html?wire='
       add(dir==='studio'?'Studio':'Landing',title,view+'0#'+path,
         [['Pravila','system/'+dir+'-'+key+'.html'],['Wireframe',view+'1#'+path],['Uporedi',view+'0&pair#'+path]],path+'.html')
     }
   }
   for(const [key,label] of Object.entries(map.guides))add('Landing',label,'guides/'+key+'.html',[],'SEO guides vodiči')
   add('Studio','Canvas','studio/index.html?atlas=1',[],'platno')
   add('Landing','Free & Pro','landing/index.html#editions',[],'collections variations')
   add('Design system','Stanja komponenti','system/lab.html',[],'variations states varijante')
   for(const [key,label] of Object.entries(designPages))add('Design system',label,'system/'+key+'.html')
   for(const [path,label] of [['qa','Testovi prikaza'],['review','Pregled izvoza'],['v5-review','Arhiva provjera']])add('Provjere',label,path+'.html')
   function thumbs(anchor,files){
     const film=document.createElement('div')
     film.className='thumbs'
     for(const src of files){
       const img=document.createElement('img')
       img.alt=''
       img.loading='lazy'
       img.src='landing/'+src+'.webp'
       film.append(img)
     }
     anchor.append(film)
   }
   for(const [i,name] of ['Stride','Sola','Stereo'].entries()){
     for(const [tier,style] of ['free','pro'].entries()){
       const entry=add('Varijante',name+' · '+(tier?'Pro':'Free'),'studio/index.html?edition='+i+'&style='+style,[],'collection variations')
       entry.firstChild.textContent='Novi probni projekat'
       thumbs(entry,Array.from({length:5},(_,j)=>'media/edition'+i+tier+j))
     }
   }
   const templates=[["Field Notes", "Travel"], ["Night Shift", "Finance"], ["Daylight", "Productivity"], ["Pulse", "Fitness"], ["Sunday", "Wellness"], ["Orbit", "AI tools"], ["Showroom", "Shopping"], ["Playground", "Education"], ["In Focus", "Photography"], ["Workbench", "Utilities"]]
   templates.forEach(([name,topic],i)=>{
     const entry=add('Varijante',name,'studio/index.html?template='+i,[],topic+' templates predlozak')
     entry.firstChild.textContent='Predložak · '+topic
     thumbs(entry,['covers/p'+i])
   })
   directions.forEach(([name,brand,topic,,,spec],i)=>{
     const entry=add('Varijante',name,'studio/index.html?directions=1&ref='+i,[],brand+' '+topic+' '+spec+' style stil')
     entry.firstChild.textContent=topic+' · '+brand
     const palette=document.createElement('div')
     palette.className='swatches'
     for(const hex of spec.split(' ').slice(0,4)){
       const swatch=document.createElement('span')
       swatch.style.backgroundColor='#'+hex
       swatch.title='#'+hex
       palette.append(swatch)
     }
     entry.append(palette)
   })
   for(const name of groups){
     const b=document.createElement('button')
     b.textContent=name
     b.onclick=()=>{group=name;show()}
     el('filters').append(b)
   }
   for(const name of types){
     const b=document.createElement('button')
     b.textContent=name
     b.onclick=()=>{kind=name;show()}
     el('types').append(b)
   }
   find.oninput=show
   find.onkeydown=e=>{
     if(e.key==='Enter'&&!e.isComposing)list.querySelector('a')?.focus()
   }
   document.addEventListener('keydown',e=>{
     if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target!==find){
       e.preventDefault();find.focus();find.select()
     }
   })
   el('reset').onclick=()=>{group='Sve';kind=types[0];find.value='';show();find.focus()}
   show()
   if(location.hash==='#title')el('title').scrollIntoView()
 }catch{
   count.textContent='Prikazi se nisu učitali. '
   count.append(link('Pokušaj ponovo',location.href))
 }
})()
