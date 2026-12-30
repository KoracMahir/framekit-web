# 02 · Polazna verzija i korisnički tokovi

## Šta znamo o v19

Inventar je zasnovan na radu zabilježenom u razgovoru. Radna kopija je uklonjena održavanjem okruženja pa za ovu dokumentaciju nije izvedena nova revizija izvornog koda. Nazivi i komande ispod odnose se na ranije pregledanu verziju. Pri preuzimanju repozitorija provjeriti ih prema README.md, AUTH.md, ROUTES.md i testovima.

| Područje | Opisano u v19 | Potrebno za proizvod |
|---|---|---|
| Landing i SEO | Hero, kolekcije, demo editor i 15 dodatnih stranica. Javni sitemap ima 16 URL-ova s landingom. | Sačuvati prepoznatljive URL-ove i sadržaj. Dodati stranicu za preuzimanje tek kad instaleri postoje. |
| Studio | Uvoz, uređivanje, jezičke varijante, prikazi uređaja, PNG i ZIP tokovi | Izdvojiti zajednički model, renderer, spremanje i validaciju. |
| Račun | Python server, lokalne testne šifre, predviđena Supabase autentikacija, serverska sesija | Trajne sesije i opoziv, potvrđen identitet, OAuth server te provjera vlasništva. |
| Projekti | Lokalni podaci u pregledniku i prijenos putem projektne datoteke | Dobrovoljna migracija i sinhronizacija s revizijama. |
| AI i cijene | Skriptirani planer, simulacija MCP dozvola i prikaz planova | Aktivna autorizacija, stvarni alati i nezavisna odluka o naplati. |
| Desktop | Lokalno pokretanje preko preglednika | Potpisana aplikacija po OS-u, lokalni fajlovi i ažuriranja. |

## Pokretanje starog projekta

Ako imaš kompletni Studio v19, raspakuj ga i otvori terminal u folderu FrameKit. Na Windowsu koristi `py open_studio.py`, na macOS-u ili Linuxu `python3 open_studio.py`. Za lokalni web paket pokreni `python3 start.py --local`, odnosno `py start.py --local`. Lokalni server koristi adresu `http://127.0.0.1:8080`. Testni kod pročitaj u terminalu. Ovaj način rada zadrži na vlastitom uređaju. Za produkciju koristi zasebno okruženje i provjerenu prijavu.

Studio paket sadrži razvojni katalog na `/hub.html`. Za sve varijante koristi filtere i pretragu. Pravila dizajna su u `/system/index.html`, a javno izdanje ide na `/landing/index.html`. Web paket izostavlja razvojni katalog. Izvoz projekta uradi prije promjene profila preglednika, domene, porta ili uređaja.

## Karta javnog proizvoda

| Ulaz | Radnja korisnika | Očekivani nastavak |
|---|---|---|
| Templates i Examples | Odabere aplikaciju i jedan od pet ekrana | Demo otvara isti set i poziciju. Ne mijenja ranije projekte. |
| FrameKit AI | Odabere jednu od šest aplikacija i jedan od tri stila | Dobije pet naslova i prompt za kopiranje. Trenutni planer radi lokalno. |
| Pricing | Uporedi Free i Pro, promijeni ciklus i procijeni broj slika | Cijene v19 su ilustrativne. Mjesečno 9 USD ili 84 USD godišnje, ekvivalent 7 USD mjesečno. |
| FAQ | Pretraži 17 pitanja po temi ili tekstu | Direktna veza otvara tačan odgovor, reset vraća sva pitanja. |
| Guides | Vodiči za naslove, lokalizaciju i kontrolu prije izvoza | Primjer vodi u editor. Pregled dimenzija obrađuje fajlove lokalno. |
| Šest primjera | Riva, Zest, Kicklab, Tally, Luma i Stride | Putovanja, recepti, obuća, budžet, san i trčanje. Svaki primjer ima pet prikaza. |
| Free kolekcije | Stride, Sola i Stereo | Otvaranje novog uzorka ili primjena na kopiju. Pozadine Tracks, Pools i Groove ostaju podesive. |

## Prvi projekat od početka do izvoza

1. Otvori primjer i klikni na ekran koji želiš mijenjati. Strelice u glavnoj galeriji mijenjaju aplikaciju, sličice mijenjaju pojedinačni ekran. Automatska promjena staje tokom interakcije i ne mijenja projekat.
2. Odaberi nastavak u Studiju. Ako je potrebna prijava, poslije prijave vrati korisnika na isti nacrt. Sačuvaj ga lokalno pod privremenim ID-om umjesto stavljanja sadržaja u URL.
3. Uvezi vlastite snimke preko Import screens. Provjeri orijentaciju i obrezivanje. Izvorna slika ostaje sačuvana. Svaki ekran dobija stabilan ID neovisan o redoslijedu.
4. Izaberi okvir, uređaj, naslov i pozadinu. Jasno označi primjenjuje li se izmjena na jedan ekran ili cijeli set. Pokaži Undo nakon grupne izmjene.
5. Napravi jezičku verziju. Prevedi naslov, zamijeni snimak lokalizovanom verzijom i provjeri najduži tekst. Upozori na jezik koji još koristi zamjenski sadržaj.
6. Uključi pregled svake trgovine. Odaberi uređaj i izvezi jedan PNG prije cijele serije. Broj datoteka je suma stvarno odabranih kombinacija. Pet ekrana puta tri jezika puta dvije trgovine daje 30 slika ako svaka kombinacija postoji.
7. Spremi uređivu kopiju projekta. PNG služi objavi, ZIP slika grupnom prijenosu, projektni arhiv nastavku rada.

## Predložena stanja interfejsa

- **Samo na uređaju** — prikazati gdje je kopija i ponuditi opciju za sinhronizaciju.
- **Čeka mrežu** — omogućiti lokalni rad i prikazati broj izmjena koje čekaju.
- **Sinhronizovano** — prikazati potvrđenu reviziju i vrijeme zadnjeg uspjeha.
- **Sukob izmjena** — prikazati obje verzije, ponuditi kopiju ili pregled razlika.
- **Nedostaje slika ili font** — označiti konkretan ekran i ponuditi zamjenu. Finalni izvoz ne smije tiho koristiti pogrešan font.
- **Istekla prijava** — sačuvati lokalni nacrt i nakon prijave nastaviti na istom koraku samo ako je račun isti.
- **Opozvana veza** — prekinuti udaljene radnje. Vlasniku ostaviti projekat i historiju.

Za novi dizajn koristiti iste tokene razmaka, kontrasta i fokusa. Na malim ekranima alati prelaze u donji panel. Povlačenje ima alternativu preko dugmadi i tastature. Svaki dijalog vraća fokus. Poštovati smanjeno kretanje i omogućiti pauzu automatske galerije.
