# 07 · API, poslovi i pravila pristupa

## Konvencije za REST

Specifikacija spec/openapi.json opisuje predloženi REST minimum za aplikacijske klijente. Web koristi posrednički backend na istom originu. On drži tokene izvan JavaScripta i prosljeđuje ovlaštene zahtjeve aplikacijskom API-ju. Desktop koristi vlastiti access token s API publikom. Autorizacijski server i MCP koriste zasebne protokole iz poglavlja 06.

| Funkcija | Tok i kriterij završetka |
|---|---|
| Račun | GET /me vraća samo vlastiti identitet, status i prava. Prijava, povrat, obnova i odjava prolaze kroz konfiguraciju provajdera i web posrednika. |
| Projekti | GET /projects koristi neprozirni cursor. POST stvara projekat. GET /projects/{projectId} vraća trenutno stanje. PUT čuva novu reviziju samo ako se baseRevision poklapa. |
| Slike | POST /assets rezerviše privatni upload za projekat. Klijent šalje bajtove direktno na kratkotrajni odobreni URL. POST /assets/{assetId}/complete pokreće provjeru. Samo ready slika ulazi u scenu. |
| Sinhronizacija | GET /changes vraća korisnikov dnevnik promjena i sljedeći cursor. Istekli cursor zahtijeva ponovnu sinhronizaciju preko liste projekata i njihovih revizija. |
| Prijedlozi | GET dohvaća detalje ili listu. POST na /decision je dozvoljen samo interaktivnom vlasniku uz provjeru revizije. |
| Izvoz | POST /exports vraća 202 i jobId. GET /exports/{jobId} vraća stanje. Download tek nakon ponovne autorizacije. DELETE otkazuje posao koji nije završen. |
| Veze | GET /connections, PUT za uži izbor projekata, DELETE za opoziv. Povećanje scope-a zahtijeva novu OAuth saglasnost. |
| Operacije | /health/live i /health/ready bez prikaza osjetljivih parametara. Detaljne metrike ograničiti na operativnu mrežu. |

Za sve aplikacijske upise iz specifikacije koristiti Idempotency-Key. Dok je zahtjev aktivan vratiti postojeći ID posla ili jasan status da obrada traje. Čuvati rezultat barem koliko traje podržani prozor ponavljanja. Prijedlog je 24 sata za REST. Offline klijent po isteku prvo očitava stanje. MCP koristi requestId u sadržaju. Autorizacija se ponavlja i za već obrađene zahtjeve.

## Stanja asinkronih poslova

1. **queued** — server potvrdi pravo, dozvoljenu veličinu, plan i konačnu reviziju.
2. **running** — jedan radnik zakupi posao, povremeno obnovi zakup i sprema broj gotovih slika.
3. **ready** — provjeriti dimenzije, očekivani broj i čitljivost arhiva. Rezultat prelazi iz privremene u privatnu pohranu. Tek tada omogućiti preuzimanje.
4. **failed** — razlikovati nestalu sliku, grešku fonta i privremeni problem infrastrukture. Privremene greške ograničeno ponoviti. Neispravan ulaz vratiti korisniku na ispravak.
5. **cancelled** ili **expired** — očistiti privremene fajlove. Istek linka može se riješiti novim linkom ako je artefakt još dostupan. Ako je obrisan, ponuditi novi izvoz iste revizije.

Imenovanje izvoza može biti `Riva/ios/en/phone/01-sc_1.png`. Naziv treba normalizovati i ukloniti rezervisane znakove. Uz ZIP spremiti manifest s verzijom renderera, dimenzijama i brojem datoteka. Za velike arhive ponuditi nastavak preuzimanja i pojedinačne slike. Testirati stvarno preuzete bajtove na nezavisnom klijentu.

## Odgovori i oporavak

Kod 400 ili 422 označiti tačno polje. Kod 401 obnoviti prijavu najviše jednom pa vratiti korisnika na njegov nacrt. 403 prikazuje dozvoljenu opciju ili traži novu dozvolu, dok privatni tuđi objekat daje 404. 409 pokreće pregled sukoba. 413 traži manju sliku ili manju seriju. 429 poštuje Retry-After. Kod 5xx prikazati ID greške i sačuvati lokalno stanje. Ponoviti samo sigurne zahtjeve ili one s nepromijenjenim ključem.

Specifikacija je polazni ugovor za implementaciju. Nema pokrenutog produkcijskog API-ja. Administracija, stvarna naplata, brisanje naloga i orkestracija prijave zahtijevaju zasebne odluke i provjere prije javne isporuke.
