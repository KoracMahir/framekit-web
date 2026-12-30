# Creem billing (FrameKit Pro)

Production billing uses [Creem](https://creem.io) for subscriptions, PostgreSQL for entitlements, and Resend for lifecycle email (`active-*` template after `subscription.paid`).

## FrameKit store (test mode via Creem MCP)

| Plan | Product id |
|------|------------|
| Pro monthly ($9) | `prod_2tL60fxadUs7DssnZ7EURZ` |
| Pro yearly ($84) | `prod_zkWuDZu9mbtcXYXR1oYGR` |

Webhook endpoint (test): `wh_test_6jRItm3D9sm7q3ZV4xpZ15` → `https://framekit.us` (delivery path: `/api/webhooks/creem` or `/webhooks/creem`).

## 1. Products in Creem

Create two **recurring** products (test mode first):

| Plan | Suggested price | Env variable |
|------|-----------------|--------------|
| Pro monthly | $9 / month | `CREEM_PRODUCT_MONTHLY` = `prod_…` |
| Pro yearly | $84 / year | `CREEM_PRODUCT_YEARLY` = `prod_…` |

Copy each **product id** from the Creem dashboard.

## 2. Coolify environment (secrets)

| Variable | Notes |
|----------|--------|
| `CREEM_API_KEY` | Developers → API keys (server only) |
| `CREEM_WEBHOOK_SECRET` | From the webhook you create below |
| `CREEM_PRODUCT_MONTHLY` | Monthly product id |
| `CREEM_PRODUCT_YEARLY` | Yearly product id |

Optional: `CREEM_API_BASE`. Defaults to `https://test-api.creem.io/v1` when `CREEM_API_KEY` starts with `creem_test_`, otherwise `https://api.creem.io/v1`.

**Dashboard:** webhooks and test API keys appear only with **Test mode** enabled (toggle at the **bottom of the left sidebar**). Then **Developers → Webhooks**. Live mode uses a separate, empty webhook list.

## 3. Webhook

Register in Creem → **Developers → Webhooks**:

- **URL:** `https://framekit.us/api/webhooks/creem`
- **Events:** at minimum `subscription.paid`, `subscription.active`, `subscription.canceled`, `subscription.expired`, `subscription.unpaid`
- Copy the **signing secret** into `CREEM_WEBHOOK_SECRET`

Checkout metadata includes `account_id` (FrameKit user id) so access maps to the signed-in account even if the payer email differs.

## 4. App behaviour

- `POST /api/billing/checkout` (session required) → `{ "checkout_url" }` → redirect customer to Creem
- `GET /api/billing/status` → `{ plan, pro, active, current_period_end?, billing_ready }`
- `/account/session` includes `billing: { ready, pro, plan }` for Studio UI
- Webhook updates `billing_entitlements` and sends the localized **active** email on `subscription.paid`

## 5. Verify

1. Sign in on production.
2. Studio → **Try Pro** → **Subscribe** (monthly or yearly).
3. Complete Creem test checkout.
4. Return to Studio (`?billing=success`); Pro ZIP/export should work without the demo flag.
5. Studio → Settings → Create MCP token. `POST /mcp` without Pro must fail the paid tools.
6. Cancel in Creem test dashboard → webhook should revoke Pro and MCP.

Local `python3 start.py --local` does not call Creem; use production or ngrok + webhook CLI for integration tests.