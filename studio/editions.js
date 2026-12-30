const Editions = (() => {
  const catalog = [
    [
      "Stride",
      [
        "Run your city",
        "Find a route",
        "See your pace",
        "Train smarter",
        "Race day ready",
      ],
      ["#caff48", "#12241a", "#f3f6dc", "#caff48", "#12241a"],
      "Barlow",
    ],
    [
      "Sola",
      [
        "Start softly",
        "Just breathe",
        "Drift to sleep",
        "Find your focus",
        "Slow down",
      ],
      ["#f9d4bc", "#b6e4df", "#322251", "#fff1dc", "#ebc7eb"],
      "Playfair",
    ],
    [
      "Stereo",
      [
        "Find your sound",
        "Discover artists",
        "Play it again",
        "Save your mix",
        "Tune in live",
      ],
      ["#ff603c", "#c7c3ff", "#dcfa77", "#191720", "#87ebd0"],
      "Space",
    ],
  ];
  // A shared rhythm with different accents on each frame.
  function starter(k,i) {
    const [name,kind,base,accents,tilt]=[
      ['City lanes','Tracks','#e9f7ce',['#93d648','#40b899','#86d789','#b8df38','#56c59e'],-22],
      ['Soft pools','Pools','#fff0df',['#ffae89','#a9dfd2','#b6b1fa','#f4aac7','#ffcb80'],8],
      ['Vinyl','Groove','#efe8ff',['#a68afb','#ff826a','#ed95c8','#7fb3ff','#9971f5'],-8]
    ][k]
    return {name,kind,colors:[base,accents[i],accents[(i+2)%5]],angle:tilt+i*3,power:85,grain:5,seed:k+3,scale:100,spread:true}
  }
  function make(k, pro) {
    const [name, titles, colors, font] = catalog[k];
    const q = project(name + (pro ? " · Pro" : " · Free"));
    q.edition = k;
    q.proEdition = pro;
    for (const set of q.lists[0].sets)
      set.shots = titles.map((title, i) => {
        const v = shot(i);
        arrange(v, setsLibrary[0].id, i);
        const color = pro ? colors[i] : starter(k,i).colors[0];
        Object.assign(v, {
          title,
          starterTitle: title,
          img: "../landing/media/art" + k + i + ".webp",
          demo: null,
          example: null,
          color,
          fg: ["#12241a", "#322251", "#191720"].includes(color)
            ? "#fffbed"
            : pro
              ? ["#102017", "#37214d", "#15131c"][k]
              : "#182421",
          effect: "Solid",
          badge: pro ? name.toUpperCase() + "   /   0" + (i + 1) : "",
          badgeStyle: "Outline",
          font: pro ? font : "Inter",
          size: pro ? [115, 87, 96][k] : 74,
          tracking: pro ? -2 : 0,
          align: pro && k !== 1 ? "left" : "center",
          angle: pro ? [-6, 3, 0, -4, 5][i] : 0,
          scale: pro ? [104, 94, 98, 104, 102][i] : 91,
          composition: pro && i === 1 && k !== 1 ? "detail" : "hero",
          layout: pro && i === 3 ? "Bottom" : "Full device",
          frame: pro ? "Titanium" : "Black",
        });
        if (!pro) v.surface=starter(k,i)
        return v;
      });
    return q;
  }
  return { make, catalog, starter };
})();
