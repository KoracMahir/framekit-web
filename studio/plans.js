// Preview only. The local flag is neither an entitlement nor a billing record.
const Plans = (() => {
  let preview = false;
  try {
    preview = sessionStorage.getItem("fkProPreview:"+document.documentElement.dataset.member) === "on";
  } catch {}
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
      (preview ? "Pro demo" : "Try Pro") +
      "</span>"
    );
  }
  function mount() {
    if (!live()) return;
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
        (preview
          ? "Pro demo active in this tab"
          : "Free · Individual PNGs &nbsp; / &nbsp; Pro · Signature sets and ZIP") +
        '</span><button id="comparePlans">' +
        (preview ? "End demo" : "Explore Pro ↗") +
        "</button></div>",
      "editionDialog",
    );
    Compare.mount($("#studioEd"), k, pro, create, restyle);
    $("#comparePlans").onclick = () => {
      if (preview) {
        set(false);
        browse(k, false);
      } else offer();
    };
  }
  function offer(back = false) {
    const choice = back && $("#scope") ? inspectChoice() : null;
    function returnToWork() {
      dlg.close();
      if (choice) {
        exportChoice = choice;
        act("export");
      }
    }
    modal(
      "FrameKit Pro",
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
        '</div><h3>Export the whole set.</h3><p>Use signature designs and package every screen, language and store in one ZIP.</p><div class="priceRow"><b>$9 / month</b><span>or $84 / year</span></div><button class="primary wide" id="trial">Try Pro in this tab</button><button class="wide" id="stay">Stay on Free</button><small>Demo only. No payment or subscription. Your projects stay in this browser.</small></div>',
      "planDialog",
    );
    $("#trial").onclick = () => {
      set(true);
      returnToWork();
      toast("Pro demo active · No charge");
    };
    $("#stay").onclick = () => {
      if (choice && !p.proEdition) choice.splice(0, 3, 1, p.lang, p.os);
      returnToWork();
    };
  }
  function blocked(n) {
    return live() && !preview && (p.proEdition || n > 1);
  }
  return { mount, resume, browse, offer, blocked };
})();
