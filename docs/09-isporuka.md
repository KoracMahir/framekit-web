# 09 · Plan razvoja i kriteriji isporuke

## Prvi radni ciklus

Ograničiti prvi prototip na jedan Riva set od pet ekrana i dva testna korisnika. Otvoriti istu scenu u webu i na Windowsu, macOS-u i Linuxu. Paralelno provjeriti da li odabrani OAuth server može provesti puni ChatGPT tok s opozivom. Ovo su dvije odluke koje najviše utiču na ostatak plana.

| Faza | Odgovornost | Dokaz završetka |
|---|---|---|
| 0 · Inventar v19 | Tehnički voditelj i QA | Pokrenut stvarni izvor, popis ovisnosti i licenci, sigurnosna kopija i referentne scene. |
| 1 · Tehnički prototip | Klijent i backend | Jedan renderer na četiri cilja. Stvarni OAuth test s ograničenim MCP čitanjem i opozivom. |
| 2 · Zajednički editor | Frontend i dizajn | Izdvojene komande, Undo, prevodi, uvoz i izvoz. Usporedba Free i Pro scena. |
| 3 · Račun i podaci | Backend i QA | Potvrđen identitet, privatni resursi, revizije, opt-in migracija, izolacija i obnova. |
| 4 · Desktop beta | Desktop i QA | Instalacija i ažuriranje na svakom cilju. Offline rad i oporavak iz prekida. |
| 5 · ChatGPT pilot | Backend i proizvod | Četiri alata, dozvole po projektu, odvojeni prijedlog i odluka vlasnika. Test legitimnih i odbijenih radnji. |
| 6 · Javna isporuka | Proizvod i operacije | Dokumentovana podrška, stvarno dostupne funkcije na sajtu, nadzor, plan povratka i provjerene licence. |

Redoslijed je prijedlog. Rok i trošak zavise od tima, dostupnosti uređaja, potpisivanja aplikacija, obima migracije i podrške identiteta. Nakon faze 1 izmjeriti koliko traje migracija jednog stvarnog seta i jednog ekrana. Procjenu skalirati tek nakon toga.

## Priprema razvojnog okruženja

Preuzeti originalni repozitorij i zaključati početni commit. Za novi kod odabrati kompatibilne podržane verzije Node.js LTS, pnpm i Electrona. Upisati verzije u konfiguraciju repozitorija i zaključati zavisnosti. Nativne SQLite module graditi za Electron ABI na svakom ciljnom sistemu. Ne koristiti lokalnu .env datoteku za produkcijske tajne.

Predložene komande ispod opisuju budući ugovor scripts u korijenskom package.json. Nisu dostupne u ZIP-u dokumentacije ni u v19.

| Predložena komanda | Šta mora uraditi |
|---|---|
| pnpm dev:web | Pokrenuti sajt, Studio i aplikacijski proxy prema lokalnom backendu. |
| pnpm dev:desktop | Pokrenuti isti Studio kroz Electron s testnim profilom. |
| pnpm test:contracts | Provjeriti REST, MCP, verzije scena, primjere i greške ulaza. |
| pnpm test:visual | Porediti referentne slike i prikazati razlike po platformi. |
| pnpm test:auth | Testirati aktivaciju, sesiju, odvajanje korisnika i opoziv. |
| pnpm build:web | Napraviti javni sajt i web Studio bez razvojnih ruta. |
| pnpm package:desktop | Izraditi OS paket. Potpisivanje samo na ovlaštenom release runneru. |

Za postojeći v19 polazni testovi uključuju python3 test_routes.py, python3 test_provider.py, node test_hub.cjs, node test-v5.cjs, node test-studio.cjs, node test-canvas.cjs i python3 verify.py. Provjeriti komande na stvarnom repozitoriju. Simulirani Canvas test ne zamjenjuje renderovanje na stvarnom uređaju.

## Kako prihvatiti izdanje

- Web pregledati na 320, 390, 820, 1440 px, pri uvećanju i kroz tastaturu. Safari, Firefox i Chromium testirati odvojeno. Desktop instalirati i nadograditi na pravim ciljnim sistemima.
- Na sva tri OS-a provjeriti najmanje jednu lokalizaciju s dugim naslovima, dijakritiku, nedostupan font, 5 i 30 slika, offline sukob i oporavak nakon prekida.
- Pokrenuti matricu qa/acceptance.csv. Svaki P0 mora proći uz dokaz. Otvoreni P1 dobija odgovornu osobu i odluku o riziku prije izdanja.
- U ChatGPT-u provjeriti spajanje, djelomičnu saglasnost, uskraćivanje dozvole, opoziv usred rada, ponovljeni poziv i pokušaj pristupa tuđem ID-u. Ručno potvrditi da nema pristupa lokalnom projektu.
- Prije slanja korisnicima provjeriti potpis, hash, stvarno preuzimanje, raspakivanje i otvaranje izvoza. Landing, FAQ i Pricing moraju precizno odvajati dostupne funkcije od demonstracija.

## Otvorene poslovne odluke

| Odluka | Predložena početna vrijednost | Kada je potvrditi |
|---|---|---|
| Pristup MCP-u | Svi potvrđeni korisnici uz saglasnost. Moguća kasnija kvota po planu. | Prije javnog cjenovnika. |
| Sinhronizacija | Isključena za postojeće lokalne projekte do izbora korisnika. | Prije migracije. |
| Linux | Prvo podržati konkretan Ubuntu LTS x64. | Prije objave minimalnih zahtjeva. |
| Hosting i regija | Izabrati prema korisnicima, trošku izlaznog prometa i ugovorima obrade. | Prije prve produkcijske slike. |
| Plaćanje | Ostaviti preview dok ne postoje obračun, obrada otkazivanja, povrati i test ponovljenih webhookova. | Prije prihvatanja uplata. |
| Distribucija u ChatGPT-u | Pilot u kontrolisanom radnom prostoru, zatim odluka o javnoj objavi. | Nakon uspješnog OAuth testa. |

## Trošak bez izmišljenog budžeta

Pratiti odvojeno rad tima, hosting, bazu, aktivne korisnike identiteta, GB pohranjenih slika, GB preuzimanja, minute renderovanja, CI za tri OS-a, potpisivanje, dijagnostiku i podršku. Primjer za kapacitet je 100 korisnika × 5 projekata × 10 jedinstvenih slika × 2 MB, što daje 10 GB izvora prije kopija i izvoza. To je računski primjer. Za budžet uvesti izmjerene vrijednosti i aktuelne ponude dobavljača.
