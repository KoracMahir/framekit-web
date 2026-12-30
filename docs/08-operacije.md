# 08 · Sigurnost, privatnost i operacije

## Pristup po ulozi

| Radnja | Gost | Aktivan vlasnik | ChatGPT čitanje | ChatGPT prijedlozi |
|---|---|---|---|---|
| Pregled javnih primjera | Da | Da | Nije MCP alat | Nije MCP alat |
| Vlastiti lokalni sadržaj | Samo privremeni demo | Da | Ne | Ne |
| Podijeljena struktura projekta | Ne | Da | Odabrani projekti | Odabrani projekti |
| Predložiti naslove | Ne | Da | Ne | Da, u odobrenom projektu |
| Prihvatiti ili odbiti prijedlog | Ne | Da | Ne | Ne |
| Izvoz slika | Ne | Prema pravima | Ne | Ne |
| Upravljanje vezama i brisanjem | Ne | Uz ponovnu provjeru identiteta za osjetljive radnje | Ne | Ne |

## Sigurnosna pravila za implementaciju

- **Web sesija.** Koristiti Secure, HttpOnly kolačiće, restriktivan SameSite uz test OAuth povratka i rotaciju sesije nakon prijave. Provjeriti Origin i CSRF token za izmjene kroz preglednik. Dozvoliti samo poznate interne putanje povratka.
- **Autorizacija.** Svakoj operaciji pridružiti identitet iz provjerene sesije ili tokena. ID vlasnika iz ulaza ne određuje pristup. Zahtjev za MCP resurs i zahtjev za obični REST API moraju imati odvojene publike. Pravila primijeniti i na rezultate poslova.
- **MCP.** Validirati Origin ako postoji prema pravilima transporta, ograničiti veličinu i trajanje poziva, te broj zahtjeva po korisniku, vezi i alatu. Sesijski ID transporta sam ne dokazuje identitet. Prompt i sadržaj projekta tretirati kao podatke. Naslov koji sadrži instrukciju ne smije promijeniti dozvole ili pokrenuti drugi alat.
- **Fajlovi.** Provjeriti stvarni format, dekodiranje, broj piksela i vlasništvo. Odbiti aktivni SVG ili ga izolovano rasterizovati. Za udaljeni izvoz ograničiti mrežni izlaz radnika i ne izvršavati sadržaj projekta. Koristiti privatne buckete i kratke potpisane linkove.
- **Tajne.** Ključeve za potpisivanje i privilegovane pristupe držati u upravitelju tajni. Ne ugrađivati ih u frontend, desktop paket, aplikacijske logove, primjere ili CI izvještaje. Odvojiti tajne za razvoj, staging i produkciju.
- **Gašenje pristupa.** Opoziv veze, blokada računa i promjena vlasnika odmah uklanjaju pristup. Ako se veza povuče dok se prijedlog obrađuje, spriječiti potvrdu transakcije. Kod odjave s jednog uređaja ne brisati automatski podatke drugih uređaja.

## Koje podatke dobija ChatGPT

Na ekranu pristanka prikazati račun, klijenta, nazive projekata i stvarne podatke koje alat izlaže. Za početak su to nazivi, naslovi, podnaslovi, jezik, redoslijed i revizija. Ugovor ne omogućava preuzimanje cijelih slika, lokalnih fajlova ili biblioteke fontova. Ako korisnik zalijepi tekst u ChatGPT, on napušta FrameKit po izboru korisnika. Prije stvarne integracije objaviti jasna pravila privatnosti i pregledati ih za tržišta na kojima se proizvod nudi.

**Početni operativni prijedlozi.** Link za preuzimanje traje 5 minuta, izvoz 24 sata, nepotvrđeni prijedlog 7 dana, dijagnostički logovi 14 dana. Definisati tačan rok čuvanja revizija i rezervnih kopija prije prijema stvarnih korisničkih podataka. Prijedlozi nisu ugovorena garancija, obaveza ili pravni savjet.

## Okruženja i isporuka

| Okruženje | Identitet i sadržaj | Objavljivanje |
|---|---|---|
| Lokalno | Izmišljeni računi i testni podaci. Debug prijava samo na loopback adresi. | Bez indeksiranja i produkcijskih ključeva. |
| Staging | Poseban OAuth klijent i testni projekti. | Integracijski test s ChatGPT-om, regresija i kontrolisani potpisani desktop build. |
| Produkcija | Vlastite domene, službene licence, produkcijski identitet i privatna pohrana. | Postepeno uključivanje po funkciji i kanalu. |

Konfiguracijski predložak je u examples/environment.example. Prilikom starta odbiti testne domene i lokalnu autorizaciju u produkciji. Tajne injektovati na serveru. Prije izmjena baze primijeniti kompatibilna proširenja, prebaciti čitanje i pisanje pa ukloniti stara polja tek nakon isteka podrške za stare klijente.

**CI tok.** Zaključane zavisnosti → provjera tipova i licenci → unit testovi → test ugovora i izolacije računa → vizuelna regresija → izrada artefakata → skeniranje i potpisivanje na zaštićenom runneru → staging → probna instalacija → postepena isporuka. Za svako izdanje sačuvati commit, kontrolne vrijednosti, verziju sheme i minimalni podržani klijent.

## Nadzor i incidenti

Pratiti uspjeh prijave, odbijene OAuth veze po razlogu, trajanje otvaranja projekta, broj konflikata, starost najstarijeg posla, stopu neuspjelih izvoza i udio uspješnih nadogradnji. Povezati zahtjeve pomoću trace ID-a. Ne bilježiti privatne slike ni tekst korisnika.

| Problem | Prva reakcija | Provjera oporavka |
|---|---|---|
| Sumnja na pristup tuđem projektu | Isključiti MCP upise i čitanje pogođenih veza, opozvati pristup, sačuvati ograničene audit događaje. | Dva odvojena korisnika i svaki alat moraju proći test izolacije. Procijeniti obim i obaveze obavještavanja. |
| OAuth petlja | Provjeriti issuer, callback, audience, scope i vrijeme servera. Ne labaviti validaciju. | Nova prijava i opoziv rade bez otkrivanja tokena u logovima. |
| ZIP se ne može preuzeti | Provjeriti status objekta, istek linka i veličinu. Obnoviti link nakon ponovne autorizacije. | Preuzeti kao korisnik, testirati CRC, otvoriti slike i uporediti manifest. |
| Neispravna migracija | Zaustaviti daljnja pisanja pogođenog formata i vratiti kompatibilan build. | Obnoviti kopiju u izolovanom okruženju i uporediti scene. |
| Desktop se ruši nakon ažuriranja | Pauzirati kanal i ponuditi prethodno potpisano kompatibilno izdanje. | Testirati nadogradnju uz postojeći projekat i nepotvrđene izmjene. |

Vježbati vraćanje baze i objektne pohrane zajedno. Predloženi interni ciljevi za pilot su gubitak najviše 15 minuta potvrđenih podataka i oporavak u četiri sata. Prihvatiti ih tek nakon mjerenja cijene i praktičnog testa obnove.
