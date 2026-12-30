
function miniMatrix(grid,translations){
 let slots=[
 [['Plan each day','Isplaniraj dan','Plane deinen Tag'],['Save your places','Sačuvaj mjesta','Orte speichern'],['Map every stop','Označi svaku stanicu','Jeden Halt planen'],['Take it offline','Koristi bez mreže','Offline verfügbar']],
 [['Keep the streak','Nastavi niz','Bleib dran'],['See your progress','Prati napredak','Dein Fortschritt'],['Plan tomorrow','Planiraj sutra','Plane für morgen'],['Review the week','Pregled sedmice','Deine Woche']],
 [['Track spending','Prati potrošnju','Ausgaben verfolgen'],['Save every month','Štedi svaki mjesec','Monatlich sparen'],['Set a budget','Odredi budžet','Budget festlegen'],['Reach your goal','Ostvari cilj','Ziel erreichen']],
 [['Keep a journal','Vodi dnevnik','Tagebuch führen'],['Find meaning','Pronađi značenje','Sinn entdecken'],['Find a pattern','Pronađi obrazac','Muster entdecken'],['Revisit a dream','Vrati se snu','Träume nachlesen']],
 [['Find a book','Pronađi knjigu','Buch finden'],['Build a library','Složi biblioteku','Bibliothek anlegen'],['Track your pace','Prati ritam','Lesetempo'],['Share a favorite','Podijeli omiljenu','Favoriten teilen']],
 [['Pick a size','Izaberi veličinu','Größe wählen'],['See it at home','Pogledaj kod kuće','Zu Hause ansehen'],['Size your wall art','Odaberi dimenzije','Bildgröße wählen'],['Save your room','Sačuvaj sobu','Raum speichern']],
 [['Pick a trail','Izaberi stazu','Weg auswählen'],['Find a view','Nađi vidikovac','Aussicht finden'],['Check the climb','Provjeri uspon','Steigung prüfen'],['Save your route','Sačuvaj rutu','Route speichern']],
 [['Point at a price','Usmjeri na cijenu','Preis anvisieren'],['Which dollar is it?','Koji je ovo dolar?','Welcher Dollar?'],['Pick a currency','Odaberi valutu','Währung wählen'],['Go offline','Bez interneta','Auch offline']],
 [['Weigh a bottle','Izvaži bocu','Flasche wiegen'],['Check the result','Provjeri rezultat','Ergebnis prüfen'],['Review every item','Pregled artikala','Artikel prüfen'],['Share a report','Podijeli izvještaj','Bericht teilen']]
 ]
 const local={
 12:[['Tvoj saldo','Dein Saldo'],['Troškovi','Ausgaben'],['Postavi limit','Limit setzen'],['Štedi za put','Reiseziel'],['Pregled juna','Juni im Blick']],
 13:[['Sinoć','Letzte Nacht'],['Prati ritam','Muster sehen'],['Opusti se','Abschalten'],['Zvuk kiše','Sanfter Regen'],['Raspoloženje','Stimmung']],
 14:[['Tvoja ruta','Dein Lauf'],['Prolazi','Zwischenzeiten'],['Plan sedmice','Wochenplan'],['Udaljenost','Distanz'],['Cilj 24 km','Ziel 24 km']],
 9:[['Nađi uvalu','Bucht finden'],['Istraži Oiu','Oia erleben'],['Uz obalu','Küstentour'],['Isplaniraj dan','Tag planen'],['Sačuvaj mjesta','Orte merken']],
 10:[['Pasta za 20','Pasta in 20'],['Palačinke','Pancakes'],['Uvijek svježe','Frisch kochen'],['Plan obroka','Essensplan'],['U kupovinu','Einkaufsliste']],
 11:[['Trči u crvenom','In Rot laufen'],['Upoznaj Alloy','Alloy erleben'],['Na stazu','Auf den Trail'],['Uskoro','Neue Drops'],['Tvoj izbor','Deine Wahl']]
 }
 let titles=local[set]?[packs[set][3][sel],...local[set][sel]]:sel?[...slots[set][sel-1]]:[...translations[set]]
 let langCodes=['EN','BS','DE'],active=current().locale||'EN',variant=current().variant||'A'
 titles=titles.map((t,i)=>current().translations?.[langCodes[i]]??t);titles[langCodes.indexOf(active)]=current().title
 let original=current().baseDesign||{color:current().color,font:current().font,emphasis:current().emphasis}
 function recipe(v,j){let data={...current(),...original,title:titles[j],locale:langCodes[j],translations:Object.fromEntries(langCodes.map((c,i)=>[c,titles[i]])),baseDesign:original,variant:v}
 if(v==='B')Object.assign(data,{color:original.color===1?4:1,emphasis:true,font:'Georgia'})
 return data}
 let filter='All',bar=document.createElement('div')
 bar.className='scenario';grid.before(bar)
 function paintMatrix(){
 grid.replaceChildren()
 for(let b of bar.children)b.setAttribute('aria-pressed',filter===b.dataset.filter)
 for(let v of ['A','B'])for(let j=0;j<3;j++){
 let c=['EN','BS','DE'][j];if(!['All',v,c].includes(filter))continue
 let b=document.createElement('button'),card=shot(set,sel,true),data=recipe(v,j);b.dataset.locale=c;b.dataset.variant=v
 styleShot(card,data,set);b.append(card,v+' · '+c);grid.append(b)
 b.onclick=()=>{active=c;variant=v;for(let t of grid.children)t.setAttribute('aria-pressed',t===b)
 scenarioView.querySelector('p').textContent=packs[set][1]+' / 0'+(sel+1)+' / '+v+' · '+c
 scenarioView.querySelector('.btn').onclick=()=>{Object.assign(current(),data);scenario(0);refresh();track()}}
 }
 let buttons=[...grid.children];(buttons.find(b=>b.dataset.locale===active&&b.dataset.variant===variant)||buttons.find(b=>b.dataset.locale===active)||buttons.find(b=>b.dataset.variant===variant)||grid.firstChild).click()
 for(let b of bar.children){let v=b.dataset.filter;if(v==='A'||v==='B')styleShot(b.firstChild,recipe(v,langCodes.indexOf(active)),set);else if(v!=='All')b.style.fontFamily=recipe(variant,0).font||''}
 }
 for(let v of ['All','A','B','EN','BS','DE']){let b=document.createElement('button');b.dataset.filter=v;b.textContent=v;if(v==='A'||v==='B')b.prepend(shot(set,sel,true));else if(v!=='All')b.append(Picks.el('small','',titles[langCodes.indexOf(v)]));b.onclick=()=>{filter=v;paintMatrix()};bar.append(b)}
 paintMatrix()
}
;(()=>{
 const fan=$('.fan'),finish=document.createElement('div')
 finish.className='atlasFinal';finish.setAttribute('aria-hidden','true')
 for(let i=0;i<15;i++){
 let card=shot(7,0,true);styleShot(card,campaignStyle(i),7);finish.append(card)
 }
 fan.append(finish)
 $('.hero .actions a[href="#studio"]').onclick=()=>{scenario(0);choose(heroPack);sel=featured;refresh()}
 $('.hero .actions .launch').textContent='Open studio ↗'
 $('.hero .actions .launch').href='../studio/index.html'
 $('.scenario').insertAdjacentHTML('afterend','<div class="vModes" aria-hidden="true"></div>')
 for(let n=0;n<3;n++){
 let b=document.createElement('div')
 for(let j=0;j<3;j++){let t=shot(7,j,true);if(n)styleShot(t,{...reset(7,j),title:n===1?['Prices','Cijene','Preise'][j]:campaign[j][1],color:n===2?j:0},7);b.append(t)}
 $('.vModes').append(b)
 }
 
 $('.board').addEventListener('click',e=>{
 let target=e.target.closest('.headline');if(!target)return;if(e.clientY>target.getBoundingClientRect().bottom){all('.demoType button')[1].click();return}
 let input=document.createElement('input');input.value=current().title;input.maxLength=33;input.className='quickTitle';input.setAttribute('aria-label','Edit headline');target.replaceChildren(input)
 input.focus();input.select()
 let prior=current().title;input.onclick=e=>e.stopPropagation()
 input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')input.blur();if(e.key==='Escape'){input.value=prior;input.blur()}}
 input.onblur=()=>{current().title=input.value;refresh();track()}
 })
 for(let [i,b] of all('#colors button').entries()){
 let tryPalette=()=>styleShot(all('.board .shot')[sel],{...current(),color:i},set)
 b.addEventListener('pointerenter',tryPalette);b.addEventListener('focus',tryPalette)
 b.addEventListener('pointerleave',refresh);b.addEventListener('blur',refresh)
 }
 all('#lookbook article:not(.tease)').forEach((article,i)=>{
 let n=Number(article.dataset.pack),b=document.createElement('button');b.className='btn small';b.textContent='Inspect'
 let previewSet=document.createElement('button');previewSet.className='btn small';previewSet.textContent='▷ Preview'
 previewSet.onclick=()=>{choose(n);$('#preview').click()}
 article.querySelector('.row').insertBefore(b,article.querySelector('button'))
 article.querySelector('.row').insertBefore(previewSet,b)
 b.onclick=()=>{let j=0;function display(){
 openBox(packs[n][1]+' · 0'+(j+1)+' / 05','<div class="bigStory"></div><button class="btn small" id="prevBig">← Previous</button><button class="btn small black" id="editBig">Edit</button><button class="btn small" id="nextBig">Next →</button>')
 $('.bigStory').append(shot(n,j,!article.classList.contains('editedShelf')));L5.navigator($('.bigStory'),n,j,k=>{j=k;display()},!article.classList.contains('editedShelf'));$('#prevBig').onclick=()=>{j=(j+4)%5;display()};$('#nextBig').onclick=()=>{j=(j+1)%5;display()}
 $('#editBig').onclick=()=>{popup.close();scenario(0);choose(n);sel=j;refresh();go()}
 }display()}
 })
 function proof(el,n,locked=false){
 if(!el)return
 let tray=document.createElement('div');tray.className='planDiff'+(locked?' locked':'')
 for(let i=0;i<5;i++)tray.append(shot(n,i,true))
 el.append(tray)
 }
 proof($('.prices article:first-child ul'),9);proof($('.prices .pro ul'),9);
 all('.prices .pro .planDiff .shot').forEach((el,i)=>styleShot(el,{...reset(9,0),title:['Find a cove','Nađi uvalu','Bucht finden','Une crique','Una cala'][i]},9))
 proof($('.perk>div'),3,true)
 $('#share').addEventListener('click',()=>proof($('.grant'),set))
 $('#connect').addEventListener('click',()=>{let x=$('#client');if(x){
 x.closest('label').insertAdjacentHTML('beforebegin','<div class="connectFlow"><span id="vClient"></span><b>→</b><span>✓<br>Access</span><b>→</b><span id="vResult"></span></div>')
 let draw=()=>{$('#vClient').innerHTML=logo(x.selectedIndex)+'<br>'+providers[x.selectedIndex]};x.onchange=draw;draw();$('#vResult').append(shot(set,sel,true))
 }})
 for(let b of all('.login,.prices article button'))b.addEventListener('click',()=>{if($('#popup').open&&$('#popup form'))proof(body,set)})
 document.addEventListener('trialUsed',()=>{
 let tray=$('.prices article:first-child .planDiff');if(!tray)return
 let i=[...used].indexOf(set);if(i<0||i>4)return
 let sample=shot(set,sel,true);styleShot(sample,current(),set);sample.classList.add('spent');tray.children[i].replaceWith(sample)
 })
 document.addEventListener('click',e=>{if(e.target.closest('#confirm'))$('.planDiff.locked')?.classList.remove('locked')},true)
 $('#studio .lab').insertAdjacentHTML('afterend','<a class="canvasLink" href="../studio/index.html?demo=atlas">Explore the full canvas　·　3 languages × 4 designs ↗</a>')
 $('.platformBand .wrap').insertAdjacentHTML('beforeend','<div class="vPlatforms"><span>Desktop</span><span>Web</span><span>Mobile<br>Soon</span></div>')
 let saved=all('#faq details').find(el=>el.querySelector('summary')?.textContent.includes('saved'))
 if(saved)saved.insertAdjacentHTML('beforeend','<div class="backupPath">▦ Project settings　→　Backup　→　↓ JSON</div>')
 $('.end .launch').onclick=e=>{if(dirty){e.preventDefault();carry()}}
 choose(heroPack)
})()


;(()=>{
 const wrap=$('.board')
 wrap.insertAdjacentHTML('beforebegin','<div class="demoType"><button type="button">Title</button><button type="button">＋ Subtitle</button><button type="button">Typeface</button><button type="button">Highlight</button></div>')
 all('.demoType button').forEach((b,i)=>b.onclick=()=>{
 if(i===0)return all('.board .headline')[sel].click()
 if(i===3)return $('#accentDemo').click()
 $('[data-panel="Text"]')?.click()
 let el=$(i===1?'#subdemo':'#font');el.focus();if(i===1)el.select()
 })
 $('#popupBody').addEventListener('click',e=>{
 if(!e.target.closest('#networks button'))return
 queueMicrotask(()=>{if(!$('#confirm'))return
 let tray=document.createElement('div');tray.className='planDiff';for(let i=0;i<5;i++)tray.append(shot(set,i))
 $('#confirm').before(tray)})
 },true)
})()


if(window.top!==window&&location.search.includes('qa=1'))window.landingReview=async(report,resize)=>{
 await document.fonts.ready
 let rect=q=>$(q).getBoundingClientRect(),cta=$('.hero .actions a[href="#studio"]'),phone=rect('.fan .tile:nth-child(3) .phone')
 report(220,rect('h1').top>=0&&cta.getBoundingClientRect().bottom<innerHeight&&phone.top<innerHeight-105,'390 · phone starts at '+Math.round(phone.top)+' px')
 tour(false);document.dispatchEvent(new Event('input'));report(271,!demoTimers.length,'First input stops tour')
 tour(true);report(272,!demoTimers.length&&all('.tile .shot')[2].textContent.includes(heroSubtitle()),'Reduced motion · final frame')
 cta.click();$('#carry').click()
 let cards=all('.transfer .shot').map(x=>x.querySelector('.headline').textContent)
 $('#confirmCarry').click()
 return {data:window.reviewTransfer,cards}
}

