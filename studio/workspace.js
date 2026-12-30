// Editor preferences are independent of project undo, saving and PNG rendering.
const Workspace = (() => {
  const tones = ["graphite", "paper"];
  let tone = tones[0];
  try {
    const saved = localStorage.getItem("fkCanvasTone:"+document.documentElement.dataset.member);
    if (tones.includes(saved)) tone = saved;
  } catch {}
  function syncMailPrefs() {
    const email_style = tone === "graphite" ? "night" : "studio";
    try {
      localStorage.setItem(
        "fkMailPrefs",
        JSON.stringify({
          locale: document.documentElement.lang || "en",
          email_style,
        }),
      );
    } catch {}
  }
  function applyTone() {
    document.body.dataset.tone = tone;
    const b = $("#canvasTone");
    if (!b) return;
    const label = tone === "graphite" ? "Use light canvas" : "Use dark canvas";
    b.setAttribute("aria-label", label);
    b.title = label;
    b.innerHTML = icon(tone === "graphite" ? "sun" : "moon");
  }
  function mount() {
    const bar = $("#fkDesk");
    const toggle = document.createElement("button");
    toggle.id = "canvasTone";
    toggle.type = "button";
    bar.insertBefore(toggle, bar.querySelector("[data-fk=commands]"));
    applyTone();
    toggle.onclick = () => {
      tone = tones.find((t) => t !== tone);
      applyTone();
      syncMailPrefs();
      icons();
      try {
        localStorage.setItem("fkCanvasTone:"+document.documentElement.dataset.member, tone);
      } catch {}
    };
    syncMailPrefs();
    if (!$("#libraryOptions")) {
      const options = document.createElement("details");
      options.id = "libraryOptions";
      options.innerHTML =
        "<summary>" +
        icon("sliders-horizontal") +
        " Browse & filter " +
        icon("chevron-down") +
        "</summary>";
      const prefs = $("#libPrefs");
      prefs.before(options);
      options.append(prefs, $(".intentFilter"));
      const scope = $("#whole");
      scope.parentElement.classList.add("scopeSwitch");
      scope.setAttribute("role", "switch");
    }
    const strip = $("#strip");
    strip.setAttribute("aria-label", "Screenshot canvas");
    strip.setAttribute("role", "region");
    const dock = $("footer");
    dock.setAttribute("aria-label", "Edit selected screen");
    dock.setAttribute("role", "group");
    for (const el of dock.querySelectorAll("button")) {
      el.title = el.textContent;
      el.setAttribute("aria-label", el.textContent);
    }
    const pager = document.createElement("div");
    pager.className = "screenPager";
    for (let i = 0; i < d.shots.length; i++) {
      const dot = document.createElement("button");
      dot.setAttribute("aria-label", "Go to screen " + (i + 1));
      dot.onclick = () => {
        select(i);
        closePanel();
        const card = strip.querySelector(".shot.selected");
        strip.scrollTo({
          left:
            strip.scrollLeft +
            card.getBoundingClientRect().left -
            strip.getBoundingClientRect().left -
            16,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      };
      pager.append(dot);
    }
    $("#space .screenPager")?.remove();
    $("#space").append(pager);
  }
  function update() {
    document
      .querySelectorAll(".screenPager button")
      .forEach((button, i) =>
        button.setAttribute("aria-current", String(index === i)),
      );
    for (const button of document.querySelectorAll("nav .seg button")) {
      button.setAttribute(
        "aria-pressed",
        String(button.classList.contains("on")),
      );
    }
  }
  return { mount, update };
})();
