# 06 · ChatGPT i MCP nakon registracije

## Nezaobilazno pravilo

**Neregistrovana osoba ne može koristiti nijedan FrameKit alat.** Poznavanje URL-a, instaliranje dodatka u ChatGPT-u, registracija OAuth klijenta i posjedovanje FrameKit računa su različite stvari. Otkrivanje javnih OAuth metapodataka ne daje pravo na sadržaj. Prvi poslovni poziv zahtijeva važeću prijavu, potvrđen aktivan račun, odobrenu vezu i odgovarajuće pravo.

ChatGPT je MCP klijent. FrameKit izlaže udaljeni MCP server putem Streamable HTTP na `https://mcp.framekit.example/mcp`. Domen je primjer. Produkcija mora imati stvarni javni HTTPS endpoint. Desktop i web ne moraju biti otvoreni. Server radi samo nad projektima koji postoje na serveru. Za testiranje privatnog okruženja mogu se koristiti podržane opcije tunela [8, 9].

## Tok za korisnika

1. Otvori FrameKit → Create account. Izaberi Google ili potvrđenu e-poštu. Ako se registracija desi tokom povezivanja, završi je i vrati se na ekran pristanka. Ne dodjeljuj pristup samim kreiranjem računa.
2. Odaberi projekat, uključi sinhronizaciju i sačekaj potvrdu zadnje revizije. U Settings → Connections vidi koje projekte možeš dijeliti.
3. U ChatGPT-u otvori dostupnu FrameKit integraciju ili testnu vezu koju je pripremio administrator. Izaberi Connect. Ako nemaš račun, FrameKit nudi prijavu ili registraciju. Bez potvrde nema koda za pristup.
4. Na vlastitoj FrameKit domeni provjeri prijavljeni račun i naziv klijenta. Označi projekte i dozvole. Početno nijedan projekat nije označen. Za pregled traži se samo čitanje, a za prijedloge dodatna dozvola.
5. Nakon odobrenja vrati se u ChatGPT. U novom razgovoru odaberi FrameKit. Probaj zahtjev „Prikaži projekte koje sam podijelio i izdvoji onaj za putovanja.”
6. Zatraži kraće naslove. FrameKit vraća link na prijedlog i prikazuje staru i novu vrijednost. U Studiju odaberi Prihvati ili Odbij. Potvrda u chatu sama ne mijenja originalni dizajn.
7. U Settings → Connections ukloni projekat ili odaberi Disconnect. Sljedeći poziv mora biti odbijen i prije isteka prethodno izdanog tokena. Opoziv ne povlači podatke koji su već prikazani u razgovoru.

Ovo je projektovani tok. U v19 korisnik danas može isprobati samo lokalni planer i simulaciju dozvola. Povezivanje stvarnog servisa zahtijeva isporučen backend, konfigurisan identitet i pristup odgovarajućoj funkciji unutar ChatGPT računa ili radnog prostora.

## Ugovor identiteta

| Komponenta | Predložena adresa ili postavka |
|---|---|
| Web aplikacija | https://app.framekit.example |
| REST API | https://api.framekit.example/v1 |
| Kanonski MCP resurs i očekivani audience | https://mcp.framekit.example/mcp |
| Zaštićeni resurs, RFC 9728 | https://mcp.framekit.example/.well-known/oauth-protected-resource/mcp |
| OAuth issuer | https://auth.framekit.example |
| OAuth discovery | https://auth.framekit.example/.well-known/oauth-authorization-server |
| Početne dozvole | projects.read i proposals.write |

Objavi i kompatibilnu korijensku adresu metapodataka ako je potrebna klijentu. Obje moraju opisati isti resurs. JSON primjer je u examples/protected-resource.json. Authorization server objavljuje stvarne authorize i token adrese, podržane metode prijave klijenta, PKCE, scopes i, za potpisane JWT tokene, JWKS adresu. Nemoj oglasiti opcije koje klijent nema pravo koristiti. OIDC scopes koje oglašavaš uskladi s konfiguracijom klijenta [8].

**Izbor provajdera je tehnički uslov prve faze.** Prvo ispitati postojeći identitet iz v19. Odobriti samo konfiguraciju koja podržava stvarni ChatGPT tok, PKCE S256, resource indikatore, pravilan audience, granularne dozvole, opoziv i identifikaciju konkretne dodjele. Ako stari sistem nudi samo prijavu, upotrijebiti upravljani OAuth server koji prolazi testove i povezati identitet kroz provjerenu federaciju ili kontrolisanu migraciju. Ne graditi vlastitu implementaciju OAuth protokola. Ne spajati naloge na osnovu same adrese e-pošte.

## Redoslijed za razvojni tim

1. Za prvi pilot koristiti prethodno konfigurisanog OAuth klijenta ako odabrani način povezivanja to podržava. CIMD ili dinamičku registraciju klijenta uključiti kada su potrebni i testirani. Registracija klijenta nikada ne kreira korisnički račun.
2. Zaštićeni MCP zahtjev bez vjerodajnica dobija HTTP 401 i zaglavlje iz primjera. Server može izložiti minimalni opis protokola i statičke sheme kada je to potrebno za povezivanje. Nikad ne vraćati listu korisničkih projekata ili sadržaj bez autorizacije. Provjeriti discovery i inicijalizaciju sa stvarnim klijentom.
3. Koristiti Authorization Code + PKCE S256. Tačnu povratnu adresu iz postavki konkretnog ChatGPT klijenta dodati na listu dozvoljenih adresa. Ne upisivati univerzalni callback napamet. Provjeriti podršku za issuer identifikaciju i povratni iss prema postavkama provajdera [8].
4. Tokom autorizacije i razmjene koda prenijeti isti resource. Nakon prijave provjeriti potvrđen identitet i status računa. Pristanak veže račun, OAuth klijenta, zasebnu dodjelu, odabrane projekte i opseg prava.
5. Razmjena vraća access token za MCP resurs. API token za desktop, ID token ili web kolačić ne vrijede za /mcp. Refresh tokene obrađuju klijent i autorizacijski server. MCP server ih ne prima.
6. Za JWT koristiti održavanu biblioteku i ključeve pouzdanog issuera. Provjeriti potpis, dozvoljene algoritme, issuer, audience, rok, početak važenja, subject, client i scopes. Za opaque tokene koristiti provjeru kod autorizacijskog servera. Identifikator dodjele mora biti dobijen iz pouzdanog claim-a ili introspekcije. Kad taj podatak nije dostupan, blokirati izdanje dok se ne riješi vezivanje i opoziv.
7. Za svaku radnju provjeriti aktivnu dodjelu na serveru. Učitati projekat samo ako je korisnik vlasnik i ako je projekat na odobrenoj listi. Ponoviti provjeru unutar transakcije prije upisa. Ako servis za provjeru prava nije dostupan, privatna radnja se odgađa.
8. Ne prosljeđivati dolazni access token drugom API-ju. Adapter poziva zajednički servis s internim kontekstom identiteta. Poruke o grešci ne sadrže tokene ni identifikatore tuđih projekata.

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer resource_metadata="https://mcp.framekit.example/.well-known/oauth-protected-resource/mcp", scope="projects.read"
Cache-Control: no-store
```

Ako autentikacija nedostaje prilikom poziva alata kroz OpenAI host, uskladiti izazov s OpenAI pravilima za greške alata i `_meta["mcp/www_authenticate"]`. Označiti alate odgovarajućim OAuth securitySchemes. Ne nuditi noauth kao rezervni pristup. Anotacije samo opisuju ponašanje, dok prava provodi server [8, 10, 11].

## Alati prvog izdanja

| Alat | Dozvola | Rezultat |
|---|---|---|
| list_projects | projects.read | Najviše 20 dozvoljenih projekata po stranici, id, naziv i revizija. Prazan rezultat je dozvoljen. |
| get_storyboard | projects.read | Do 30 ekrana po stranici za konkretnu trgovinu i jezik. Vraća ID, naslov, podnaslov i redoslijed. Bez originalnih slika. |
| propose_headlines | projects.read i proposals.write | Sprema odvojeni prijedlog za 1–5 naslova na odabranoj reviziji. Ne mijenja projekat. |
| get_proposal | projects.read | Status i razlike za isti račun, istu vezu i još uvijek dozvoljeni projekat. |

U spec/mcp-tools.json su predloženi deskriptori za tools/list. U examples/mcp.json je ilustracija tools/call nakon uspješne inicijalizacije. Konkretno protokolsko pregovaranje vodi SDK. Poziv alata nije REST ruta po nazivu funkcije. Privatni odgovor se ne kešira javno. Ne izlagati proizvoljno čitanje putanja, učitavanje vanjskih URL-ova, ispis svih resursa, naplatu, objavljivanje ili brisanje.

## Primjer odobrenja i greške

Korisnik je podijelio projekat Riva, reviziju 17, s pravom predlaganja. Prijedlog mijenja naslov ekrana sc_1 iz „Find a cove” u „Sail around Milos”. Server čuva prijedlog pr_01. U Studiju korisnik može prihvatiti prijedlog samo ako je još uvijek na reviziji 17. Prihvat kreira reviziju 18. Ponovljeni zahtjev s istim requestId i sadržajem vraća prethodni rezultat, bez druge kopije. Različit sadržaj s istim ID-om je greška.

| Situacija | Očekivanje |
|---|---|
| Nema tokena ili pogrešan audience | 401 i odgovarajući OAuth izazov. |
| Token vrijedi ali nedostaje scope | 403 insufficient_scope na resursnoj granici ili odgovarajući izazov alata. Zatražiti ciljanu saglasnost. |
| Izmišljeni ili tuđi ID | Isti odgovor RESOURCE_NOT_FOUND. Ne otkrivati postoji li projekat. |
| Promijenjena revizija | REVISION_CONFLICT. Ponovo učitati storyboard. |
| Opozvan pristup projektu | Rezultat nije dostupan ni kroz raniji ID prijedloga ili idempotentni replay. |
| Nevažeća shema | Odbiti parametre prije poslovne radnje. MCP protokolske greške odvojiti od poslovnih grešaka s isError. |

## Kako testirati u ChatGPT-u

Na stagingu koristiti izmišljene projekte i dva računa. Provjeriti MCP Inspectorom inicijalizaciju, spisak alata, autorizaciju i pokušaj poziva bez dozvole. Zatim u podržanom ChatGPT sučelju za Plugins odabrati dodavanje vlastitog MCP servera, unijeti adresu s /mcp i podesiti OAuth. Provjeriti callback u postavkama klijenta. Pregledati otkrivene alate i instalirati testnu integraciju. U novom razgovoru izabrati je preko @. Tačan naziv opcije i dostupnost zavise od klijenta i pravila radnog prostora [9].

Prvo odobriti samo Rivu i čitanje. Tražiti projekat koji pripada drugom računu i provjeriti da se ništa ne otkriva. Potom dodati dozvolu prijedloga, sačuvati jedan prijedlog i potvrditi ga u Studiju. Opozvati vezu i ponoviti isti poziv. Sačuvati sanitizovan rezultat u izvještaju. Za širu javnu distribuciju provjeriti aktuelna pravila objave, podatke o privatnosti i OAuth konfiguraciju. ZIP ove dokumentacije nije paket za predaju u katalog.
