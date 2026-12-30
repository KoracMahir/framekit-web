# FrameKit Studio v6

[Novosti, formati i provjera v6](V6.md) · Pokreni `python3 start.py` u direktoriju FrameKit.

[Izmjene i pokretanje](V5.md) · [Provjera v5](v5-review.html) · [112 UI zadataka](FrameKit-UI-112.md)

## Arhiva v4

[Izmjene i rezultati u Chromeu](V4.md) · [Ponovi provjere](review.html)

[Canvas demo](studio/index.html?demo=atlas) · [Pregled v3 i 280 stavki](V3.md) · [Landing](landing/index.html)

# FrameKit — kompletan paket

**Studio v2** · [Novi UI, 50 stilova i status provjera](V2.md)

Raspakuj ZIP u jedan folder. Za brzi pregled otvori **index.html**. Za cijeli tok pokreni server. Za slike na canvasu, fontove, uvoz, export i spremanje koristi server ispod. Ne pomjeraj pojedinačne HTML fajlove izvan njihovih foldera.

## Pokretanje

U folderu FrameKit pokreni `python3 start.py` na macOS-u ili Linuxu. Na Windowsu koristi `py start.py`. Dovoljan je Python 3.9+ bez dodatnih biblioteka. Otvori [lokalni pregled](http://127.0.0.1:8080/) ako se preglednik ne otvori. Za zaustavljanje pritisni Ctrl+C. Druga opcija je bilo koji statički server s korijenom u ovom folderu.

## Novi UI · decembar 2026.

Iz [huba](index.html) otvori [Studio](studio/index.html). Na prvom pokretanju možeš odabrati svoje slike, template, demo ili JSON. Projekti su lokalni. Prije uvoza postojećeg rada sačuvaj kopiju projekta.

- **Traka ispod uređaja** prikazuje aktivni kontekst, status, jezike, poređenje i izbor kartica. Na telefonu dodirni kontekst ili dugme ⌘ K. Prečica je Ctrl/Cmd + K, a Alt + strelice pomjera otključan uređaj.
- **More** u traci iznad kartice otvara precizno pozicioniranje, kadar, kontrast, tipografiju i kompoziciju. Glavni editor ostaje inline. Escape u polju naslova vraća unos s početka uređivanja, a Done zatvara alat.
- **Tools** vodi do Brand kit, My sets, Versions, Review notes i lokalne kopije. Bilješke nisu javni link. Verzije, spremljeni setovi i lični recepti ostaju u pregledniku. JSON je kopija projekta, ne cijele biblioteke.
- **Export** otvara provjeru aktivnih setova. Za zasebne telefonske i tablet izlaze prvo izaberi format, a zatim izvezi svaki zasebno. Odabir Both platforms spaja aktivni Apple i Google set. All listings uključuje njihove koncepte.
- [Stanja komponenti](system/lab.html), [pregled 92 stavke](STATUS.md) i [lokalni QA](qa.html) su povezani iz huba. QA pokreći preko servera. Node provjera je `node test-studio.cjs`.

## Kako pregledati

1. [Početna mapa](index.html) vodi do svih 34 ulaza. Pretraži npr. Export ili Typography.
2. [Landing](landing/index.html) ima animirani hero, probni editor, AI demo, portfolio, cijene i FAQ. Open studio otvara lokalni [Studio](studio/index.html). Logo Studija vraća na landing, a Hub u lijevom meniju na mapu.
3. [Dizajn sistem](system/index.html) uključuje osnove i stranicu svakog prikaza s pravilima, izvornim fajlom i interaktivnim primjerom.
4. [Wireframes](wireframes/index.html) nudi izbor stranice i veličine. Odaberi Show UI za pregled u boji. Fit skalira samo vanjski okvir. 100% omogućava pregled piksel po piksel. Promjena prikaza ili režima resetuje primjer, promjena širine zadržava ga.
5. [AI pravila](AI-RULES.md) i [mapa ruta](ROUTES.md) opisuju razvoj i provjeru.

## Podaci i granice

- Svaki HTML ulaz otvara odgovarajući dio zajedničke aplikacije ili dijalog. Nakon zatvaranja nastavljaš u istoj aplikaciji. Koristi jedan tab Studija za izmjene da ne bi bilo prepisivanja stanja.
- Studio koristi IndexedDB preglednika. Projekti s objavljenog domena nisu u ZIP-u. Za nastavak rada izvezi JSON u izvornom Studiju i uvezi ga u lokalni Studio. Uvijek koristi isti host, port i profil preglednika. Ugrađeni primjeri Studija rade s odvojenim probnim podacima.
- Continue with design prenosi naslove i podržane stilove u novi projekat u istom tabu. Slike su probne i potrebno ih je provjeriti. Prijava, SSO, MCP, AI, prijedlog cijena i dijeljenje su simulacije. Dugmad store pregleda ne objavljuju aplikaciju. Vanjski portfolio linkovi zahtijevaju internet.
- Izvorne licence za fontove, Lucide i fflate su u studio/*.txt, a licence za podskupove i Lobe Icons u landing/LICENSES.txt. Pravila vlasnika brendova i prava za korištenje slika provjeri prije javne distribucije.
- Ne postoji build korak. Za izmjene HTML-a čitaj AI-RULES.md. Za provjere pokreni python3 verify.py. Node.js je opcionalan za provjeru JS sintakse.
