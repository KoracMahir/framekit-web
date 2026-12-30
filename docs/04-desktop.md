# 04 · Desktop za macOS, Windows i Linux

## Kako dijeliti aplikaciju

Isti build editora isporučiti kao web bundle i kao lokalne resurse instalera. Desktop aplikacija se otvara i bez pristupa javnom sajtu. Sistemsku traku, menije, prečice, prozore, prijavu i fajlove dodaje Electron. Ažuriranje marketinške stranice ne zahtijeva novu verziju desktopa.

| Proces | Odgovornost | Ograničenje |
|---|---|---|
| Main | Dijalozi za odabir fajlova, SQLite, sesija, mreža, meni i nadogradnje | Validira poruku i pošiljaoca za svaku IPC radnju. |
| Preload | Ograničene funkcije preko contextBridge | Izložiti izbor slike, spremanje izvoza i status sinhronizacije. Bez općeg pristupa IPC-u. |
| Renderer | Isti UI i Canvas kao na webu | Uključiti sandbox i contextIsolation, isključiti nodeIntegration [2]. |
| Radnik | Dekodiranje i izvoz većih setova | Kontrolisati veličinu, vrijeme, broj poslova i otkazivanje. |

Učitavati samo vlastiti upakovani interfejs. Blokirati neodobrenu navigaciju, nova prozorska odredišta i dozvole. Vanjske HTTPS linkove otvarati u sistemskom pregledniku nakon validacije. Uvesti restriktivan Content Security Policy. Izvorne slike kopirati u privatnu biblioteku projekta tek nakon izbora. Renderer koristi privremeni identifikator odabira, bez direktnog pristupa cijelom disku.

## Prijava na desktopu

1. Desktop pokreće prijavu u sistemskom pregledniku s zasebnim javnim OAuth klijentom, Authorization Code tokom, PKCE S256 i jednokratnim stanjem [6].
2. Autorizacijski server prijavljuje korisnika ili vodi eksplicitnu registraciju. Browser callback je registrirani povratni URL. Za desktop koristiti podržani loopback povrat na 127.0.0.1 sa slučajnim portom i kratkim trajanjem, uz provjeru izvora odgovora.
3. Glavni proces provjerava stanje i issuer, razmjenjuje kod i zatvara lokalni listener. Aplikacija ne isporučuje privatni client secret.
4. Pristupni token držati kratko u memoriji. Token za obnovu spremiti kroz siguran OS mehanizam. Ako Linux nema odgovarajuću sigurnu pohranu, uključujući slučaj basic_text, zahtijevati novu prijavu nakon zatvaranja [4].
5. Kod odjave zaustaviti sinhronizaciju, opozvati sesiju prema mogućnostima provajdera i odvojiti lokalne podatke po računu. Nikada automatski prenijeti nacrt između računa.

## Pakovanje i podrška

| Sistem | Prvi cilj distribucije | Obavezna provjera |
|---|---|---|
| macOS | Odvojeni arm64 i x64 buildovi ili provjeren universal paket. DMG za preuzimanje. | Developer ID potpis, notarizacija i provjera na čistom računaru [3]. Provjeriti Retina, Cmd prečice i instalaciju nove verzije. |
| Windows | Potpisani x64 instalacijski paket. ARM64 dodati nakon testiranja zavisnosti. | Testirati bez administratorskih prava gdje je instalacija po korisniku, skalu 125/150%, Unicode putanje, antivirusnu provjeru i nadogradnju. |
| Linux | Početi s x64 DEB paketom za odabrani Ubuntu LTS, potom RPM ili Flatpak prema potražnji. | X11 i Wayland, dijalozi za fajlove, dostupnost keyringa, potpisi repozitorija. Navesti podržane distribucije po verziji. |

Natpis „Linux” mora voditi na listu testiranih distribucija. Formate i minimalne OS verzije zaključati tek uz odabranu Electron verziju i CI matricu. Za macOS i Windows izabrati kompatibilan format ažuriranja. Za Linux koristiti sistemski repozitorij paketa jer ugrađeni Electron autoUpdater nema Linux podršku [7].

## Rad bez mreže i oporavak

Otvaranje ranije autorizovanog lokalnog projekta dozvoliti prema lokalnoj politici zaključavanja. Prvu prijavu, uključivanje sinhronizacije, promjenu dozvola i udaljene alate zahtijevati online. Mobilni preglednik dobija isti web editor prilagođen dodiru.

Nakon izmjene zabilježiti naredbu u SQLite transakciju i lokalni red za sinhronizaciju. Nakon rušenja ponuditi oporavak. Kod nedostatka prostora prijaviti grešku i ponuditi spremanje na drugu lokaciju. Pri pisanju koristiti privremeni fajl i provjeru prije zamjene. Nikada ne zamijeniti zadnju čitljivu kopiju djelimičnim arhivom.

Prije nadogradnje baze stvoriti testiranu sigurnosnu kopiju. U slučaju neuspjele migracije onemogućiti novo pisanje i ponuditi čitanje stare kopije. Potpisani paket prvo puštati internim korisnicima, zatim maloj grupi i tek potom svima. Na desktop kanalima testirati i nadogradnju s prethodne verzije, a ne samo čistu instalaciju.
