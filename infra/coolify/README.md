# FrameKit on Coolify (production v19)

Deploy the **Python** app (`start.py` via gunicorn), not the Phase 1 Vite/OIDC stack.

## Coolify application

| Setting | Value |
|--------|--------|
| Build pack | Dockerfile |
| Dockerfile location | `infra/coolify/Dockerfile` |
| Base directory | repository root |
| Exposed port | `8000` |
| Domain | `https://framekit.us` (and optional `www`) |

## Required environment variables

Set in Coolify (secrets manager). Do **not** commit values.

| Variable | Example / notes |
|----------|------------------|
| `FRAMEKIT_ORIGIN` | `https://framekit.us` — must match public URL (HTTPS, no trailing slash) |
| `DATABASE_URL` | PostgreSQL connection string (Coolify **framekit-postgres** internal URL). **Required** for production auth + data. |
| `RESEND_API_KEY` | Resend API key (Coolify secret). Required to **send** email sign-in codes. |
| `MAIL_FROM` | e.g. `FrameKit <hello@framekit.us>` (must match Resend-verified domain) |
| `MAIL_TRANSPORT` | Optional: `auto` (default, SMTP then HTTP API), `smtp`, or `http` |
| `FRAMEKIT_ADMIN_EMAIL` | Super-admin login email (optional; when unset, `/admin` is hidden) |
| `FRAMEKIT_ADMIN_PASSWORD_HASH` | PBKDF2 hash from `python3 admin_auth.py` (never commit) |

Production auth is **PostgreSQL + email OTP** (codes in `auth_otp_flows`, sessions in `server_sessions`). No Supabase bill. Google SSO is off in this mode; use email codes.

Optional legacy: `SUPABASE_URL` + `SUPABASE_PUBLISHABLE_KEY` only if you **omit** `DATABASE_URL` (not recommended).

### PostgreSQL on Coolify

Create (or use) a **standalone PostgreSQL** resource in the FrameKit project on the same APPS destination as the web app. Set `DATABASE_URL` on the application from the database’s **internal** connection string. On first boot, `start.py` applies `infra/coolify/schema.sql`.

**HTTP APIs (when `DATABASE_URL` is set):**

- `GET /api/site-config` — public copy (e.g. `landing_tagline`, `support_email`)
- `GET|PATCH /api/me` — profile (`display_name`, `locale`, `preferences`) after sign-in
- `GET|POST /api/projects`, `GET /api/projects/{id}` — server-side project metadata/JSON (Studio still uses IndexedDB until wired)

## Resend (email codes)

Set `RESEND_API_KEY` and `MAIL_FROM` on the Coolify application. Verify `framekit.us` in Resend (DNS records you added on Namecheap).

Sign-in messages use HTML templates in `infra/email/` (language `en` or `bs`, design `studio`, `night`, or `minimal`). The server picks language from the account profile (`user_profiles.locale`), the sign-in request (`locale`), or `Accept-Language`. Design comes from profile `preferences.emailStyle` or Studio `fkMailPrefs` (`email_style` on `/account/send`).

## Creem (Pro subscriptions)

See [CREEM.md](CREEM.md). Set `CREEM_API_KEY`, `CREEM_WEBHOOK_SECRET`, `CREEM_PRODUCT_MONTHLY`, and `CREEM_PRODUCT_YEARLY` on the application. Webhook URL: `https://framekit.us/api/webhooks/creem`. MCP (`POST /mcp`) requires an active Pro entitlement.

## DNS (Namecheap → Coolify server)

Until `framekit.us` resolves, HTTPS will not issue.

1. In Coolify, open the server **public IP**.
2. At Namecheap (or your registrar), add:

| Type | Host | Value |
|------|------|--------|
| `A` | `@` | Coolify server IPv4 |
| `A` or `CNAME` | `www` | same IP or `framekit.us` |

Wait for propagation, then enable SSL in Coolify for the application domain.

## Verify after deploy

- `https://framekit.us/` → designed landing (styled)
- `https://framekit.us/studio/index.html` logged out → redirect to account sign-in
- Send test OTP to your email (Supabase + Resend SMTP)

## What not to enable in production

- Phase 1 `apps/server` (`/dev/token`, auto local session)
- `python3 start.py --local`
- Vite dev proxies on `:5173`