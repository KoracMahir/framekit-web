# FrameKit

**App Store & Google Play screenshot studio** — design five-screen store sets, tune headlines and backgrounds on a device canvas, localize, and export PNG or ZIP. This repository ships **FrameKit Studio v19** (Python static server + browser editor) and the **Phase 2 monorepo** scaffold (`apps/*`, `packages/*`) for the next-generation web and desktop clients.

| Surface | URL (local v19) |
|--------|------------------|
| Marketing landing | [http://127.0.0.1:8080/landing/index.html](http://127.0.0.1:8080/landing/index.html) |
| Studio editor | [http://127.0.0.1:8080/studio/index.html](http://127.0.0.1:8080/studio/index.html) |
| Dev catalog (hub) | [http://127.0.0.1:8080/hub.html](http://127.0.0.1:8080/hub.html) |
| Guides & tools | [http://127.0.0.1:8080/guides/index.html](http://127.0.0.1:8080/guides/index.html) |
| Sign-in | [http://127.0.0.1:8080/account/index.html](http://127.0.0.1:8080/account/index.html) |

---

## Screenshots

Captured from a local `python3 start.py --local` session (December 2025).

| Landing — hero & interactive gallery | Studio — sample project (`?sample=1`) |
|:---:|:---:|
| ![Landing hero](docs/screenshots/landing-hero.png) | ![Studio editor](docs/screenshots/studio-editor.png) |

| Dev catalog (`hub.html`) | Guides index | Account sign-in |
|:---:|:---:|:---:|
| ![Hub catalog](docs/screenshots/hub-catalog.png) | ![Guides](docs/screenshots/guides-index.png) | ![Sign in](docs/screenshots/account-sign-in.png) |

---

## What you get in v19

- **Landing** — public marketing page with animated five-screen gallery, embedded demo controls, collections, pricing preview, and FAQ. Scripted ChatGPT demo (no live AI calls).
- **Studio** — full editor: import screenshots, device frames, backgrounds, typography, locales, store preview, PNG/ZIP export. Projects live in **IndexedDB** per signed-in user.
- **Guides** — 15+ generated pages (templates, examples, headlines, localization, checklist, vertical stories, FrameKit AI planner, pricing, FAQ). Built via `make_guides.py`.
- **Auth** — server session required for Studio, Free, and Pro. Email OTP (Supabase in production); **local mode** prints six-digit codes to the terminal only. See [AUTH.md](AUTH.md).
- **MCP** — Pro-only (`$9 / month`). Local stdio server in `mcp/stdio_server.py` for Cursor and other coding bots; remote endpoint `POST /mcp`. Finished sets open at `/studio/set.html`.
- **SEO** — canonical URLs, `robots.txt`, and `sitemap.xml` for landing + guides (see server in `start.py`).

**Pro billing** uses Creem ($9 / month or $84 / year). **MCP** is live for Pro accounts: coding bots and chat clients can capture app screens, compose App Store and Google Play screenshots, and return the images in chat. Setup: [guides/mcp.html](guides/mcp.html). Product roadmap notes live under [docs/](docs/) (see [docs/PRODUCT-DOCS-README.md](docs/PRODUCT-DOCS-README.md)).

---

## Quick start (v19 — recommended)

**Requirements:** Python 3.9+ (no extra packages for local preview).

```sh
# From the repository root
python3 start.py --local
# Windows: py start.py --local
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/). For the full dev catalog, use [http://127.0.0.1:8080/hub.html](http://127.0.0.1:8080/hub.html).

**Local sign-in:** use any test address (e.g. `demo@example.test`). The server prints `LOCAL ONLY email 123456` in the terminal — enter that code on the account page. Google SSO is disabled in `--local`. Do not expose `--local` via tunnel or reverse proxy.

Shortcut for designers:

```sh
python3 open_studio.py   # opens hub in the default browser
```

See [START-HERE.txt](START-HERE.txt) for the packaged ZIP workflow.

---

## Authentication & sessions

| Mode | Command / hosting | Sign-in |
|------|-------------------|--------|
| **Local dev** | `python3 start.py --local` on loopback | Terminal OTP; no real email |
| **Production** | Gunicorn + `FRAMEKIT_ORIGIN`, Supabase env vars | Email OTP + Google via Supabase Auth |

Protected routes redirect to `/account/index.html` and return to `next` after login. Sessions last about one hour; logout clears the FrameKit cookie only. Projects stay in the browser per user id — export JSON before changing host, port, or profile. Full setup: [AUTH.md](AUTH.md).

**Environment variables (production, never commit values):**

- `FRAMEKIT_ORIGIN` — public HTTPS origin, no trailing slash  
- `SUPABASE_URL`  
- `SUPABASE_PUBLISHABLE_KEY`  

---

## Production deploy (Coolify)

Production serves **v19** via `start.py` (Gunicorn), not the Phase 1 Vite dev stack.

| Setting | Value |
|--------|--------|
| Dockerfile | `infra/coolify/Dockerfile` |
| Base directory | repository root |
| Container port | `8000` |
| Public domain | configure in Coolify (e.g. `https://framekit.us`) |
| `DATABASE_URL` | Coolify PostgreSQL (accounts, sessions, public site copy, optional server-side projects) |

Configure SMTP for OTP inside **Supabase** (e.g. Resend as SMTP host — API keys belong in Supabase/Coolify secrets only). Do **not** run `start.py --local`, Phase 1 auto-login, or `:5173` dev proxies in production.

Details: [infra/coolify/README.md](infra/coolify/README.md).

---

## Project structure

```text
FrameKit/
├── landing/          Public marketing pages and demos
├── studio/           Editor shell, canvas, export (v19)
├── account/          Sign-in UI (login.js)
├── guides/           Generated guide pages (+ make_guides.py)
├── system/           Design-system component docs
├── assets/           Shared tokens, hub, pages.json
├── design/           Showcase art and metrics scripts
├── start.py          WSGI app (local + production entry)
├── open_studio.py    Convenience launcher
├── build.py          dist/FrameKit-web.zip
├── apps/
│   ├── site/         Phase 2 marketing (Vite)
│   ├── studio/       Phase 2 studio shell (Vite + React)
│   ├── server/       Phase 2 API / auth tests
│   └── desktop/      Electron Forge app (in development)
├── packages/         domain, renderer, contracts, services, …
├── infra/            Coolify Dockerfile, env examples
└── docs/             Product specs, QA, OpenAPI/MCP examples
```

**Route map:** every screen maps to source files in [ROUTES.md](ROUTES.md). **AI/editor rules:** [AI-RULES.md](AI-RULES.md).

After editing `studio/index.html` or `landing/index.html`, run:

```sh
python3 sync-pages.py
```

After changing guides content:

```sh
python3 make_guides.py
```

---

## Phase 2 monorepo (Node / pnpm)

Optional; targets future web and desktop releases documented in [docs/03-arhitektura.md](docs/03-arhitektura.md) and [docs/04-desktop.md](docs/04-desktop.md).

**Requirements:** Node ≥ 22, pnpm 9.

```sh
pnpm install
pnpm dev:web          # server + studio + site (separate ports, e.g. :5173)
pnpm dev:desktop      # Electron shell
pnpm test:contracts   # schema checks + vitest
pnpm package:desktop  # signed desktop packaging (when configured)
```

Desktop uses Electron with sandboxed renderer, preload bridge, and planned OAuth via system browser — see `apps/desktop/`.

---

## Verification

```sh
python3 verify.py
node test-studio.cjs
node test-canvas.cjs
python3 test_routes.py
```

Browser smoke tests (optional Playwright):

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 smoke.py
python3 smoke.py --all
```

Contract QA from documentation examples:

```sh
python3 docs/qa/check.py
```

---

## Data & privacy notes

- v19 stores projects in **IndexedDB** in the browser; JSON export is available under Studio settings.
- Local `--local` auth stores sessions in memory in a single Python process; restart clears them.
- Do not commit `.env`, `infra/local.env`, or provider API keys. Use `infra/local.env.example` as a template only.

---

## Links

- [AUTH.md](AUTH.md) — Supabase, Google SSO, session boundaries  
- [ROUTES.md](ROUTES.md) — screens and source files  
- [infra/coolify/README.md](infra/coolify/README.md) — Docker production  
- [docs/02-proizvod.md](docs/02-proizvod.md) — product flows  
- [V12.md](V12.md) / [V15.md](V15.md) — prior release notes  

---

**FrameKit Studio v19** · Built by [CodeLoop Studio](https://www.codeloop.ba/)