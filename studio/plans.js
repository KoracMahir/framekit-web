const Plans = (() => {
  let preview = false;
  let entitled = false;
  let billingReady = false;
  try {
    preview = sessionStorage.getItem("fkProPreview:"+document.documentElement.dataset.member) === "on";
  } catch {}
  async function refreshBilling() {
    try {
      const data = await fetch("/account/session", { cache: "no-store" }).then((r) =>
        r.json(),
      );
      if (data?.billing?.pro) entitled = true;
      billingReady = !!data?.billing?.ready;
    } catch {}
  }
  async function startCheckout(interval) {
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interval }),
    });
    const data = await res.json();
    if (data.checkout_url) {
      if (data.hosted)
        toast("Use the same email as your FrameKit account on the Creem checkout page.");
      location.assign(data.checkout_url);
    } else toast(data.error || "Checkout is unavailable. Try again later.");
  }
  function live() {
    return (
      window.top === window.self &&
      !document.body.dataset.screen &&
      !location.search.includes("sample=1")
    );
  }
  function set(v) {
    preview = v;
    try {
      sessionStorage.setItem("fkProPreview:"+document.documentElement.dataset.member, v ? "on" : "off");
    } catch {}
    if ($("#planEntry")) $("#planEntry").innerHTML = label();
  }
  function label() {
    return (
      '<span aria-hidden="true">✦</span><span>' +
      (entitled ? "Pro" : preview ? "Pro demo" : "Try Pro") +
      "</span>"
    );
  }
  function mount() {
    if (!live()) return;
    refreshBilling().then(() => {
      if ($("#planEntry")) $("#planEntry").innerHTML = label();
    });
    if (new URLSearchParams(location.search).get("billing") === "success") {
      history.replaceState(null, "", location.pathname);
      refreshBilling().then(() => {
        if ($("#planEntry")) $("#planEntry").innerHTML = label();
        toast(entitled ? "Pro is active on your account." : "Payment received. Pro may take a minute to unlock.");
      });
    }
    const b = document.createElement("button");
    b.id = "planEntry";
    b.innerHTML = label();
    b.title = "Free and Pro collections";
    b.setAttribute("aria-label", "Compare Free and Pro collections");
    $("header [data-act=preview]").before(b);
    b.onclick = () => browse(p.edition ?? 0, true);
  }
  function create(k, pro) {
    commit(Editions.make(k, pro));
  }
  function restyle(k, pro) {
    const q = copy(p),
      kit = Editions.make(k, pro);
    q.name = p.name.slice(0, 40) + " / " + kit.name;
    delete q.mediaKey;
    q.edition = k;
    q.proEdition = pro;
    for (const list of q.lists)
      for (const set of list.sets)
        set.shots.forEach((v, i) => {
          const recipe = kit.lists[0].sets[0].shots[i % 5];
          for (const key of [
            "theme",
            "tone",
            "styleSlot",
            "color",
            "fg",
            "effect",
            "font",
            "size",
            "tracking",
            "align",
            "angle",
            "scale",
            "composition",
            "layout",
            "frame",
            "badgeStyle",
            "leading",
            "copyX",
            "copyY",
            "x",
            "y",
          ])
            v[key] = recipe[key];
          for (const key of ["surface", "previousArt", "scene", "bg"])
            delete v[key];
          if(recipe.surface)v.surface=copy(recipe.surface);
          if (
            p.proEdition &&
            !pro &&
            /^(STRIDE|SOLA|STEREO) +\/ +0[1-5]$/.test(v.badge)
          )
            v.badge = "";
        });
    commit(q);
  }
  function commit(q) {
    const pro = q.proEdition;
    const base = q.name;
    let n = 1;
    while (state.projects.some((v) => v.name === q.name))
      q.name = base + " " + ++n;
    checkpoint();
    state.pi = state.projects.push(q) - 1;
    index = 0;
    finish(
      pro ? "Pro preview · Pro export" : "Free set · Individual PNGs included",
    );
  }
  function resume() {
    const params = new URLSearchParams(location.search);
    if (params.get("plan") === "pro") {
      history.replaceState(null, "", location.pathname);
      offer();
      return true;
    }
    if (!/^[012]$/.test(params.get("edition"))) return false;
    history.replaceState(null, "", location.pathname);
    create(+params.get("edition"), params.get("style") === "pro");
    return true;
  }
  function browse(k = 0, pro = false) {
    modal(
      "Design collections",
      '<div id="studioEd"></div><div class="tierInfo"><span>' +
        (entitled
          ? "Pro active on your account"
          : preview
            ? "Pro demo active in this tab"
            : "Free · Individual PNGs &nbsp; / &nbsp; Pro · Signature sets and ZIP") +
        '</span><button id="comparePlans">' +
        (entitled ? "Manage billing" : preview ? "End demo" : "Explore Pro ↗") +
        "</button></div>",
      "editionDialog",
    );
    Compare.mount($("#studioEd"), k, pro, create, restyle);
    $("#comparePlans").onclick = () => {
      if (entitled) {
        offer(false, true);
        return;
      }
      if (preview) {
        set(false);
        browse(k, false);
      } else offer();
    };
  }
  function offer(back = false, manage = false) {
    const choice = back && $("#scope") ? inspectChoice() : null;
    function returnToWork() {
      dlg.close();
      if (choice) {
        exportChoice = choice;
        act("export");
      }
    }
    const paid = entitled
      ? '<p>Your subscription is active. Cancel or change plan in the Creem customer area linked from your payment email.</p><button class="primary wide" id="stay">Back to Studio</button>'
      : billingReady
        ? '<button class="primary wide" id="subMonthly">Subscribe · $9 / month</button><button class="wide" id="subYearly">Subscribe · $84 / year</button><button class="wide outline" id="trial">Try Pro demo in this tab</button><button class="wide" id="stay">Stay on Free</button><small>Payments are handled by Creem. Projects stay in this browser.</small>'
        : '<button class="primary wide" id="trial">Try Pro in this tab</button><button class="wide" id="stay">Stay on Free</button><small>Billing is not configured on the server yet. Use the demo to explore Pro export.</small>';
    modal(
      manage ? "Your Pro plan" : "FrameKit Pro",
      '<div class="upgradeView"><div class="sampleStrip">' +
        [0, 1, 2]
          .map(
            (k) =>
              '<img src="../landing/media/edition' +
              k +
              '10.webp" alt="' +
              Editions.catalog[k][0] +
              '">',
          )
          .join("") +
        '</div><h3>Export the whole set.</h3><p>Use signature designs and package every screen, language and store in one ZIP.</p><div class="priceRow"><b>$9 / month</b><span>or $84 / year</span></div>' +
        paid +
        "</div>",
      "planDialog",
    );
    $("#subMonthly")?.addEventListener("click", () => startCheckout("monthly"));
    $("#subYearly")?.addEventListener("click", () => startCheckout("yearly"));
    $("#trial")?.addEventListener("click", () => {
      set(true);
      returnToWork();
      toast("Pro demo active · No charge");
    });
    $("#stay").onclick = () => {
      if (choice && !p.proEdition && !entitled) choice.splice(0, 3, 1, p.lang, p.os);
      returnToWork();
    };
  }
  function blocked(n) {
    return live() && !preview && !entitled && (p.proEdition || n > 1);
  }
  return { mount, resume, browse, offer, blocked };
})();
