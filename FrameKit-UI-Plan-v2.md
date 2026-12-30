# FrameKit · Drugi UI audit i plan proizvoda

**29. 12. 2026. · Nastavak nakon stavke 92 · Za dizajn, frontend i budućeg AI agenta**

Korisnik dolazi sa slikama svoje aplikacije. Želi složiti dobar prvi set, prevesti postojeći ili napraviti više ciljnih stranica za različite publike. Prvi ekran treba mu ponuditi upravo te tri radnje. Nazive alata i objašnjenja može upoznati usput.

Ovo je specifikacija sljedećeg izdanja. Stavke 93–150 su prijedlozi i kriteriji prihvatanja. Nisu označene kao implementirane. Pregledan je izvor posljednjeg paketa FrameKit-Studio-UI i prethodni audit. Nije rađen novi vizuelni test FrameKit aplikacije u pregledniku. Istraživanje aplikacija i porijeklo slika opisani su u poglavlju 8.

## 1. Odluke koje najviše mijenjaju iskustvo

| Danas | Promjena | Kako znamo da radi |
|---|---|---|
| Subtitle je skriven unutar Title menija | Ispod naslova na odabranoj kartici stoji **+ Add subtitle** | Novi korisnik dodaje podnaslov jednim klikom bez otvaranja menija |
| Popis fontova u glavnoj traci i primjeri unutar More odvojeni su | Jedan birač s korisnikovim riječima i probom na platnu | Deset proba, jedna potvrda, jedan Undo |
| Font i stil važe za cijeli sloj | Označavanje riječi odmah mijenja opseg na selekciju | U naslovu “See prices in **your money**” samo zadnje dvije riječi mijenjaju font |
| Brojne komande imaju isti vizuelni značaj | Stalno su vidljive samo radnje potrebne za trenutni posao | Bez pomoćnog teksta razlikuju se kartica, jezik i opseg izmjene |
| Novi listing nastaje pojedinačnim kopiranjem | Jedan izvorni set i tabela kampanja s ciljanim razlikama | 15 stranica moguće je pripremiti iz jedne tabele |
| Landing demo, AI plan i prijenos imaju po tri kartice | Jedan primjer s pet kartica od prvog prikaza do Studija | Izmjena na 05 preživi promjenu stila, pregled i prijenos |
| Broj u galeriji lako se zamijeni s brojem primjera | Pet stvarnih kartica, zatim šesta zamućena s izračunatim brojem | Broj na kartici odgovara rezultatima koji se otvaraju klikom |

**P0** je osnovni tok za sljedeće izdanje. **P1** dovršava iskustvo i biblioteku. **P2** su dorade koje zavise od prethodnih faza. Engleski izrazi u navodnicima su prijedlozi stvarnih UI tekstova.

## 2. P0 · Početak rada i editor bez suvišnog objašnjavanja

- [ ] **93 · Početna stranica Studija.** Na vrhu “What are you making?” i tri kartice s pravim minijaturama. **Create screenshots** prikazuje niz slika, **Localize a set** isti ekran na dva jezika, **Create store pages** tri različite naslovnice. Ispod je Recent. Za povratnika s otvorenim projektom prvo prikaži Continue.
- [ ] **94 · Prva radnja je unos.** Drag and drop, paste ili Choose files. Prikaži minijature odmah. Naziv projekta može čekati. Ako korisnik već ima set, prihvati JSON iz postojeće verzije.
- [ ] **95 · Prvi smislen rezultat.** Nakon unosa ponuditi tri stvarno renderovana izgleda s korisnikovim slikama. “Minimal”, “Bold”, “In context”. Odabir ne mijenja redoslijed ni sadržaj. Jedna slika daje jednu karticu i vidljiv plus.
- [ ] **96 · Manje stalnih traka.** Zaglavlje s nazivom projekta, statusom, Undo/Redo, Preview i Export. Drugi red spoji u jednu traku s uređajem, jezikom i aktivnom kampanjom. Ukloniti duplicirane komande između headera, navigacije i fkDesk. Greška spremanja mora ostati vidljiva.
- [ ] **97 · Alati prema selekciji.** Bez selekcije pokaži stilove i raspored. Klik na tekst prikazuje fontove. Klik na uređaj daje Replace, Fit, Crop i Frame. Klik na pozadinu daje boje, fotografije i scene. Ključna radnja ne smije biti samo pod More.
- [ ] **98 · Vizuelni opseg izmjene.** Čip “2 words”, “Title”, “Screen 02”, “3 screens” ili “All 5”. Kartice koje će se promijeniti dobijaju tanak obrub prije primjene. Izmjena jezika i skup odabranih ekrana su dvije različite ose.
- [ ] **99 · Bočna biblioteka.** Prve tri grupe su Recommended, Saved i All styles. Ispod su filteri po namjeri, npr. “Show a result”, “Compare”, “Tell a story”. Pretraga razumije i Uber, crna, ruta, dostava, travel. Tehnički nazivi recepata ostaju u naprednom panelu.
- [ ] **100 · Brzi povratak.** Sačuvati karticu, zoom, filter biblioteke, horizontalni položaj i aktivni jezik pri ulasku u Preview, matricu ili Fine adjustments. Mobilni Back prvo zatvara aktivni sloj.

### Pravilo mikrocopyja

| Umjesto | Prikaži | Kada treba objašnjenje |
|---|---|---|
| “Fine adjustments” | “Position & crop” ili “Type details” | Naziv zavisi od odabranog sloja |
| “Inherited img, bg” | “Using English images” | Dodir pokazuje izvor i Replace |
| “Apply from screen 1” | “Copy style to…” | Naredni korak pokazuje tačne minijature |
| “Keep my background” | Dva mala prikaza “Mine / Template” | Tekst samo kod nepotvrdive zamjene |
| “Current listing / Selected screen” | “This page / This screen” | Ime i broj ostaju uz opciju |
| “Sample only” | “Demo” | Uz status spremanja navesti šta se čuva |
| “1 blocked” | “Add image to 03” | Klik otvara tačno mjesto |

## 3. P0 · Tekst, fontovi i oblikovanje dijela naslova

### Podnaslov se otkriva na samoj kartici

- [ ] **101 · Vidljiv ulaz.** Ispod naslova selektovane kartice rezervisati nenametljivi “+ Add subtitle”. Kada bi se preklopio s uređajem, prikazati ga u kontekstualnoj traci odmah uz Title. Prikazati i bez hovera. Ne pomjerati dizajn dok polje nema sadržaj.
- [ ] **102 · Dva direktna izbora.** Zamijeniti dropdown Title/Subtitle sa dva označena segmenta **Title** i **+ Subtitle**. Nakon unosa plus nestaje. Klik postojećeg podnaslova postavlja kursor na mjesto dodira.
- [ ] **103 · Prazno i naslijeđeno nisu isto.** Prazan unos pa Escape ne ostavlja visinu ni promjenu u historiji. Za lokalizovanu karticu dati “Hide in German” i “Use English subtitle”. Nikad ne eksportovati placeholder, obris ili vodič.
- [ ] **104 · Brzi unos.** Tab iz naslova nudi podnaslov, Shift+Tab vraća naslov, Shift+Enter umeće novi red. Na telefonu iznad tastature ostaju Title, Subtitle i Done. IME potvrda japanskog teksta ne zatvara uređivanje.
- [ ] **105 · Reflow prije potvrde.** Kada podnaslov ne stane, pokaži tri živa prijedloga “Wrap”, “Move device”, “Smaller subtitle”. Ne smanjivati cijeli poster bez obavijesti. Jedan Undo vraća tekst i geometriju.

### Font biraš na vlastitim riječima

- [ ] **106 · Jedan birač.** Klik imena fonta otvara panel vezan za toolbar. Lijevo ime porodice, desno korisnikov naslov ili označene riječi renderovane tim fontom. Na prvom mjestu current, zatim My fonts, Recent i svi ostali. Prazan naslov koristi “Čitaj cijene · €29”.
- [ ] **107 · Live preview.** Hover ili strelice mijenjaju izgled na samoj kartici, uključujući stvarni prelom. Enter ili klik potvrđuje. Escape, klik izvan birača ili izlazak bez potvrde vraća izvorni izgled. Dok korisnik prelazi na težine, zadržati probni font.
- [ ] **108 · Touch.** Na telefonu izabrana kartica ostaje iznad donjeg panela. Prvi tap je proba, Apply potvrda. Ne koristiti dvostruki tap kao jedini način potvrde. Naslov se vidi i dok je pretraga aktivna.
- [ ] **109 · Usporedba.** Zadržavanje tipke za prikaz originala i dugme “Before” na dodir. Ako font traži više prostora, uz red prikazati “2 → 3 lines”. Favorit označi zvjezdicom bez primjene.
- [ ] **110 · Stvarni rezovi.** Ponuditi samo dostupne težine i italik. Za varijabilni font pokazati osi koje fajl stvarno sadrži. Bez lažnog bolda. Upozoriti ako odabrani tekst sadrži nepodržane znakove.
- [ ] **111 · Uvoz fonta.** “+ Upload font” na vrhu birača i u Brand kitu. Početno TTF, OTF, WOFF i WOFF2 tamo gdje ih okruženje uspješno učita. Više rezova iste porodice grupisati. Prikazati probu prije spremanja i izbor Project ili My library.
- [ ] **112 · Upravljanje fontom.** Duplikat → Use existing / Keep both. Neispravan fajl → Choose another. Font u upotrebi → “Used on 12 screens” i izbor zamjene prije uklanjanja. Omogućiti lokalni rad bez slanja fonta na mrežu.
- [ ] **113 · Prenos projekta.** U backupu sačuvati identitet fonta i rezova. Uključivanje samog fajla ponuditi samo kad ga korisnik smije distribuirati. Na drugom računaru prikazati Locate font, Replace i Preview fallback. Blokirati neprimjetnu zamjenu u finalnom izvozu.
- [ ] **114 · Jedna provjera fonta prije izvoza.** Ako neki rez još nije spreman, prikazati koji i gdje. Odvojiti Retry od “Export draft with fallback”. Uporediti redove na kartici, Inspectu i PNG-u nakon ponovnog otvaranja.

### Selektuješ dvije riječi, mijenjaju se dvije riječi

- [ ] **115 · Selektivno formatiranje.** Dvoklik bira riječ, povlačenje raspon, Ctrl/Cmd+A u tekstu bira samo aktivni sloj. U toolbaru prvo piše šta uređujem. Za selekciju postaju dostupni porodica, rez, veličina, boja, pozadina markera, italik i podvlačenje.
- [ ] **116 · Čuvanje selekcije.** Otvaranje panela za font ili boju ne smije izgubiti oznaku. Izbor ostaje označen dok korisnik uređuje. Nakon potvrde vratiti fokus na istu frazu. Bez selekcije jasno označiti opseg “Whole title”.
- [ ] **117 · Miješane vrijednosti.** Kada je označeno više različitih stilova, pokazati Mixed. Promjena boje ne smije resetovati fontove. Clear formatting vraća zadane vrijednosti samo označenog dijela.
- [ ] **118 · Brzi naglasci.** Prikazati četiri vizuelna uzorka Accent, Marker, Underline i Serif. Naglasak preko dva reda prati svaki red posebno. Korisnik može vratiti obični tekst bez brisanja riječi.
- [ ] **119 · Lokalizacija fraze.** Naglasak “your money” u prevodu ne kopirati po indeksima znakova. Predložiti ručni odabir “tvojoj valuti”. Ako nema jasnog ekvivalenta, označiti “Review emphasis”. Ne markirati pogrešan tekst.
- [ ] **120 · Rubni slučajevi.** Provjeriti brisanje preko dva stila, lijepljenje čistog teksta, emoji, kombinovane dijakritike, broj i arapski tekst, dva različita fonta u istom redu i naslov bez razmaka. Nijedan potez ne razdvaja emoji ili slovo od dijakritika.
- [ ] **121 · Reset i Undo.** Jedna potvrđena promjena daje jedan korak historije. Uklanjanje naglaska, promjena težišta ili reset templatea moraju dati predvidljiv rezultat bez brisanja prevoda.

**Primjer za dizajnera.** U naslovu “See any price in your money” označi “your money”. Probaj Fraunces, zatim Inter, potvrdi samo Fraunces i dodaj koralni marker. Podnaslov “Even when you’re offline” ostaje u Interu. Promijeni jezik, ručno potvrdi ekvivalent i vrati se na engleski. Original mora biti identičan.

**Važna zavisnost za razvoj.** Postojeći textarea i canvas crtanje cijelog reda jednim fontom ne mogu vjerno prikazati sve ove primjere. Za prototip dovoljno je demonstrirati selekciju na stvarnom naslovu. Prije produkcije uvesti tekstualne raspone sa stilovima i zajedničko mjerenje redova za editor, preview i izvoz. Čuvati stari obični tekst kao podržani unos. Ne praviti odvojene plutajuće tekstove za svaku obojenu riječ.

## 4. P0 · Brza lokalizacija i 15 ciljnih stranica

Apple koristi naziv [Custom Product Pages](https://developer.apple.com/app-store/custom-product-pages/), Google [Custom Store Listings](https://support.google.com/googleplay/android-developer/answer/9867158?hl=en). U zajedničkoj navigaciji može stajati **Store pages**. Nakon izbora platforme koristiti njen tačan naziv. Koncept B nije isto što i druga kampanja, a jezik nije isto što i tržište.

- [ ] **122 · Izbor izvora.** “Use current set”, “Use saved set” ili “Import project”. Sažetak prikazuje samo naslovnicu, izvorni jezik, platformu i broj slika. Zadani set ostaje zaštićen.
- [ ] **123 · Bulk create.** Ponuditi “Paste rows”, CSV i ručni unos. Zalijepi 15 redova iz Sheetsa. Prepoznaj zaglavlja, ponudi mapiranje kolona i pregled spornih redova. Ne stvarati 15 dijaloga.
- [ ] **124 · Pravilo nasljeđivanja.** Iz baznog seta preuzmi sve dok određena ćelija ne dobije vlastitu vrijednost. Korisnik bira “Follow source” ili “Independent copy”. Prije promjene izvora prikaži koliko stranica prati izmjenu i koliko je zaključano.
- [ ] **125 · Table / Covers.** Tabela služi brzom unosu. Covers prikazuje 15 prvih screenshotova, jednake širine. Klik otvara uređivanje u istom prostoru. Uvijek vidljiv povratak na isti red, filter i označene stranice.
- [ ] **126 · Ciljane izmjene.** “Only cover”, “Screens 1–2”, “Selected screens”, “Entire page”. Prije primjene istaknuti izmijenjene kartice. Jedan Undo vraća cijelu grupu. Ne izjednačavati svih 15 redova.
- [ ] **127 · Lokalizacija teksta.** Redovi su ekrani, kolone jezici. Svaka ćelija ima naslov, podnaslov i malu sliku. Tab ide dalje, Enter uređuje, Shift+Enter novi red. Filteri Missing, Overflow, Missing font, Review emphasis, Ready.
- [ ] **128 · Lokalizacija slika.** Prevuci folder sa snimcima. Naziv poput de-DE/03.webp predlaže vezu. Nejasno podudaranje ide u Unmatched. Kod duplikata prikaži obje minijature. Zajedničke slike korisnik potvrđuje izričito.
- [ ] **129 · Fit samo za ovaj jezik.** Kod predugog naslova ponuditi lokalni prijelom, lokalni font ili veličinu. Čipovi “German only” i “All languages” moraju biti vidljivi prije potvrde. Povratak na zajednički stil je pojedinačna radnja.
- [ ] **130 · A/B/C/D po stranici.** Testiraj jednu razliku, npr. naslov na kartici 01. Daj usporedbu A i B na istom uređaju. Nošenje pobjedničkog koncepta u ostale kampanje traži izbor ciljeva. Ne prikazivati izmišljene rezultate testa.
- [ ] **131 · Obrada grešaka.** Iznad tabele “13 ready · 2 need review”. Klik na broj filtrira problematične redove. Npr. nedostaje DE 03 i font za AR 01. Ponuditi “Fix next” i “Export 13 ready pages”. Preskočene stranice navesti u izvještaju.
- [ ] **132 · Export paket.** Pregled putanje, dimenzija, jezika, aktivnog koncepta i broja fajlova. Grupisanje po platformi, stabilnom ključu stranice, jeziku, konceptu i uređaju. Različite stranice sa sličnim naslovima ne smiju prepisati jedna drugu.
- [ ] **133 · Ponovljena objava.** “Only changed since last export”. Prikazati prije/poslije i razlog promjene, npr. font ili slika. Ako nema sačuvanog prethodnog izvoza, ponuditi puni izvoz. Ne prikazivati status Published kada je samo preuzet ZIP.

### Primjer spreman za unos · Howmch

Ovo je plan 15 varijanti poruke za demonstraciju na engleskom. Prije javne kampanje provjeriti funkciju, tvrdnju i odredišni jezik. Svaki red može koristiti istu bazu od pet kartica. Mijenja se samo navedeno.

| Ključ | Publika ili namjera | Naslov 01 | Prvi kadar |
|---|---|---|---|
| travel | Putnik | See prices in your currency | Stvarna etiketa s konverzijom |
| menu | Restoran | Read the menu in your money | Iznos s menija |
| receipt | Račun | Scan the total | Red ukupnog iznosa |
| offline | Bez interneta | Convert prices offline | Snimak stvarne offline upotrebe |
| markets | Pijaca | Read a handwritten price | Ručno napisana cijena |
| shopping | Kupovina | Know the price before you buy | Etiketa u trgovini |
| cad | Kanadski dolar | Which dollar is it? | Upozorenje za CA$ |
| home | Domaća valuta | Set your home currency | Odabir valute |
| trip | Priprema puta | Pick your trip currency | Drugi selektor u postavkama |
| privacy | Privatnost | Your scans stay on your phone | Stvarna poruka o obradi na uređaju |
| grocery | Namirnice | Check the shelf price | Polica s jednim iznosom |
| cafe | Kafić | What does that coffee cost? | Stavka na cjenovniku |
| gifts | Pokloni | Price a souvenir in seconds | Cijena predmeta |
| weekend | Kratko putovanje | One weekend, two currencies | Par valuta iz postavki |
| first-scan | Novi korisnik | Point at a price tag | Akcija skeniranja |

**Računica za QA.** 15 stranica × 5 ekrana × 1 jezik × 1 uređaj × 1 koncept = 75 PNG-ova. Ako svaka stranica ima 3 jezika i 2 ciljna formata, rezultat je 450. Ako su dvije cijele stranice blokirane u početnom primjeru, izvoz preostalih 13 sadrži 65 PNG-ova. Brojati stvarne odabrane kombinacije, bez automatskog množenja praznih varijanti.

## 5. P1 · Landing koji demonstrira proizvod

- [ ] **134 · Hero.** Naslov “One set. Fifteen store pages.” Ispod “Design five screenshots, translate them and tailor the first impression for every audience.” Dok grupno kreiranje nije dostupno, koristiti sigurniju verziju “Make your first five screenshots.” Primarni CTA “Try the editor”, sekundarni “See examples”.
- [ ] **135 · Pet povezanih kartica.** Prikazati isti projekat kroz pet stvarnih koraka. Na desktopu je aktivna kartica dominantna. Na telefonu jedna puna i dio sljedeće. Hover ili fokus mijenja aktivnu karticu. Nakon odlaska miša ostaje zadnja odabrana.
- [ ] **136 · Prava demonstracija.** Ispod hero sekcije koristiti isti prikaz alata kao Studio s minimalnim brojem komandi. Omogućiti promjenu jedne riječi, dodavanje podnaslova i biranje fonta bez otvaranja novog taba. Ne prikazivati lažni miš nakon prve korisničke radnje.
- [ ] **137 · Tri scenarija.** “Design” otvara pet kartica. “Localize” pokazuje EN, BS i DE za izabranu karticu. “Scale” prikazuje 15 naslovnica. Svaki scenarij polazi od istog seta i zadržava izmjene. Jedno dugme vraća demo primjer.
- [ ] **138 · Galerija niže na stranici.** Pet kompletnih setova po pet screenshotova. Prvi red prikazati odmah, ostale učitati kada se približe ekranu. Kartica seta vodi na “Try with my screens”. Svaki primjer prikazuje i store prikaz, ne samo lijepu pozadinu.
- [ ] **139 · Zamućeni završetak.** Iza petog primjera je šesti, zaseban teaser. Koristi pravu malu minijaturu, blur 10–14 px samo na slici, čitljiv tekst i strelicu. Na klik otvara upravo filtriranu biblioteku. Ne zamagliti peti korisnikov screenshot. Ne pokazivati katanac ako biblioteka nije zaključana.
- [ ] **140 · Istinit broj.** Trenutni kod galerije ima 50 jedinstvenih ID-eva među grupama, 10 pripremljenih setova, 28 definicija studio stilova, 24 recepta pozadina i 8 scena. Skupovi se preklapaju. Ne sabirati ih. Ako je svih 50 dostupno, CTA “Explore 50 styles” ili “See 45 more” nakon pet prikazanih. Ako je prikaz ograničen na deset gotovih setova, “See 5 more sets”. “500+” koristiti tek nakon najmanje 500 stvarno dostupnih, jedinstvenih primjera iste vrste. Bez pouzdanog broja koristi “Explore all styles”.
- [ ] **141 · Prijenos svih pet.** Nastavi iz demoa u Studio sa svih pet naslova, podnaslova, raspona stilova, fontova, redoslijeda i podržanih slika. Ako se neki dio ne prenosi, prikazati pregled razlike prije prelaska. Ne vraćati se tiho na tri ekrana.
- [ ] **142 · Dokaz umjesto tvrdnje.** Ispod prikaza 15 naslovnica prikaži stvarni broj izlaza, strukturu foldera i mali pregled ZIP-a. Marketinški prikaz posebno označi kao demo. AI chat ostaje opcionalan, ručni tok mora uspjeti bez njega.

### Pet setova za prikaz na landingu

| Projekat | 01 · Glavna korist | 02 · Radnja | 03 · Dokaz | 04 · Druga korist | 05 · Završetak |
|---|---|---|---|---|---|
| Howmch | Konverzija računa | Kamera na cijeni | Prepoznavanje CA$ | Izbor valute | Rad bez mreže |
| DreamThread | Zapiši san | Unos detalja | Dnevnik | Ponavljajući motiv | Pregled zapisa |
| StreakScape | Današnje navike | Dodaj naviku | Kontinuitet | Sedmični prikaz | Napredak |
| Koliko | Stanje zaliha | Vaganje | Rezultat mjerenja | Pregled artikala | Izvještaj |
| RoomFit | Da li će stati? | Odaberi predmet | Dimenzije | Prikaz u prostoru | Uporedi izbor |

Ovo su storyboardi. Ako Howmch ima samo četiri dostavljene snimke, peti kadar napraviti kao jasno označeni detalj iz postojećeg UI-a ili izabrati drugi projekat za hero. Ne izmišljati ekran ili recenziju. Na javnom primjeru ukloniti lične podatke s računa.

## 6. P1 · Motion za landing i aplikaciju

- [ ] **143 · Ulaz.** Zadržati naslov i CTA čitljivima od prvog kadra. Prvo se pojavi centralni screenshot, zatim susjedi s razmakom 45 ms i pomakom do 18 px. Trajanje cijele sekvence do 650 ms. Ponovni scroll ne pokreće je iznova.
- [ ] **144 · Trajna selekcija.** Hover, fokus ili tap podiže aktivni poster do 10 px, susjedne spušta do 4 px tokom 220 ms. Zadržati selekciju, bez skoka pri prelasku preko razmaka. Mobilni vertikalni scroll ima prednost nad blagom dijagonalom.
- [ ] **145 · Kratki demo u hero sekciji.** Jednom pokaži označavanje fraze, promjenu fonta i pojavu podnaslova. Trajanje oko 4 s. Prva korisnička radnja odmah prekida sekvencu. Ponovno pokretanje samo preko Replay.
- [ ] **146 · Lokalizacija.** Zadrži položaj telefona i zamijeni tekst unutar postojećeg okvira za 160–200 ms. Ako promjena jezika povećava broj redova, animiraj prijelaz tek nakon mjerenja novog fonta.
- [ ] **147 · Od jedne do petnaest.** Na ulasku u Scale primjer jedna naslovnica prelazi u mrežu 5 × 3 tokom 480 ms. Nakon toga naglasiti samo ćelije koje se razlikuju. Na uskom ekranu koristiti 3 × 5 ili pregled po grupama.
- [ ] **148 · Studio.** Toolbar se pojavi za 120 ms, selekcija za 90 ms, dodavanje kartice za 180 ms, Undo za 140 ms. Tokom pisanja i povlačenja nema animiranog kašnjenja. Obrisana kartica nestaje bez pomjeranja fokusa na pogrešan ekran.
- [ ] **149 · Učinak i pristupačnost.** prefers-reduced-motion prikazuje odmah završno stanje. Bez automatskog skrolovanja i stalnog pulsiranja. Pauzirati tajmere van ekrana i kada je tab skriven. Animirati prvenstveno opacity i transform. Ne animirati blur cijelog reda. Nijedan prijelaz ne ulazi u PNG.
- [ ] **150 · Završna provjera kontinuiteta.** Nakon Preview → Edit → Undo i otvaranja iz landinga provjeriti selekciju, fokus, font, prelom, scroll i broj kartica. Na tastaturi se svaka važna radnja može izvesti bez hovera.

## 7. Kako prikazati poznate aplikacije u FrameKitu

Dva nivoa biblioteke. **References** prikazuje ime, malu ikonu aplikacije, izvor i kratku bilješku o kompoziciji. **Templates** prikazuje originalne FrameKit stilove s korisnikovim primjerima. Upis Uber u pretragu treba pronaći Three Stops. Upis Facebook treba pronaći Browse Grid. Upis YouTube treba pronaći Take the Stage.

Kartica reference sadrži ikonu 24 × 24, ime, platformu, naslov obrasca, jednu rečenicu “Why it works”, link “View source” i akciju “Try this layout”. Za demo koristiti vlastite slike. Ikona brenda, njegova ocjena, tekstovi i screenshotovi ne ulaze automatski u korisnikov izvoz. Ne predstavljati kompanije kao kupce ili partnere. Za javni katalog prije objave provjeriti dozvoljenu upotrebu brendova i izvora. Ako ikona nedostaje, prikazati ime i neutralan monogram.

**Prva tri prototipa**

| Pretraga | Originalni stil | Tretman pet kartica |
|---|---|---|
| Uber | Three Stops | 01 tri fotografska izreza, 02 prvi slučaj upotrebe, 03 drugi, 04 treći, 05 završni prikaz proizvoda. Uži izrezi se primjenjuju samo na fotografije. |
| Facebook | Browse Grid | 01 mreža ponude, 02 pretraga, 03 filter, 04 detalj, 05 sačuvano. Različite kampanje mijenjaju prva dva kadra. |
| YouTube | Take the Stage | 01 glavni sadržaj iznad feeda, 02 detalj, 03 pretraga, 04 biblioteka, 05 nastavak gledanja. Uvećana kartica mora dolaziti iz iste slike. |

## 8. Istraživanje · 50 popularnih aplikacija u 10 kategorija

Uzorak za dizajn, ne globalna rang-lista. Po pet aplikacija odabrano je među prvih 25 besplatnih iPhone aplikacija na deset američkih kategorijskih lista pri pregledu. Birane su poznate aplikacije i različite kompozicije. Broj uz ime je zatečena pozicija u toj kategoriji, ne ocjena kvaliteta ili dokaz veće konverzije.

Za svih 50 provjereni su Appleovi linkovi. Za 49 je vizuelno pregledana prva dostupna promotivna slika iz Google Playa. Za Flighty korišten je opis galerije Appshot. To nisu potvrde da su iOS i Android kreativni materijali identični, niti pregled svake slike u svakom setu. Svaki red vodi na iOS stranicu i izvor dizajna. Male ikone aplikacija su vanjske slike, nisu ugrađene u fajl. U čitaču koji blokira slike ostaju tekst i izvori. Flighty ikona ima dodatni link na galeriju jer direktan prikaz nije potvrđen.


### 8.1 · Putovanja · [Apple US lista](https://apps.apple.com/us/iphone/charts/6003?chart=top-free)

| Ikona i aplikacija | Šta se vidi | Originalni FrameKit prijedlog | Primjena |
|---|---|---|---|
| <img src="https://play-lh.googleusercontent.com/3CqFm1xSPu4892m6DbNZpyI4h-UNQTWBgHDlH1QDod1_yxGyfw9s0p2oOFCSZ4Olcpdku8pfzgulecAvOLyQ=w240-h480" width="28" height="28" alt="Waymo"> [Waymo](https://apps.apple.com/us/app/waymo/id1343524838) · #1 | [Kadar](https://play-lh.googleusercontent.com/TWnRXwhVAfvzWkfq7XAIn5uXVsz5ImzqrdfXuWEGlChBg1lHEwd8B5tTOUSdH-50G-iph-uOBSx8et4XrpP1MRk=w526-h296) · Fotografija automobila, mapa ulazi odozdo | **Street View** · Neka pin na mapi poravna telefon s mjestom na fotografiji. | Dostava · Prati paket do vrata |
| <img src="https://play-lh.googleusercontent.com/OXQnDlRtPa5ha6KCnKPqVmxHYBP7tjrAa7PXGNRqcwDC_J03HVeuEKcKrkcIqnfOqsF5uy3uwWxIXR067QHsNQ=w240-h480" width="28" height="28" alt="Uber"> [Uber](https://apps.apple.com/us/app/uber-rides-eats-hotels/id368677368) · #2 | [Kadar](https://play-lh.googleusercontent.com/tmM3I_yAhY5VGF4WMfGmdnCkJC1RFpcMEQEGwBjpA8wU3L6zXkzacl9Uc1qAOHQOCRDTr-w_fynFZagbagok5Ic=w526-h296) · Crna podloga, tri fotografska izreza i kratke riječi | **Three Stops** · Tri okna spoji jednom linijom. Na drugoj kartici otvori prvi proizvod preko punog ekrana. | Howmch · Cijena, meni, račun |
| <img src="https://play-lh.googleusercontent.com/PDPmzZUDSmFa33PmzoZ_OWLeIbj23UtGFE9fXVEVjfuyMGvPygT-v9N7bFsJwc8PojCmw72i8Xn45qHElm8b=w240-h480" width="28" height="28" alt="Airbnb"> [Airbnb](https://apps.apple.com/us/app/airbnb/id401626263) · #3 | [Kadar](https://play-lh.googleusercontent.com/pcsb/AEecphYaMnhNAE6YJJtxghXcMegOQ8_m6ChlkWqbB_UvPb9stYQ6jrHPiz39Ck4a83iYudhK22JX6ES3NEUp3rJeRAGX_g_ehryH=w526-h296) · Topla bijela podloga, dvije kratke linije, velik ekran | **Open Stay** · Mirna naslovnica s jednim kadrom. Fotografije ostaju u aplikaciji. | RoomFit · Prvo vidi kako pristaje |
| <img src="https://play-lh.googleusercontent.com/37tKpf8CVekD3Ui1KEoCGY-jjBO2dhWfE5qAd0Yc9-faeScc2Uea_OoNgJ_tsJ3hLdET-v1mH_-pMJGv3qXflg=w240-h480" width="28" height="28" alt="Lyft"> [Lyft](https://apps.apple.com/us/app/lyft/id529379082) · #5 | [Kadar](https://play-lh.googleusercontent.com/LVQZGM4IpfAh6vhJrp5VOfO_EWeUkz-dvXhj84G6DQ_sOxgT_EHDzzbQy-yHoEJhN8dTBNY0n3RTcxeRTAb0YAI=w526-h296) · Putnici u autu, naslov lijevo, putanja ispod | **Ride Along** · Gornju trećinu čuvaj za stvarni kontekst, donje dvije za rutu. | Mobilnost · Od hotela do aerodroma |
| <img src="https://lijesb72zua1t9ej.public.blob.vercel-storage.com/gallery/media/5c/5c8cf25090fa81ac843805d605b2fe1c97fc31d11a5345fb0b0853613a52b53c-0229f7404504.avif" width="28" height="28" alt="Flighty"> [Flighty](https://apps.apple.com/us/app/flighty-live-flight-tracker/id1358823008) · #24 | [Galerija](https://www.appshot.gallery/app/flighty-live-flight-tracker) · Galerija navodi ravnu grafiku, minimalizam, fotografiju i ljubičasto-crno-bijelu paletu | **Flight Board** · Golemi broj leta, jedna statusna traka i tamna kartica promjene izlaza. | Putovanja · Novi izlaz na vrijeme |

### 8.2 · Fotografija i video · [Apple US lista](https://apps.apple.com/us/iphone/charts/6008?chart=top-free)

| Ikona i aplikacija | Šta se vidi | Originalni FrameKit prijedlog | Primjena |
|---|---|---|---|
| <img src="https://play-lh.googleusercontent.com/M78HyakHaxKrjoeqYx41E9DXfVYYtx67nvc7Ks4G4zFQeaAJdGCi8gzzGSrHIwlrmnJS6zD9S4fAXqdEwfuHQAQ=w240-h480" width="28" height="28" alt="CapCut"> [CapCut](https://apps.apple.com/us/app/capcut-video-photo-editor/id1500855883) · #1 | [Kadar](https://play-lh.googleusercontent.com/WwhB9aG1IzQoYH1ijHkZ_8z2hyWMc5r718Fm7VW56cvSRLQW9aHXhBjUe2fHfWrT_N_AOepkwBVG3GPsfE6Y=w526-h296) · Fantastičan kadar iznad donje trake alata | **Cut Room** · Na prvoj kartici pokaži rezultat, na drugoj alat kojim je nastao. | Video · Od klipa do objave |
| <img src="https://play-lh.googleusercontent.com/QNmuZQc9I6Zbe3mWnSr0hycnENqGFCI5p3yE29Hkxtf22T0IWS6zTrpxULLyyjWpB7ONAXDsDQXnXcVWokl3eg=w240-h480" width="28" height="28" alt="YouTube"> [YouTube](https://apps.apple.com/us/app/youtube/id544007664) · #4 | [Kadar](https://play-lh.googleusercontent.com/Gcn9I0m9D3yHqzw_4orNHxeXbYUJINwyjPfTbC_gL9sqbx0SgvvUW-wDnXCTzupHE-dAYfKrKYzFy7C78Und6A=w526-h296) · Uski naslov na crnoj, izdignuti video iznad feeda | **Take the Stage** · Jedna 16∶9 kartica smije prijeći okvir telefona. Ispod ostavi dio stvarnog feeda. | Kursevi · Pogledaj prvu lekciju |
| <img src="https://play-lh.googleusercontent.com/yHi59jmO_lVamcyJ1i3rM1_E8bAiAspShnGjjURq05ipQQSUksO3QVEsXTegRSqul038-4YNA7O644XAcx251Q=w240-h480" width="28" height="28" alt="Instagram"> [Instagram](https://apps.apple.com/us/app/instagram/id389801252) · #6 | [Kadar](https://play-lh.googleusercontent.com/KWZZ4eVExx8xdzsZrw5O5Lmyz8amgpAyzm9R_Fs5StBLQrxpoO7hZsrbXU170fuP9dXOagS9vNflXbit6Aro=w526-h296) · Crni okvir oko dominantnog vertikalnog videa | **Tall Story** · Jedan vertikalni sadržaj i kratka rečenica iznad njega. Bez drugog mockupa. | Kreatori · Prikaži rad u pokretu |
| <img src="https://play-lh.googleusercontent.com/kErBTF4VcGwhtKbCr80Bs2R1lNZiYkHbKcf1i3ZF6dg_5LqDAlCI4wU-nzwvo7PAbxeBXM_tv1hc11gr4aIIW-Q=w240-h480" width="28" height="28" alt="Google Photos"> [Google Photos](https://apps.apple.com/us/app/google-photos-backup-edit/id962194608) · #11 | [Kadar](https://play-lh.googleusercontent.com/pcsb/AEecphbBewsi48vMc8Pi_i4x3plsA6-ITqVKUSqv6PKZkijEO7YArm6dyzi8IwW1vp0KwrSH3FKPRyg2tmyESboupB29JE6p7g=w526-h296) · Plavi naglasak u tekstu, bijela kartica preko galerije | **One Highlight** · Izvuci jednu stvarnu radnju iz ekrana. Uskladi boju ključne riječi s ikonom radnje. | Howmch · Prepoznaj valutu |
| <img src="https://play-lh.googleusercontent.com/pcsb/AEecphbK9YCboEnSg5GLjbIdhos77XyxlHQlf2zzVaAUnchFH97nlmffciKS3MwmFTVjnsvLS8h1RkVg-hmAQO8wb0itYFHrzlE=w240-h480" width="28" height="28" alt="Canva"> [Canva](https://apps.apple.com/us/app/canva-ai-video-photo-editor/id897446215) · #13 | [Kadar](https://play-lh.googleusercontent.com/HCOw-cmDzAXUsysIZDjRTINdgDrbEClE8usizzkrGAw5KWw_k-1ua4V1icUtZTxxxiSfpxpaYCwConAq4k1L1g=w526-h296) · Portret preko cijelog kadra, šarene oznake alata | **Creative Labels** · Slagati najviše tri oznake uz lice, bez prekrivanja subjekta. Svaka vodi na poseban ekran. | Dizajn · Poster, story, video |

### 8.3 · Produktivnost · [Apple US lista](https://apps.apple.com/us/iphone/charts/6007?chart=top-free)

| Ikona i aplikacija | Šta se vidi | Originalni FrameKit prijedlog | Primjena |
|---|---|---|---|
| <img src="https://play-lh.googleusercontent.com/T9J8e9oxxPd600j_KPM4KK2GHfNpUpGBdTy8lHPXBXpOUfGusRuZXj0UMgFNrP8we6LVt9V-AibEgcLootE6VK4=w240-h480" width="28" height="28" alt="ChatGPT"> [ChatGPT](https://apps.apple.com/us/app/chatgpt/id6448311069) · #2 | [Kadar](https://play-lh.googleusercontent.com/29Ke3337zH310guLREGkQUo9x1h4pr3c8sZqRqqW8xmPlHI_TQK9EJWB_zzIICFk8LAMME6ewkPqtunHKTd9IQ=w526-h296) · Bijela prelazi u nježnu boju pri dnu, ekran u centru | **Soft Answer** · Boju iz rezultata ublaži u pozadini. Pitanje i rezultat neka čine jedan čitljiv par. | AI · Od bilješke do plana |
| <img src="https://play-lh.googleusercontent.com/YeFCFSW5LkBVdsEAL_fjzxDxTbhKz31j1uZUfDbSaCeM0t4Bi3SqyHTWzWsUsZnbwjofXhYajitG_gr2_B2xil8=w240-h480" width="28" height="28" alt="Claude"> [Claude](https://apps.apple.com/us/app/claude-by-anthropic/id6473753684) · #3 | [Kadar](https://play-lh.googleusercontent.com/byqUyhqKBbyxIOn2pdTV48WLQ06wtd1hwZAR-I4UQWHdYrzBizm9zOqKPd3v4hKCVD8fc4084BPvOR5CGsZsDw=w526-h296) · Tamna portretna fotografija, svijetli serifni naslov | **Portrait Essay** · Naslov u mirnom dijelu fotografije, drugi kadar neka bude čisti UI. | DreamThread · Razumij svoje snove |
| <img src="https://play-lh.googleusercontent.com/C64IqPWyFoCZzXVxXVl0Y6mliiNlG_sZJsqul-SBvk9ZL0wJHlU0Eho2wvsBHhho0FT5XQtH55RVGerIwXF_MA=w240-h480" width="28" height="28" alt="Google Gemini"> [Google Gemini](https://apps.apple.com/us/app/google-gemini/id6477489729) · #4 | [Kadar](https://play-lh.googleusercontent.com/pcsb/AEecphZaak63DU7b6y5bbYZVP4UIuGHAkTYpWslNqBItVa2VQmiSqejAs6S6MVKJS3gc6YUDIzG3SeYWATKeRnSX5Blq4r_scg=w526-h296) · Bijela pozadina, jedna plava fraza, taman uređaj | **Prompt Accent** · Naglasiti samo ishod. Uređaj drži isti položaj kroz set. | AI fotografija · Promijeni stil |
| <img src="https://play-lh.googleusercontent.com/c6KD_8-GvnGRJA4lRQ4y5YnUa3-LOeYAS7ubw1jWyB9bmr6Kj6zzRvh2A5WBB-Vd3e6zhElmhDv07fCJx2Fc=w240-h480" width="28" height="28" alt="Gmail"> [Gmail](https://apps.apple.com/us/app/gmail-email-by-google/id422689480) · #5 | [Kadar](https://play-lh.googleusercontent.com/r4M0DxMFNhQdiGbESrXA2Zf9eS1vkP_V-tAaIFnFCX4_l1l4ZvCfGfwQAruLPwhxYnFEdq5SgoWtFAScnPYUXQ=w526-h296) · Velika tvrdnja lijevo, oznaka kategorije i dio inboxa | **Inbox First** · Umjesto rangiranja stavi korist. Uvećaj jednu poruku koju korisnik treba naći. | Produktivnost · Pronađi važnu poruku |
| <img src="https://play-lh.googleusercontent.com/-VnI9BrQO0PYyZG15YE6wt68KOmZ7AXGAqGti58g25ES1XdXWDBaaWUMIewHaiROwge6ibvn_b3WalmpgWGG=w240-h480" width="28" height="28" alt="Grok"> [Grok](https://apps.apple.com/us/app/grok/id6670324846) · #8 | [Kadar](https://play-lh.googleusercontent.com/6PoUDfZZWlzMBEd0Amql2OeBgwzw8eY_-fPzUeN05KJdtURUBGY1xxZTbpm_W1qNMk2bJS9G94rKy7CK_Akjeg=w526-h296) · Crna podloga, tamni chat i dvije povezane slike | **Dark Iteration** · Pokaži izvor i rezultat u razgovoru uz jednu kratku instrukciju. | Uređivanje · Izmijeni samo pozadinu |

### 8.4 · Alati · [Apple US lista](https://apps.apple.com/us/iphone/charts/6002?chart=top-free)

| Ikona i aplikacija | Šta se vidi | Originalni FrameKit prijedlog | Primjena |
|---|---|---|---|
| <img src="https://play-lh.googleusercontent.com/xqk8hd6dMyffxE6iQa59cUt75EA-0YDvjnJlxH4z8W63-e5KwaWXbrNob6Q-OoH5SSDa78Y0I0YA3BB0zDVnB8w=w240-h480" width="28" height="28" alt="Google Search"> [Google Search](https://apps.apple.com/us/app/google/id284815942) · #2 | [Kadar](https://play-lh.googleusercontent.com/QLakcuAImL0KfrXr5rNNm31w4W7W17GNO8eXpe7fGtd6jgrWrKycNjlTGZaX1fG_bGzNQCemhdd7QHsaOkYtRA=w526-h296) · Bijela pozadina i diskretan spektar na rubu ekrana | **Color Edge** · Okvir dobija vrlo suptilan prijelaz iz korisničke palete, a ostatak ostaje neutralan. | Pretraga · Nađi proizvod sa slike |
| <img src="https://play-lh.googleusercontent.com/gbkzfC3R1fXcGR4Uag1uRSN_123Tpo_KxhVZFLFCatmthFuO1bzPczUomFtxI42YYEQMJeAaZuIFVrTF58gZYg=w240-h480" width="28" height="28" alt="Google Chrome"> [Google Chrome](https://apps.apple.com/us/app/google-chrome/id535886823) · #3 | [Kadar](https://play-lh.googleusercontent.com/KD5K5P7NGPIM-VgTfotzKClfOPvPsImnQaC_LoOp0y-kFPq2QkVPQbA6neP60-NdbTTmzmFEh22yfjdYr6lchr8=w526-h296) · Plava kapsula kao dio rečenice i velik izrez preglednika | **Action Word** · Jedan glagol u kapsuli. Oblik kapsule ponoviti na polju za pretragu. | Pretraga · Nađi odgovor brže |
| <img src="https://play-lh.googleusercontent.com/4qyuLCJkVpVfoIeu6b0ld6LkKzPHHby9ZilLbxhUZLK4f64o65oHGW-ZsuVe3LAWDVuIZpkQISmmVvA4-qnofw=w240-h480" width="28" height="28" alt="Google Authenticator"> [Google Authenticator](https://apps.apple.com/us/app/google-authenticator/id388497605) · #7 | [Kadar](https://play-lh.googleusercontent.com/K0v7YVrTI4T1rHkjrYzuPbRyB6VG2SuuNHyKoAIKbUnpi2n_G7HOtPFR__vT9Gnk229Pr0Kj17yO6-hRQj2Lgq0=w526-h296) · Čisti ekran aplikacije, ilustracija i dugme pri dnu | **Quiet Product** · Prikaz bez dodatnog okvira. Koristi ga samo ako sam ekran jasno pokazuje vrijednost. | Sigurnost · Svi kodovi zajedno |
| <img src="https://play-lh.googleusercontent.com/sNzvGfn-_S8SLmWYHxLjCn04oy53n1bzfkhxCV9Pp_qhEsQ8biu3D0XoAsUdwD-qfPvzMqZPcx-pjYIHSbp4wg=w240-h480" width="28" height="28" alt="Proton VPN"> [Proton VPN](https://apps.apple.com/us/app/proton-vpn-fast-secure/id1437005085) · #13 | [Kadar](https://play-lh.googleusercontent.com/5eJofXtVmpfgmAxMMUo_lvxUZwwnjsvhwwSbQi4dz0k4vbn86Ekvzo3bIH_eRD3xJ0H3Vc9dNJadP9VIvrxxdA=w526-h296) · Ljubičasti ton, ruka uz telefon, naglašena kapsula | **Tap to Start** · Prst usmjeri prema stvarnoj komandi. Za tablet zamijeni ruku ravnim prikazom. | Privatnost · Poveži se jednim dodirom |
| <img src="https://play-lh.googleusercontent.com/5qA3NMVbVvvprSXwq_Xc87I664Bf2xK8BxY8TjZFvGWKlR53uJWN3YwP8UpNCMjUCFhTwzalW5k9Hj7EqXm4RVA=w240-h480" width="28" height="28" alt="Starlink"> [Starlink](https://apps.apple.com/us/app/starlink/id1537177988) · #19 | [Kadar](https://play-lh.googleusercontent.com/DgXqmeiQIZO9ANHQQpxT8QqksLtaV-ZpxYbKb-5cGH7D4j-abjxXlStSNYfn8w73MbKcAjE6LnQLdE8KhgtMJLs=w526-h296) · Tamni uređaj, tanke konturne linije i mali naslov | **Signal Lines** · Generiši linije oko statusa uređaja. Isključi linije ispod sitnih podataka. | IoT · Provjeri vezu |

### 8.5 · Finansije · [Apple US lista](https://apps.apple.com/us/iphone/charts/6015?chart=top-free)

| Ikona i aplikacija | Šta se vidi | Originalni FrameKit prijedlog | Primjena |
|---|---|---|---|
| <img src="https://play-lh.googleusercontent.com/pBe5_NoQ0uojR_XLb_5f2mMxVOnFczommOo5Ho297TYnkqt6I26YM3X2cpKtowkLsxe27IdhP1gQz-Mq4OSQ=w240-h480" width="28" height="28" alt="Cash App"> [Cash App](https://apps.apple.com/us/app/cash-app/id711923939) · #5 | [Kadar](https://play-lh.googleusercontent.com/pcsb/AEecphYqWrlQ1FMbvsBPdo8LfD0KBGtdRfWoQRfan9HH9zbUs3CeexZK51K3G5u9KOvAjKdzn6wmwoRxMipwkFRzWfnAfedSKXY=w526-h296) · Zasićena zelena, crna slova i šareni ekran | **Electric Balance** · Jedna jaka boja i veliki iznos kao fokus. Ostatak seta postepeno smiriti. | Howmch · Koliko je to u KM |
| <img src="https://play-lh.googleusercontent.com/9SeHb3IaNFm7sXRQmWZaL5MHqVn4qcBGz12sPgjBisZCFMyZPOCXUFOZIttUu-CiTqQz3alXL7jxxGW1Y4fn=w240-h480" width="28" height="28" alt="PayPal"> [PayPal](https://apps.apple.com/us/app/paypal-pay-send-save/id283646709) · #6 | [Kadar](https://play-lh.googleusercontent.com/ktR9VBHG-3Py5_uUcXTdSS_zSuL_zuKlFz5TJi4ql0eNbJ6F93jLUDIXk3TZn5Qkv3KWvz-Fs5Nc5IE8cOe3YHQ=w526-h296) · Plava podloga, bijela poruka i tamna kartica preko uređaja | **Protected Card** · Jedna izdignuta kartica potvrde s kratkom porukom i iznosom. | Finansije · Provjeri prije plaćanja |
| <img src="https://play-lh.googleusercontent.com/1Vo_ixB4gB-cXR5MMr24xonI_6XVuvHzpDrmPJyZQaXBZUfv90OlxZmpAzthrm_hM64_ZCXbiQ0vgyKYhEYXxh8=w240-h480" width="28" height="28" alt="Rocket Money"> [Rocket Money](https://apps.apple.com/us/app/rocket-money-bills-budgets/id1130616675) · #7 | [Kadar](https://play-lh.googleusercontent.com/lwneB1w2Th6GrAgqL8pXDTxrZYwCyniR31zbrk4agLv7Ovx-u809BOhjI4Mw_ImIZEWtGS5DaRUET7rJ4N8-oh0=w526-h296) · Crveni ton, bijeli naslov i uvećani sažetak transakcija | **Budget Window** · Prikaži pregled, zatim izoluj samo red koji objašnjava uštedu. | Budžet · Prepoznaj pretplate |
| <img src="https://play-lh.googleusercontent.com/s267iqvFKVUycSszMaLy6sbcmKa8iKtodrOB60cuKj13U4BKpgKIxmiknUEmaORMbV-yBXCeEL9ybIZSw1qu=w240-h480" width="28" height="28" alt="Venmo"> [Venmo](https://apps.apple.com/us/app/venmo/id351727428) · #8 | [Kadar](https://play-lh.googleusercontent.com/JjxmbPC2oazy8LN8zC7nezubNnQw4CiDWuNWDVZgsKY__bB9rKJL7-sNhFJFLDrXS96IwDKRXg736LE7atjs=w526-h296) · Plavi blok, veliki naziv i fotografija prijatelja | **Split Together** · Upariti zajednički trenutak s podjelom iznosa na drugoj kartici. | Finansije · Podijeli račun |
| <img src="https://play-lh.googleusercontent.com/B0A7tuj9KZrPM8BwVOIf6uvAMceRFHBQQxD3PYPRUGbJGXC5j9X6Cy6A2oha_Y0seMCnDyXV0r22VrAqsGvGEg=w240-h480" width="28" height="28" alt="Klarna"> [Klarna](https://apps.apple.com/us/app/klarna-smarter-everyday-money/id1115120118) · #11 | [Kadar](https://play-lh.googleusercontent.com/pcsb/AEecphaHvgpEjoalYAp4A25Bo4uY0gXMeKxpXVLjqzpXYvr-OndZoMT8JOkbFQ03Qt6F5XOsyN6sSF5orZ6jxA8QjI5JOYnY8k8=w526-h296) · Telefon preko teksture sa slikom iz svakodnevnog života | **Everyday Wallet** · Realistična fotografija iza uređaja, donja etiketa sa kratkim kontekstom. | Kupovina · Planiraj troškove |

### 8.6 · Kupovina · [Apple US lista](https://apps.apple.com/us/iphone/charts/6024?chart=top-free)

| Ikona i aplikacija | Šta se vidi | Originalni FrameKit prijedlog | Primjena |
|---|---|---|---|
| <img src="https://play-lh.googleusercontent.com/cw3VzDl2b0m8eXx3dXe6RdV6r8ztpzUp_DJk4PStqU2mbD1x1TfKSCNJZVd6wjABgy0Nz0BCb3NqMI2TkKlR3Q=w240-h480" width="28" height="28" alt="Vinted"> [Vinted](https://apps.apple.com/us/app/vinted-pre-loved-marketplace/id632064380) · #1 | [Kadar](https://play-lh.googleusercontent.com/AOIC7AChQod7sLd3dCGvJN2ETutxZ_2rlAj0bxEZFP8vPl9ITkxTAxD41S1XV3Ubfj13cIsG5rV2otamdQ5Hsg=w526-h296) · Tamnopetrolejska podloga, serif i kolaž odjeće | **Closet Cutouts** · Izrezani predmeti prate luk oko naslova. U drugom kadru pokaži kreiranje oglasa. | Marketplace · Prodaj ono što ne nosiš |
| <img src="https://play-lh.googleusercontent.com/1elS7Hmbe7i-1ukmh-MiaHo6U9xrLyxZtUoKNngyv_OrwLmoJCQWKg2_QWgbyEm6xChr_X6PgRBxITIc5kToHkg=w240-h480" width="28" height="28" alt="Walmart"> [Walmart](https://apps.apple.com/us/app/walmart-shopping-savings/id338137227) · #5 | [Kadar](https://play-lh.googleusercontent.com/pcsb/AEecphbFsxEHTzLK8GlSAA-qwiRYPAP1smM0PHJ7ugql50L4e8nxeXYWlruBKLQIeSYL2aQWKSUfUdijbm1pB6vdMceEnJqGpKMN=w526-h296) · Velika vremenska poruka i asimetrična mreža proizvoda | **Quick Shelf** · Jedan veliki i dva manja artikla. Lokalizovati rok i datum ili izostaviti. | Trgovina · Preuzmi danas |
| <img src="https://play-lh.googleusercontent.com/UIYZ9hTFNg-zZUg_uzLS9YdyDpvoo1VHNFb6VlzHy5JqNMq9Uq-p2S1VPwzXCipHTFacfGKhJkyAuKL19VVlcWA=w240-h480" width="28" height="28" alt="Amazon Shopping"> [Amazon Shopping](https://apps.apple.com/us/app/amazon-shopping/id297606951) · #7 | [Kadar](https://play-lh.googleusercontent.com/Qzr7QBuZaWbUVqxuGZvmuweDFxYn00uLLxh9Tg6pvyc9SHQXtaUYAMff_Vs4eGX2bjcwuEodkmEU2MwXR3dx=w526-h296) · Narandžasti UI na tamnoj pozadini s izvučenom ponudom | **Product Rail** · Proširi jedan red proizvoda preko desnog ruba, ali sačuvaj samostalnu prvu karticu. | Trgovina · Uporedi ponude |
| <img src="https://play-lh.googleusercontent.com/q0_ZVJFuUH3WFZuZrP8JUMC54dwz1q_SZZufBDMqYaE8O2sLPulV1_dF3xGMQ6b102MTBZlluAF8z4AgZ-Isow=w240-h480" width="28" height="28" alt="eBay"> [eBay](https://apps.apple.com/us/app/ebay-online-shopping-selling/id282614216) · #17 | [Kadar](https://play-lh.googleusercontent.com/jROfUPtXqcJ1LnPFFcLbbJ2SvV8tPxg4kJXBMV_33wMrFuqINAPFNIuVSCV-39cYgwtjsRKASOf8xnBll9jcrQ=w526-h296) · Portret ispred velikih slova i pravougaonik vizuelne pretrage | **Find the Object** · Uokviri predmet u stvarnoj fotografiji i pokaži prepoznati rezultat. | Howmch · Skeniraj etiketu |
| <img src="https://play-lh.googleusercontent.com/QjuCfvGNr91o5Do9OyNjBprY12cNi4d-uAm73zlHucElV306V5S2Rl1g02kqsXcDqA9XFYIeOD-LI0rdiJk_=w240-h480" width="28" height="28" alt="Etsy"> [Etsy](https://apps.apple.com/us/app/etsy-shop-from-real-people/id477128284) · #24 | [Kadar](https://play-lh.googleusercontent.com/pcsb/AEecphY0MtHJVSYEqfT6kVF9TMT9QwNxXUMDmEA7JWYIpN54ZtcYDoDOBmWQ97FqancBb0Kj-aUIBYM9IimLoxAxMcGb0nJTVw=w526-h296) · Papirna tekstura, pokloni i poruka na naljepnici | **Gift Note** · Kartica nalik čestitki i jedna fotografija proizvoda. Naslov ostaje editabilan. | Pokloni · Pronađi pravi poklon |

### 8.7 · Zdravlje i fitness · [Apple US lista](https://apps.apple.com/us/iphone/charts/6013?chart=top-free)

| Ikona i aplikacija | Šta se vidi | Originalni FrameKit prijedlog | Primjena |
|---|---|---|---|
| <img src="https://play-lh.googleusercontent.com/5mz7MxEkUtzJzPlPrSFx4pboosI8vXSCQEGCwwoGQth8Vu8Bwu-dmmbmQK669T81O5B6UcJ2Yu7O-ny1KeWE6A=w240-h480" width="28" height="28" alt="Oura"> [Oura](https://apps.apple.com/us/app/oura/id1043837948) · #1 | [Kadar](https://play-lh.googleusercontent.com/_8srAMPxCqE_fXU7ZcaAnta__buTisUhVzpwBHkd9Ar6qJukuoPCXRUZfhJXWEtQHlcwQf-UsNwuFs9odAvD7g=w526-h296) · Crni okvir, pejzaž u uređaju i dominantan rezultat | **Daily Score** · Broj je sastavni dio stvarnog UI-a. Sljedeći kadar objašnjava od čega nastaje. | StreakScape · Pogledaj današnji napredak |
| <img src="https://play-lh.googleusercontent.com/OvzRuefx4NHjHu5YIcWsuIbmSL4Oam6-G7QsvWg4RBmkv4h5g76z98IJ-A1QFW5A0KdySfQ-gEkByDqSTU8DyXI=w240-h480" width="28" height="28" alt="Flo"> [Flo](https://apps.apple.com/us/app/flo-cycle-period-tracker/id1038369065) · #7 | [Kadar](https://play-lh.googleusercontent.com/emcRB1NwsWIxLDVO3wqfi4JahY6_n3BEkB-dtKHFlK-L10-am4_RiMYdfe0Miv3W8thkCybOY-iVoWY31ecT=w526-h296) · Pastelna pozadina i pet obojenih funkcijskih traka | **Routine Stack** · Do tri trake na prvoj kartici, svaka dobija vlastiti sljedeći ekran. | Navike · Jutro, podne, večer |
| <img src="https://play-lh.googleusercontent.com/J4LN2qH2PQkZ3sFQonz-HWYkd7M38BtEO4Grzh1Xn7L2J6NUILHPkhYvPjdhMZQzrdm4BarUj547wfthyMz_vWM=w240-h480" width="28" height="28" alt="Strava"> [Strava](https://apps.apple.com/us/app/strava-run-bike-walk/id426826309) · #8 | [Kadar](https://play-lh.googleusercontent.com/A6tzOmAEAZMirzO_o7ddyHn_100dCu9z5FeApDZkCTjqG2eX8dao08sA2I1XXx0aoqZIeoWzMwXS7naTnJDpnTU=w526-h296) · Tamni ekran, narandžasti rub i ruta na mapi | **Active Route** · Jedna putanja povezuje kartu i izdignuti podatak o aktivnosti. | Fitness · Prati svaku rutu |
| <img src="https://play-lh.googleusercontent.com/as1IRIQbc_-ARQtfqpjZ_H2LRLipmnjm1rMHKVHJJ_WpST7AWaHXEw7F5dIyOdizcN6KL0V84f5LN48uSr98Vg=w240-h480" width="28" height="28" alt="Yuka"> [Yuka](https://apps.apple.com/us/app/yuka-food-cosmetic-scanner/id1092799236) · #22 | [Kadar](https://play-lh.googleusercontent.com/SvXwHVtssSRVO2H4qIi8EA3D36tuewr8hdF7Q_Xn1RW1aKZ5y09w32ftsvzRIrK7juNs51X498i1xW5dz6GN=w526-h296) · Zelena pozadina, bijela kartica proizvoda i izdvojeni red | **Scan Report** · Gornju trećinu posveti objektu. Jedan izvučeni red objašnjava rezultat. | Koliko · Prepoznaj bocu |
| <img src="https://play-lh.googleusercontent.com/VGEJRpXhcohBLp64CcZkufSHI97tfN1LQBJsvcNojlHZZTy6bQRFxr6xogqlEv-f5RwkLIcvVLiBAEfkZqrXqA=w240-h480" width="28" height="28" alt="AllTrails"> [AllTrails](https://apps.apple.com/us/app/alltrails-hike-bike-run/id405075943) · #25 | [Kadar](https://play-lh.googleusercontent.com/E6EcSZMLpB-uUDrphf29TOEHRniYYPF2RJOM4_oi10xTtoKRUABLgc4xJn1gjgO55tjk38nmd_qu2VKtNFeh=w526-h296) · Tamnozelena, veliki broj i jarka krivulja | **Trail Stroke** · Krivulju izvedi iz stvarne rute. Broj koristiti samo kada dolazi iz projekta. | Outdoor · Pronađi novu stazu |

### 8.8 · Edukacija · [Apple US lista](https://apps.apple.com/us/iphone/charts/6017?chart=top-free)

| Ikona i aplikacija | Šta se vidi | Originalni FrameKit prijedlog | Primjena |
|---|---|---|---|
| <img src="https://play-lh.googleusercontent.com/pqFmHbv3xch90DSVOb5yPXiTSzhRUNeKwayFQog3ljIBfvDGyUBAJv7wX1ympc5mE__G6Mult5pd4siYXsp4Bg=w240-h480" width="28" height="28" alt="Duolingo"> [Duolingo](https://apps.apple.com/us/app/duolingo-learn-languages/id570060128) · #1 | [Kadar](https://play-lh.googleusercontent.com/twmCellsRXWs4bZsSXRv19x-3BIp19FzlQPdu_Va-zE10aL468HHFKJBvEOXo0g67Xsvl3nkIKnpjY7L62OOiA=w526-h296) · Lista jezika i velika obojena poruka u donjoj zoni | **Choose a Path** · Počni stvarnom listom, zatim uvećaj jedan izbor. Naslov ne prekriva izabrani jezik. | Howmch · Odaberi domaću valutu |
| <img src="https://play-lh.googleusercontent.com/JeirJ5vgIDpiLGDI6e-jgo2dRWTlUDF3-WTmbmyRi6UGbkRVtSvKrdBUb0rQoUrZyK6VDEmqCJHlYAbWSGqOcjw=w240-h480" width="28" height="28" alt="Imprint"> [Imprint](https://apps.apple.com/us/app/imprint-visual-micro-learning/id1482780647) · #3 | [Kadar](https://play-lh.googleusercontent.com/SqzK3LCrA_Dc6YKbaRwtVhJOkqvC13vx4hJCuVWWEFdiaIPhk3Cb09ZsBMrrD4KZzQp48gae_3tPFTufK0lLpQ=w526-h296) · Zelena pozadina i dijagonalni mozaik ilustriranih lekcija | **Lesson Mosaic** · Tri kartice sadržaja, bez duplikata. Jedna se na sljedećem ekranu otvara. | Učenje · Uči u kratkim pauzama |
| <img src="https://play-lh.googleusercontent.com/rfs0SbXy-yC2IfkSOxpFS-rxP5_8_2zQpFq5WSE8rv37L3Xv2GFZ18BlTFJjy6xXJfKhBg92Z-rQm1ETNZC5tuk=w240-h480" width="28" height="28" alt="Simply Piano"> [Simply Piano](https://apps.apple.com/us/app/simply-piano-learn-piano-fast/id1019442026) · #9 | [Kadar](https://play-lh.googleusercontent.com/p-5r7itewldpP9ILmlLFKMbZLMhLNKlR64x6Wk65pHzWK1OqajkExbcbvHHA6wekLBM0oBEg1lfIvZzVKDhebQ=w526-h296) · Ljubičasta, klavijatura i lekcija u istom kadru | **Practice Mode** · Poravnati stvarni predmet sa odgovarajućom komandom unutar aplikacije. | Koliko · Stavi bocu na vagu |
| <img src="https://play-lh.googleusercontent.com/7pgWJvQki7XMGMWGtq39EU7bZURQKlycQfyIJdxgATnrXTusrmROsbnNq981WOgsjmJHtftm2rzDMTllpEfO=w240-h480" width="28" height="28" alt="MasterClass"> [MasterClass](https://apps.apple.com/us/app/masterclass-online-classes/id1273867416) · #12 | [Kadar](https://play-lh.googleusercontent.com/bBD2I7K_9x0TOgICNici3_fsVFnS4MogLJHOqFE2Z6lEflqNZrvTxoKZcsqAkaaNor2M5pPnyvCHyMfpwDIpUwc=w526-h296) · Tamni kolaž predavača sa većim srednjim panelom | **Expert Grid** · Centralni portret i manje kartice drugih lekcija. Koristiti vlastite fotografije. | Edukacija · Upoznaj mentore |
| <img src="https://play-lh.googleusercontent.com/eIlvMkUf_Sv4k4RVN2MAnxIzojgRbKNop8tgKpU31_LsIWBWr41ZkfGW6c3nABJLUlcWyCn7cfiplXBWQxRnBQ=w240-h480" width="28" height="28" alt="Kahoot!"> [Kahoot!](https://apps.apple.com/us/app/kahoot-play-create-quizzes/id1131203560) · #24 | [Kadar](https://play-lh.googleusercontent.com/dxOT1P0K4iDaKZTf-4ZUq2-jL4IinN0IGogpPQHr-gyVh1ABDAti8Zsgae0b6JB60J08J9mS6S1OuljOa-i7WQ=w526-h296) · Nagnuti telefon, ljubičasto polje i šareni odgovori | **Quiz Tilt** · Pitanje na vrhu, akcija ispod. Obojiti samo ponuđene odgovore. | Kviz · Odaberi odgovor |

### 8.9 · Društvene mreže · [Apple US lista](https://apps.apple.com/us/iphone/charts/6005?chart=top-free)

| Ikona i aplikacija | Šta se vidi | Originalni FrameKit prijedlog | Primjena |
|---|---|---|---|
| <img src="https://play-lh.googleusercontent.com/Gqxk4T0uZsDwFp07DE-508hkyvcNmgFuRwPiwTEfF7D7OzGv1FdHDzEyMxNsSBZLOJlGpe3ULvVM2RgrRAlBqA=w240-h480" width="28" height="28" alt="WhatsApp"> [WhatsApp](https://apps.apple.com/us/app/whatsapp/id310633997) · #1 | [Kadar](https://play-lh.googleusercontent.com/GQF4h3VL-kklOrVS_f1QRAJJZa2zQyVNcFbKdOIkvI_Pcu1op0Sy3uiryiTxpdcCDs7vEDA9eq0eWbxo0fx_wc8=w526-h296) · Tri kratke riječi na zelenoj iznad liste razgovora | **Three Beats** · Tri reda sa po jednom koristi. Četvrti red ne dodavati pri prevođenju. | Howmch · Skeniraj. Pretvori. Nastavi. |
| <img src="https://play-lh.googleusercontent.com/6PzXaP0KaRU4DifAfsXKbWNVA3JPrP9uklvEh5EDhzPRdPfHV4tzszhAavQa4bq0YGdbnphBucz9vEUXiu1Ebg=w240-h480" width="28" height="28" alt="Threads"> [Threads](https://apps.apple.com/us/app/threads/id6446901002) · #2 | [Kadar](https://play-lh.googleusercontent.com/z3QzAe0dSX2x6xolXWE979YTooYS7ey76B1Hwp1oWmdjHNsNqFn15FpwAI_NPadak85Bx_8uqg-maqvBByzFwA=w526-h296) · Crna podloga, žuti marker na jednoj riječi i bijeli feed | **Marker Line** · Naglasak se drži označene fraze i prati prelom naslova. | Zajednica · Pridruži se razgovoru |
| <img src="https://play-lh.googleusercontent.com/12KEJDhgk6oyE1VgmfCuFzFrQripZ_endElbvEhU1rZawQgV3RI-v3II8fDslI1sdC_WKBkmtxS3jxuIihk33Q=w240-h480" width="28" height="28" alt="Facebook"> [Facebook](https://apps.apple.com/us/app/facebook/id284882215) · #3 | [Kadar](https://play-lh.googleusercontent.com/vXrzP6eB8AD4ZH72KamMby0LLyoH__e55eS8mP3mbW5rzWfhR8Hw-QpBlYijzsK_ySMLmNvBGUchng63LRcBIg=w526-h296) · Plava pozadina iznad direktnog prikaza Marketplace mreže | **Browse Grid** · Jedna namjera po kampanji. Za kupce katalog, za prodavače obrazac za oglas. | Marketplace · Pronađi u blizini |
| <img src="https://play-lh.googleusercontent.com/PyZ3akMGXPV0tKKirKNwfO--PSQW3FHR6rD_H9mAaukZ8LiHyYFuBLeU8UZ2ok6r5SP79-3prkfybWKh98AZAD0=w240-h480" width="28" height="28" alt="Telegram"> [Telegram](https://apps.apple.com/us/app/telegram-messenger/id686449807) · #4 | [Kadar](https://play-lh.googleusercontent.com/ktbZHdYL49oTSfv7m6ecVsU22Ut4JqgXiV0U84_CQBjAR8xuGKW23h1u_0P8oiGX970tJWW9W-a-6H-ZoNvM=w526-h296) · Plava gradacija, kratak naslov i lista razgovora | **Fast Inbox** · Jedna velika riječ, podnaslov u dva reda i prepoznatljiva lista poruka. | Komunikacija · Poruke na svim uređajima |
| <img src="https://play-lh.googleusercontent.com/w2DdjDHGSj3DQElQQM0_J3PsNsALS-WD3CBeH0aXOYceR-F3aT02gFonhoFzz-Tc9ec8Dx9cLqh48-tzIFcP=w240-h480" width="28" height="28" alt="Discord"> [Discord](https://apps.apple.com/us/app/discord-talk-play-hang-out/id985746746) · #6 | [Kadar](https://play-lh.googleusercontent.com/6tPR31gIB148fXF1ZRuLCk4BgU7zH3Rcm3Pr-wPhgc-2kuW7LKh0qmH2lzKTGfTMq5k9wRIp3VDXn2m3ZTZu4A=w526-h296) · Ljubičasta podloga, tamni razgovor i lebdeća poruka | **Chat Pop** · Jedna stvarna poruka izlazi iz okvira. Ukloniti lične podatke i avatare. | Timovi · Dogovori se s ekipom |

### 8.10 · Zabava · [Apple US lista](https://apps.apple.com/us/iphone/charts/6016?chart=top-free)

| Ikona i aplikacija | Šta se vidi | Originalni FrameKit prijedlog | Primjena |
|---|---|---|---|
| <img src="https://play-lh.googleusercontent.com/2o7iuqPe-0msP3DvNhzoOgNo4eZ6GkL_RtGVeKyBn5UBQAW5cw-GW5V3wDOHB1yTQuqWzrFLFOv2u4_5ea1uhg=w240-h480" width="28" height="28" alt="TikTok"> [TikTok](https://apps.apple.com/us/app/tiktok-videos-shop-live/id835599320) · #7 | [Kadar](https://play-lh.googleusercontent.com/3hM8irE38cmT0GfzX15wz5ZmzNlYGBw7b_MCRrarym9HZBT4lXS6XfupG0kxJvYQxS4cfbBZ9Mr2SMjysNeuESc=w526-h296) · Fotografija grupe preko cijelog kadra i bijela poruka | **Shared Moment** · Koristi vlastiti vertikalni sadržaj. Tekst smjesti van lica, a kontrole van naslova. | Društvene aplikacije · Podijeli trenutak |
| <img src="https://play-lh.googleusercontent.com/wKJ5hN5CmSBWXPBVYYuRENzcEVb7FB6NyibjKqPT4SB0eoZ7Fww2jq-OhUDCxEPGALrSekQaazrHLSBwVb6T4A=w240-h480" width="28" height="28" alt="HBO Max"> [HBO Max](https://apps.apple.com/us/app/hbo-max-stream-movies-tv/id1666653815) · #8 | [Kadar](https://play-lh.googleusercontent.com/HrLdJfGXnlmF_9rn_BP4dY_3qBw6IOHPX_2cAB-Im1lXeogoZRd4mCIVU9z-S1yiGaNKf95-_6YnxQDGB9Omkg=w526-h296) · Nagnut mozaik naslovnica i tamna traka kroz sredinu | **Catalog Wall** · Redovi predstavljaju teme. Jednu pločicu naglasi većim formatom. | Mediji · Sve serije na jednom mjestu |
| <img src="https://play-lh.googleusercontent.com/fXVS45nukV1x9PYVSKHkCQK0QGCOishIvAOxIZS3sgRem8HS7l9l94_Ggj-WZPrTLePRdNYN4pp4SPAQL7oS0PU=w240-h480" width="28" height="28" alt="Netflix"> [Netflix](https://apps.apple.com/us/app/netflix/id363590051) · #15 | [Kadar](https://play-lh.googleusercontent.com/pcsb/AEecphb8CgJJdtdcgQ8SX2wZv6mgK2QjOux4k0q0E6AbCOswvUolqbOJ9MOOuuGWHoBFgz__sEgeYQNqnDBjhniKXBUZkDxOqyY=w526-h296) · Crveno-crna gradacija i izdignuta navigacija preko telefona | **Featured Row** · Jedan red kategorija kao fokus iznad aktivnog sadržaja. Preostale kontrole prigušiti. | Sadržaj · Pronađi šta gledati |
| <img src="https://play-lh.googleusercontent.com/NnoDzfxkvlsAvU8jzoPeK8aaxbcU2sEH_btwgMQ2xI88_qtrNGQuf1vlFkxSiQODyKVFZ3-s71sU1MHyV-vc9Q=w240-h480" width="28" height="28" alt="Prime Video"> [Prime Video](https://apps.apple.com/us/app/amazon-prime-video/id545519333) · #20 | [Kadar](https://play-lh.googleusercontent.com/fDIUFz6VWpKtoGT2i2N4yHrPD1v8Phlfs6CsJVE8D_SEyH4clRtfVqQBfi8pDGudSe4vYHHHvPIpOvZBdBpycw=w526-h296) · Sportski subjekti izlaze iz crnog ekrana ispod termina | **Live Event** · Fotografiju izvuci iz uređaja samo kad postoji izvor s prozirnom pozadinom. Datum prilagodi tržištu. | Događaji · Gledaj utakmicu uživo |
| <img src="https://play-lh.googleusercontent.com/AEX_3Bk5_SEZfR4fUcJsWiyqW_RRVcLED9AM2HMUVHAPVTZhZHfP2q3M35mRe4LtCXlb712DtkKwkZa_nJ-0=w240-h480" width="28" height="28" alt="Disney+"> [Disney+](https://apps.apple.com/us/app/disney/id1446075923) · #22 | [Kadar](https://play-lh.googleusercontent.com/pcsb/AEecphZUOzVyBiERTeedNifI0UH0bsehTzCwBvGL8yVK12e6AYDm8oF3Rg15s9hc-pE7O9TAgIx-CVAw_BqMmykCFgqSfBLxJw=w526-h296) · Tamna plavozelena gradacija i centralni poster u aplikaciji | **Evening Glow** · Boju svjetla uzmi s naslovnice. Bez dodatnih naljepnica i paralelnih naslova. | Mediji · Nastavi gdje si stao |

## 9. Redoslijed implementacije i provjera

| Paket | Obuhvat | Glavni fajlovi | Uslov za završetak |
|---|---|---|---|
| A · Tekst | 96–98, 101–114 | studio/canvas-tools.js, editor.js, finish.js, type.js | Podnaslov vidljiv, proba na platnu, učitan lični font i ispravan povratak |
| B · Selektivni stil | 115–121 | studio/type.js, draw.js, app.js, canvas-tools.js | Različite riječi i redovi ostaju identični u editoru i finalnom PNG-u |
| C · Operacije | 93–95, 99–100, 122–133 | studio/collections.js, gallery.js, workshop.js, finish.js, interface.js | Uvoz 15 redova, vlastita BS slika i izvoz tačnog broja odabranih fajlova |
| D · Biblioteka | poglavlja 7 i 8 | studio/studio-styles.js, collections.js, scenes.js, surfaces.js | Prvo testirati tri navedena prototipa. Preostale reference grupisati po obrascu. Ne praviti 50 kopija koje se razlikuju samo u boji. |
| E · Landing | 134–142 | landing/app.js, flow.js, style.css, studio/finish.js | Isti set od 5 prelazi iz landinga u Studio, uključujući izmijenjenu petu karticu |
| F · Motion i QA | 143–150 | assets/tokens.json, tokens.css, system/lab.html, qa.html, test-studio.cjs | Tastatura, dodir, 200% zoom, smanjeno kretanje i ponovni izvoz |

### Mjesta u sadašnjem kodu koja je lako previdjeti

- U studio/canvas-tools.js funkcija stripTools gradi Title/Subtitle selektor. U studio/workshop.js već postoje odvojena polja za tekst. Zadržati ih za masovni unos, a primarni pristup staviti na platno.
- U studio/editor.js typeSelect koristi select. U studio/finish.js fine već prikazuje fontove na naslovu. Ne održavati dvije različite liste fontova. typeReady u studio/type.js treba obuhvatiti uvezene rezove.
- U studio/app.js postoje editableKey preko editor.js, lokalno nasljeđivanje, JSON validacija i download. Ako se rasponi ili lokalne tipografske postavke ne dodaju i u validaciju i u kopiranje, korisnik ih može izgubiti nakon uvoza.
- U landing/app.js pregledati sve fiksne nizove sa tri indeksa, broj u brojaču, AI plan, odgovore i portfolio. U landing/flow.js pregledati transfer i reset. U studio/finish.js takeLanding provjerava tri kartice i reže set na tri. Zamjena samo HTML naslova neće biti dovoljna.
- Studio početni set često ima četiri koraka. Definisati sadržaj 05, bez automatskog ponavljanja 01. Zadržati podršku za stare projekte s tri ili četiri kartice.
- Za izračun broja na teaseru koristiti jedinstvene ID-eve stvarno dostupnih i vidljivih rezultata nakon filtera i plana. Odvojiti broj stilova od broja recepata, prikazanih aplikacija i mogućih kombinacija.
- Uskladiti izvedene stranice kroz sync-pages.py, zatim pokrenuti verify.py i test-studio.cjs te provjeriti qa.html preko lokalnog servera. Dosadašnje testove proširiti na selekciju teksta, fontove i 15 redova. Ne mijenjati radne korisničke podatke iz ugrađenih demonstracija.

### Pet testova s ljudima koji prvi put koriste alat

1. Daj osobi pet slika bez uputa. Traži da doda podnaslov na drugu. Cilj je pronaći akciju za manje od 5 sekundi bez otvaranja More.
2. Traži da isproba tri fonta i oboji samo dvije riječi. Provjeri je li se promijenio ostatak naslova i da li jedan Undo vraća zadnji korak.
3. Neka korisnik prenese vlastiti font, zatvori projekat, otvori ga ponovo i izveze PNG. Na drugom računaru bez fonta mora postojati vidljivo upozorenje.
4. Neka zalijepi 15 redova i izmijeni samo 01 za svaku kampanju. Promijeni 04 u izvoru i provjeri praćenje i izuzetke. Namjerno ostavi dvije greške pa izvezi samo spremne stranice.
5. Na telefonu promijeni naslov 05 na landingu, prebaci na drugi jezik, otvori Studio i vrati se. Pregledaj 320, 390, 820, 1024 i 1440 px. Ne smije nestati kartica, stil ili kursor.

**Kriterij za predaju.** Uz svaki zadatak upisati stanje, konkretan primjer, uređaj i dokaz. Za tipografiju tražiti i izvezeni PNG. Za masovni rad provjeriti stvarni sadržaj ZIP-a. Za javne reference evidentirati porijeklo i datum posljednje provjere.

