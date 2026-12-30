# Prikazi i izvorni fajlovi

| Ekran | Pravila | Izvor | Selektor |
|---|---|---|---|
| [Hero & gallery](landing/index.html) | [Komponenta](system/landing-index.html) | [app.js](landing/app.js) | `.fan .tile` |
| [Interactive Studio](landing/studio.html) | [Komponenta](system/landing-studio.html) | [app.js](landing/app.js) | `.lab .bench` |
| [Store demo](landing/store.html) | [Komponenta](system/landing-store.html) | [app.js](landing/app.js) | `.inside .strip` |
| [AI conversation](landing/ai.html) | [Komponenta](system/landing-ai.html) | [app.js](landing/app.js) | `.chat .film` |
| [MCP permissions](landing/connect.html) | [Komponenta](system/landing-connect.html) | [app.js](landing/app.js) | `.grant` |
| [Showcase](landing/examples.html) | [Komponenta](system/landing-examples.html) | [app.js](landing/app.js) | `.stories` |
| [Platforms](landing/apps.html) | [Komponenta](system/landing-apps.html) | [style.css](landing/style.css) | `.platformBand` |
| [Plan cards](landing/pricing.html) | [Komponenta](system/landing-pricing.html) | [app.js](landing/app.js) | `.prices` |
| [Share reward](landing/sharing.html) | [Komponenta](system/landing-sharing.html) | [app.js](landing/app.js) | `.perk` |
| [Email & Google SSO](account/index.html) | [Postavljanje](AUTH.md) | [login.js](account/login.js) i [server](start.py) | `#methods` |
| [Admin sign-in](admin/index.html) | [AUTH.md](AUTH.md) | [admin.js](admin/admin.js) i [start.py](start.py) | `#login` |
| [Admin dashboard](admin/dashboard.html) | — | [admin.js](admin/admin.js) | `#stats` |
| [Disclosure & footer](landing/faq.html) | [Komponenta](system/landing-faq.html) | [style.css](landing/style.css) | `details` |
| [Canvas & navigation](studio/index.html) | [Komponenta](system/studio-index.html) | [app.js](studio/app.js) | `#space #strip` |
| [Project switcher](studio/projects.html) | [Komponenta](system/studio-projects.html) | [interface.js](studio/interface.js) | `dialog` |
| [New project](studio/new.html) | [Komponenta](system/studio-new.html) | [interface.js](studio/interface.js) | `.newSample` |
| [Listing form](studio/listing.html) | [Komponenta](system/studio-listing.html) | [app.js](studio/app.js) | `#name` |
| [Locale picker](studio/locale.html) | [Komponenta](system/studio-locale.html) | [app.js](studio/app.js) | `#locale` |
| [Template gallery](studio/templates.html) | [Komponenta](system/studio-templates.html) | [gallery.js](studio/gallery.js) | `#kits` |
| [Photo scenes](studio/scenes.html) | [Komponenta](system/studio-scenes.html) | [scenes.js](studio/scenes.js) | `#kitFilter` |
| [Background library](studio/background.html) | [Komponenta](system/studio-background.html) | [workshop.js](studio/workshop.js) | `#workBody` |
| [Background controls](studio/adjust.html) | [Komponenta](system/studio-adjust.html) | [surfaces.js](studio/surfaces.js) | `#workBody` |
| [Copy board](studio/copy.html) | [Komponenta](system/studio-copy.html) | [workshop.js](studio/workshop.js) | `#workBody` |
| [Variant comparison](studio/variants.html) | [Komponenta](system/studio-variants.html) | [workshop.js](studio/workshop.js) | `.variantRow` |
| [Composition](studio/layout.html) | [Komponenta](system/studio-layout.html) | [canvas-tools.js](studio/canvas-tools.js) | `#panel` |
| [Text toolbar](studio/type.html) | [Komponenta](system/studio-type.html) | [canvas-tools.js](studio/canvas-tools.js) | `#panel` |
| [Badge tools](studio/badge.html) | [Komponenta](system/studio-badge.html) | [canvas-tools.js](studio/canvas-tools.js) | `#panel` |
| [Device controls](studio/device.html) | [Komponenta](system/studio-device.html) | [geometry.js](studio/geometry.js) | `#panel` |
| [Screen actions](studio/actions.html) | [Komponenta](system/studio-actions.html) | [app.js](studio/app.js) | `.meta` |
| [Set overview](studio/overview.html) | [Komponenta](system/studio-overview.html) | [interface.js](studio/interface.js) | `.overviewGrid` |
| [Inspect screen](studio/inspect.html) | [Komponenta](system/studio-inspect.html) | [interface.js](studio/interface.js) | `.inspector` |
| [Store simulation](studio/preview.html) | [Komponenta](system/studio-preview.html) | [app.js](studio/app.js) | `.store-preview` |
| [Export dialog](studio/export.html) | [Komponenta](system/studio-export.html) | [app.js](studio/app.js) | `#scope` |
| [Project settings](studio/settings.html) | [Komponenta](system/studio-settings.html) | [app.js](studio/app.js) | `#pn` |
| [Keyboard shortcuts](studio/shortcuts.html) | [Komponenta](system/studio-shortcuts.html) | [interface.js](studio/interface.js) | `dialog` |
| [Focus mode](studio/focus.html) | [Komponenta](system/studio-focus.html) | [interface.css](studio/interface.css) | `.focusMode` |

## Novi prikazi
- [Komponente](system/lab.html) i [lokalni test](qa.html)
- Studio → Tools ili Ctrl/Cmd + K → Brand kit, Versions, Review notes, My sets, Translations i Compare. Zajednički izvor je studio/finish.js.
- Landing → Continue with design, AI i dozvole u landing/flow.js.

## V3

- [Uređivanje](studio/index.html) i [canvas](studio/index.html?atlas=1) koriste isti projekat. [Primjer s četiri dizajna](studio/index.html?demo=atlas) kreira posebni demo pri prvom otvaranju.
- studio/board.js upravlja pogledima i odabirom. studio/visual.js koristi zajednički renderer za vizuelne probe. studio/atlas.css sadrži pravila za ta dva prikaza. Završni start() ostaje u board.js.
- landing/atlas.js i landing/atlas.css nadograđuju demo i vizuelne prikaze paketa. V3.md sadrži pregled pojedinačnih stavki.

## V5

[Provjere i pretraga zadataka](v5-review.html) · [Pregled izmjena](V5.md) · [Studio](studio/v5.js) · [Landing](landing/v5.js) · [Zajedničke kontrole](assets/picks.js)

## v13

- [Katalog](hub.html) koristi assets/pages.json, assets/directions.js i assets/hub.js. Pretraga se pamti u URL-u kroz q i group.
- [Varijante](hub.html?group=Varijante#title) otvaraju Studio kroz parametre template, edition i style ili directions i ref.
- [Probna prijava](system/signin.html) koristi izgled iz account/index.html i zaseban assets/signin-demo.js bez poziva na servis. Obnavlja je sync-pages.py.
- Server prihvata GET i HEAD za /account/session, GET za /account/callback i POST za /account/send, /account/verify, /account/google i /account/logout. Lokalni Google vraća 503. Izvor i JSON format se provjeravaju za POST. Greške u kodu ili adresi vraćaju JSON s poljem error.

## Javne stranice v19

Glavna navigacija i footer vode na Templates, Examples i Guides. Landing dodatno povezuje kolekcije s predlošcima, galeriju s primjerima i sekciju Before you publish s alatima. Zajednički dizajn koristi guides/library.css i vodič [Landing](system/landing-index.html).

| Stranica | Primarni put posjetioca | Selektor |
|---|---|---|
| [Templates](guides/screenshot-templates.html) | Izbor kategorije i otvaranje seta | .template |
| [Examples](guides/screenshot-examples.html) | Poređenje redoslijeda ekrana | .series |
| [Guides](guides/index.html) | Alati i analize | .tiles |
| [Travel](guides/travel-app-screenshots.html) | Od destinacije do plana puta | .story |
| [Recipes](guides/recipe-app-screenshots.html) | Od jela do liste namirnica | .story |
| [Sneakers](guides/sneaker-app-screenshots.html) | Od modela do najave izlaska | .story |
| [Headlines](guides/screenshot-headlines.html) | Nacrt naslova u sessionStorage i odabrani ekran | #copy |
| [Localization](guides/screenshot-localization.html) | Poređenje tri dužine naslova | .tiles |
| [Checklist](guides/screenshot-checklist.html) | Deset lokalnih provjera | .checks |
| [Budget](guides/budget-app-screenshots.html) | Tally · Pregled iznosa, limita i štednje | .ledger |
| [Sleep](guides/sleep-app-screenshots.html) | Luma · San i večernje rutine | .night |
| [Running](guides/running-app-screenshots.html) | Stride · Ruta i tempo | .race |
| [FrameKit AI](guides/framekit-ai.html) | 18 kombinacija nacrta i prijenos pet naslova | #draft |
| [Pricing](guides/pricing.html) | Mjesečne i godišnje cijene, Free kolekcije, procjena broja slika | #plans, #starters, #compare |
| [FAQ](guides/faq.html) | Pretraga po temi i tekstu, link na odgovor | #question, .answers |
| [MCP](guides/mcp.html) | Povezivanje coding bota, Pro naplata, store screenshoti | main |
| [MCP set](studio/set.html) | Pregled gotovih MCP store slika | #setGrid |
