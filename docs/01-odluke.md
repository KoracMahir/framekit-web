# 01 · Odluka za FrameKit

**Jedan repozitorij, jedan editor, dva izdanja.** Web i desktop koriste isti TypeScript model projekta, naredbe za uređivanje i Canvas renderer. Desktop koristi Electron za macOS, Windows i Linux. API i udaljeni MCP koriste zajedničke serverske funkcije. Jedan FrameKit račun vrijedi na svim platformama.

## Šta dobija korisnik

Korisnica u web editoru složi pet prikaza aplikacije za putovanja. Na laptopu se prijavi istim računom, otvori sinhronizovan projekat i sačuva PNG. U ChatGPT-u odobri FrameKitu pristup samo tom projektu i zatraži kraće naslove. Novi tekst vidi kao prijedlog. Tek kada potvrdi razlike u FrameKitu, nastaje nova revizija. Projekti označeni kao lokalni ostaju na uređaju.

## Preporučeni tehnološki izbor

| Sloj | Odluka | Zašto odgovara projektu |
|---|---|---|
| Javni sajt | Statički HTML i CSS, postepeno Astro + TypeScript | Stranice već imaju sadržaj u HTML-u. Zadržati URL-ove i slati JS samo interaktivnim dijelovima. |
| Studio | TypeScript, Vite, React za kontrole, Canvas 2D za dizajn | Zadržava postojeće crtanje. React upravlja panelima i obrascima. Povlačenje na platnu ne zahtijeva ponovno crtanje cijelog interfejsa. |
| Desktop | Electron, Electron Forge, zajednički web paket | Isti Chromium i lokalni fontovi na tri OS-a. Poseban proces upravlja fajlovima, prijavom i ažuriranjima. |
| Server | Node.js u podržanoj LTS grani, TypeScript, Fastify | Jedna implementacija prava, validacije i poslovnih pravila za REST i MCP. |
| MCP | Službeni TypeScript SDK, Streamable HTTP, OAuth 2.1 | ChatGPT dobija udaljeni servis koji radi i kad je desktop zatvoren. |
| Podaci | PostgreSQL, privatna objektna pohrana, IndexedDB na webu i SQLite na desktopu | Baza čuva stanje i revizije, pohrana veće slike, lokalni sloj nesinhronizovane izmjene. |
| Identitet | Jedan OIDC identitet, provjeren OAuth autorizacijski server | Zadržati postojeće prijave ako prođu test integracije. Poseban OAuth klijent za web, desktop i ChatGPT. |
| Izvoz | Lokalni Canvas za brzi rad, izolovan Chromium worker za ponovljiv cloud izvoz | Ista scena i fontovi, stabilna referenca za serijske izvoze. |
| Kvalitet | pnpm workspaces, Vitest, Playwright, testovi na tri OS-a | Jedna izmjena formata projekta automatski prolazi provjere za oba klijenta. |

## Zašto Electron za prvu isporuku

Electron uključuje Chromium i Node.js [1]. FrameKit zavisi od mjerenja slova, prijeloma naslova, maski, gradijenata i izvoza slika. Ujednačena verzija Chromiuma pojednostavljuje kontrolu tih razlika. Trošak su veći instaleri, dodatna memorija i obavezno redovno ažuriranje ugrađenog preglednika. Isti engine ne garantuje identične piksele na svakoj grafičkoj kartici.

| Opcija | Isti editor | Grafičko ponašanje | Održavanje i odluka |
|---|---|---|---|
| Electron + TS | Da | Chromium u aplikaciji | Prvi izbor zbog dosljednog prikaza i jednostavnijeg razvoja. |
| Tauri 2 + TS/Rust | Da | WebView2 na Windowsu, WebKit na macOS-u i Linuxu [5] | Ozbiljna alternativa ako mjerenja pokažu da veličina i memorija imaju prednost. Testirati iste scene prije promjene. |
| Python + PySide6 | Djelimično, osim ako se ugradi web prikaz | Qt ili ugrađeni web engine | Koristan za zasebne alate obrade, ali donosi drugi jezik za desktop i pakovanje ovisnosti. |
| Odvojeni native editori | Malo | Različite implementacije | Više paralelnih timova i veći rizik razlika u izlazu. |

**Python ostaje koristan.** Zadržati postojeće generatore, lokalni server za v19 i testove dok ih novi sistem ne zamijeni. Windows ne zahtijeva zasebnu Python aplikaciju. Ako mali tim već efikasno održava Python backend, može zadržati Python uz iste OpenAPI ugovore. Ne održavati dvije ravnopravne implementacije istog API-ja.

## Granice prve verzije

Predlažem lične projekte, opcionalnu sinhronizaciju, rad bez mreže nakon prve prijave te MCP čitanje i kreiranje prijedloga naslova. Automatsko objavljivanje u trgovinama, udaljeno brisanje, timski rad uživo i vlastiti AI model ostaju van prvog izdanja.

**Pristup nakon registracije.** Aktivan i potvrđen račun je prvi uslov. Korisnik još bira projekte i dozvole. Prijedlog je da povezivanje i osnovni alati budu dostupni svim potvrđenim računima. V19 prikazuje MCP u Pro ponudi. Prije lansiranja uskladiti cjenovnik i serversku provjeru plana. Do odluke nema stvarne naplate.
