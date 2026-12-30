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
| `SUPABASE_URL` | `https://YOUR_PROJECT.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (anon) key |
| `DATABASE_URL` | PostgreSQL connection string (Coolify **framekit-postgres** internal URL). Optional locally; in production enables accounts, sessions, `app_settings`, and server-side projects. |

Production auth uses **Supabase Auth OTP** (`start.py` → `/auth/v1/otp`). See [AUTH.md](../../AUTH.md).

### PostgreSQL on Coolify

Create (or use) a **standalone PostgreSQL** resource in the FrameKit project on the same APPS destination as the web app. Set `DATABASE_URL` on the application from the database’s **internal** connection string. On first boot, `start.py` applies `infra/coolify/schema.sql`.

**HTTP APIs (when `DATABASE_URL` is set):**

- `GET /api/site-config` — public copy (e.g. `landing_tagline`, `support_email`)
- `GET|PATCH /api/me` — profile (`display_name`, `locale`, `preferences`) after sign-in
- `GET|POST /api/projects`, `GET /api/projects/{id}` — server-side project metadata/JSON (Studio still uses IndexedDB until wired)

Supabase remains the identity provider; Postgres stores FrameKit accounts (hashed id), sessions, and product data.

## Resend (email codes)

Resend is **not** read by `start.py` directly. Configure **Supabase → Authentication → SMTP**:

- Host: `smtp.resend.com`
- Port: `465` or `587`
- Username: `resend`
- Password: your Resend API key (paste in Supabase only, or Coolify if you inject via sidecar — prefer Supabase UI)

In the Supabase **Magic Link / OTP** email template, include `{{ .Token }}` for the six-digit code.

Also in Supabase:

- **Site URL**: `https://framekit.us`
- **Redirect URLs**: `https://framekit.us/account/callback`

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