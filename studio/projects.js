// Each project has its own palette, four localized headlines and replaceable artwork.
const brands=[]
function kit(id,name,colors,font,motif,files,en,bs,features,kind='Concept'){
 const [base,accent,high,ink]=colors.split(' ').map(c=>'#'+c)
 const index=brands.length
 brands.push({id,name,base,accent,high,ink,font,motif,files:files.split(' '),titles:[en.split('|'),bs.split('|')],features:features.split('|'),kind})
 themes.push([name,base,accent,high,ink,ink==='#ffffff'?1:0,font,font==='Playfair'?68:74])
}
kit('howmch','Howmch','f4f3e8 f95d50 ffb39a 151812','Space','scan','shirt.jpg calc currency history','Scan a price|Convert in a tap|Choose your currencies|Find past scans','Skeniraj cijenu|Preračunaj odmah|Odaberi valute|Pregledaj skeniranja','Camera|Calculator|Currencies|History','Mixed')
kit('dreamthread','DreamThread','111639 8364ff e3a3ff ffffff','Fraunces','stars','d0.jpg d1.jpg d2.jpg d3.jpg','Capture your dreams|Keep a dream journal|Explore the meaning|See what returns','Zapiši svoje snove|Dnevnik snova|Otkrij značenje|Prepoznaj obrasce','Record|Journal|Interpretation|Insights','Screens')
kit('streakscape','StreakScape','091432 cdff3d a3abff ffffff','Space','grid','st0.png s0.png st1.png st2.png','One day at a time|Follow your streak|Map your habits|See your progress','Dan po dan|Prati svoj niz|Mapa navika|Prati napredak','Today|Journey|Map|Insights','Screens')
kit('koliko','Koliko','1d1917 ff6b1b ffb64d ffffff','Manrope','gauge','k04.png k15.png k10.png k09.png','Know your stock|Weigh each bottle|Review every count|See your reports','Zalihe na dlanu|Izvaži svaku bocu|Pregledaj vaganja|Prati potrošnju','Inventar|Vaganje|Historija|Statistika','Screens')
kit('roomfit','RoomFit','f3efe6 306553 aab7a3 143a30','Manrope','blueprint','p01.jpg vroomfit0.png vroomfit3.jpg vroomfit4.jpg','Will it fit?|Plan your space|Find the right rug|Size your wall art','Da li stane?|Isplaniraj prostor|Odaberi tepih|Odredi veličinu slike','AR Preview|Tools|Rug|Wall art','Mixed')
kit('lipodieta','LipoDIETA','fff1ed a82b35 f3b9a6 651827','Fraunces','petal','vlipodiet1.png meals metrics plan','Plan your meals|Keep a food diary|Track milestones|Your daily plan','Planiraj obroke|Dnevnik ishrane|Prati napredak|Dnevni plan','Nutrition|Breakfast|Lunch|Dinner','Mixed')
kit('cijene','cijene.me','970e49 ed3377 ffd39d ffffff','DM','scan','vcijene0.png compare catalog saved','Compare prices|Choose a store|Browse categories|Save your picks','Uporedi cijene|Izaberi prodavnicu|Pregledaj kategorije|Sačuvaj proizvode','Milk 1 L|Apples 1 kg|Olive oil|Rice 1 kg')
kit('taxiview','TaxiView','081a38 3a89fc f2cd60 ffffff','Space','grid','vtaxiview0.png p05.png metrics video','Your ride on screen|Plan campaigns|Review your reach|Play on the go','Sadržaj u vožnji|Planiraj kampanje|Pregledaj doseg|Video u pokretu','Campaigns|Vehicles|Playback|Schedule')
kit('digitalplay','DigitalPlay','090b20 3267ff 94dcff ffffff','Barlow','grid','vdigitalplay0.png p06.png games cart','Find your next game|Browse the catalog|Pick a platform|Review your cart','Pronađi novu igru|Pregledaj ponudu|Odaberi platformu|Tvoja korpa','PC games|Console|Gift cards|New arrivals')
kit('seeqr','seeQRmenu','fff5e9 ff5122 ffbf7e 321a11','Poppins','scan','vmenuonscan0.png p07.png meals menu','Scan the menu|Find a favourite|Explore every dish|Update in seconds','Skeniraj meni|Pronađi omiljeno|Istraži jela|Uredi ponudu','Breakfast|Mains|Drinks|Desserts')
kit('lashes','More Than Lashes','f1e3d7 9e7256 fcf5ed 473125','Playfair','petal','vmorethanlashes0.png p08.png time saved','Your next visit|Choose a service|Pick a time|Review your booking','Tvoj novi termin|Odaberi uslugu|Izaberi vrijeme|Detalji rezervacije','Lash lift|Lash styling|Brow care|Consultation')
kit('nails','SD Nail Studio','fbeef1 b46789 e1b4c1 57273a','Editorial','petal','vsdnailstudio0.png p09.png time calendar','Book your manicure|Choose your style|Find a free slot|Plan your visit','Zakaži manikir|Odaberi stil|Slobodni termini|Planiraj posjetu','Classic manicure|Gel polish|Nail art|French tips')
kit('hena','Hena Em','141519 fd7823 ffb055 ffffff','Barlow','gauge','vhena-em0.png p10.png time fleet','Choose your ride|Browse the fleet|Pick your dates|Manage bookings','Odaberi vozilo|Vozni park|Izaberi datume|Tvoje rezervacije','City car|SUV|Family van|Automatic')
kit('snooker','Snooker BiH','06271f 16ae72 d8ba70 ffffff','Oswald','balls','vsnooker3.png league metrics calendar','League in focus|Follow every round|View the standings|Upcoming matches','Liga na dlanu|Prati svako kolo|Tabela lige|Naredni mečevi','Premier league|Division 1|Clubs|Players','Mixed')
kit('union','Union Jack Club','04281b 268d61 e94f38 ffffff','Oswald','balls','vunionjack3.png game time saved','Book a table|Pick your game|Choose a slot|Your reservation','Rezerviši sto|Izaberi igru|Odaberi termin|Tvoja rezervacija','Snooker|Pool|Darts|Club tables','Mixed')
kit('rogos','RogosNautica','082c4f 008ce0 79e7fa ffffff','Manrope','wave','vrogosnautica3.png boats time service','Care for your boat|Your vessels|Schedule a service|Follow the work','Briga o plovilu|Tvoja plovila|Zakaži servis|Prati radove','Antifouling|Winter storage|Repairs|Maintenance','Mixed')
kit('lipostock','LipoDIETA Inventory','69232a c76565 ffca9d ffffff','DM','grid','p14.png stock metrics orders','Stock at a glance|Count supplies|Follow changes|Prepare an order','Pregled zaliha|Popiši robu|Prati promjene|Pripremi narudžbu','Products|Supplies|Stock levels|Orders')
kit('firma','mojafirma.me','edf3ff 4264da 73c0ff 15285d','Inter','blueprint','tasks team metrics saved','Your workspace|Bring teams together|See activity|Find documents','Radni prostor|Tvoj tim|Pregled aktivnosti|Pronađi dokumente','Workflows|Team|Documents|Requests')
kit('lasso','StudioLasso','171721 7c67ff d0b5ff ffffff','Space','wave','p16.png tasks metrics releases','Keep projects moving|Prioritize fixes|Track updates|Review releases','Pregled projekata|Prijave grešaka|Prati izmjene|Nove verzije','Maintenance|Bug fixes|Updates|Releases')
kit('vellum','Vellum','f8f0dc 956038 e2be77 42260f','Playfair','petal','vvellum-reading-tracker0.jpg books metrics vvellum-reading-tracker1.jpg','A life in books|Your bookshelf|Track reading time|Keep reading','Svijet knjiga|Tvoja polica|Vrijeme čitanja|Nastavi čitati','Reading|Want to read|Finished|Notes')
kit('loop','Loop Jumper','091527 1980f9 71f8b9 ffffff','Space','grid','vloop-jumper-code-break0.png vloop-jumper-code-break1.png skins scores','Take a code break|Dodge the bugs|Pick a skin|Beat your score','Pauza od koda|Izbjegni greške|Odaberi izgled|Novi rekord','Play|Characters|High scores|Controls','Mixed')
kit('vokle','Vokle','172633 36ad7e eac259 ffffff','Space','grid','words letters stats scores','A word break|Pick your letters|Follow the clues|Try another round','Pauza za riječi|Odaberi slova|Prati tragove|Nova runda','Round|Letters|Clues|Streak')
kit('sap','SAP Pair Shopping','edf5d7 78ac36 ffa957 183b26','Nunito','petal','vsap-pair-shopping0.jpg list vsap-pair-shopping2.jpg meals','Shop together|Share one list|Plan fresh meals|Organize the week','Kupujte zajedno|Zajednička lista|Planiraj obroke|Sedmični plan','Fruit|Vegetables|Bread|Milk')
function projectTemplate(i){
 const b=brands[i],q=project(b.name)
 q.kitId=b.id;q.langs=i===3?['bs-BA','en-US']:['en-US','bs-BA'];q.lang=q.langs[0]
 for(let set of q.lists[0].sets){
 set.shots=b.files.map((asset,j)=>{
 const a=shot(j)
 Object.assign(a,themeValues(22+i),{demo:100+i,page:j,title:b.titles[+(i===3)][j],local:{[q.langs[1]]:{title:b.titles[+(i!==3)][j]}},angle:[0,-6,5,0][j],layout:'Full device',frame:i===3||i===2?'Black':'Titanium',camera:i!==4&&i!==3,badge:!j?b.name.toUpperCase():'',badgeStyle:'Outline',fg:b.ink})
 return a
 })
 }
 return q
}
function initKits(){
 if(!state.kitsVersion){
 const fresh=state.projects.length===1&&state.projects[0].name==='Roam Travel'&&!state.studioVersion
 state.kitsVersion=1
 for(let i=0;i<4;i++)if(!state.projects.some(q=>q.kitId===brands[i].id))state.projects.push(projectTemplate(i))
 if(fresh)state.pi=state.projects.findIndex(q=>q.kitId==='dreamthread')
 }
}
function artFile(a){
 const b=brands[a.demo-100],ref=b?.files[a.page]
 return !a.img&&ref&&/\.(jpg|png)$/.test(ref)?'brands/'+ref:null
}
