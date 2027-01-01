# FrameKit MCP

**Pro required:** FrameKit MCP is part of **Pro at [$9 / month](https://framekit.us/guides/pricing.html)** (or $84 / year). Sign in, subscribe, then create a token under **Studio → Settings → MCP**. Without Pro, `account_status` and screenshot tools return `PAYMENT_REQUIRED` with a checkout link.

## Endpoints

| Surface | URL |
|--------|-----|
| **Hosted MCP (production)** | `POST https://framekit.us/mcp` with `Authorization: Bearer fk_mcp_…` |
| **Local dev** | `POST http://127.0.0.1:8080/mcp` (same token flow after `python3 start.py --local`) |
| **Stdio helper (optional)** | `mcp/stdio_server.py` on a Mac that runs simulators — reads capture plans from hosted MCP, runs `simctl` / `adb`, uploads, composes |

Human-oriented setup, visual catalog, and template index: **[guides/mcp.html](../guides/mcp.html)**.

## Flow for coding bots

1. **`list_studio_options`** — always call first. This JSON catalog is authoritative when fields differ from static docs.
2. **`start_store_set`** — screen names or `pick_best`, optional `platforms`, **`design`**, **`headlines`**, **`subtitles`**.
3. Navigate the app; **`upload_screenshot`** per `plan_id` / `step_id`.
4. **`compose_store_set`** — finished store PNGs, **`project_url`**, **`review_url`**, `approval_id`.
5. Ask the user to approve; **`approve_store_set`** (App Store Connect only when ASC MCP is connected).

## `design` keys (summary)

Passed on `start_store_set` and/or `compose_store_set` (see `list_studio_options` for enums and ids):

- **`style_id` 22–49** — full Studio art direction (palette, font, default composition, background art).
- **`theme_id` 0–21** — palette / collection only (lighter than a full `style_id`).
- **`frame`**, **`effect`**, **`fit`**, **`layout`**, **`composition`**, **`angle`** (−24…24), **`font`**, **`landscape`**
- **Brand hex:** `color`, `accent`, `highlight`, `fg`

**Headlines / subtitles:** parallel arrays on `start_store_set` or `compose_store_set`, one string per screen (max 4), same order as captures.

**Studio reference templates 50–99** (hub “Varijante” directions) share the same renderer ids as Studio; when `list_studio_options` exposes them, set `design.style_id` (or `theme_id`) to that id.

## URLs after compose

- **`project_url`** — `{origin}/studio/index.html?server_project={project_id}` — open every screen in the full editor (locale, surfaces, scenes, per-screen tweaks).
- **`review_url`** — `{origin}/studio/set.html?id={set_id}` — gallery of finished PNGs for download.

## Cursor / Claude stdio config

```json
{
  "mcpServers": {
    "framekit": {
      "command": "python3",
      "args": ["/absolute/path/to/FrameKit/mcp/stdio_server.py"],
      "env": {
        "FRAMEKIT_ORIGIN": "https://framekit.us",
        "FRAMEKIT_TOKEN": "fk_mcp_…"
      }
    }
  }
}
```

Then ask the bot to capture iPhone, iPad, Android phone, and tablet screens and compose store images. Review on https://framekit.us.

Developer notes: **[docs/06-mcp.md](../docs/06-mcp.md)**.