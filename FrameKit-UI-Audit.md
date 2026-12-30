# FrameKit · Šta još treba dovršiti u UI-u

**Pregled od 29. 12. 2026.** · Izvor je priloženi FrameKit-Complete (1).zip. Obuhvat je web interfejs, od prvog posjeta do preuzimanja gotovog seta. Za prijavu, naplatu, AI i dijeljenje dovoljan je klikabilan prototip sa stvarno prikazanim stanjima. Integracije i backend su izvan ovog plana.

## Šta prvo riješiti

Najveći rizik je da korisnik dobije lijep set za pogrešan listing, jezik ili uređaj. Prvo treba učiniti vidljivim **šta uređujem, na šta se promjena odnosi i šta će završiti u ZIP-u**. Zatim dovršiti finu kontrolu kompozicije i iskustvo na dodir.

| Redoslijed | Radni paket | Kada se može smatrati gotovim |
|---|---|---|
| 1 | Kontekst i zaštita rada | Korisnik razlikuje listing od koncepta, zna opseg izmjene i može je vratiti na telefonu. |
| 2 | Import, slike i prijevodi | Vidi koji je sadržaj njegov, šta se nasljeđuje i šta je izrezano. |
| 3 | Preview i export | Može pregledati svaku kombinaciju i vratiti se direktno na problematičan ekran. |
| 4 | Editor, galerija i prilagodljivost | Cijeli tok radi mišem, dodirom i tastaturom bez prekrivanja rada. |
| 5 | Landing, demo i dizajn sistem | Svako obećanje vodi u odgovarajući prikaz, a sve komponente imaju dokumentovana stanja. |

**Kako čitati zadatke**

- **P0** dovršiti prije oslanjanja na editor za stvarni listing. **P1** dovršiti za cjelovit javni UI. **P2** dodatna poboljšanja nakon osnovnog toka.
- **K** znači da je ponašanje ili ograničenje vidljivo u kodu. **D** je predložena dopuna dizajna. **T** traži provjeru uživo i nije potvrđen kvar. Oznake iza zadatka opisuju osnovu nalaza, a tekst nakon strelice je kriterij prihvatanja.
- Svaku kućicu zatvoriti tek nakon provjere odgovarajućeg stanja. Novi prikaz može biti toolbar, poruka u panelu ili stanje postojeće stranice. Poseban HTML nije potreban za svaku stavku.

### Šta već imamo

Paket već ima 11 landing ulaza i 23 Studio ulaza. Postoje inline editor, kontekstualni toolbar, omiljeni templatei, uređaji i orijentacije, foto-scene, generator pozadina, pregled svih ekrana, A/B/C/D, lokalizacije, Undo/Redo, lokalno spremanje, JSON backup, store prikaz s rezultatima pretrage, PNG/ZIP, dizajn sistem i tri širine wireframea. To treba nadograditi. Ulazi uglavnom otvaraju stanja zajedničke aplikacije.

## 1 · P0 — Najvažniji nedostaci

- [ ] **01 · K · Razdvojiti listing i koncept.** `studio/collections.js → variant()` traži koncept po broju među svim listinzima projekta. Odabir B u ljetnoj kampanji zato može otvoriti B iz druge kampanje. → Prikazati zasebne selektore za listing i koncept. U dva listinga napraviti B s različitim slikama i provjeriti da se svaki vraća svom setu.
- [ ] **02 · K · Pokazati aktivni kontekst i na malom ekranu.** `studio/interface.js → placeContext()` do 980 px premješta kontrole u bočni meni. → I nakon zatvaranja menija ostaje sažetak poput **Summer · B · BS · iOS · 2/4**. Dodir otvara izbor, puni naziv dostupan je i kad je skraćen.
- [ ] **03 · K · Zaštititi vlastitu pozadinu.** `studio/gallery.js → chooseKit()` pri primjeni poziva `edit(a,'bg',null)`. → Ako postoji upload, ponuditi **Keep my background** i **Use template background** uz broj pogođenih kartica. Odustajanje ne mijenja rad. Jedan Undo vraća cijelu primjenu.
- [ ] **04 · K · Ukloniti tihu promjenu layouta.** `studio/canvas-tools.js → tool()` pri otvaranju teksta ili bedža mijenja Image only u Full device. → Samo otvaranje alata ne mijenja dizajn. Prije dodavanja teksta prikazati prijedlog izgleda i akciju za primjenu.
- [ ] **05 · K · Razlikovati lokalne i zajedničke izmjene.** `studio/editor.js → editableKey` lokalizira naslov, podnaslov, bedž, sliku, pozadinsku sliku i određeni demo sadržaj. Veličina fonta i pozicija nisu na toj listi. → U toolbaru označiti **This language** ili **All languages**. Dugi njemački naslov mora se moći smanjiti bez promjene engleskog ili se prije izmjene mora jasno pokazati zajednički opseg.
- [ ] **06 · K · Spremanje i oporavak.** `studio/app.js → save()` ima Session only i Save failed, ali `studio/interface.css` skriva status do 1310 px. Ikona oblaka uz lokalni zapis može zbuniti. → Greška ostaje vidljiva na svim širinama uz **Retry** i **Download backup**. Koristiti ikonu uređaja i tekst **Saved in this browser**.
- [ ] **07 · K · Undo/Redo na dodir.** Isti CSS skriva grupu history do 1110 px. → Dodati dostupne akcije u mobilni toolbar ili meni, sa disabled stanjem. Nakon brisanja kartice ponuditi i direktni Undo bez tastature.
- [ ] **08 · K · Pregled prije grupne zamjene.** `studio/app.js → loadFiles()` razlikuje dodavanje i upis od trenutne pozicije. → Za tri datoteke od ekrana 03 prikazati minijature, redoslijed, jezik te šta se zamjenjuje i dodaje. Jasno odvojiti **Append** i **Replace from 03**. Cancel čuva original.
- [ ] **09 · K · Preflight za cijeli izvoz.** `studio/interface.js → decorateModal()/summary()` broji širi izbor, ali minijature predstavljaju jedan set i jezik. `studio/app.js → download()` zaustavlja se na prvom praznom okviru. → Prije preuzimanja prikazati sve nedostatke grupisane po listingu, konceptu, platformi, jeziku i ekranu. **Fix** otvara tačnu karticu, a povratak čuva prethodne filtere.
- [ ] **10 · K · Otkriti naslijeđene prijevode.** `exportSummary()` računa fallback naslova, ali naknadni `summary()` zamjenjuje sažetak. → Odvojeno prikazati naslijeđene slike, naslove, podnaslove i bedževe za svaki odabrani jezik. Omogućiti svjesno prihvatanje zajedničke slike i izvoz nacrta.
- [ ] **11 · K · Ukloniti lažne podatke iz previewa.** `studio/interface.js → storePolish()` postavlja 4.8, pet zvjezdica i 4+, naslov prvog screenshota koristi kao podnaslov, a kategoriju izvodi iz templatea. → Bez korisničkih podataka sakriti ocjenu i dob ili ih označiti kao primjer. Promjena teme ne smije promijeniti kategoriju aplikacije.
- [ ] **12 · K · Precizirati Selected screen na dvije platforme.** `download()` poredi isti indeks u oba seta. → Ako iOS ima 4, a Android 2 kartice, za odabranu 04 jasno prikazati da Android 04 ne postoji. Ponuditi izbor para ili samo aktivnu platformu.
- [ ] **13 · K · Ispravno zatvaranje slojeva.** U `studio/app.js → document.onkeydown` Escape zatvara alate i Focus mode prije provjere otvorenog dijaloga. → Iz Focus mode otvoriti Export. Prvi Escape zatvara samo Export i vraća fokus, sljedeći izlazi iz prethodnog sloja.
- [ ] **14 · K · Spriječiti gubitak rada iz landing demoa.** README potvrđuje da Open studio ne prenosi izmjene. → Prije odlaska ponuditi **Continue with this design** s pregledom prenesenih kartica. Dok prijenos nije dostupan, pored CTA jasno napisati da se otvara zaseban editor bez demo izmjena.

## 2 · P1 — Projekti i početak rada

Ulazi u `studio/` su `projects`, `new`, `settings` i `index`.

- [ ] **15 · D** Prvi ulazak → razdvojiti **Use my screenshots**, **Start with a template**, **Explore sample** i manje istaknuti **Import project**. Uzorak Untitled mora biti prepoznatljiv bez otvaranja Exporta.
- [ ] **16 · D** Pregled projekata → pretraga, sortiranje po zadnjoj izmjeni, naslovna minijatura, jezici, platforme, broj setova i nastavak na zadnjem ekranu. Prikazati različite prazne prikaze za prazan katalog i upit bez rezultata.
- [ ] **17 · D** Novi projekat → uz naziv, početni set i jezik prikazati izbor platforme, telefona ili tableta, orijentacije i pregled prvog seta. Promjena uređaja odmah ažurira omjer.
- [ ] **18 · K** Validacija → u `app.js` prazno ime samo vraća fokus, a neispravan kod jezika briše unos i mijenja placeholder. Zadržati vrijednost, dodati trajnu grešku uz polje i ponuditi ispravku.
- [ ] **19 · D** Settings → odvojiti identitet aplikacije, listing, sigurnosnu kopiju i brisanje. U potvrdi navesti ime i broj pogođenih jezika i kartica. Primarni listing i jezik označiti i objasniti ograničenja.
- [ ] **20 · D** Uvoz JSON-a → prikazati naziv, broj listinga, jezike, kompatibilnost i koliziju imena. Ponuditi uvoz kao kopiju. Greška razlikuje oštećen fajl od nepodržane verzije.
- [ ] **21 · D** Lokalni rad → prikazati upozorenje za drugi otvoreni tab, nedostupan prostor i nespremljene izmjene pri odlasku. Nakon povratka prikazati naziv vraćenog projekta i vrijeme zadnjeg zapisa.

## 3 · P1 — Listing, jezik i A/B/C/D

Ulazi su `listing`, `locale`, `copy` i `variants`. Referenca je `studio/workshop.js`.

- [ ] **22 · D** Novi listing → prikaži izvor kopije i šta se prenosi. Ponudi odvojeno slike, tekstove, stilove i jezike. Za prazni listing pokaži prvu sljedeću akciju.
- [ ] **23 · D** Jezička matrica → redovi su kartice, kolone jezici. Svaka ćelija razlikuje vlastiti sadržaj, naslijeđeni sadržaj, nedostajuću sliku i tekst za pregled. Klik otvara odgovarajuće polje.
- [ ] **24 · D** Copy editor → izvor i prijevod jedan uz drugi, na telefonu preklopnik. Dodati **Reset to primary** po polju i filter **Needs review**. Razlikovati namjerno prazan podnaslov od naslijeđenog.
- [ ] **25 · T** Provjeriti jezičke parove en-US/en-GB i zh-Hans/zh-Hant, čćžšđ, arapski s početnim brojem, hebrejski s valutom i japanski. → Kod i skripta ostaju jasni, nema praznih glifova, odsijecanja ni pogrešnog smjera u editoru i PNG-u.
- [ ] **26 · K** `compareBoard()` pokazuje do četiri minijature po listingu. → Dodati poređenje iste kartice u A/B/C/D pri istom zoomu, uključujući 05 i dalje. Uskladiti skrol i eksplicitno označiti nepostojeći par.
- [ ] **27 · D** Kreiranje varijante → prikazati izvor, naziv i razlike. Odvojiti **Create B**, **Open B** i **Duplicate as new listing**. Omogućiti izbor glavne varijante bez brisanja ostalih.
- [ ] **28 · D** Različite slike po jeziku → nakon zamjene BS slike pokazati aktivni jezik na kartici i omogućiti pregled EN originala bez promjene jezika cijelog projekta.

## 4 · P1 — Platno i ručno uređivanje

Ulazi su `index`, `actions`, `overview`, `inspect`, `focus` i `shortcuts`.

- [ ] **29 · D** Prvi prazan okvir → drop zona s primjerom, formatima PNG/JPG/WebP, preporučenim dimenzijama, akcijom za izbor fajla i opcijom paste. Posljednji plus uvijek ostaje na kraju trake.
- [ ] **30 · T** Dodaj, dupliraj, premjesti i ukloni prvu, srednju i zadnju karticu. → Brojevi i aktivni izbor ostaju ispravni, uređena kartica je vidljiva. Na internom maksimumu 10/8 plus objašnjava ograničenje.
- [ ] **31 · D** Reorder na dodir → ručka, jasan indikator mjesta i auto-scroll uz rub. U meniju dodati pomicanje lijevo/desno i na početak/kraj za rad bez povlačenja.
- [ ] **32 · D** Višestruki odabir → između jedne kartice i svih dodati nekoliko odabranih. Traka prikazuje broj, miješane vrijednosti i polja koja se prenose. Jedan Undo vraća grupni zahvat.
- [ ] **33 · D** Kontekstualni toolbar → jedna aktivna traka uz karticu, glavni alati prvi, ostalo u More. Na rubovima ostaje unutar viewporta. Done zatvara, Escape otkazuje rad u toku prema jasno definisanom pravilu.
- [ ] **34 · D** Precizno pozicioniranje → vodilice sredine, rubova i susjedne kartice, numerički X/Y, pomak strelicama, zaključavanje uređaja ili teksta i povratak samo izabranog svojstva.
- [ ] **35 · D** Overview i Inspect → prikaz cijelog seta, čitljiv redni broj, status, Fit i 100%, pomicanje u velikom prikazu i povratak na isti zoom i skrol. Odvojiti zoom editora od veličine mockupa.
- [ ] **36 · T** Focus mode i prečice → vidljiv izlaz i na dodir, prečice prikazane prema sistemu. Provjeriti da strelice u selektoru, unos teksta i sistemski Undo ne prebacuju ekran.

## 5 · P1 — Tipografija, uređaji i sadržaj

Ulazi su `type`, `badge`, `layout`, `device` i `scenes`.

- [ ] **37 · D** Tipografija → meni s izgledom stvarnog naslova po fontu, podržanim težinama i lokalnim znakovima. Jasno odvojiti Title, Subtitle i Badge. Sačuvati ručne prijelome i omogućiti vraćanje na stil templatea.
- [ ] **38 · K** `studio/geometry.js → naturalText()` proporcionalno smanjuje predug tekst. → Pokazati stvarnu veličinu nakon prilagodbe i upozorenje za presitan tekst. Ponuditi drugi prijelom, kraći tekst ili manji font samo na ovoj kartici.
- [ ] **39 · D** Čitljivost na pozadini → upozorenje na slab kontrast preko stvarne fotografije, izbor tamnijeg sloja ili druge boje i pregled na maloj store minijaturi.
- [ ] **40 · K** `studio/editor.js → ranks` nudi #1 App i App of the Year. → Razlikovati ukras od provjerljive tvrdnje. Takvu oznaku ne uključivati unaprijed. Pred izvoz podsjetiti na provjeru i ponuditi uklanjanje.
- [ ] **41 · D** Layout → uz naziv kompozicije prikazati malu ilustraciju s trenutnom slikom. Kod Two devices ili Stacked eksplicitno pokazati izvor drugog ekrana. Kod Text only objasniti da slika ostaje sačuvana.
- [ ] **42 · K** `geometry.js` već koristi isti faktor po osama. → U panelu odvojiti izvorne piksele, omjer ekrana uređaja i izlazne piksele postera. Kod Original označiti prazne rubove, kod Fill prikazati masku reza i omogućiti pomjeranje slike unutar uređaja.
- [ ] **43 · K** `studio/scenes.js → fixedPhoto()` isključuje landscape i uređaje 3/6. → Prije prelaska na iPad, Galaxy Tab ili landscape pokazati zamjenski izgled i razlog. Ne dopustiti da minijatura obećava ruku s telefonom ako se neće prikazati.
- [ ] **44 · D** Uređaj → upozoriti na screenshot s već nacrtanim okvirom, preklapanje izreza kamere i statusne trake te premalu rezoluciju. Ponuditi prikaz bez okvira i bez izreza.
- [ ] **45 · D** Tablet → prikazati koliko kartica koristi telefonske slike. Za svaku omogućiti zasebnu zamjenu tablet snimkom, bez gubitka telefonskog seta. Simulaciju označiti u projektu i provjeri prije izvoza.
- [ ] **46 · T** Kontrola proporcija → koristiti 828 × 1792, 1320 × 2868, tablet 2064 × 2752 i landscape sliku s kružnim kontrolnim oblikom. Krug ostaje krug na canvasu, u previewu i u preuzetom PNG-u. Provjeriti i rotirane scene.

## 6 · P1 — Templatei i Background Studio

Ulazi su `templates`, `background`, `adjust` i `scenes`.

- [ ] **47 · K** `gallery.js → mountTemplates()` generiše bibliotečke minijature na primjeru na engleskom. → Dodati **Preview with my screens** prije primjene. Prikazati barem naslovnicu i dvije unutrašnje kartice aktivnog jezika.
- [ ] **48 · D** Galerija → zadržati border, dodati kvačicu i razlikovati primijenjeno, favorit i privremeni pregled. Sačuvati filter i skrol poslije primjene. Za prazan rezultat ponuditi Reset filters.
- [ ] **49 · D** Katalog → odvojiti gotove setove, stilove, foto-scene i vlastite recepte. Dodati filtere po uređaju, orijentaciji, potrebnom broju slika i stilu. Stare primjere projekata držati odvojeno od korisničkog kataloga.
- [ ] **50 · D** Primjena → prikazati koje će stavke biti izmijenjene među fontom, bojama, layoutom, fotografijom, tekstom i pozadinom. Dodati prije/poslije te **Use style only** sa sačuvanim vlastitim sadržajem.
- [ ] **51 · D** Background Studio → odvojiti osnovu, boje, oblike, teksturu i fotografiju. Za svaku grupu omogućiti reset i prikaz rezultata bez tog sloja. Na telefonu aktivna kartica ostaje vidljiva iznad kontrola.
- [ ] **52 · D** Remix → zaključati paletu ili određeni sloj, uporediti posljednje prijedloge i vratiti prethodni rezultat. Spremanje recepta mora razlikovati novu kopiju od ažuriranja postojećeg.
- [ ] **53 · T** Testirati recept na 1, 4 i 8 kartica, u oba smjera i na tabletu. → Nakon ponovnog otvaranja ostaju isti oblici, sjene i kadar. Spojene pozadine ne presijecaju naslov ili bitnu funkciju na spoju.

## 7 · P1 — Store preview i export

- [ ] **54 · D** U `studio/preview` dodati promjenu listinga, koncepta, jezika, platforme i veličine pregleda bez izlaska iz dijaloga. Čuvati aktivni ekran pri povratku iz Inspecta.
- [ ] **55 · D** Razlikovati realan pregled i tehničke informacije. → Unutar store prikaza korisnička ikona, naziv, lokalizovani podnaslov i galerija. Izvan uređaja dimenzije, oznaka simulacije i kontrole. GET/Install ne smiju izgledati kao stvarna instalacija.
- [ ] **56 · T** Provjeriti Listing i Search results za obje trgovine. → Vidjeti koliko naslova i prva tri screenshota staje bez povećanja, duge nazive, jedan landscape ekran i tablet. Zabilježiti šta je samo aproksimacija.
- [ ] **57 · D** `studio/export` → prije preuzimanja prikazati stablo ZIP-a, naziv pojedinačnog PNG-a, broj datoteka po grupi i svaku izlaznu rezoluciju. Upozoriti na jednake nazive nakon čišćenja imena.
- [ ] **58 · K** Postoje progress brojač i toast. → Dodati eksplicitni Cancel, odvojiti pripremu slika od pakovanja i trajni rezultat sa **Download again**. Razlikovati prekinuto, neuspjelo i pokrenuto preuzimanje.
- [ ] **59 · D** Podijeliti upozorenja prema posljedici. → Prazan obavezni okvir blokira finalni set. Demo slika vodi na **Download draft**. Naslijeđeni tekst ili mogući rez vode na pregled. Namjeran Text only se ne prijavljuje kao prazna slika.

## 8 · P1 — Landing i demo tokovi

Svih 11 ulaza je u `landing/`. Simulaciju označiti uz relevantnu akciju, a ne samo u FAQ-u.

| ID | Ulaz | Zadatak i provjera |
|---|---|---|
| 60 · T | index | Hero već podržava pin i swipe. Provjeriti fokus tastaturom, izbor nakon izlaska miša, vertikalni skrol pri dijagonalnom dodiru i mirni prikaz uz reduced motion. |
| 61 · D | studio | Prikazati aktivnu karticu, koje su izmjene lokalne i potvrdu prije reseta cijelog seta. Ne prepisati ručni rad prilikom ubacivanja AI plana bez izbora. |
| 62 · T | store | U demo previewu prikazati upravo uređeni tekst i izabranu platformu. Zatvaranje vraća fokus i prethodnu poziciju. |
| 63 · D | ai | Uz postojeća četiri asistenta i horizontalni plan dodati prikaze generisanja, prekida, greške i ponavljanja. Ponuditi jednu karticu ili cijeli set, s vidljivim brojem zamjena. |
| 64 · D | connect | Prikazati izbor klijenta, potrebna prava, potvrdu, uspjeh, odbijanje, prekid veze i ponovno povezivanje. U demo režimu ne tražiti ključ ili stvarni račun. |
| 65 · D | examples | Razdvojiti mobilne primjere od web portfolija. Svaki primjer otvara veći set i vodi u odgovarajući template. Jasno razlikovati opis projekta od stvarne izjave korisnika. |
| 66 · D | apps | Za web, desktop i mobile označiti stvarnu dostupnost. Download prikazati samo ako postoji instalacija. Coming soon mora imati smisleno stanje bez lažne potvrde prijave. |
| 67 · D | pricing | Uskladiti značenje variation, template i export. Pokazati preostalu kvotu, šta tačno ulazi u Pro, ukupan godišnji iznos i odvojeni trošak AI provajdera. |
| 68 · D | sharing | Razdvojiti početnih 5 varijacija od 5 dodatnih templatea. Prikazati otključane kartice, otkazivanje, već iskorišten bonus i povratak na prethodni dizajn. |
| 69 · D | login | Email i SSO trebaju prikaz neispravnog emaila, slanja, poslanog linka, isteka, ponovnog slanja i otkazivanja. Ponuditi izlaz iz demo računa i povratak na polazni ekran. |
| 70 · D | faq | Dodati direktne linkove na teme o lokalnom čuvanju, sigurnosnoj kopiji, prenosu iz demoa, AI troškovima i ograničenjima tableta. Provjeriti fokus i dijeljenje linka na otvoreno pitanje. |


## 9 · P1 — Responzivnost i pristupačnost

| ID | Test | Očekivani rezultat |
|---|---|---|
| 71 · T | 320, 375 i 390 px | Jedna glavna kartica. Skroluje se traka kartica, ne cijeli dokument. Plus, minus, zamjena i Apply dostupni su i bez hovera. |
| 72 · T | 540/541 i 800/801 px | Pri skraćivanju oznaka svaka ikona zadržava pristupačno ime. Dock se skroluje ili nudi More. Posljednja komanda ostaje dostupna. |
| 73 · T | 768, 820 i 980/981 px | Bočni panel radi u oba smjera. Rotacija tokom uređivanja čuva izbor, unos i skrol. Meni se ne duplira i ne ostaje iza overlaya. |
| 74 · T | 1024, 1110/1111, 1280 i 1310/1311 px | Dugi naziv projekta i jezika ne potiskuje Preview i Export. Provjeriti alternativni pristup historiji i statusu. |
| 75 · T | 1440, 1510/1511 i 1920 px | Broj kartica prati slobodnu širinu trake. Sklapanje biblioteke i Focus mode ne mijenjaju proporcije. Provjeriti i nisku visinu 720 px. |
| 76 · T | Mobilna tastatura i safe area | Urediti zadnji red naslova i donji unos u panelu. Kursor, greška i Done ostaju vidljivi. Nakon zatvaranja tastature nema praznog prostora. |
| 77 · T | Tastatura i čitač ekrana | Tab i Shift+Tab prolaze logičnim redom. Enter i Space aktiviraju komande. Dijalog ima naziv. Po zatvaranju se fokus vraća na pokretač ili sljedeću karticu nakon brisanja. |
| 78 · D | Canvas i statusne poruke | Za svaki canvas obezbijediti ime, broj, naslov i status slike u DOM-u. Najaviti selekciju, spremanje, grešku i rezultat izvoza bez čitanja svakog koraka slidera. |
| 79 · T | Kontrast, zoom i motorika | Ciljati 4,5:1 za obični tekst, 3:1 za veliki tekst i bitne kontrole. Provjeriti 200% zoom, vidljiv fokus i dodirne zone od približno 44 × 44 px za glavne akcije. |
| 80 · T | Animacije | Pri reduced motion prikazati završni kadar bez čekanja. Zaustaviti automatsku izmjenu dok korisnik uređuje ili je sekcija izvan pogleda. Izvoz mora ostati statičan. |

## 10 · P1 — Dizajn sistem, hub i wireframe

- [ ] **81 · K** `assets/tokens.json` ima osnovne boje, razmake, radijuse, easing i pragove. → Dopuniti semantičke tokene za fokus, upozorenje, uspjeh, grešku, disabled, overlay, sjene, visine kontrola, tekstualne stilove, slojeve i trajanja. Dokumentovati odvojeno boje editora i korisničkog postera.
- [ ] **82 · D** U `system/` za svaku interaktivnu komponentu prikazati default, hover, focus-visible, pressed, selected, disabled i po potrebi mixed, loading, error i readonly. Navesti kada se koristi, ponašanje na dodir, dugačak tekst i primjer pogrešne primjene.
- [ ] **83 · D** Dodati zajedničke primjere za dijalog, bottom sheet, kontekstualni toolbar, karticu screenshota, upload red, ćeliju prijevoda, upozorenje izvoza, snackbar s Undo i dugotrajnu grešku. Svaki primjer mora imati kontrolu za promjenu stanja.
- [ ] **84 · K** `assets/view.js` koristi 390 × 844, 820 × 1180 i 1440 × 960. → Dodati proizvoljnu širinu i visinu, rotaciju, prikaz 320 px i poređenje dvije širine. Razlikovati Fit od stvarnih 100%.
- [ ] **85 · K** Promjena wireframe/UI režima ponovo učitava iframe. → Prije reseta prikazati obavijest ili očuvati probno stanje. U link spremiti rutu, veličinu i režim da drugi dizajner može otvoriti isti primjer.
- [ ] **86 · D** U hubu i sistemu povezati svaki ulaz s odgovarajućim wireframeom, komponentom, izvorom i testnim stanjem. Označiti **Demo**, **Local** i **Live** prema stvarnom ponašanju. Primjeri moraju ostati odvojeni od korisničkih podataka.

## 11 · P2 — Tek nakon osnovnog toka

- [ ] **87** Vlastiti Brand Kit s logom, fontovima, bojama i pravilima dozvoljenih izmjena na nivou projekta.
- [ ] **88** Sačuvani vlastiti setovi i nedavno korišteni stilovi. Pri spremanju birati prenose li se screenshotovi i tekst.
- [ ] **89** Verzije rada s minijaturom, vremenom, poređenjem i vraćanjem u novu kopiju.
- [ ] **90** Pregled za odobrenje s komentarom vezanim za ekran i jezik. Prikazati readonly i istekli link kao demo stanja.
- [ ] **91** Brza pretraga komandi i nedavnih projekata, s alternativom u meniju za touch.
- [ ] **92** Predlošci izvoza za ponovljene objave. Pri ponovnoj upotrebi prikazati promjene jezika, listinga ili uređaja od zadnjeg izvoza.

## 12 · Završni test na stvarnom primjeru

Koristiti kopiju projekta Howmch. Ako nema stvarnog tablet snimka, označiti probnu sliku kao simulaciju. Ne zapisivati testne izmjene u aktivan korisnički projekat.

| Korak | Radnja | Dokaz prolaza |
|---|---|---|
| A | Uvesti četiri različita iPhone screenshota. Preurediti prva dva pa poništiti izmjenu. | Redoslijed i izvorne proporcije se vraćaju. Nema demo sadržaja u grupi. |
| B | Dodati bs-BA. Promijeniti samo naslov i sliku na 02. | EN 02 ostaje netaknut. Za preostale kartice vidi se porijeklo sadržaja. |
| C | Kreirati Main i Summer, zatim A i B u oba. Dodati vlastitu pozadinu samo u Summer B. | Izbor koncepta ne prebacuje listing. Primjena teme nudi čuvanje pozadine. |
| D | Napraviti dugačak naslov, rotirati telefon i pregledati tablet te foto-scenu. | UI prikazuje ograničenja, rez i stvarnu veličinu teksta. Uređaj se ne deformiše. |
| E | Na širini 390 px otvoriti toolbar, tastaturu, Preview, Inspect pa se vratiti. | Ista kartica, jezik, koncept i skrol. Nema izgubljenog teksta ni prekrivenih komandi. |
| F | Za jedan listing i jedan koncept sa 4 kartice po platformi izabrati 2 jezika i obje platforme. | 4 × 2 × 2 = 16 PNG-ova. Sažetak i ZIP se slažu. Pojedinačno izabrani ekran za jedan jezik i platformu daje 1 PNG. |
| G | Ostaviti dva prazna okvira i jednu demo sliku. Ispraviti jedan problem direktno iz preflighta. | Lista se smanjuje, izbor se zadržava. Preostale prepreke ostaju vidljive. |
| H | Simulirati grešku spremanja, zatim preuzeti backup i otvoriti kopiju. | Upozorenje ostaje dostupno i na telefonu. Nakon uvoza provjeriti oba jezika, pozadine i koncepte. |

**Predloženi zapis za zatvaranje zadatka** — ID, ruta, širina i visina, browser, način unosa, očekivano, dobijeno, dokaz i preostali rizik. Za promjene izgleda priložiti snimak prije i poslije. Za renderer priložiti i stvarni PNG.

## 13 · Granice ovog pregleda

Pregledani su sadržaj arhive, mapa ruta, pravila, komponente i relevantne grane HTML-a, CSS-a i JavaScripta. Lokalni `verify.py` završio je s rezultatom **OK 95 HTML 1745 SVG**. To potvrđuje strukturnu provjeru paketa. Priloženi `CHECKS.md` bilježi raniju provjeru 102 učitavanja na tri širine.

U ovoj sesiji Chromium pokretač nije imao izvršnu datoteku preglednika. Zato nema nove vizuelne potvrde rasporeda, interakcija, sadržaja ZIP izvoza, kontrasta, čitača ekrana ili fizičkih uređaja. Stavke T ostaju testni plan. Za završnu provjeru koristiti Chrome, Safari na iOS-u i iPadOS-u te Chrome na Androidu.

Kod budućih izmjena uređivati zajedničke izvore prema `AI-RULES.md`, uskladiti izvedene ulaze preko `sync-pages.py` kada se mijenja zajednički HTML, ažurirati mapu ruta i ponoviti `verify.py`. Ne mijenjati korisničke podatke radi vizuelnog testa.
