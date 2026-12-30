(() => {
  const find = (sel) => document.querySelector(sel);
  const initial = [
    "Find your next escape",
    "Plan each day",
    "Map your route",
    "Save your favourites",
  ];
  const design = { style: 0, titles: initial.slice(), store: 0 };
  const example = { example: "streakscape", language: "en-US", store: 0 };
  const field = find("#headline");
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.title = "Sample renderer";
  const engine = new Promise((resolve, reject) => {
    frame.onload = () => {
      try {
        const fn = frame.contentWindow.renderSample;
        if (!fn) throw Error();
        resolve(fn);
      } catch {
        reject(
          Error("Open FrameKit through the local server to try the editor."),
        );
      }
    };
    frame.src = "../studio/index.html?sample=1&showroom=1";
    document.body.append(frame);
  });
  let selected = 0;
  function connect(root, settings) {
    const cards = [...root.querySelectorAll(".screens canvas")];
    const status = root.querySelector("[role=status]");
    async function paint(i) {
      const canvas = cards[i],
        revision = (canvas.job = (canvas.job || 0) + 1);
      try {
        const draw = await engine;
        const result = await draw(structuredClone(settings), i);
        if (revision !== canvas.job) return;
        canvas.width = result.width;
        canvas.height = result.height;
        canvas.getContext("2d").drawImage(result, 0, 0);
        if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
          canvas.animate(
            [
              { opacity: 0.72, transform: "translateY(3px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 220, easing: "ease-out" },
          );
        canvas.closest(".screens").classList.add("ready");
        canvas.setAttribute(
          "aria-label",
          settings.titles?.[i] ||
            settings.example + " " + (i + 1) + " · " + settings.language,
        );
      } catch (e) {
        status.textContent = e.message;
      }
    }
    function update() {
      root.dataset.store = settings.store;
      root
        .querySelectorAll("[data-option]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            String(settings[b.dataset.option]) === b.value,
          ),
        );
      cards.forEach((_, i) => paint(i));
    }
    root.querySelectorAll("[data-option]").forEach(
      (button) =>
        (button.onclick = () => {
          const name = button.dataset.option;
          settings[name] = ["style", "store"].includes(name)
            ? Number(button.value)
            : button.value;
          update();
        }),
    );
    root.querySelector(".continue").onclick = (e) => {
      try {
        sessionStorage.setItem("framekit-preview", JSON.stringify(settings));
      } catch {
        e.preventDefault();
        status.textContent =
          "Enable browser storage to continue with this design.";
      }
    };
    return { paint, update };
  }
  const editor = connect(find("#playground"), design);
  const portfolio = connect(find("#showcase"), example);
  const buttons = [...document.querySelectorAll("#playground .screens button")];
  function select(i) {
    selected = i;
    buttons.forEach((b, n) => b.setAttribute("aria-pressed", n === i));
    field.value = design.titles[i];
    find("#number").textContent = "0" + (i + 1);
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        select(i);
        field.focus({ preventScroll: true });
        field.select();
      }),
  );
  const timer = [];
  field.oninput = () => {
    const i = selected;
    design.titles[i] = field.value;
    clearTimeout(timer[i]);
    timer[i] = setTimeout(() => editor.paint(i), 90);
  };
  find("#restore").onclick = () => {
    Object.assign(design, { style: 0, store: 0, titles: initial.slice() });
    select(0);
    editor.update();
  };
  select(0);
  editor.update();
  const lazy = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        portfolio.update();
        lazy.disconnect();
      }
    },
    { rootMargin: "500px" },
  );
  lazy.observe(find("#showcase"));
})();
