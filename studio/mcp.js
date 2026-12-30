(() => {
  const box = () => document.querySelector("#mcpBox");
  async function status() {
    const res = await fetch("/api/mcp/status", { cache: "no-store" });
    return res.json();
  }
  function cursorConfig(token, origin) {
    return JSON.stringify(
      {
        mcpServers: {
          framekit: {
            command: "python3",
            args: ["mcp/stdio_server.py"],
            env: {
              FRAMEKIT_ORIGIN: origin,
              FRAMEKIT_TOKEN: token,
            },
          },
        },
      },
      null,
      2,
    );
  }
  async function mount() {
    const root = box();
    if (!root) return;
    root.innerHTML = "<p class=\"small\">Checking MCP access…</p>";
    let data;
    try {
      data = await status();
    } catch {
      root.innerHTML = "<p class=\"small\">MCP status is unavailable. Reload and try again.</p>";
      return;
    }
    if (data.error && !data.pro) {
      root.innerHTML = "<p class=\"small\">Sign in to manage MCP.</p>";
      return;
    }
    if (!data.pro) {
      root.innerHTML =
        "<h3>FrameKit MCP</h3><p>Connect Cursor, Claude, ChatGPT or another coding bot. MCP requires Pro at <b>$9 / month</b>.</p>" +
        '<p class="small">After you subscribe, create a token here and paste it into your bot.</p>' +
        '<button class="primary wide" id="mcpPay" type="button">Subscribe · $9 / month</button>' +
        '<p class="small"><a href="../guides/mcp.html">MCP setup guide</a></p>';
      root.querySelector("#mcpPay").onclick = () => {
        if (typeof Plans !== "undefined") Plans.offer();
        else location.assign("/studio/index.html?plan=pro");
      };
      return;
    }
    const tokenHint = (data.tokens || [])[0]
      ? "Active token prefix · " + data.tokens[0].prefix
      : "No MCP token yet.";
    root.innerHTML =
      "<h3>FrameKit MCP</h3><p>Pro is active. Connect bots to the <b>hosted</b> MCP URL below (Bearer token). Use the local stdio server only to capture simulators on this machine.</p>" +
      '<p class="small">' +
      tokenHint +
      "</p>" +
      '<button class="primary wide" id="mcpCreate" type="button">Create MCP token</button>' +
      '<button class="wide" id="mcpRevoke" type="button">Revoke tokens</button>' +
      '<label class="small" for="mcpToken">Token · shown once</label><textarea id="mcpToken" rows="3" readonly hidden></textarea>' +
      '<label class="small" for="mcpCfg">Cursor / Claude config</label><textarea id="mcpCfg" rows="8" readonly hidden></textarea>' +
      '<p class="small">Hosted MCP · <code>' +
      (data.mcp_url || location.origin + "/mcp") +
      "</code> · paste into remote MCP clients or set FRAMEKIT_ORIGIN + FRAMEKIT_TOKEN for stdio.</p>" +
      '<p class="small"><a href="../guides/mcp.html">Setup &amp; tool sequence</a> · <button type="button" class="linkish" id="mcpAsc">Connect App Store Connect</button></p>' +
      '<p class="small" id="mcpAscHint" hidden>After the user approves a set, connect App Store Connect MCP (see guide), then call <code>approve_store_set</code> again. FrameKit never fakes an upload.</p>' +
      (data.local_dev ? '<p class="small">Local --local unlocks MCP for dev. Production requires Pro billing.</p>' : "");
    const ascBtn = root.querySelector("#mcpAsc");
    const ascHint = root.querySelector("#mcpAscHint");
    if (ascBtn && ascHint) {
      ascBtn.onclick = () => {
        ascHint.hidden = !ascHint.hidden;
      };
    }
    root.querySelector("#mcpCreate").onclick = async () => {
      const res = await fetch("/api/mcp/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const out = await res.json();
      if (!out.token) {
        root.querySelector("#mcpToken").hidden = false;
        root.querySelector("#mcpToken").value = out.message || out.error || "Could not create a token.";
        return;
      }
      const tokenField = root.querySelector("#mcpToken");
      const cfgField = root.querySelector("#mcpCfg");
      tokenField.hidden = false;
      cfgField.hidden = false;
      tokenField.value = out.token;
      cfgField.value = cursorConfig(out.token, location.origin);
    };
    root.querySelector("#mcpRevoke").onclick = async () => {
      await fetch("/api/mcp/token/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      mount();
    };
  }
  window.FrameKitMcp = { mount };
})();
