# FrameKit Studio v19

Na landing stranici strelice i horizontalni potez mijenjaju aplikaciju sa svih pet ekrana. Sličice biraju pojedinačne ekrane. Automatska izmjena ide svakih šest sekundi. Pauzira se tokom interakcije i u pozadinskoj kartici. Ako su animacije isključene u sistemu, pokreće se na Play. Riva, Zest i Kicklab koriste originalne probne ekrane i generisane fotografije iz design/showcase.

[Vizuelna provjera prethodne verzije](V15.md)
## Brzi početak

U raspakovanom folderu FrameKit pokreni `python3 open_studio.py` ili na Windowsu `py open_studio.py`. Otvara se [katalog](http://127.0.0.1:8080/hub.html). Ostavi terminal otvoren. U lokalnom režimu unesi probnu adresu poput `demo@example.test` i prepiši šestocifreni kod iz terminala. Za prekid pritisni Ctrl+C.

- **Studio** otvara puni editor. Projekti su lokalni. Za povratak koristi Tools ili Ctrl/Cmd + K pa All views.
- **Landing** otvara javnu stranicu. All views i Design system pojavljuju se samo u razvojnom paketu.
- **Design system** sadrži pravila i stanja komponenti. U katalogu koristi filter Design system ili pretraži naziv.
- **Varijante** prikazuju 6 Free/Pro setova, 10 predložaka i 50 stilova. Free/Pro set odmah kreira zaseban projekat. Predložak otvara obrazac. Stil prikazuje referencu za aktivni ekran.
- **Prikazi** otvaraju probne ekrane. Uporedi prikazuje dvije širine, a U projektu otvara istu alatku na stvarnom projektu. Kod u probnom prikazu prijave je 123456 i ne služi za stvarnu prijavu.
- **Web paket** pokreni kroz `python3 start.py --local` i otvori http://127.0.0.1:8080/ . Za vanjski servis slijedi AUTH.md.

Dodatne provjere v13 su `python3 test_routes.py`, `python3 test_provider.py` i `node test_hub.cjs`.

## Novo u v14

Pritisni / u katalogu za pretragu. Zvjezdica sprema favorit u trenutnom pregledniku za prijavljeni račun. Pod Varijante odaberi kolekcije, predloške ili stilove. U poređenju se dva ekrana prikazuju jedan ispod drugog kada nema dovoljno prostora.

U Studiju otvori Tools, upiši dio imena i koristi strelice i Enter. Nakon izvoza provjeri naziv i veličinu pa po potrebi odaberi Download again dok je dijalog otvoren. Ponovno preuzimanje koristi već pripremljeni fajl.

## Prethodna verzija

[Izmjene v12](V12.md) opisuju marker, boje, provjere i prenos formatiranja.

Obavezna prijava za Free i Pro. Pogledaj [AUTH.md](AUTH.md) za postavljanje Google SSO i e-mail koda, rok sesije i prenos projekata iz v10. Lokalni kod čitaj u terminalu.

Raspakuj paket, otvori folder FrameKit u Cursoru i pokreni `python3 start.py --local`. Na Windowsu radi i `py start.py --local`. Lokalni server koristi Python 3.9+ bez dodatnih paketa.

- [Početna stranica](http://127.0.0.1:8080/) vodi do Studija.
- [Studio](http://127.0.0.1:8080/studio/index.html) otvara radni prostor.
- [Razvojni pregled](http://127.0.0.1:8080/hub.html) okuplja rute, dizajn sistem, wireframe prikaze i provjere.
- [Obavezna prijava](AUTH.md) opisuje provjere i granice ove verzije. Starije bilješke su u [arhivi](README-v6.md).

## Gdje mijenjati kod

| Dio | Izvor |
|---|---|
| Free i Pro kolekcije | assets/compare.js i compare.css, studio/editions.js i plans.js. Izvori ilustracija su u design/ |
| Javni landing | landing/index.html, style.css, atlas.css, showcase.css, v5.css, v6.css i završni stilovi u finish.css |
| Galerija | landing/showcase.js, atlas.js i media/ |
| Prenos projekta | landing/flow.js i studio/finish.js (landingProject) |
| Odabir predloška | studio/finish.js, funkcija bootUI. Otvara obrazac, a projekat nastaje tek na Create |
| Prvi ulazak | studio/pages.js, funkcija welcomeDesk |
| Editor | studio/index.html učitava skripte redom. app.js upravlja stanjem, interface.js i finish.js kontrolama, board.js pokreće aplikaciju |
| Stilovi | assets/tokens.css za zajedničke vrijednosti, studio/workspace.css za izgled Studija, studio/workspace.js za kontrole platna |
| Render i izvoz | studio/draw.js, geometry.js, app.js i finish.js |
| Arhiva | landing/v8.html koristi home.css, home.js i demo.js. Javni paket koristi samo v10 |

Nakon promjene studio/index.html ili landing/index.html pokreni `python3 sync-pages.py`. Izvedene HTML fajlove uređuj preko njihovog izvora. Pri proširenju kataloga sačuvaj postojeće indekse i ažuriraj provjeru parametra template u bootUI.

## Provjera

```sh
python3 verify.py
node test-studio.cjs
node test-canvas.cjs
node test-v5.cjs
```

Za provjeru u Chromiumu instaliraj Playwright u razvojno okruženje. Skripta otvara izdvojen profil i server na slobodnom portu.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 test_accounts.py
python3 test_ink.py
python3 smoke.py
python3 smoke.py --all
```

Opcija --all dodaje provjeru svih ruta i izvoza iz qa.html. Ako već imaš Chromium, možeš zadati CHROMIUM_PATH kao putanju do izvršne datoteke.

## Serverski paket

`python3 build.py` pravi dist/FrameKit-web.zip s javnom stranicom, editorom, lokalnim resursima i licencama. Raspakuj paket i koristi server opisan u AUTH.md. Statički hosting više nije podržan. Prijava ne uključuje sinhronizaciju ni naplatu.

Projekt se sprema u IndexedDB. Za nastavak rada zadrži isti profil preglednika, protokol, domenu i port. Prije promjene adrese izvezi JSON preko Settings → Download project file. JSON čuva projekat, a lične biblioteke i historija ostaju u pregledniku. Koristi jedan aktivni tab za izmjene.

## Biblioteka primjera i alata u v19

[Guides](guides/index.html) okuplja praktične vodiče i alate. [Templates](guides/screenshot-templates.html) vodi u editor, a [Examples](guides/screenshot-examples.html) vodi na analizu pet ekrana svake aplikacije. U katalogu odaberi Landing ili upiši SEO. Izvori su make_guides.py, guides/library.css i guides/library.js. Nakon izmjene sadržaja pokreni `python3 make_guides.py`. Izmjene landinga prenesi komandom `python3 sync-pages.py`, pa pokreni `python3 test_routes.py`, `python3 verify.py` i `python3 build.py`.

Server iz adrese konfigurirane prema AUTH.md formira apsolutne canonical i Open Graph adrese te /robots.txt i /sitemap.xml. Nakon objave provjeri javnu domenu i prijavi njenu mapu sajta u Search Console. Ne uključuj Studio, probne prikaze ili varijante s URL parametrima u mapu. Prije dodavanja kategorije pripremi pravi primjer s opisom odluke za svaki ekran. Poveži ga s galerijom i predloškom. Za praćenje rezultata uporedi impresije i klikove po stranici i upitu.

U v18 biblioteka sadrži šest aplikacija po pet ekrana. Tally, Luma i Stride koriste ilustrativne podatke i grafike iz design/showcase/metrics.cjs. Slike su već uključene u paket. Za njihovu ponovnu izradu pokreni `node design/showcase/metrics.cjs` uz instaliran sharp. Alat za provjeru slika čita podatke lokalno i ne šalje datoteke na server.

### FrameKit AI, Pricing i FAQ

Nove javne stranice su [AI planer](guides/framekit-ai.html), [Poređenje planova](guides/pricing.html) i [Pomoć](guides/faq.html). Sadržaj se uređuje u product_pages.py i generiše uz ostale stranice kroz `python3 make_guides.py`. AI planer kombinira šest aplikacija i tri unaprijed napisana stila. Ciljna publika se dodaje u tekst za kopiranje. Naslovi se prenose u demo editor u istoj kartici kroz sessionStorage. Nema poziva prema AI servisima ni naplate.

U Free kolekcijama Stride, Sola i Stereo svi novi projekti imaju podesive pozadine. Promjena nije retroaktivna za ranije projekte. Kroz Design collections stil se može prenijeti na kopiju. Recepti su u studio/editions.js, a iscrtavanje u studio/surfaces.js. Za galeriju se koristi isti render kao u Studiju. Postojeće WebP slike već su u paketu.
