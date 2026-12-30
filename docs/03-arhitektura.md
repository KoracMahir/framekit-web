# 03 · Jedan repozitorij i dvije aplikacije

## Predloženo stablo

```text
framekit/
  apps/site/                javne stranice, SEO, dokumentacija
  apps/studio/              web ulaz i zajednički editor
  apps/desktop/             Electron main, preload, paket i ažuriranje
  apps/server/              REST i MCP adapteri, OAuth provjere
  apps/render-worker/       izolovan izvoz slika
  packages/domain/          projekat, revizije, komande, migracije
  packages/renderer/        scena, mjere uređaja, tekst, efekti
  packages/ui/              tokeni, kontrole, lokalizacija
  packages/contracts/       sheme i generisani tipovi
  packages/storage/         IndexedDB i SQLite adapteri
  packages/services/        pravila pristupa i poslovne transakcije
  packages/fixtures/        testni projekti i referentni prikazi
  infra/                    migracije, konfiguracije i isporuka
  docs/                     odluke, vodiči, pravila izdanja
```

U početku pokrenuti jedan modularan server i zaseban proces za izvoz. REST i MCP imaju različite ulaze. Oba pretvaraju zahtjev u istu naredbu, primjerice CreateProposal, i pozivaju isti servis. Baza i objektna pohrana ostaju privatne. Red poslova može u početku biti tabela u PostgreSQL-u sa zaključavanjem poslova, rokom zakupa i sigurnim ponavljanjem.

## Tok podataka

| Izvor | Prijelaz | Odredište i odgovornost |
|---|---|---|
| Web Studio | HTTPS s aplikacijskom sesijom | Server provjerava sesiju i prava, zatim vraća model projekta. |
| Desktop | Lokalni IPC do glavnog procesa | Glavni proces čita lokalnu bazu ili poziva API s vlastitim korisničkim tokenom. |
| ChatGPT | HTTPS na /mcp s OAuth tokenom | MCP adapter provjerava dozvolu i prosljeđuje samo dozvoljene radnje. |
| Servis | Transakcija | Provjera vlasnika, revizije, kvote i idempotentnosti prije zapisa. |
| Izvoz | ID posla i fiksirana revizija | Radnik učitava samo pripadajuće resurse, renderuje i prijavljuje rezultat. |

## Granice koda

- Model nema direktne zavisnosti o DOM-u, Reactu, Electronu ili bazi. Promjene prolaze kroz testabilne naredbe. Pregled i izvoz čitaju nepromjenjivi snimak stanja.
- Renderer dobija scenu, rezolver lokalnih resursa i mjere izlaza. Ne smije sam preuzimati proizvoljne adrese iz projektnog JSON-a.
- React sloj šalje naredbe i prikazuje rezultat. Komponente koriste selektore da promjena jedne kartice ne osvježava svih 30 prikaza.
- Ugovori sadrže pravila validacije u vrijeme izvršavanja. TypeScript tip sam po sebi ne validira podatke s mreže.
- Web i desktop implementiraju ista sučelja ProjectStore, AssetStore, ExportTarget i AuthSession. Lokalna putanja fajla nikad nije dio zajedničkog modela.

## Mapiranje postojećeg koda

| V19 | Budući modul | Prvi dokaz uspjeha |
|---|---|---|
| studio/draw.js, geometry.js, surfaces.js, editions.js | renderer i fixtures | Ponoviti svih 15 Free prikaza bez gubitka pozadina. |
| studio/app.js, editor.js i canvas-tools.js | domain i studio | Pomjeranje, Undo i ponovno otvaranje daju istu scenu. |
| studio/finish.js i plans.js | izvoz, dozvole, korisnički tokovi | Odvojiti lokalni demo od stvarne provjere prava na serveru. |
| landing/flow.js i v5.js | ulaz za nacrte | Nastavak čuva svih pet naslova, odabrani ekran i pozadinu. |
| make_guides.py, product_pages.py, guides/ | site | Zadržati javne adrese, naslove, sidra i sitemap. |
| start.py i account/ | server i auth | Zadržati postojeću prijavu do provjere migracije. |
| system/ i assets/tokens.css | ui | Isti fokus, raspored, boje i komponente u oba klijenta. |

## Pravila za grafiku

Koordinate čuvati relativno na ciljnu površinu. Za izvoz izračunati stvarne piksele jednom. Sačuvati font i njegovu verziju, poravnanje, razmak slova, nagib, okvir, recept pozadine, sjeme i položaj motiva. Novi predložak ne smije promijeniti staru reviziju. Kod promjene recepta sačuvati njegovu staru verziju ili migrirati kopiju uz usporedni prikaz.

Slojevi redom idu od osnovne boje preko dekoracije, zaštitnog gradijenta i uređaja do naslova i oznaka. Na svim pozadinama provjeriti čitljivost naslova i preklapanje s kamerom i rubovima. Za tekst mjeriti stvarne glifove nakon učitavanja fonta. Zadržati prijelome redova, dijakritiku i smjer pisanja.

**Memorija izvoza.** RGBA površina od 1320 × 2868 zauzima približno 14,4 MiB prije dodatnih slojeva. Trideset takvih površina traži približno 433 MiB samo za sirove piksele. Renderovati serijski ili s ograničenim brojem radnika, oslobađati slike i upisivati ZIP postepeno. Za dio s transparentnošću koristiti PNG. Izlaz mora sadržavati izvještaj o preskočenim ekranima.

Ne obećavati identičan izvoz kroz Safari, Firefox, Chromium i grafičke drajvere. Za referentni izlaz vezati verziju Chromiuma, fontove, renderer i profil boja uz posao. Referentne slike mijenjati tek nakon vizuelnog pregleda razlika. Stvarne zahtjeve trgovina provjeriti prije izdanja i verzionirati u registru uređaja.
