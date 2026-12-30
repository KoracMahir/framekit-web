// Only small, validated settings cross from the public preview to the editor.
const Showroom = (() => {
  const examples = { dreamthread: 1, streakscape: 2, roomfit: 4, howmch: 0 };
  function projectFor(settings) {
    const { style, titles, store, example, language } = settings;
    if (![0, 1].includes(store)) throw Error("Unknown store");
    let q;
    if (Object.hasOwn(examples, example)) {
      q = projectTemplate(examples[example]);
      q.lang = language === "bs-BA" ? "bs-BA" : "en-US";
    } else {
      if (
        ![0, 1, 2, 3].includes(style) ||
        !Array.isArray(titles) ||
        titles.length !== 4 ||
        titles.some((t) => typeof t !== "string" || t.length > 48)
      )
        throw Error("Invalid preview");
      q = makeSet("Field Notes", setsLibrary[0], true, style === 0);
      for (const set of q.lists[0].sets)
        set.shots.forEach((a, i) => {
          if (style) arrange(a, directionStart + [0, 0, 7, 39][style], i);
          a.title = titles[i];
        });
    }
    q.os = store;
    return q;
  }
  async function draw(settings, slot) {
    const q = projectFor(settings),
      set = q.lists[0].sets[q.os];
    const target = document.createElement("canvas");
    await render(
      target,
      view(set.shots[slot], q.lang, q),
      { ...set, slot, lang: q.lang },
      true,
    );
    return target;
  }
  function resume() {
    if (new URLSearchParams(location.search).get("design") !== "preview")
      return false;
    let q;
    try {
      const raw = sessionStorage.getItem("framekit-preview");
      if (!raw) return false;
      q = projectFor(JSON.parse(raw));
      sessionStorage.removeItem("framekit-preview");
      history.replaceState(null, "", location.pathname);
    } catch {
      return false;
    }
    const name = q.name;
    let count = 1;
    while (state.projects.some((item) => item.name === q.name))
      q.name = name + " " + ++count;
    checkpoint();
    state.pi = state.projects.push(q) - 1;
    index = 0;
    paint();
    toast("New project · " + q.name);
    return true;
  }
  return { draw, resume };
})();
