# FrameKit MCP

Local stdio server for Cursor, Claude Code, and other coding bots.

1. Subscribe to FrameKit Pro ($9 / month).
2. Open Studio → Settings → Create MCP token.
3. Add this server to the bot:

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

Then ask the bot to capture iPhone, iPad, Android phone and tablet screens, pick the key shots, and make store screenshots. Finished images come back in chat. Review them on https://framekit.us.

Remote clients can call `https://framekit.us/mcp` with `Authorization: Bearer fk_mcp_…`.
