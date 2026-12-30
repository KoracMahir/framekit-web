# 05 · Podaci, migracija i sinhronizacija

## Izvor istine

Lokalni projekat ima samo lokalnu kopiju. Kod uključene sinhronizacije server čuva potvrđenu historiju, a uređaj zadnje potvrđeno stanje i nepotvrđene operacije. Projekt postaje vidljiv ChatGPT-u tek uz dodatnu dozvolu vezanu za konkretnu vezu. Sinhronizacija i davanje MCP dozvole su dvije odvojene odluke.

| Tabela | Ključna polja | Pravilo |
|---|---|---|
| accounts | id, issuer, subject, status, verified_at, deleted_at | Jedinstveni par issuer + subject. Adresa e-pošte se može mijenjati. |
| projects | id, owner_id, title, head_revision, archived_at | U prvoj verziji jedan vlasnik. Arhivirani projekat nestaje iz MCP prikaza. |
| revisions | project_id, number, parent, schema_version, renderer_version, document, actor_id | Jedinstveni broj u projektu. Stara revizija je nepromjenjiva. |
| assets i revision_assets | id, owner_id, object_key, mime, bytes, width, height, status | Veza provjerava pripadnost projektu. Brisanje tek nakon provjere svih referenci. |
| connections | id, account_id, oauth_client_id, grant_ref, scopes, revoked_at | Jedna dodjela ima provjerljiv identitet. Ne pohranjivati sirove pristupne tokene u ovoj tabeli. |
| connection_projects | connection_id, project_id, allow_read, allow_propose | Samo vlasnik može dodati svoj projekat. Izostanak reda znači zabranu. |
| proposals | id, connection_id, project_id, base_revision, edits, state, expires_at | Prijedlog ostaje odvojen od objavljene revizije. |
| export_jobs | id, project_id, revision, request, state, lease_until, attempts, result_key | Radnik dobija samo resurse te revizije. |
| operations | principal, operation, request_id, fingerprint, result_ref, expires_at | Jedinstvena kombinacija prva tri polja. Isti ID s drugim sadržajem je sukob. |
| audit_events | id, actor_id, connection_id, action, result, resource_id, created_at, trace_id | Bez punog prompta, tokena, naslova ili privatnih URL-ova. |
| entitlements | account_id, feature, source, valid_until | Server određuje prava. Lokalna oznaka Pro demo ne daje produkcijska prava. |

Baza treba vanjske ključeve i indekse za vlasnika, zadnju reviziju, aktivne dozvole i čekajuće poslove. U PostgreSQL-u uključiti Row Level Security gdje klijent ili servis pristupa korisničkim redovima. Izvršna uloga nema BYPASSRLS niti vlasništvo nad tabelama. Politike provjeravaju i čitanje i novi sadržaj pri upisu. Administratorske poslove izolovati [12].

## Ugovor projekta

Primjer u examples/project.json validira se prema spec/project.schema.json. To je minimalni budući format za dogovor timova. Prije migracije proširiti ga punim slojevima, efektima, uređajima, tipografijom i lokalizacijama iz stvarnih v19 dokumenata. Originalni v19 JSON zadržati uz kopiju dok poređenje ne prođe. Minimalni primjer se ne uvozi direktno u v19.

Projektni arhiv sadrži manifest verzije, JSON scene, mapu resursa s veličinama i kontrolnim vrijednostima te slike. Fontove uključiti samo kada licenca dopušta prijenos. Nedostupnu licencu prijaviti prije izvoza. Odbiti apsolutne putanje i izlazak iz radnog foldera te ograničiti broj datoteka, veličinu nakon raspakivanja i broj piksela.

## Prva migracija s v19

1. Na staroj adresi i u starom profilu ponuditi izvoz. Preglednik na drugoj domeni ne vidi automatski staru IndexedDB bazu.
2. Napraviti kopiju i probnu konverziju. Prebrojati setove, slike, jezike, varijante i posebne fontove. Ne odbacivati nepoznata polja.
3. Usporediti najmanje naslovnicu, najduži prevod, tablet, rotirani telefon i sve tri vrste Free pozadina. Ako ima razlike, otvoriti kopiju za pregled.
4. Korisnik bira ostaje li projekat lokalno. Za prijenos rezervisati ID, poslati slike u privatnu pohranu pa potvrditi manifest tek nakon provjere svih resursa.
5. Otvoriti na drugom uređaju, ponoviti izvoz i uporediti. Tek tada označiti migraciju uspješnom. Izvorni projekat ne brisati automatski.

## Primjer sukoba

Web i desktop počinju na reviziji 17. Web mijenja prvi naslov i zapisuje reviziju 18. Desktop s bazom 17 pokušava spremiti drugi naslov. Server vraća 409 i trenutnu reviziju 18. Klijent preuzima izmjene. Ako su ID ekrana i promijenjeno polje različiti, može ponuditi spajanje, prikazati razlike i poslati novu operaciju s bazom 18. Ako oba mijenjaju isti naslov, prikazuje obje vrijednosti i nudi kopiju. Brisanje i paralelno uređivanje uvijek traže odluku.

Prijedlog ChatGPT-a nastao na reviziji 17 ne primjenjuje se automatski na 18. Umjesto toga dobija status zastarjelog prijedloga. Korisnik pregleda novu verziju i može zatražiti novu preporuku. Isti zahtjev nakon prekida mreže vraća već nastali rezultat ako prava još vrijede.
