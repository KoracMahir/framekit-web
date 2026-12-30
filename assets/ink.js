// Shared by the public demo, Studio and translated text. Only committed colors enter history.
const Ink = (() => {
  const palette = [
    "#ffdc66",
    "#ffac65",
    "#ff715e",
    "#fa94bc",
    "#cea4ff",
    "#818cf8",
    "#bceb5c",
    "#5ae2af",
    "#56d8e6",
    "#80bbff",
    "#2454cd",
    "#6240b9",
    "#dc3448",
    "#077158",
    "#18211e",
    "#ffffff",
  ];
  function normalize(value) {
    const m = String(value || "")
      .trim()
      .match(/^#?([a-f0-9]{3}|[a-f0-9]{6})$/i);
    if (!m) return null;
    return (
      "#" +
      (m[1].length === 3
        ? [...m[1]].map((c) => c + c).join("")
        : m[1]
      ).toLowerCase()
    );
  }
  function luminance(color) {
    const [r, g, b] = (normalize(color) || palette[0])
      .slice(1)
      .match(/../g)
      .map((x) => {
        let v = parseInt(x, 16) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function ratio(a, b) {
    const x = luminance(a) + 0.05,
      y = luminance(b) + 0.05;
    return Math.max(x, y) / Math.min(x, y);
  }
  function ink(color) {
    return luminance(color) > 0.179 ? "#000000" : "#ffffff";
  }
  function paint(mark, color) {
    const c = normalize(color) || palette[0];
    mark.style.backgroundColor = c;
    mark.style.color = ink(c);
  }
  function historyKey() {
    return "fkInk:" + (document.documentElement?.dataset?.member || "demo");
  }
  function recent() {
    try {
      return JSON.parse(localStorage.getItem(historyKey()) || "[]")
        .map(normalize)
        .filter(Boolean)
        .slice(0, 6);
    } catch {
      return [];
    }
  }
  function open({
    kind = "Marker",
    value,
    style,
    word,
    remove = false,
    commit,
    cancel,
    background,
    foreground,
    project = [],
    explicit,
    underlay,
  }) {
    const isMarker = kind === "Marker";
    let color =
      normalize(value) || recent()[0] || (isMarker ? palette[0] : "#fd6934");
    let mode = ["block", "stroke", "line"].includes(style) ? style : "block";
    const box = document.createElement("dialog");
    box.id = "inkPicker";
    box.className = "pickDialog fxControl";
    box.setAttribute("aria-labelledby", "inkTitle");
    box.innerHTML =
      '<form><div class="inkHead"><strong id="inkTitle">' +
      kind +
      ' color</strong><button type="button" aria-label="Cancel" id="inkCancel">×</button></div>' +
      '<div class="inkSample"><span dir="auto"></span></div>' +
      (isMarker && style !== false
        ? '<div class="inkModes"><button type="button" data-mode="block">Highlight</button><button type="button" data-mode="stroke">Brush</button><button type="button" data-mode="line">Underline</button></div>'
        : "") +
      '<div class="inkGrid"></div><div class="inkLast inkProject"></div><div class="inkLast inkRecent"></div>' +
      '<div class="inkFields"><input type="color" aria-label="Custom color" id="inkCustom"><input type="text" aria-label="HEX color" id="inkHex" maxlength="7" autocomplete="off" spellcheck="false"><button id="inkCopy" type="button">Copy</button></div>' +
      '<small id="inkHint" role="status"></small><div class="inkActions"><button id="inkClear" type="button">' +
      (remove ? "Remove " + kind.toLowerCase() : "Cancel") +
      '</button><button id="inkApply" type="submit">Apply</button></div></form>';
    document.body.append(box);
    const q = (s) => box.querySelector(s);
    const sample = q(".inkSample span"),
      hex = q("#inkHex"),
      custom = q("#inkCustom");
    sample.textContent = word;
    function row(root, colors) {
      colors.forEach((c) => {
        let b = document.createElement("button");
        b.type = "button";
        b.dataset.swatch = c;
        b.title = c;
        b.setAttribute("aria-label", c);
        b.style.setProperty("--chip", c);
        b.style.setProperty("--check", ink(c));
        b.onclick = () => change(c);
        root.append(b);
      });
    }
    row(q(".inkGrid"), palette);
    const projectColors = [
      ...new Set(project.map(normalize).filter(Boolean)),
    ].slice(0, 6);
    if (projectColors.length) {
      const label = document.createElement("small");
      label.textContent = "Project";
      q(".inkProject").append(label);
      row(q(".inkProject"), projectColors);
    }
    const history = recent();
    if (history.length) {
      const label = document.createElement("small");
      label.textContent = "Recent";
      q(".inkRecent").append(label);
      row(q(".inkRecent"), history);
    }
    for (const b of box.querySelectorAll("[data-mode]"))
      b.onclick = () => {
        mode = b.dataset.mode;
        change(color);
      };
    function change(c, typing = false) {
      const valid = normalize(c);
      q("#inkApply").disabled = q("#inkCopy").disabled = !valid;
      if (valid) hex.removeAttribute("aria-invalid");
      else hex.setAttribute("aria-invalid", "true");
      if (!valid) {
        q("#inkHint").textContent = "Enter 3 or 6 hex digits, e.g. #9B72FF.";
        return;
      }
      color = valid;
      custom.value = color;
      if (!typing) hex.value = color.toUpperCase();
      for (const b of box.querySelectorAll("[data-swatch]"))
        b.setAttribute("aria-pressed", String(b.dataset.swatch === color));
      for (const b of box.querySelectorAll("[data-mode]"))
        b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
      sample.dataset.mode = isMarker ? mode : "text";
      sample.style.setProperty("--chosen", color);
      const base = normalize(background) || "#f4f5f1";
      sample.parentNode.style.backgroundColor = base;
      const fill =
        isMarker && mode !== "line" ? color : normalize(underlay) || base;
      const text = isMarker
        ? normalize(explicit) ||
          (mode === "line" ? normalize(foreground) || ink(base) : ink(color))
        : color;
      if (!isMarker && normalize(underlay)) sample.style.background = underlay;
      sample.style.color = text;
      const contrast = ratio(text, fill);
      const hint = q("#inkHint");
      hint.dataset.warning = contrast < 4.5 ? "yes" : "no";
      hint.textContent =
        (contrast < 4.5
          ? "Low contrast"
          : isMarker && !explicit && mode !== "line"
            ? "Auto contrast"
            : "Sample contrast") +
        " · " +
        contrast.toFixed(1) +
        ":1";
      if (contrast < 4.5 && explicit && isMarker)
        hint.textContent += " · Check accent color.";
    }
    hex.oninput = () => change(hex.value, true);
    custom.oninput = () => change(custom.value);
    q("#inkCopy").onclick = async () => {
      try {
        await navigator.clipboard.writeText(color.toUpperCase());
        q("#inkHint").textContent = "HEX copied";
      } catch {
        hex.select();
        q("#inkHint").textContent = "Press Ctrl/Cmd + C to copy.";
      }
    };
    function done(result) {
      box.close();
      box.remove();
      if (result === undefined) cancel?.();
      else commit(result, mode);
    }
    box.oncancel = (e) => {
      e.preventDefault();
      done();
    };
    q("#inkCancel").onclick = () => done();
    q("#inkClear").onclick = () => done(remove ? null : undefined);
    box.onkeydown = (e) => e.stopPropagation();
    box.onclick = (e) => {
      e.stopPropagation();
      if (e.target === box) {
        const r = box.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          done();
      }
    };
    q("form").onsubmit = (e) => {
      e.preventDefault();
      if (!normalize(hex.value)) return;
      try {
        localStorage.setItem(
          historyKey(),
          JSON.stringify(
            [color, ...history.filter((c) => c !== color)].slice(0, 6),
          ),
        );
      } catch {}
      done(color);
    };
    change(color);
    box.showModal();
  }
  return { open, paint, ink, normalize, recent };
})();
