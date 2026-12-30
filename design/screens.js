// Original mobile UI artboards. Render in a Studio page with the local font files.
async function artboard(k, i) {
  const c = document.createElement("canvas");
  c.width = 1170;
  c.height = 2532;
  const g = c.getContext("2d");
  g.scale(3, 3);
  const pi = Math.PI * 2;
  const ink = ["#f7fbf2", "#35294b", "#191724"][k],
    bg = ["#101412", "#fff6e9", "#faf8f3"][k],
    a = ["#c8ff43", "#815bb3", "#fc5433"][k],
    muted = ["#a3ada8", "#826b81", "#706e77"][k];
  function box(x, y, w, h, r, col) {
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }
  function circle(x, y, r, col) {
    box(x - r, y - r, r * 2, r * 2, r, col);
  }
  function txt(t, x, y, n, col = ink, f = "Inter", align = "left") {
    g.fillStyle = col;
    g.font = "700 " + n + 'px "' + f + '"';
    g.textAlign = align;
    g.fillText(t, x, y);
  }
  function path(points, col, w = 1, fill = false) {
    g.beginPath();
    for (let [x, y] of points) g.lineTo(x, y);
    g.lineJoin = g.lineCap = "round";
    g.lineWidth = w;
    g.strokeStyle = g.fillStyle = col;
    fill ? g.fill() : g.stroke();
  }
  function grad(y, h, ...colors) {
    let z = g.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v, n) => z.addColorStop(n / (colors.length - 1), v));
    return z;
  }
  function fields(rows, y) {
    rows.forEach(([name, value], j) => {
      let x = 25 + j * 119;
      txt(name, x, y, 12, muted);
      txt(value, x, y + 32, 23);
    });
  }
  function list(rows, y) {
    rows.forEach(([title, value], n) => {
      let Y = y + n * 59;
      box(24, Y - 22, 342, 1, 0, ink + "22");
      txt(title, 26, Y + 13, 16);
      txt(value, 364, Y + 13, 14, muted, "Inter", "right");
    });
  }
  box(0, 0, 390, 844, 0, bg);
  if (k === 0) {
    txt("STRIDE", 24, 90, 24, a, "Barlow");
    txt("WEEK  14  /  24", 364, 87, 11, ink, "Inter", "right");
    txt(
      [
        "Morning run",
        "Route builder",
        "Weekly pace",
        "Intervals",
        "Race ready",
      ][i],
      23,
      145,
      39,
    );
    g.save();
    box(20, 169, 350, 302, 27, "#202823");
    g.clip();
    if (i < 2 || i === 4) {
      for (let j = -16; j < 62; j++)
        path(
          Array.from({ length: 100 }, (_, m) => [
            m * 4,
            170 +
              j * 8 +
              28 * Math.sin(m * 0.096 + j * 0.082) +
              16 * Math.cos(m * 0.2 - j * 0.05),
          ]),
          "#38433a",
          1.1,
        );
      let route = [
        [
          [70, 368],
          [99, 320],
          [131, 332],
          [143, 284],
          [188, 260],
          [194, 222],
          [248, 241],
          [299, 215],
          [316, 270],
          [260, 302],
          [239, 349],
          [203, 332],
          [168, 381],
          [138, 361],
          [109, 390],
          [70, 368],
        ],
        [
          [59, 294],
          [111, 243],
          [160, 271],
          [194, 214],
          [246, 281],
          [300, 245],
          [321, 336],
          [242, 388],
          [220, 334],
          [155, 359],
          [59, 294],
        ],
        [
          [86, 360],
          [127, 230],
          [159, 304],
          [230, 221],
          [303, 280],
          [241, 385],
          [86, 360],
        ],
      ][i === 4 ? 2 : i];
      path(route, "#111812", 11);
      path(route, a, 5);
      circle(...route[0], 10, "white");
      circle(...route[0], 6, "#101412");
    } else
      for (let j = 0; j < 21; j++) {
        let h =
          i === 2 ? 55 + 55 * Math.sin(j * 1.8) + j * 6 : j % 3 ? 164 : 67;
        box(39 + 15 * j, 406 - h, 10, h, 5, j % 3 ? a : "#758378");
      }
    txt(
      ["8.42 KM", "12.6 KM", "34.5 KM", "6 × 800 M", "21.1 KM"][i],
      40,
      450,
      30,
      a,
    );
    txt("●  GPS", 348, 447, 12, ink, "Inter", "right");
    g.restore();
    fields(
      [
        ["Time", "42:16"],
        ["Avg pace", "5′01″"],
        ["Heart rate", "148 bpm"],
      ],
      504,
    );
    list(
      [
        ["Kilometer splits", "View all  ↗"],
        ["Best kilometer", "4′38″"],
      ],
      579,
    );
    box(22, 678, 346, 56, 28, a);
    txt(
      [
        "View activity",
        "Save route",
        "See breakdown",
        "Start workout",
        "Open plan",
      ][i],
      195,
      713,
      17,
      bg,
      "Inter",
      "center",
    );
  } else if (k === 1) {
    const tones = [
      ["#9076cf", "#ffc593", "#fe865b", "#9f567d", "#603f76", "#38285c"],
      ["#619dc0", "#f7edde", "#a0cece", "#5a9f9d", "#306677", "#193457"],
      ["#241641", "#7967a8", "#c5a0cb", "#926aac", "#51376f", "#251936"],
      ["#ff9874", "#ffeec9", "#ecaa83", "#b87469", "#814a60", "#4d334c"],
      ["#8984bd", "#ffc9be", "#fa99a3", "#b36c90", "#744177", "#462b54"],
    ][i];
    box(0, 0, 390, 475, 0, grad(0, 338, ...tones.slice(0, 2)));
    txt("Sola", 24, 97, 39, "white", "Georgia");
    txt("DAY   0" + (i + 1), 360, 89, 13, "white", "Inter", "right");
    for (let j = 4; j > 0; j--) circle(198, 244, 64 + j * 19, "#fff9d623");
    circle(198, 244, 66, "#fff6cb");
    for (let j = 0; j < 4; j++)
      path(
        [
          ...Array.from({ length: 202 }, (_, n) => [
            n * 2,
            295 +
              j * 36 +
              26 * Math.sin(n * 0.031 + j * 2 + i) +
              8 * Math.cos(n * 0.07 + j) +
              3 * Math.sin(n * 0.21 + j),
          ]),
          [402, 500],
          [0, 500],
        ],
        tones[j + 2],
        1,
        true,
      );
    box(0, 445, 390, 369, 32, bg);
    txt(
      [
        "MORNING RITUAL",
        "BREATHWORK",
        "SLEEP STORY",
        "FOCUS SESSION",
        "REFLECTION",
      ][i],
      195,
      488,
      11,
      a,
      "Inter",
      "center",
    );
    txt(
      [
        "First light",
        "Slow tides",
        "After dusk",
        "Still hours",
        "Soft landing",
      ][i],
      195,
      535,
      38,
      ink,
      "Georgia",
      "center",
    );
    txt(
      "Guided by Noa   ·   " + [10, 5, 24, 15, 8][i] + " min",
      195,
      568,
      15,
      muted,
      "Inter",
      "center",
    );
    for (let j = 0; j < 66; j++) {
      let h = 6 + Math.abs(Math.sin(j * 2.3 + i) * Math.cos(j * 0.11)) * 39;
      box(31 + j * 5, 617 - h / 2, 3, h, 2, j < 23 ? a : "#dfd2da");
    }
    circle(195, 697, 33, ink);
    path(
      [
        [188, 686],
        [188, 708],
        [206, 697],
      ],
      bg,
      1,
      true,
    );
    txt("−15", 109, 703, 15);
    txt("+15", 252, 703, 15);
  } else {
    txt("Stereo.", 22, 103, 40);
    txt("ON AIR  ●", 362, 95, 13, a, "Inter", "right");
    let cols = ["#ff562e", "#7475ef", "#cbf05b", "#fc94c4", "#32cdb7"],
      color = cols[i];
    g.save();
    box(22, 134, 346, 346, 18, color);
    g.clip();
    for (let j = 0; j < 135; j++) {
      let t = (j / 135) * pi;
      g.save();
      g.translate(195 + 68 * Math.cos(t), 307 + 68 * Math.sin(t));
      g.rotate((t * (i + 2)) / 2);
      g.beginPath();
      g.ellipse(0, 0, 97, 33, 0, 0, pi);
      g.fillStyle = ink;
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 1.7;
      g.stroke();
      g.restore();
    }
    txt("STEREO   /   0" + (i + 1), 38, 160, 10);
    g.restore();
    txt(
      ["After hours", "Blue shift", "On repeat", "Soft static", "Sea glass"][i],
      22,
      532,
      32,
    );
    txt(
      ["Milo & June", "Vera Lu", "Sano", "Etta Rhodes", "Milo & June"][i],
      24,
      561,
      16,
      muted,
    );
    txt("♥", 359, 542, 29, a, "Inter", "right");
    box(25, 598, 340, 5, 3, "#dbd9d4");
    box(25, 598, 141, 5, 3, ink);
    circle(166, 600, 6, ink);
    txt("1:34", 24, 625, 12);
    txt("3:49", 364, 625, 12, muted, "Inter", "right");
    circle(195, 692, 37, ink);
    for (let x of [185, 198]) box(x, 680, 7, 24, 2, bg);
    for (let j of [-1, 1]) {
      let x = 195 + j * 94;
      path(
        [
          [x - 8 * j, 682],
          [x - 8 * j, 702],
          [x + 7 * j, 692],
        ],
        ink,
        1,
        true,
      );
      box(x + 8 * j, 682, 3, 20, 1, ink);
    }
  }
  let status = k === 1 ? "white" : ink;
  txt("9:41", 29, 31, 14, status);
  for (let j = 0; j < 4; j++)
    box(303 + j * 5, 31 - j * 3, 3, 3 + j * 3, 1, status);
  box(331, 21, 24, 12, 3, status);
  box(355, 25, 2, 5, 1, status);
  box(20, 762, 350, 1, 0, ink + "23");
  [
    ["Today", "Run", "History", "Profile"],
    ["Today", "Discover", "Saved", "You"],
    ["Listen", "Radio", "Library", "Search"],
  ][k].forEach((t, j) => {
    let x = 62 + j * 89;
    txt(
      t,
      x,
      799,
      13,
      j === i % 4 ? (k === 0 ? a : ink) : muted,
      "Inter",
      "center",
    );
    if (j === i % 4) circle(x, 776, 3, a);
  });
  box(128, 829, 134, 5, 3, ink);
  return c.toDataURL("image/webp", 0.97);
}
