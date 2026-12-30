const get = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const destination = params.get('next') || '';
const nextPage = destination + (destination && !destination.includes('#') ? location.hash : '');
async function request(url,options={}){
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),15000)
 try{
   const response=await fetch(url,{...options,signal:controller.signal})
   const data=await response.json()
   if(!data||typeof data!=='object'||(!response.ok&&!data.error))throw Error()
   return data
 }finally{clearTimeout(timeout)}
}
const ADMIN_EMAIL = "admin@framekit.us";
let local = false,
  ready = false,
  pending = false,
  deadline = 0,
  timer,
  recipient = "",
  adminEnabled = false,
  adminMode = false;
function normalizedEmail() {
  return get("email").value.trim().toLowerCase();
}
function isAdminEmailAddress(email) {
  return adminEnabled && email === ADMIN_EMAIL;
}
function setAdminMode(on) {
  adminMode = on;
  const methods = get("methods");
  get("adminSignin").hidden = !on;
  get("send").hidden = on;
  if (on) {
    get("google").hidden = true;
    const line = document.querySelector(".line");
    if (line) line.hidden = true;
    document.querySelector("h1").innerHTML = "Admin <em>access.</em>";
    get("intro").textContent =
      "Enter the administrator password for this email. OTP and Google sign-in are not used for this account.";
    get("adminPassword").value = "";
    get("error").textContent = "";
    get("adminPassword").focus();
  } else {
    get("adminSignin").hidden = true;
    get("send").hidden = false;
    document.querySelector("h1").innerHTML = "Sign in to <em>create.</em>";
    get("intro").textContent = local
      ? "Enter a test address to get a new code in your terminal."
      : "Sign in or create your free account to open Studio. No credit card required.";
    get("error").textContent = "";
  }
  controls(pending);
}
get("email")?.addEventListener("input", () => {
  if (!adminEnabled) return;
  const on = isAdminEmailAddress(normalizedEmail());
  if (on !== adminMode) setAdminMode(on);
});
function mailFields(extra = {}) {
  const out = { ...extra };
  try {
    const prefs = JSON.parse(localStorage.getItem("fkMailPrefs") || "{}");
    if (prefs.locale) out.locale = prefs.locale;
    if (prefs.email_style) out.email_style = prefs.email_style;
  } catch {}
  if (!out.locale) {
    const lang = document.documentElement.lang || "";
    if (lang) out.locale = lang;
  }
  return out;
}
function countdown() {
  const delay = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  get("resend").textContent = delay
    ? "Resend in " + delay + "s"
    : "Resend code";
  get("resend").disabled = delay > 0 || pending;
  if (!delay) clearInterval(timer);
}
get("resend").onclick = () =>
  submit("send", mailFields({ email: recipient, resend: true }));
get("code").oninput = (e) => {
  e.target.value = e.target.value.replace(/[^0-9]/g, "").slice(0, 6);
  get("error").textContent = "";
};
get("code").onpaste = (e) => {
  const digits = e.clipboardData.getData("text").replace(/[^0-9]/g, "");
  if (digits.length === 6) {
    e.preventDefault();
    get("code").value = digits;
    get("error").textContent = "";
  }
};
function reset() {
  adminMode = false;
  get("adminSignin").hidden = true;
  get("send").hidden = false;
  document.querySelector("h1").innerHTML = "Sign in to <em>create.</em>";
  get("methods").hidden = false;
  get("verify").hidden = true;
  get("intro").textContent =
    local?"Enter a test address to get a new code in your terminal.":"Sign in or create your free account to open Studio. No credit card required.";
  get("error").textContent = "";
  get("email").focus();
}
function controls(busy) {
  pending = busy;
  get("email").readOnly = busy;
  get("code").readOnly = busy;
  if (get("adminPassword")) get("adminPassword").readOnly = busy;
  get("sendBtn").textContent = busy ? "Please wait…" : "Send sign-in code →";
  if (get("adminBtn"))
    get("adminBtn").textContent = busy
      ? "Please wait…"
      : "Open admin dashboard →";
  get("verify").querySelector(".primary").textContent = busy
    ? "Please wait…"
    : "Continue →";
  for (const b of document.querySelectorAll("button"))
    b.disabled =
      busy ||
      !ready ||
      (local && b.id === "google") ||
      (adminMode && (b.id === "google" || b.id === "resend"));
  countdown();
}
async function adminLogin() {
  if (pending || !ready || !adminMode) return;
  controls(true);
  get("error").textContent = "";
  try {
    const data = await request("/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: normalizedEmail(),
        password: get("adminPassword").value,
        next: "/admin/dashboard.html",
      }),
    });
    if (data.error) {
      get("error").textContent = data.error;
    } else if (data.ok && data.next) {
      location.replace(data.next);
      return;
    } else {
      throw Error();
    }
  } catch {
    get("error").textContent = "Unable to connect. Please try again.";
  }
  controls(false);
}
async function submit(path, fields = {}) {
  if (pending || !ready) return;
  controls(true);
  get("error").textContent = "";
  try {
    const data = await request("/account/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, next: nextPage }),
    });

    if (data.error) {
      get("error").textContent = data.error;
      if (data.restart) {
        reset();
        get("error").textContent = data.error;
      } else if (path === "verify") {
        get("code").select();
      }
    } else if (data.next) {
      location.replace(data.next);
      return;
    } else if (data.sent) {
      recipient = fields.email;
      deadline = Date.now() + 60000;
      clearInterval(timer);
      timer = setInterval(countdown, 1000);
      document.querySelector("h1").innerHTML = "Enter your <em>code.</em>";
      get("methods").hidden = true;
      get("verify").hidden = false;
      get("intro").textContent = local
        ? "Enter the test code printed in the local server terminal."
        : "Enter the code sent to " +
          get("email").value +
          ". It expires in 10 minutes.";
      get("code").value = "";
      get("code").focus();
    } else {
      throw Error();
    }
  } catch {
    get("error").textContent = "Unable to connect. Please try again.";
  }
  controls(false);
}
get("back").onclick = reset;
get("google").onclick = () => submit("google");
get("send").onsubmit = (e) => {
  e.preventDefault();
  if (isAdminEmailAddress(normalizedEmail())) {
    setAdminMode(true);
    return;
  }
  submit("send", mailFields({ email: get("email").value }));
};
get("adminSignin").onsubmit = (e) => {
  e.preventDefault();
  adminLogin();
};
get("verify").onsubmit = (e) => {
  e.preventDefault();
  submit("verify", { code: get("code").value });
};
if (params.has("error"))
  get("error").textContent = "Sign-in was interrupted. Please try again.";
request("/account/session")
  .then((data) => {
    if(typeof data.local!=='boolean')throw Error()
    local = data.local;
    adminEnabled = data.admin_enabled === true;
    ready = true;
    if (adminEnabled && isAdminEmailAddress(normalizedEmail())) setAdminMode(true);
    if(local||data.google===false){
      get("google").hidden = true;
      document.querySelector(".line").hidden = true;
    }
    get("notice").textContent = "An account is required on both Free and Pro.";
    if(local){
      get('intro').textContent='Enter a test email address. Your six-digit code will appear in the terminal running FrameKit.'
      get('notice').textContent='Local preview · No email will be sent.'
    }
    controls(false);
  })
  .catch(() => {
    get("notice").textContent = "Account service unavailable. ";
    const retry = document.createElement("button");
    retry.textContent = "Try again";
    retry.onclick = () => location.reload();
    get("notice").append(retry);
  });
