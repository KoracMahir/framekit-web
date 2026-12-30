# FrameKit Studio v4 · 112 zadataka za vizuelni izbor

**64 zadatka za Studio i 48 za landing stranicu.** Svaki opis ima 50 riječi, bez naslova, identifikatora i prioriteta.

Pregled obuhvata HTML, CSS, JavaScript, dokumentaciju i uzorak slika iz arhive `FrameKit-Studio-v4.zip`. Lokalni Chromium nije se mogao pokrenuti. Nalazi se zasnivaju na kodu i priloženim materijalima. Provjere u opisima predviđene su za implementaciju. Prijedlozi uključuju i nadogradnje postojećih funkcija.

## Odakle početi

| Redoslijed | Zadaci | Rezultat |
|---|---|---|
| 1 | S055, S056, S063 | Poređenje pronalazi vidljive razlike, a izvoz omogućava pregled svih slika. |
| 2 | S009, S017, S018, S021, S033 | Korisnik bira ekran, okvir, kadar, kompoziciju i pozadinu prema izgledu. |
| 3 | S016, S053, S054, L046 | Prije grupne izmjene ili zamjene korisnik vidi šta će izgubiti. |
| 4 | L001, L003, L009, L023 | Odabrani primjer ostaje prepoznatljiv od uvoda do prijenosa u Studio. |
| 5 | L041, L044 | Slike u ponudi odgovaraju načinu računanja kvote i stvarnim bonusima. |

**P1** označava prioritet za sljedeći ciklus. **P2** označava dopune za lakši i precizniji rad. Redoslijed je preporuka prema utjecaju na izbor i mogućnosti pogrešne izmjene.

## Pravila za sve prikaze

- Za izbor izgleda koristiti isti sadržaj u svim probama. Mijenjati samo osobinu o kojoj korisnik odlučuje.
- Za radnje koristiti ikone s pristupačnim imenima. Kratke oznake zadržati za jezike, dimenzije, cijene, dozvole i potvrde zamjene.
- Odabrano stanje razlikovati oblikom i kontrastom. Omogućiti dodir i tastaturu za svaku probu dostupnu mišem.
- Koristiti postojeće funkcije `render`, `visualRail`, `shot` i `styleShot` gdje odgovaraju. Za duge galerije učitavati vidljive slike i rezervisati prostor za ostale.
- Provjeriti širine od 390, 768 i 1366 piksela, dugačke naslove, prazne setove i smanjeno kretanje. Privremene oznake i vodilice ne smiju ući u PNG.

## Mapa zadataka

| Oznake | Područje | P1 | P2 |
|---|---|---:|---:|
| S001–S008 | Projekti i alati | 3 | 5 |
| S009–S016 | Platno i poređenje | 5 | 3 |
| S017–S024 | Uređaj i kompozicija | 4 | 4 |
| S025–S032 | Tipografija i identitet | 3 | 5 |
| S033–S040 | Pozadine i predlošci | 4 | 4 |
| S041–S048 | Uvoz i jezici | 5 | 3 |
| S049–S056 | Prodajne stranice i sinhronizacija | 6 | 2 |
| S057–S064 | Pregled trgovine i izvoz | 6 | 2 |
| L001–L008 | Uvod i navigacija | 5 | 3 |
| L009–L016 | Interaktivna demonstracija | 6 | 2 |
| L017–L024 | Jezici, trgovine i prijenos | 5 | 3 |
| L025–L032 | AI demonstracija i dozvole | 5 | 3 |
| L033–L040 | Galerija, portfolio i platforme | 4 | 4 |
| L041–L048 | Cijene, dijeljenje i prijava | 4 | 4 |

## Studio · aplikacija

### Projekti i alati

**Izvorni fajlovi**  `studio/finish.js` · `studio/visual.js` · `studio/app.js`

- [ ] **S001 · P1 · Alati prema rezultatu**

  U prozoru Tools komande se traže po nazivu. Iznad pretrage postaviti četiri vizuelna ulaza za dizajn, jezike, poređenje i izvoz. Svaki neka prikazuje mali primjer iz aktivnog projekta. Klik na primjer otvara pripadajući alat, a pretraga i dalje pronalazi svaku pojedinačnu komandu. Enter treba otvoriti prvi vidljivi rezultat filtrirane pretrage.

- [ ] **S002 · P1 · Lični setovi kao galerija**

  My sets prikazuje naziv i broj ekrana. Za svaki spremljeni set nacrtati naslovnicu i dvije naredne kartice iz sačuvanih podataka. Preko praznih mjesta staviti siluete uređaja. Otvaranjem kartice ponuditi pregled cijelog niza prije primjene, posebno kada dva seta imaju potpuno isti naziv. Redoslijed mora pratiti raspored ekrana u spremljenom setu.

- [ ] **S003 · P2 · Sadržaj spremljenog seta**

  Opciju Include images and copy zamijeniti parom sličica istog projekta. Jedna prikazuje samo raspored sa sivim poljima, druga stvarne slike i naslove. Nakon spremanja ponovo otvoriti oba primjera na drugom projektu i potvrditi da prvi prikazuje prazna polja, a drugi prenosi spremljeni sadržaj. Izbor označiti kvačicom preko donjeg ugla slike.

- [ ] **S004 · P2 · Nedavno korišteni stilovi**

  Ispod ličnih setova nedavni predlošci navedeni su po imenima tema. Prikazati ih kao vodoravnu traku malih naslovnica sa istom korisnikovom fotografijom. Dodati simbol sata koji razlikuje historiju od spremljenih favorita. Nakon ponovne primjene premjestiti stil na početak bez dupliciranja postojeće kartice. Dodir sličice prvo prikazuje rezultat na trenutnom aktivnom ekranu.

- [ ] **S005 · P1 · Izbor početnog uređaja**

  U obrascu novog projekta zamijeniti newDevice nizom silueta u proporcionalnim veličinama. Unutar svake prikazati isti početni predložak. Pored odabrane siluete ostaviti tačne dimenzije izvoza. Izbor tableta treba odmah promijeniti probni kadar i jasno pokazati koliko prostora ostaje iznad uređaja za naslov. Aktivni model dodatno označiti kvačicom uz donji rub siluete.

- [ ] **S006 · P2 · Orijentacija novog projekta**

  Kućica Landscape traži da korisnik zamisli rotirani kadar. Ponuditi dva prikaza odabranog uređaja sa stvarnim sadržajem početnog seta. Zadržati vidljiv rub slike na oba prikaza. Nakon promjene modela osvježiti obje orijentacije i sačuvati izbor ako ga novi predložak još podržava. Na telefonu obje opcije moraju stati u jedan vidljivi red.

- [ ] **S007 · P2 · Traženje projekta po slici**

  Kartice projekata već prikazuju početak seta. Omogućiti povlačenje unutar kartice do posljednjeg ekrana bez otvaranja projekta. Tankim segmentima označiti trenutnu poziciju i ukupan broj slika. Provjeriti pronalazak projekta kada dva rada imaju jednaku naslovnicu, ali različitu fotografiju na četvrtom ekranu. Strelice na tastaturi trebaju omogućiti isti pregled bez korištenja miša.

- [ ] **S008 · P2 · Povratak na zadnju izmjenu**

  Na kartici za nastavak rada istaknuti posljednji uređivani ekran čak i kada nije među prve tri prikazane slike. Dodati malu olovku uz odgovarajuću minijaturu i jezički kod. Aktiviranjem otvoriti sačuvanu kombinaciju projekta, jezika i ekrana, uz sigurnu zamjenu ako je ekran obrisan. Za obrisani ekran otvoriti prvu dostupnu karticu seta.

### Platno i poređenje

**Izvorni fajlovi**  `studio/board.js` · `studio/finish.js`

- [ ] **S009 · P1 · Biranje pozicije u mreži**

  Meni atSlot nudi brojeve ekrana bez sadržaja. Zamijeniti ga trakom minijatura trenutno aktivnog seta, sa brojem u uglu svake slike. Izbor treće minijature treba prikazati treće ekrane svih vidljivih varijanti. Kraće setove predstaviti praznim okvirom kako ostala poređenja ne bi promijenila poziciju. Broj ostaje čitljiv i preko veoma svijetlih fotografija.

- [ ] **S010 · P1 · Vidljivost prodajnih stranica**

  U Visibility filteru jezici i uređaji imaju primjer, dok grupa prodajnih stranica dobija samo ime. Uz svaku grupu nacrtati naslovnicu glavne varijante i rubove ostalih verzija. Izborom više grupa odmah ažurirati broj rezultata. Provjeriti prepoznavanje dvije kampanje sa sličnim nazivima. Uklanjanje posljednje grupe odmah treba prikazati prazan rezultat u filteru.

- [ ] **S011 · P2 · Spremljeni pogledi**

  Dugmad za povratak na spremljeni pogled prikazuju uneseni naziv. Dodati mali dijagram sa brojem redova, kolonama varijanti i siluetama izabranih uređaja. Iz posljednjih dostupnih podataka nacrtati prvu vidljivu karticu. Ako je jezik uklonjen, označiti praznu poziciju prije ponovnog učitavanja pogleda. Naziv pogleda uvijek ostaje dostupan u opisu pri fokusu tastaturom.

- [ ] **S012 · P2 · Mapa velikog platna**

  Pravougaonik na umanjenoj mapi pokazuje položaj prozora. Ispod njega nacrtati diskretne blokove stvarnih redova, sa zvjezdicom na glavnoj varijanti i tačkom na greškama. Klik na blok pomjera pogled do odgovarajućeg reda. Provjeriti položaj nakon zumiranja i privremenog skrivanja jednog jezika. Za guste mreže spojiti susjedne oznake grešaka u jedan indikator.

- [ ] **S013 · P1 · Zumiranje prema sadržaju**

  Tri komande Fit all, Fit row i Fit selection prikazati kroz isti dijagram mreže sa različitim okvirima obuhvata. Prelaskom ili fokusom osvijetliti područje koje će ispuniti prozor. Kada nema izbora, onemogućiti samo treću komandu. Poslije zumiranja zadržati postojeće oznake odabranih slika. Za provjeru izabrati dvije međusobno udaljene kartice različitih jezika.

- [ ] **S014 · P2 · Povezano pomjeranje redova**

  Uz prekidač Linked scroll prikazati dva kratka reda slika sa poravnatim markerima. Spojeni lanac označava zajedničko kretanje, razdvojeni dopušta nezavisno pomjeranje. Tokom povlačenja prikazati brojeve trenutno vidljivih pozicija. Provjeriti šta se dešava kada jedan red završava dvije slike ranije od drugog. Kraći red privremeno zadržati na njegovoj posljednjoj dostupnoj poziciji.

- [ ] **S015 · P1 · Prazna mreža nakon filtriranja**

  U stanju No matching screens nacrtati posljednju važeću mrežu kao blijede obrise. Preko nje postaviti ikone isključenih kategorija koje uzrokuju prazan rezultat. Dodir na precrtani telefon vraća odgovarajući uređaj bez gubitka odabranih jezika. Zadržati zasebno dugme za vraćanje kompletnog početnog pogleda. Povratak rezultata treba odmah ukloniti upozorenje sa sredine platna.

- [ ] **S016 · P1 · Stil na skrivenim jezicima**

  Prije grupne primjene stila prikazati i jezičke verzije koje dijele odabrani dizajn, a trenutno su filtrirane. Složiti ih iza vidljivog ekrana kao male kartice sa simbolom oka. Otvaranjem snopa pokazati probni rezultat svake verzije. Otkazivanje mora sačuvati početni filter i izbor. Uz potvrdu navesti ukupan broj stvarno zahvaćenih jezičkih verzija.

### Uređaj i kompozicija

**Izvorni fajlovi**  `studio/canvas-tools.js` · `studio/visual.js` · `studio/geometry.js`

- [ ] **S017 · P1 · Završna obrada okvira**

  U alatnoj traci Frame finish zamijeniti nazive materijala uvećanim uglovima istog uređaja. Prikazati titanij, crnu, zlatnu i varijantu bez okvira na aktivnoj pozadini. Iskoristiti postojeće probe iz visualRail. Odabir ugla mijenja samo završnu obradu, zadržavajući postojeću rotaciju, kadar i veličinu uređaja. Odabrani ugao označiti kvačicom izvan same površine prikazanog materijala.

- [ ] **S018 · P1 · Vidljive granice kadriranja**

  Umjesto menija Original i Fill prikazati dvije male verzije učitane slike unutar istog okvira. Na drugoj zasjeniti dio koji će biti odrezan, a na prvoj označiti slobodan prostor. Povezati obje sa postojećom kontrolom fokusa. Provjeriti kadar na veoma dugom snimku ekrana. Promjena fokusa mora odmah osvježiti zasjenjeni dio obje minijature.

- [ ] **S019 · P2 · Izrez kamere izbliza**

  Dugme kamere pokazuje stanje ikonicom, ali posljedicu treba provjeriti na vrhu malog uređaja. Pored kontrole otvoriti uvećan prikaz statusne trake sa izrezom i bez njega. Omogućiti izbor direktno na prikazu. Provjeriti ostaju li sat i ikone aplikacije vidljivi nakon uključivanja izreza. Za modele bez izreza ukloniti kontrolu iz alatne trake.

- [ ] **S020 · P2 · Rotacija povlačenjem**

  Pored numeričke kontrole ugla dodati kružni luk iznad izabranog uređaja. Povlačenje ručke okreće uređaj oko njegovog centra, a tanke oznake predstavljaju ravni položaj i postojeće uglove iz galerije. Ostaviti precizan unos stepeni. Jednim poništavanjem vratiti ugao sa početka cijelog pokreta. Na dodir povećati područje ručke bez prekrivanja samog sadržaja uređaja.

- [ ] **S021 · P1 · Kompozicija iz alatne trake**

  Meni Composition povezati direktno sa postojećom galerijom rasporeda. Prikazati minijaturu trenutne kompozicije kao okidač i dodati nedostajuće prikaze za Classic i Alternating. Svaki primjer koristi isti naslov i snimak. Prelazak između opcija ne smije trajno mijenjati projekat prije potvrde izbora. Nakon potvrde osvježiti i malu sliku na samom dugmetu trake.

- [ ] **S022 · P2 · Ritam naizmjeničnog rasporeda**

  Za Alternating prikazati najmanje tri susjedna postera zajedno. Pojedinačna minijatura teško objašnjava kako se uređaj pomjera između lijeve i desne strane. Označiti aktivni poster punim rubom. Pri pomjeranju početne pozicije ažurirati parnost prikaza tako da proba odgovara stvarnom redoslijedu seta. Za kraće setove jasno odvojiti simulirani nastavak od stvarnih kartica.

- [ ] **S023 · P2 · Poređenje jačine sjene**

  Postojeće probe sjene prikazuju cijeli poster. Dodati uvećani isječak donjeg ruba uređaja na trenutnoj pozadini za sve ponuđene intenzitete. Poravnati isječke tako da promjena dubine bude jedina vidljiva razlika. Na bijeloj i tamnoj podlozi provjeriti podudarnost sjene sa završnim prikazom. Odabir isječka istovremeno ažurira glavni poster i numeričku vrijednost sjene.

- [ ] **S024 · P1 · Pregled vraćanja položaja**

  Pored komande za vraćanje veličine i položaja prikazati isprekidanu siluetu početnog uređaja preko trenutnog. Na dodir ponuditi kratko poređenje oba stanja prije potvrde. Prikaz mora razlikovati vraćanje geometrije uređaja od poništavanja kadra same slike. Provjeriti rezultat sa pomjerenom i rotiranom fotografijom. Otkazivanje uklanja obris i ostavlja sve postojeće vrijednosti nepromijenjene.

### Tipografija i identitet

**Izvorni fajlovi**  `studio/canvas-tools.js` · `studio/finish.js` · `studio/visual.js` · `studio/pages.js`

- [ ] **S025 · P1 · Stil bedža na samom dugmetu**

  Tekstualni meni Badge style pretvoriti u umanjeni prikaz aktivnog bedža. Otvaranjem prikazati postojeće stilove iz vizuelne galerije sa stvarnim tekstom korisnika. Duže natpise prikazati u punom obliku na uvećanoj probi. Odabir mijenja oblik i ukras bez zamjene sadržaja bedža. Sakriveni bedž predstaviti praznim obrisom sa precrtanom ikonicom u sredini kontrole.

- [ ] **S026 · P2 · Primjeri bedževa po platformi**

  Listu Example badge pretvoriti u mrežu gotovih oznaka sa odabranim stilom i bojom postera. Za Google Play prikazati primjere pogodnosti, a za App Store jasno označiti ogledne tvrdnje. Odabir primjera prvo prikazati na posteru i zadržati upozorenje o provjeri izvora nagrade. Promjena platforme mora osvježiti ponuđene primjere bez izmjene postera.

- [ ] **S027 · P2 · Razmak slova na odabranoj riječi**

  U kontroli razmaka prikazati uvećanu riječ iz naslova i povlačive oznake između slova. Pomjeranje oznake ravnomjerno mijenja razmak kroz naslov, uz istovremeni pregled cijelog retka. Prikazati tačku izvornog razmaka. Korisnik mora vidjeti trenutak kada posljednja riječ prelazi u naredni red. Dvostruki dodir oznake vraća početni razmak bez promjene veličine fonta.

- [ ] **S028 · P2 · Visina reda preko vodilica**

  Za naslov u više redova nacrtati dvije osnovne linije teksta sa ručkom između njih. Povlačenjem povećavati ili smanjivati postojeći prored. Prikazati granicu podnaslova kada mu se donji red približi. Provjeriti prikaz velikih slova sa kvačicama i slova koja se spuštaju ispod linije. Vodilice sakriti čim korisnik napusti uređivanje odabranog teksta.

- [ ] **S029 · P1 · Boje unutar selekcije**

  Trenutni indikator koristi preljev kada odabrani tekst sadrži više boja. Umjesto prelijevanja nacrtati odvojene segmente proporcionalne broju znakova svake boje, redoslijedom iz naslova. Dodir segmenta označava odgovarajući dio riječi. Provjeriti selekciju sa dvije crvene grupe razdvojene jednim bijelim slovom. Promjena srednjeg segmenta mora ostaviti obje susjedne grupe znakova potpuno netaknutim.

- [ ] **S030 · P1 · Primjena brenda kroz cijeli set**

  Brand kit već prikazuje jedan poster. Ispod njega dodati traku svih ekrana sa probnom bojom i fontom. Posebno označiti naslove koji poslije promjene prelaze u dodatni red. Dodir svake minijature otvara veću usporedbu. Zatvaranje bez primjene mora vratiti sve izvorne stilove. Označeni problem mora voditi direktno do odgovarajućeg probnog prikaza.

- [ ] **S031 · P2 · Zaključan font brenda**

  Uz opciju zadržavanja fonta pri promjeni predloška prikazati dvije naslovnice različitih tema. Kada je zaključavanje uključeno, isti naslov na obje koristi font brenda. Otključavanje vraća karakteristične fontove predložaka. Postaviti katanac neposredno uz primjer slova i prenijeti njegovo stanje u galeriju stilova. Promjena boje predloška ne smije promijeniti stanje ovog katanca.

- [ ] **S032 · P2 · Korištenje uvezenih fontova**

  U upravljanju fontovima prikazati minijature ekrana na kojima se koristi svaka porodica. Označiti posebnim linijama da li je font primijenjen na naslov ili podnaslov. Prije uklanjanja otvoriti probu zamjenskog fonta na pogođenim ekranima. Provjeriti slučaj u kojem se mijenja samo podnaslov. Prije potvrde ostaviti vidljiv broj svih zahvaćenih ekrana projekta.

### Pozadine i predlošci

**Izvorni fajlovi**  `studio/workshop.js` · `studio/visual.js` · `studio/finish.js`

- [ ] **S033 · P1 · Izbor uzorka pozadine**

  U kartici Adjust meni Pattern zamijeniti mrežom uzoraka nacrtanih pomoću postojeće funkcije surface. Sve pločice trebaju koristiti trenutno odabranu paletu, isti ugao i mjerilo. Klikom promijeniti samo vrstu uzorka. Nakon ručne izmjene druge boje ponovo nacrtati vidljive uzorke bez vraćanja ostalih postavki na početne vrijednosti. Odabrani uzorak jasno označiti kvačicom.

- [ ] **S034 · P2 · Tekstura u stvarnoj veličini**

  Klizač Grain dopuniti izrezom pozadine u stvarnoj veličini izlazne slike. Jednu polovinu ostaviti bez zrna, a drugu povezati sa trenutnom vrijednošću klizača. Korisnik pomjera izrez preko tamnih i svijetlih dijelova. Provjeriti da detalj nakon izvoza odgovara prikazanom uzorku na jednakoj skali. Pomjeranje izreza ne smije promijeniti položaj same teksture postera.

- [ ] **S035 · P2 · Mjerilo uzorka**

  Na krajeve klizača Scale postaviti dvije verzije aktivne teksture sa sitnim i krupnim motivom. U sredini prikazati trenutni uzorak preko siluete uređaja. Dodir krajnjeg primjera postavlja odgovarajuću vrijednost. Promjenom vrste pozadine osvježiti oba kraja i zadržati stvarni odnos motiva prema širini postera. Vrijednost postotka ostaviti dostupnom za precizno ručno podešavanje.

- [ ] **S036 · P1 · Variranje kroz set**

  Kućicu Vary pattern by screen predstaviti dvjema trakama od po tri postera. Prva ponavlja istu teksturu, druga prikazuje varijacije koje generator stvarno proizvodi po poziciji. Odabir trake mijenja postojeću postavku. Provjeriti treću i petu sliku poslije ponovnog otvaranja spremljenog projekta u editoru. Isti raspored treba ostati vidljiv u izvezenim datotekama.

- [ ] **S037 · P1 · Obuhvat pozadine**

  Kontrole Screen i All screens pretvoriti u jednu traku minijatura sa označenim obuhvatom. Dodirom pojedinačne kartice ograničiti primjenu, a simbolom složenih kartica obuhvatiti cijeli set. Privremeno prikazati pozadinu na svim pogođenim ekranima. Pri povratku na jedan ekran ukloniti ostale probne promjene. Oznaku obuhvata zadržati i tokom prelaska između kartica radionice.

- [ ] **S038 · P2 · Smjer gradijenta u radionici**

  Ručka za rotaciju gradijenta već postoji u vizuelnoj probi. Ponovo je koristiti preko glavnog prikaza u kartici Adjust i uskladiti sa klizačem Angle. Obojiti krajeve linije prema paleti. Povlačenje preko granice od sto osamdeset stepeni mora sačuvati smjer bez vidljivog skoka. Strelice tastature moraju zakretati liniju jednako kao u probi.

- [ ] **S039 · P1 · Vizuelni filter formata**

  U Library filters spojiti izbore Artwork i Orientation u mrežu uspravnih i položenih telefona i tableta. Unutar svakog obrisa prikazati primjer dostupnog predloška i broj rezultata. Precrtati nedostupne kombinacije za fiksne fotografske scene. Omogućiti povratak na sve formate jednim dodirom zajedničke ikone. Odabrane siluete zadržati vidljivim nakon zatvaranja prozora filtera.

- [ ] **S040 · P2 · Dužina pregleda biblioteke**

  Umjesto menija Preview length prikazati grupe sa jednom, dvije i četiri povezane sličice. Sadržaj svake grupe preuzeti iz istog seta kako bi razlika u dužini bila očigledna. Nakon odabira ažurirati rezultate i zadržati vidljive ostale filtere. Posebnim simbolom ponuditi sve dužine zajedno. Broj rezultata osvježiti prije konačnog zatvaranja prozora filtera.

### Uvoz i jezici

**Izvorni fajlovi**  `studio/visual.js` · `studio/refine.js` · `studio/pages.js`

- [ ] **S041 · P1 · Odredište slike u matrici**

  Polja atDropCells prikazuju jezički kod i broj ekrana. Dodati blijedu minijaturu sadašnjeg sadržaja i preko nje prikazati novu sliku čim je korisnik dodijeli. Prazno mjesto označiti isprekidanim rubom. Nakon premještanja datoteke osvježiti oba polja tako da prethodna destinacija ponovo prikazuje izvorni sadržaj. Jezički kod uvijek zadržati izvan detaljnog dijela fotografije.

- [ ] **S042 · P1 · Dodjela bez povlačenja**

  Postojećem prevlačenju datoteka dodati izbor u dva dodira. Prvi dodir na fotografiju označava izvor i osvjetljava slobodna polja matrice. Drugi dodir dodjeljuje jezik i poziciju. Zauzeta mjesta zadržavaju postojeću sliku. Ponovni dodir izvora prekida postupak bez izmjene već pripremljenih datoteka. Isti postupak mora biti dostupan preko tastature korištenjem tipke Enter.

- [ ] **S043 · P1 · Rješavanje duplikata**

  Kada više datoteka cilja istu ćeliju, prikazati ih zajedno u uvećanom poređenju. Ispod svake slike navesti dimenzije i samo različiti dio naziva datoteke. Dodirom odabrati pobjednika i odmah ažurirati ciljnu minijaturu. Ostale kopije zadržati vidljivim među neraspoređenim slikama za moguću kasniju dodjelu. Ponovljeni izbor ne smije izbrisati prethodno učitane datoteke.

- [ ] **S044 · P2 · Procjena vrste uređaja**

  Filter telefona i tableta procjenjuje format prema omjeru stranica sa pragom 1,7. Na sličici prikazati obris procijenjenog uređaja i omogućiti ručnu ispravku dodirom druge siluete. Sačuvati izbor tokom filtriranja iste grupe datoteka. Provjeriti dvije slike sa omjerima neposredno iznad i ispod praga. Silueta treba pokazati i stvarnu orijentaciju izvorne slike.

- [ ] **S045 · P2 · Napredak čitanja foldera**

  Uvoz trenutno čeka završetak dekodiranja grupe prije crtanja rezultata. Odmah prikazati mrežu rezervisanih mjesta prema broju datoteka i postepeno popunjavati spremne sličice. Oštećenu sliku označiti prekinutim okvirom. Zadržati prvobitni redoslijed čak i kada se velika prva fotografija učita poslije svih ostalih. Primjenu omogućiti tek kada se završi provjera svih duplikata.

- [ ] **S046 · P1 · Područje preklapanja u prevodu**

  Crvena linija u jezičkoj probi označava dodir teksta i uređaja. Uz nju iscrtati prozirnu šrafuru stvarnog presjeka njihovih okvira. Dodirom otvoriti uvećani problematični dio i postojeće opcije prilagođavanja. Nakon skraćivanja naslova ukloniti šrafuru čim se dva okvira prestanu preklapati. Na fotografiji područje presjeka mora ostati prepoznatljivo bez oslanjanja na boju.

- [ ] **S047 · P2 · Naslijeđeni sadržaj po slojevima**

  U svakoj ćeliji prevoda odvojeno prikazati porijeklo slike, naslova i podnaslova. Koristiti minijaturnu fotografiju i dvije različite linije teksta, uz lanac za naslijeđenu vrijednost. Dodir simbola otvara odgovarajuće polje. Provjeriti kombinaciju prevedenog naslova, izvornog podnaslova i ručno zamijenjene fotografije. Promjena izvorne fotografije ne smije utjecati na ručno dodijeljenu lokalnu sliku.

- [ ] **S048 · P1 · Lokalna veličina naslova**

  Indikator Only uz veličinu fonta dopuniti parom izvorne i lokalne naslovnice u istom mjerilu. Na lokalnom primjeru iscrtati liniju prethodne širine naslova. Pomjeranje kontrole mijenja samo odabrani prevod. Uklanjanjem lokalne vrijednosti vratiti zajedničku veličinu i ukloniti oznaku izuzetka iz odgovarajuće ćelije. Pri tome ostali prevodi moraju zadržati svoje prethodne vrijednosti.

### Prodajne stranice i sinhronizacija

**Izvorni fajlovi**  `studio/pages.js` · `studio/refine.js` · `studio/visual.js` · `studio/board.js`

- [ ] **S049 · P1 · Izvor nove kampanje**

  Meni Source trenutno osvježava zasebnu traku slika nakon izbora. Prije izbora ponuditi galeriju svih izvornih naslovnica sa slovom varijante i brojem ekrana. Odabrana kartica proširuje se u postojeću traku. Zamjena izvora treba osvježiti probne naslovnice svih redova uz očuvanje već unesenih naslova. Provjeriti i izvor bez slika na aktivnoj platformi.

- [ ] **S050 · P2 · Male kampanje sa slikama**

  Pri uvozu manje od pet redova početni prikaz ostaje tekstualan. Otvoriti naslovnice i za dvije ili tri stranice, sa poljima za uređivanje neposredno ispod slika. Sačuvati ručni izbor tabelarnog prikaza pri sljedećem lijepljenju podataka. Provjeriti isti rezultat za CSV i ručni unos. Promjena prikaza mora zadržati fotografije dodijeljene pojedinim redovima.

- [ ] **S051 · P1 · Duplikati naziva stranica**

  Kod provjere naziva koristiti postojeće poređenje očišćenih imena. Umjesto izolovanog upozorenja povezati dvije sukobljene naslovnice istom oznakom i prikazati ih zajedno na zahtjev. Ako sukob dolazi iz postojećeg projekta, dodati njegovu naslovnicu. Nakon preimenovanja ukloniti oznaku i ažurirati broj spremnih stranica. Oba problematična reda moraju ostati dostupna tokom filtriranja grešaka.

- [ ] **S052 · P2 · Veza izvora i kopija**

  U pregledu Store pages grupisati kopije ispod izvorne naslovnice pomoću postojećih ključeva roditelja. Tankim linijama prikazati porijeklo, a posebnim simbolom razlikovati postavku povezivanja od same činjenice da stranica ima roditelja. Izborom izvora istaknuti njegove kopije bez skrivanja ostalih grupa u projektu. Nemojte sugerisati automatsku sinhronizaciju kada je potrebna ručna potvrda.

- [ ] **S053 · P1 · Biranje ekrana za sinhronizaciju**

  Meni Sync scope i numerisane kućice povezati direktno s postojećom trakom slika. Dodirom minijature uključiti određeni ekran u prijenos, a povlačenjem označiti uzastopni raspon. Zadržati prečice za naslovnicu i cijelu stranicu. Broj zamjena mora pratiti odabrane pozicije i broj ciljnih stranica. Otkazivanje mora ukloniti oznake bez pokretanja bilo kakve sinhronizacije.

- [ ] **S054 · P1 · Šta će biti prepisano**

  U legendi sinhronizacije strelica i olovka trenutno razlikuju jednake i različite vrijednosti. Proširiti označenu poziciju u par prikaza prije i poslije zamjene. Posebno uokviriti sačuvane prevode i prilagođene naslove. Razliku izračunati iz stvarnog rezultata sinhronizacije bez zaključivanja ko je napravio raniju izmjenu. Provjeriti kopiju sa vlastitom fotografijom drugog ekrana seta.

- [ ] **S055 · P1 · Razlike u boji i podnaslovu**

  Filter Differences na platnu poredi ograničen skup svojstava. Proširiti poređenje na podnaslov, boju teksta, površinu pozadine i kadar slike. Za svaku razliku nacrtati odgovarajući simbol na kartici. Provjeriti da se dvije inače jednake varijante razlikuju i kada je promijenjena samo boja podnaslova. Jednake površine porediti prema sadržaju svih njihovih parametara.

- [ ] **S056 · P1 · Poređenje nakon brisanja srednje slike**

  Kod traženja osnovne slike za poređenje koristiti isti raspored stalnih pozicija kao za crtanje kartica. Nakon brisanja druge slike u verziji A zadržati prazninu u poređenju. Treća slika verzije B mora se porediti sa izvornom trećom slikom, čak i nakon ponovnog otvaranja projekta. Nedostajući par označiti zasebnim simbolom praznog okvira.

### Pregled trgovine i izvoz

**Izvorni fajlovi**  `studio/finish.js` · `studio/app.js` · `studio/board.js` · `studio/visual.js`

- [ ] **S057 · P1 · Varijanta u simulaciji trgovine**

  Padajući izbor storeList zamijeniti trakom naslovnica sa slovima varijanti i zvjezdicom glavnog dizajna. Aktiviranjem kartice promijeniti prikaz unutar simulacije uz očuvanje jezika i platforme. Provjeriti da korisnik iz rezultata pretrage može pogledati verzije A i B bez povratka na detalje aplikacije. Po povratku zadržati isti horizontalni položaj trenutno odabrane naslovnice.

- [ ] **S058 · P2 · Telefon i tablet u simulaciji**

  Meni View pretvoriti u dva proporcionalna okvira sa prikazom istog reda slika iz trgovine. Siluetom označiti širinu dostupnog prostora u svakom prikazu. Promjena okvira treba mijenjati samo simulaciju. Provjeriti da dimenzije izvoza ostanu iste nakon nekoliko uzastopnih promjena između telefona i tableta. Odabrani okvir označiti i nakon promjene jezika simulacije.

- [ ] **S059 · P1 · Obuhvat izvoza**

  U prozoru Export screenshots prikazati tri grafička izbora za jednu sliku, cijelu stranicu i sve stranice. Koristiti stvarne naslovnice i upisati broj datoteka na svaku opciju. Ponovo izračunati količine poslije izbora jezika ili platforme. Za prazan set onemogućiti odgovarajući izbor i pokazati prazan okvir. Potvrditi broj pregledom stvarnog sadržaja arhive.

- [ ] **S060 · P1 · Jezici u izvozu**

  Meni Language pretvoriti u niz lokalizovanih naslovnica sa kratkim kodovima jezika. Zajedničkom karticom složenih naslovnica zadržati mogućnost izvoza svih jezika. Na svakoj označiti naslijeđenu sliku ili tekst malim lancem. Promjenom jezika osvježiti listu datoteka i istaći prvi ekran koji zahtijeva provjeru prije izvoza. Razlikovati jezike sa istim pismom regionalnim kodom.

- [ ] **S061 · P1 · Platforme i stvarne dimenzije**

  Umjesto jedne informacije o dimenzijama aktivnog seta prikazati odvojene kartice trgovina sa stvarnim modelom uređaja, orijentacijom i dimenzijama. Kod zajedničkog izvoza istaknuti obje kartice. Ako jedna platforma nema slike, na njenom mjestu ponuditi direktan povratak u uređivanje odgovarajućeg seta uz očuvanje izbora izvoza. Zadržati vidljivu oznaku obje platforme tokom provjere.

- [ ] **S062 · P1 · Vizuelna provjera datoteka**

  Stablo preflight prikazuje putanje i tekstualna upozorenja. Svakom problematičnom redu dodati minijaturu postera sa označenim slojem na koji se upozorenje odnosi. Razlikovati blokadu, upozorenje i spremnu sliku oblikom simbola. Klikom otvoriti ispravan ekran u odgovarajućem jeziku i zadržati povratak na isti red. Nakon ispravke zamijeniti upozorenje svježom minijaturom ispravljenog postera.

- [ ] **S063 · P1 · Pregled poslije dvanaeste slike**

  Pregledi izvoza sa platna i grupnog izvoza ograničavaju strip na dvanaest stavki. Dodati posljednju pločicu sa brojem preostalih slika koja otvara narednu grupu. Obezbijediti povratak na prethodnu grupu bez izmjene izbora. Provjeriti dostupnost posljednje slike kampanje od petnaest stranica sa pet ekrana. Učitavati samo trenutno prikazanu grupu i susjedne minijature.

- [ ] **S064 · P2 · Promjene od zadnjeg izvoza**

  Uz opciju Only changed prikazati traku prethodno izvezenih i trenutnih slika sa pomičnom granicom poređenja. Za novu datoteku bez ranijeg prikaza ostaviti označen prazan okvir. Prilikom promjene filtera zadržati vidljiv broj izostavljenih datoteka. Nakon uspješnog izvoza provjeriti da se neizmijenjene slike više ne nude. Otkazani izvoz mora sačuvati prethodnu referencu.

## Landing stranica

### Uvod i navigacija

**Izvorni fajlovi**  `landing/index.html` · `landing/showcase.js` · `landing/atlas.js` · `landing/app.js`

- [ ] **L001 · P1 · Isti primjer u završnoj mreži**

  Završna animacija koristi različite pozicije seta i pet boja, dok prikaz Scale koristi naslovnicu i tri boje. Generisati oba prikaza iz istog recepta kampanje. Za svaku publiku zadržati isti snimak, naslov i boju kroz oba koraka. Uporediti prvu, sedmu i posljednju naslovnicu. Promjena redoslijeda publika mora osvježiti oba prikaza istovremeno.

- [ ] **L002 · P1 · Izbor publike iz uvoda**

  Završna mreža od petnaest naslovnica označena je kao dekoracija. Kada animacija završi, ponuditi interaktivnu verziju sa stvarnim dugmadima. Dodir pojedinačne slike otvara Scale sa već odabranom publikom i uvećanim primjerom. Prije završetka animacije sakriti te komande iz redoslijeda fokusiranja tastaturom. Na uskom ekranu osigurati dovoljan razmak između susjednih područja dodira.

- [ ] **L003 · P1 · Prijenos demonstriranog stila**

  Uvodna animacija mijenja isticanje riječi, font i podnaslov direktno na prikazanoj kartici. Dodati izbor između početne i prikazane uređene verzije prije otvaranja demonstracije. Izabrane vrijednosti upisati u odgovarajući ekran seta. Provjeriti da odabrana tipografija ostaje vidljiva i nakon prelaska na drugu karticu. Povratak mora sačuvati sve izmjene na prethodnoj kartici.

- [ ] **L004 · P2 · Navigacija između pet kartica**

  Pored strelica u uvodu prikazati pet malih isječaka stvarnih Howmch ekrana. Aktivnu poziciju označiti jačim rubom i brojem jer naziv seta ostaje isti kroz cijelu lepezu. Dodir isječka dovodi odgovarajuću karticu naprijed. Uskladiti položaj indikatora sa fokusom tastature i pomjeranjem pokazivača. Svaka sličica mora imati drugačije pristupačno ime prema sadržaju.

- [ ] **L005 · P2 · Ručno istraživanje animacije**

  Uz Replay edit prikazati niz od tri slikovna koraka za marker, promjenu fonta i podnaslov. Svaki korak prikazuje odgovarajuće stanje središnje kartice bez čekanja tajmera. Omogućiti povratak na početni kadar. Pri uključenom smanjenom kretanju mijenjati sadržaj trenutno i zadržati sve korake dostupnim. Zaustavljanje reprodukcije treba zadržati trenutno prikazan korak demonstracije.

- [ ] **L006 · P1 · Dva jasna ulaza u Studio**

  U uvodu razdvojiti otvaranje velikog oglednog platna i uređivanje prikazanih pet slika pomoću različitih minijatura. Prva prikazuje mrežu jezika i dizajna, druga horizontalni set. Zadržati kratke glagole pored slika. Nakon izmjene demonstracije jasno označiti koji ulaz otvara potvrdu prijenosa trenutno uređenog rada. Oba odredišta provjeriti prije i poslije prve izmjene.

- [ ] **L007 · P2 · Mobilni meni sa odredištima**

  U mobilnoj navigaciji uz Studio, AI, Showcase i Pricing dodati male vizuelne primjere sadržaja svake sekcije. Koristiti minijaturno platno, razgovor sa slikama, naslovnice i dvije kartice planova. Aktivnu sekciju označiti markerom. Izbor treba zatvoriti meni i dovesti odredište ispod fiksnog zaglavlja. Pri zatvaranju bez izbora vratiti fokus na dugme menija.

- [ ] **L008 · P1 · Pregled punog platna**

  Tekstualni link Explore the full canvas pretvoriti u mali prikaz tri reda jezika i četiri kolone dizajna. Koristiti sadržaj stvarnog oglednog projekta koji se otvara preko demo parametra. Označiti da je riječ o posebnom primjeru. Provjeriti da korisnik razlikuje ovaj ulaz od prijenosa vlastitih izmjena. Prikaz mora sadržavati dvanaest kartica.

### Interaktivna demonstracija

**Izvorni fajlovi**  `landing/app.js` · `landing/atlas.js` · `landing/showcase.js` · `landing/flow.js`

- [ ] **L009 · P1 · Klikabilni primjeri režima**

  Tri postojeće grupe sličica vModes odvojene su od komandi Design, Localize i Scale. Ugraditi svaku grupu u odgovarajuće dugme tako da cijela površina prima dodir. Odabrani režim označiti zajedničkim okvirom. Ukloniti dupli fokus i uskladiti aktivni primjer pri povratku iz lokalizacije. Aktivni okvir mora obuhvatiti i sliku i kratki naziv.

- [ ] **L010 · P1 · Fontovi na stvarnom naslovu**

  Padajući meni Typeface zamijeniti galerijom u kojoj svaka porodica prikazuje aktivni naslov. Ograničiti širinu primjera prema posteru da korisnik vidi stvarno prelamanje. Za početnu opciju koristiti font aktivnog predloška. Promjenom naslova ažurirati uzorke, a zatvaranjem bez potvrde vratiti posljednji odabrani font. Uzorak treba pokazati i trenutno primijenjeno isticanje prve riječi.

- [ ] **L011 · P1 · Ugao telefona**

  Izbor Straight, Tilt left i Tilt right prikazati kao tri siluete sa stvarnim uglovima rotacije. Koristiti isti snimak i veličinu uređaja radi lakšeg poređenja. Dodirom primijeniti ugao samo na odabrani poster. Uključiti i prilagođeni položaj kada početni predložak koristi drugačiju vrijednost. Prilagođeni ugao prikazati brojčano neposredno ispod dodatne siluete uređaja.

- [ ] **L012 · P2 · Poravnanje bez naziva**

  Dugmad Left, Center i Right zamijeniti ikonama sa tri nejednake linije. Vrijednost poravnanja čitati iz podatkovnog atributa jer postojeći kod koristi tekst dugmeta. Sačuvati dostupna imena za čitače ekrana. Provjeriti da izbor desne ikone poravnava naslov i nakon potpunog uklanjanja vidljivog teksta komande. Odabranu ikonu dodatno istaknuti punom pozadinom dugmeta.

- [ ] **L013 · P2 · Isticanje prve riječi**

  Dvije postojeće komande za isticanje povezati sa istim slikovnim uzorkom prve riječi trenutnog naslova. Prikazati marker iza riječi kada je opcija aktivna i samo obris kada je isključena. Ažurirati obje komande pri promjeni ekrana. Za prazan naslov privremeno onemogućiti izbor. Unos prve riječi ponovo aktivira oba mjesta za uključivanje markera.

- [ ] **L014 · P1 · Paleta za svih pet ekrana**

  Prije primjene Apply to all five otvoriti traku svih pet slika sa probnom paletom. Pogođene kartice označiti kapljicom, a one koje već imaju tu paletu ostaviti bez oznake. Dodirom potvrditi grupnu izmjenu. Otkazivanje treba vratiti prethodne boje svih kartica i zadržati aktivnu poziciju. Provjeriti primjer sa pet različitih početnih paleta.

- [ ] **L015 · P1 · Reset cijelog seta**

  Dijalog Reset all five screens trenutno nudi dvije tekstualne odluke. Prikazati dva poravnata reda trenutnih i izvornih postera. Označiti samo izmijenjene pozicije i omogućiti uvećanje razlike. Zadržati eksplicitnu potvrdu vraćanja. Provjeriti da odustajanje čuva ručno uneseni podnaslov, ugao i boju četvrtog ekrana. Po potvrdi ponovo prikazati izvorne slike odabranog seta.

- [ ] **L016 · P1 · Jedan pouzdan indikator pozicije**

  Oznaka scopeRead osvježava se kroz klikove unutar demonstracije. Vezati prikaz aktivne pozicije uz zajedničko osvježavanje seta i nacrtati pet segmenata sa označenim ekranom. Provjeriti direktan dolazak sa četvrte slike galerije i povratak iz AI plana. Indikator mora odgovarati kartici otvorenoj za uređivanje. Isti podatak koristiti za pristupačan opis trenutne pozicije.

### Jezici, trgovine i prijenos

**Izvorni fajlovi**  `landing/atlas.js` · `landing/showcase.js` · `landing/flow.js` · `landing/app.js`

- [ ] **L017 · P1 · Vizuelni filter varijanti**

  U prikazu Localize zamijeniti samostalna slova A i B minijaturama dva ponuđena stila. Koristiti isti jezik na oba primjera, uz vidljivu razliku u fontu i boji. Ostaviti slova kao male oznake. Nakon promjene filtera obnoviti prethodno odabrani jezik ako je i dalje dostupan. Odabrani stil dodatno označiti kvačicom izvan naslova.

- [ ] **L018 · P2 · Izbor jezika preko naslova**

  Umjesto oslanjanja samo na oznake EN, BS i DE prikazati prvi red odgovarajućeg prevoda uz kod. Nacrtati ga fontom izabrane varijante. Filter mora čitati jezik iz zasebnog atributa kako dodavanje naslova ne bi pokvarilo poređenje. Provjeriti primjer dužeg njemačkog naslova na telefonu. Regionalne oznake zadržati čitljivim i pri povećanju teksta.

- [ ] **L019 · P1 · Zaštita izvornog naslova**

  Matrica prevoda preuzima trenutni naslov kao engleski primjer i nakon primjene drugog jezika. Sačuvati jezik odabranog primjera zajedno sa tekstom i odvojiti izvorne vrijednosti. Poslije izbora bosanske kartice ponovo otvoriti matricu. Engleska kartica mora prikazati sačuvani engleski naslov, a bosanska primijenjeni prevod. Ponoviti provjeru na naslovnici i trećem ekranu seta.

- [ ] **L020 · P1 · Od naslovnice do pet datoteka**

  U režimu Scale trenutno se prikazuju naslovnica i primjer putanje. Ispod odabrane publike otvoriti traku svih pet očekivanih slika. Istaknuti prilagođenu naslovnicu i zajedničke preostale pozicije. Izbor četvrte minijature mijenja primjer putanje na odgovarajući broj. Zadržati informaciju o ukupno sedamdeset pet datoteka. Promjena publike mora odmah ažurirati i punu putanju.

- [ ] **L021 · P2 · Trgovina kao vizuelni izbor**

  U demonstraciji i prozoru Preview koristiti iste prepoznatljive simbole trgovina sa kratkim imenima. Unutar svakog izbora pokazati karakterističan isječak zaglavlja i dugmeta za instalaciju. Izbor jedne platforme uskladiti na oba mjesta. Poslije zatvaranja pregleda provjeriti da je odgovarajući okvir ostao aktivan na platnu. Ponoviti provjeru za obje podržane trgovine zasebno.

- [ ] **L022 · P2 · Ikona aplikacije u trgovini**

  Simulacija u zaglavlju koristi prvo slovo imena aplikacije. Dodijeliti svakom primjeru prepoznatljivu ikonu izvedenu iz postojećeg motiva seta i prikazati je na oba prikaza trgovine. Kada ikona nedostaje, zadržati monogram. Provjeriti da promjena seta osvježava ikonu zajedno sa nazivom i galerijom slika. Zaobljenje ikone prilagoditi obliku maske svake prikazane trgovine.

- [ ] **L023 · P1 · Šta zaista prelazi u Studio**

  U dijalogu Continue in Studio postojeću traku proširiti poređenjem odabranog postera i rezultata koji Studio može učitati. Ikonama označiti preneseni font, ugao i sadržaj slike. Kada se koristi zamjenska fotografija, pokazati je u desnom prikazu. Provjeriti posebno četvrtu karticu devetog oglednog seta. Poređenje ažurirati i nakon promjene odabrane trgovine korisnika.

- [ ] **L024 · P1 · Otvaranje bez izmjena**

  Uz komande Create local project i Open without edits prikazati dvije različite slike odredišta. Prva pokazuje upravo uređeni niz, druga neutralan ulaz u postojeći lokalni Studio. Zadržati kratku potvrdu radnje. Izbor drugog puta ne smije prikazivati uređene slike kao da su već spremljene. Zatvaranje dijaloga treba zadržati sve izmjene demonstracije.

### AI demonstracija i dozvole

**Izvorni fajlovi**  `landing/app.js` · `landing/flow.js` · `landing/atlas.js`

- [ ] **L025 · P1 · Izbor teme razgovora**

  Meni prompt sa sedam vrsta aplikacija zamijeniti galerijom prepoznatljivih naslovnica. Prikazati mapu putovanja, praćenje navika, potrošnju i ostale motive iz odgovarajućih primjera. Odabir slike pokreće postojeći scenarij sa izabranim asistentom. Zadržati kratku oznaku da razgovor koristi pripremljene odgovore i ne šalje zahtjeve. Prethodni prijedlog ukloniti čim se odabere nova tema.

- [ ] **L026 · P2 · Poređenje pripremljenih prijedloga**

  Uz logotipe četiri asistenta prikazati male verzije prva dva postera koje svaki pripremljeni scenarij proizvodi za odabranu temu. Istaknuti promjene naslova, nagiba i boje. Promjenom teme osvježiti sva četiri para. Jasno zadržati oznaku simulacije da primjeri ne sugerišu stvarne razlike u kvalitetu modela. Odabir para treba otvoriti odgovarajući primjer razgovora.

- [ ] **L027 · P1 · Poređenje sa uređenim stanjem**

  U potvrdi Apply this plan postojeća dva reda povezati tankim linijama između odgovarajućih parova. Dodirom para otvoriti uvećano poređenje sa pomičnom granicom preko odabranog postera. Prije otvaranja promijeniti drugi naslov i provjeriti da korisnik vidi upravo svoju izmjenu kao polazno stanje. Otkazivanje mora sačuvati taj izmijenjeni naslov na drugom posteru.

- [ ] **L028 · P1 · Zamjena jednog ili pet postera**

  Dugmad Replace screen i Replace all prikazati kao dvije trake sa jasno označenim pozicijama zamjene. Fokus na pojedinu opciju mora naglasiti iste parove u postojećem poređenju. Zadržati potvrdu prije primjene. Nakon pojedinačne zamjene ostala četiri ekrana moraju zadržati sve ranije unesene izmjene. Zadržati označenu poziciju pri povratku u uređivanje seta.

- [ ] **L029 · P2 · Prekinuta demonstracija**

  Nakon komande Stop prazna mjesta učitavanja zamijeniti prigušenim prikazom trenutnog seta i simbolom pauze. Preko njega ponuditi jasno dugme ponavljanja sa kružnom strelicom. Simuliranu grešku označiti drugačijim simbolom. Ponovni pokušaj treba prikazati isti odabir teme i asistenta bez automatske zamjene rada. Do završetka novog pokušaja zadržati dugme primjene plana neaktivnim.

- [ ] **L030 · P1 · Izbor MCP klijenta**

  Padajući meni Client u prozoru povezivanja zamijeniti mrežom postojećih logotipa klijenata. Odabrani logotip povezati sa prikazom dozvola i rezultata. Kada korisnik otvori prozor iz razgovora, unaprijed označiti upravo tog asistenta. Provjeriti da promjena izbora osvježava i naziv prikazan u završnoj potvrdi. Otkazivanje vraća prethodno odabranog asistenta i njegov pripremljeni prijedlog.

- [ ] **L031 · P1 · Granice dozvole**

  Postojeću oznaku Access proširiti vizuelnim slijedom čitanja seta, predlaganja izmjena i ručne potvrde. Objavljivanje prikazati odvojeno precrtanim simbolom trgovine. Ispod svake ikone ostaviti kratak precizan opis dozvole. Odbijanje ne smije promijeniti označenog povezanog klijenta ako je ranija demonstracijska veza još aktivna. Simbol trgovine mora ostati precrtan i poslije odobrenja pristupa.

- [ ] **L032 · P2 · Povezani asistent**

  Status MCP demo active prikazati i na logotipu povezanog asistenta pomoću male spojnice. Razlikovati okvir trenutno pregledanog razgovora od oznake veze. Pri prelasku na drugog asistenta spojnica treba ostati na prethodnom. Poslije prekida ukloniti oznaku iz zaglavlja razgovora i iz prozora dozvola. Ponovno povezivanje treba vratiti samo jednu vidljivu spojnicu.

### Galerija, portfolio i platforme

**Izvorni fajlovi**  `landing/showcase.js` · `landing/app.js` · `landing/atlas.js` · `landing/index.html`

- [ ] **L033 · P1 · Direktan izbor u uvećanom pregledu**

  U prozoru Preview galerije ispod velikog postera prikazati svih pet minijatura seta. Dodirom bilo koje odmah promijeniti veliki prikaz i ažurirati postojeći brojač. Strelice zadržati za uzastopno kretanje. Dugme Edit mora otvoriti tačno odabrani ekran, uključujući prelazak sa posljednjeg na prvi. Pri promjeni slike zadržati fokus na aktiviranoj komandi pregleda.

- [ ] **L034 · P2 · Pregled sačuvanih izmjena u galeriji**

  U biblioteci predložaka razlikovati izvorni izgled seta od njegovog ranije uređenog stanja u demonstraciji. Dodati mali preklopnik sa dvije naslovnice samo kada postoje izmjene. Prebacivanje mijenja prikazanih pet slika bez brisanja podataka. Izbor uređene kartice mora otvoriti isti izgled u demonstraciji. Nakon vraćanja izvornog seta ukloniti preklopnik sa njegove kartice.

- [ ] **L035 · P2 · Stabilna galerija pri učitavanju**

  Neki setovi u galeriji nastaju tek prilikom približavanja vidljivom području. Rezervisati pet mjesta odgovarajućeg omjera prije aktiviranja posmatrača. Prikazati blijede obrise uređaja dok se slike učitavaju. Na sporoj vezi provjeriti položaj sljedeće sekcije prije i poslije popunjavanja svih pet mjesta. Neuspjelo učitavanje jedne slike mora ostaviti druge četiri kartice dostupnim.

- [ ] **L036 · P1 · Izbor priče po naslovnici**

  Showcase prikazuje jednu priču uz strelice i broj pozicije. Iznad opisa prikazati četiri male naslovnice postojećih priča. Klik na naslovnicu bira projekat i osvježava glavnih pet slika. Zadržati redoslijed priča i uskladiti aktivnu sličicu sa strelicama. Provjeriti prelazak sa četvrte priče na drugu. Brojač tada treba pokazivati drugu od četiri.

- [ ] **L037 · P1 · Cijeli mobilni primjer**

  View mobile set trenutno otvara prve tri slike od pet prikazanih u priči. Omogućiti pregled svih pet kroz vodoravnu traku sa naznačenim nastavkom i brojačem pozicije. Odabranu sliku prenijeti u demonstraciju. Provjeriti da je peti ekran dostupan jednim direktnim izborom preko minijature. Ponoviti provjeru na telefonu širine 390 CSS piksela.

- [ ] **L038 · P2 · Portfolio sa slikama projekata**

  Listu vanjskih poveznica za dvadeset tri projekta pretvoriti u kartice sa provjerenim materijalima iz mape brands. Ručno povezati naziv projekta i odgovarajuću sliku. Za nepotvrđene parove koristiti monogram. Svaku vanjsku poveznicu označiti strelicom i razlikovati je od lokalnog otvaranja predloška. Na telefonu postaviti naziv ispod slike bez prekrivanja njenog sadržaja.

- [ ] **L039 · P1 · Dostupnost po platformi**

  U odjeljku Platforms zamijeniti prazne obrise sa nazivima stvarnim pregledom web editora u pregledniku i pojednostavljenim siluetama planiranih aplikacija. I desktop i mobilnu aplikaciju označiti kao najavljene. Samo dostupnom web prikazu dodati dugme pokretanja. Provjeriti da ostale siluete ne sugerišu dostupno preuzimanje. Pored web prikaza zadržati vidljiv postojeći poziv korisniku.

- [ ] **L040 · P2 · Vizuelni odgovori u FAQ**

  Uz odgovor o vlastitim slikama prikazati primjer praznog uređaja, odabrane fotografije i popunjenog postera. Uz odgovor o pohrani zamijeniti tekstualnu putanju nizom stvarnih ikona postavki i sigurnosne kopije. Zadržati objašnjenje lokalnog spremanja. Učitati slike tek kada korisnik otvori pripadajuće pitanje. Zatvaranjem odgovora vratiti fokus na njegovo zaglavlje bez pomjeranja stranice.

### Cijene, dijeljenje i prijava

**Izvorni fajlovi**  `landing/app.js` · `landing/atlas.js` · `landing/flow.js` · `landing/index.html`

- [ ] **L041 · P1 · Šta znači pet varijacija**

  Besplatni plan prikazuje pet ekrana jednog seta iako se kvota računa po uređenom setu. Prikazati pet odvojenih mjesta za naslovnice različitih setova. Jednu poziciju popuniti tek prvom izmjenom tog seta. Ponovna izmjena istog seta osvježava njegovu sliku bez trošenja dodatnog mjesta. Probati izmijeniti nekoliko različitih ekrana unutar istog početnog seta.

- [ ] **L042 · P1 · Razlika između planova**

  Na obje kartice cijena koristiti jednaku izvornu naslovnicu kao polazište. Kod besplatne opcije prikazati izlaznu PNG sliku, a kod Pro opcije proširivi snop lokalizovanih slika sa ZIP ikonom. Zadržati jasnu oznaku ogledne ponude. Dodir snopa treba pokazati sadržaj arhive bez pokretanja stvarne naplate. Odvojeno označiti potrebu za vlastitom AI pretplatom.

- [ ] **L043 · P2 · Mjesečni i godišnji obračun**

  Prekidač Monthly i Yearly oblikovati kao dvije kalendarske kartice sa jednim i dvanaest označenih mjeseci. Na godišnjoj kartici istovremeno prikazati ukupnu cijenu i mjesečni ekvivalent. Promjena izbora mora ažurirati dijalog Explore Pro. Provjeriti da godišnji iznos ostane vidljiv i na uskom telefonu. Povratak na mjesečni obračun mora ukloniti godišnji iznos.

- [ ] **L044 · P1 · Stvarni pregled bonusa**

  Zamućena traka pogodnosti trenutno koristi jedan ogledni set, dok potvrda otvara pet različitih bonus predložaka. Izgraditi zaključane i otključane sličice iz istog izvora podataka. Nakon simuliranog dijeljenja ukloniti zamućenje bez promjene redoslijeda. Svaka otključana naslovnica treba voditi do odgovarajuće bonus varijante. Ponovni pregled mora zadržati istih pet dostupnih bonus stilova.

- [ ] **L045 · P2 · Izbor mreže za dijeljenje**

  Tekstualnu listu LinkedIn, X i Facebook zamijeniti prepoznatljivim ikonama sa kratkim nazivima. Iznad njih prikazati oglednu karticu poveznice sa naslovnicom odabranog seta. Izbor mreže mijenja prikaz potvrde i njen simbol. Vidljivo zadržati informaciju da je dijeljenje simulirano i da ništa neće biti objavljeno. Otkazivanje ostavlja sve ponuđene bonus predloške zaključanim.

- [ ] **L046 · P1 · Zaštita izmjena pri izboru bonusa**

  Odabir bonus predloška direktno zamjenjuje uređeni set. Ako set već sadrži izmjene, otvoriti poređenje sadašnjeg i bonus izgleda sa označenim razlikama u boji, fontu i rotaciji. Ponuditi potvrdu zamjene i povratak u galeriju. Odustajanje mora zadržati postojeći naslov i sve uređene kartice. Neizmijenjeni set otvoriti bez dodatnog koraka potvrđivanja zamjene.

- [ ] **L047 · P2 · Metode ogledne prijave**

  U prozoru prijave uskladiti postojeći Google logotip sa ikonom zgrade za poslovnu prijavu i kovertom za e-poštu. Prikazati tri ravnopravna izbora i otvoriti polje adrese tek poslije odabira koverte. Zadržati oznaku demonstracije. Otkazivanje poslovne prijave vraća fokus na odgovarajuću ikonu. Prilikom povratka očuvati prethodno unesenu oglednu adresu do zatvaranja prozora.

- [ ] **L048 · P2 · Stanje demonstracijske poveznice**

  U koraku Check your inbox prikazati kovertu sa tri moguća stanja za spremnu, isteklu i ponovo poslanu oglednu poveznicu. Razlikovati stanja kvačicom, satom i kružnom strelicom. Ponovni zahtjev označiti napretkom na samom dugmetu. Ostaviti vidljivu napomenu da stvarna poruka nije poslana. Nakon isteka ponuditi jasno označen povratak na početak prijave.
