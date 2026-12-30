const $ = (id) => document.getElementById(id);
const fmt = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
};
async function api(url, options = {}) {
  const r = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await r.json().catch(() => null);
  if (!data || typeof data !== "object") throw new Error("bad response");
  return { ok: r.ok, data };
}

function loginPage() {
  const form = $("login");
  if (!form) return;
  api("/admin/session")
    .then(({ data }) => {
      if (data.admin) location.replace("/admin/dashboard.html");
      $("notice").textContent = "Enter administrator credentials.";
    })
    .catch(() => {
      $("notice").textContent = "Could not reach the server.";
    });
  form.onsubmit = async (e) => {
    e.preventDefault();
    $("error").textContent = "";
    $("notice").textContent = "Signing in…";
    try {
      const { ok, data } = await api("/admin/login", {
        method: "POST",
        body: JSON.stringify({
          email: $("email").value.trim(),
          password: $("password").value,
        }),
      });
      if (!ok || data.error) {
        $("error").textContent = data.error || "Sign-in failed.";
        $("notice").textContent = "";
        return;
      }
      location.replace(data.next || "/admin/dashboard.html");
    } catch {
      $("error").textContent = "Unable to connect. Try again.";
      $("notice").textContent = "";
    }
  };
}

function dashboardPage() {
  if (!$("stats")) return;
  const statLabels = {
    total_accounts: "Total accounts",
    logins_last_7_days: "Logins (7 days)",
    active_sessions: "Active sessions",
    pro_subscribers: "Pro subscribers",
    active_projects: "Active projects",
    otp_flows_pending: "OTP flows pending",
  };
  async function load() {
    $("status").textContent = "Refreshing…";
    try {
      const [st, us, ac] = await Promise.all([
        api("/api/admin/stats"),
        api("/api/admin/users?limit=40"),
        api("/api/admin/activity?limit=30"),
      ]);
      if (!st.ok) throw new Error();
      const box = $("stats");
      box.innerHTML = "";
      for (const [k, label] of Object.entries(statLabels)) {
        const v = st.data.stats[k];
        const card = document.createElement("div");
        card.className = "statCard";
        card.innerHTML = `<strong>${v ?? "—"}</strong><span>${label}</span>`;
        box.appendChild(card);
      }
      const tbody = $("users").querySelector("tbody");
      tbody.innerHTML = "";
      for (const u of us.data.users || []) {
        const tr = document.createElement("tr");
        const plan = u.pro_active ? "pro" : u.plan || "free";
        tr.innerHTML = `<td>${u.email}</td><td>${fmt(u.created_at)}</td><td>${fmt(u.last_login_at)}</td><td>${u.locale || "en"}</td><td><span class="tag ${u.pro_active ? "pro" : "free"}">${plan}</span></td>`;
        tbody.appendChild(tr);
      }
      const act = $("activity");
      act.innerHTML = "";
      for (const ev of ac.data.activity || []) {
        const li = document.createElement("li");
        const label =
          ev.kind === "billing_webhook"
            ? `Billing · ${ev.detail}`
            : ev.kind === "session_started"
              ? `Session · ${ev.detail}`
              : `${ev.kind} · ${ev.detail || ""}`;
        li.innerHTML = `<span>${label}</span><time datetime="${ev.at || ""}">${fmt(ev.at)}</time>`;
        act.appendChild(li);
      }
      $("status").textContent = `Updated ${new Date().toLocaleTimeString()}.`;
    } catch {
      $("status").textContent = "Could not load metrics (sign in again?).";
    }
  }
  api("/admin/session").then(({ data }) => {
    if (!data.admin) location.replace("/admin/index.html");
    else load();
  });
  $("logout")?.addEventListener("click", async () => {
    await api("/admin/logout", { method: "POST", body: "{}" });
    location.replace("/admin/index.html");
  });
}

loginPage();
dashboardPage();