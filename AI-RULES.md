# FrameKit · upute za AI i developere

Za Studio je obavezna serverska sesija. Pokreni `python3 start.py --local` za lokalne testove i pročitaj AUTH.md za stvarnu prijavu.

Prvo pročitaj README.md, ROUTES.md i odgovarajuću stranicu system/. Objasni koje ekrane mijenjaš i šta si provjerio. Žive korisničke podatke i javnu objavu tretiraj kao odvojene radnje od lokalnog rada.

## Izvori i veze

| Promjena | Prvo mjesto za izmjenu | Provjera |
|---|---|---|
| Landing, sekcije i popup | landing/index.html, finish.css, style.css, app.js, flow.js | landing/login.html i landing/pricing.html |
| Studio shell | studio/index.html i interface.js | studio/index.html i studio/focus.html |
| Editor, historija i izvoz | studio/app.js, editor.js, canvas-tools.js | studio/type.html i studio/export.html |
| Uređaji | studio/art.js, geometry.js i draw.js | studio/device.html i system/devices.html |
| Setovi i galerija | collections.js, studio-styles.js, gallery.js u studio/ | studio/templates.html |
| Pozadine | studio/surfaces.js, scenes.js i workshop.js | system/surfaces.html i studio/adjust.html |
| Dizajn sistem | assets/tokens.css, tokens.json, guide.css i system/ | system/index.html |
| Responzivnost | assets/view.js, wire.css i responsive pravila proizvoda | wireframes/index.html |

- Uredi zajednički JS i CSS jednom. Ne mijenjaj redoslijed skripti u Studiju bez provjere ranih zavisnosti. Koristi relativne putanje. Primjeri i ikone rade bez CDN-a.
- Studijske varijante dijele studio/index.html, a stare demo rute landing/index.html. Nakon promjene markup-a u studio/index.html ili landing/index.html izvrši `python3 sync-pages.py`. Skripta prepisuje izvedene ulaze i čuva title i data-entry ili data-screen. Prvo spremi izmjene ako si mijenjao izvedene fajlove.
- Za novi prikaz dodaj HTML ulaz s postojećom podržanom akcijom ili dopuni dispatcher, assets/pages.json, mapu na hub.html, selektore prikaza, dokumentaciju i ROUTES.md. Za ulaz koristi samo akcije koje otvaraju prikaz. Nikada automatski ne briši, šalji ili uvozi podatke.
- Ugrađeni Studio s upitom sample=1 ne smije pisati u radnu bazu. Kada testiraš koristi probni projekat. Pri migraciji stanja sačuvaj stare ključeve, indekse paleta i ID-eve uređaja. Dodaj nove vrijednosti na kraj ili uvedi eksplicitnu migraciju. Nikada ne briši bazu radi popravka prikaza.

## Vizuelna pravila

- Inter za kontrole, DM Sans za glavne naslove, Georgia italic za kratki naglasak. Koristi lokalne fontove. U editoru ne mijenjaj font korisničkog dizajna kada mijenjaš font UI-a.
- Narandžasta označava brend, zelena odabir editora. Razlikuj ih i oblikom, tekstom ili ikonom. Provjeri kontrast nad stvarnom pozadinom. Izbjegni ukrasne gradijente iza komandi.
- Koristi osnovni korak 4 px. Sačuvaj vizuelnu hijerarhiju i jednu glavnu akciju po grupi. Dodatne komande otkrivaj uz odabranu karticu. Dijalozi za kreiranje, pregled i potvrdu ostaju centrirani. Tekst i uređaj uređuju se na platnu.
- Pri novim kontrolama definiši normalno, hover, fokus, odabrano i disabled stanje. Za asinhrone akcije dodaj napredak, poruku greške i ponavljanje. Svaki input mora imati label. Ikonama bez teksta dodaj aria-label. Odabir koristi aria-pressed gdje ima smisla.
- Tab, Shift+Tab, Enter i Escape moraju raditi. Ne hvataj kratice u aktivnom polju. Nakon zatvaranja vrati fokus pokretaču. Interakcije dostupne na hover ponudi i na dodir. Za nove ciljeve teži 44 px. Pregledaj zoom 200%, kontrast i čitač ekrana.
- Animiraj opacity i transform. Zadrži odabir kartice nakon odlaska miša. Za prefers-reduced-motion odmah prikaži sadržaj. Zaustavi nepotrebne timere izvan vidljivog područja. Ne dodaj animacije u PNG.

## Layout i podaci

- 390 × 844 je mobilni referentni prikaz, 820 × 1180 tablet, 1440 × 960 desktop. Provjeri i 320, 375, 768, 980, 1024 i 1280 px. Mijenjaj veličinu postojećeg iframea pri provjeri reflowa. Fit ne predstavlja fizičku veličinu fonta.
- Landing prelazi u jednu kolonu do 760 px. Demo biblioteka postaje horizontalna do 1000 px. U Studiju do 980 px listing, jezik i koncept sele u bočni meni. Do 800 px prilagodi dock, do 540 px skrati oznake uz pristupačna imena. Omogući unutrašnji scroll dugačkih alatnih traka. Ne skrivaj problem globalnim overflow:hidden.
- Za broj vidljivih kartica koristi širinu trake iz size(), ne ukupnu širinu prozora. Portret ima pragove 530 i 860, landscape 760. Plus ostaje zadnji. Provjeri da tekst i brze akcije ne zaklanjaju sliku.
- Projekat → listing → platforma → ekran. Lokalizacija je vezana uz ekran. Provjeri primarni jezik, nedostajući prijevod i nezavisne slike. Kopiraj dubinski. Prije mutacije prati postojeći checkpoint, refresh i save. Ne preskači Undo/Redo.
- Razdvoji fizičke mm, omjer panela i piksele store slike. Jedan faktor skaliranja za obje osi. Koristi deviceGeometry i imagePlacement. Ne crtaj nezavisne verzije za editor i izvoz. Stabilan seed čuva reproduktivnost pozadina. Sačekaj slike i fontove prije izvoza.
- Za novo polje pozadine provjeri validSurface, kloniranje, opseg jedan/svi, lokalno spremanje i ponovno otvaranje. Uvezeni tekst prikazuj preko textContent ili esc. Kod uvoza ograniči tip i veličinu datoteka. Ne dodaj tajne ili pristupne ključeve u frontend.
- Landing chat ostaje skriptirani demo i mora ostati označen kao demo. Produkcijski MCP je `POST /mcp` i lokalni `mcp/stdio_server.py`. MCP zahtijeva Pro. Ne izmišljaj preporuke, ocjene ili broj korisnika.

## Završna kontrola

1. Pokreni verify.py pa lokalni server. Pregledaj pogođene rute u sve tri širine i u oba režima prikaza.
2. Na probnom projektu provjeri unos slike, naslov, zamjenu pozadine, promjenu uređaja, dodavanje, brisanje i Undo.
3. Za izvoz provjeri pojedinačni PNG i ZIP, širinu i visinu, prevode i odabrani listing. Testiraj ponovno otvaranje nakon spremanja.
4. U izvještaju razlikuj automatske provjere, vizuelni pregled i neprovjerene funkcije. Zabilježi ograničenja i preostale simulacije.

## Dodatak za novu verziju

- U Studiju board.js pokreće start() nakon ostalih skripti. Sačuvaj redoslijed. workspace.css se učitava zadnji. U starom demo prikazu flow.js proširuje app.js.
- Porodica listinga ima family, concept i main. Pretragu po konceptu ograniči na istu porodicu. Aktivni uređaj koristi shots, a neaktivni format čuva se u formats. Ne briši lokalizacije drugog formata pri zamjeni slike.
- Prenos iz demo editora koristi sessionStorage i isti tab. Ne prenositi podatke u ugrađene primjere.
- Pokreni node test-studio.cjs i python3 verify.py. Za UI testove koristi qa.html preko servera. Ručni pregled obavi prema FrameKit-UI-Audit.md i ažuriraj STATUS.md samo prema dokazima.
