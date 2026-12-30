const Compare = (() => {
  const data = [
    [
      "Stride",
      "Running",
      "Bold condensed type, acid green and a close-up of the route.",
    ],
    [
      "Sola",
      "Meditation",
      "Soft landscapes, editorial headlines and a palette for every mood.",
    ],
    [
      "Stereo",
      "Music",
      "Expressive cover art, oversized type and a new color for every track.",
    ],
  ];
  function mount(root, k = 0, pro = true, open = null, apply = null) {
    root.classList.add("editionLab");
    root.innerHTML =
      '<div class="edTop"><div class="edApps">' +
      data
        .map(
          ([name, type], i) =>
            '<button type="button" data-ed="' +
            i +
            '">' +
            name +
            "<small>" +
            type +
            "</small></button>",
        )
        .join("") +
      '</div><div class="edSwitch"><button data-tier="0">Free</button><button data-tier="1">✦ Pro</button></div></div><div class="edFilm" tabindex="0" role="region" aria-label="Five screenshots"></div><div class="edPager"><button type="button" aria-label="Previous screenshot">←</button><span aria-live="polite"></span><button type="button" aria-label="Next screenshot">→</button></div><div class="edFoot"><div aria-live="polite"></div><button class="edOpen"></button></div>';
    const find = (s) => root.querySelector(s);
    if (apply) {
      const b = document.createElement("button");
      b.className = "edApply";
      b.onclick = () => apply(k, pro);
      root.append(b);
    }
    const film=find(".edFilm"), pager=find(".edPager")
    const arrows=pager.querySelectorAll("button")
    function position(){
      if(!film.children?.length||arrows.length<2)return
      const delta=film.children[1]?.offsetLeft-film.children[0]?.offsetLeft
      const first=delta>0?Math.round(film.scrollLeft/delta):0
      arrows[0].disabled=film.scrollLeft<2
      arrows[1].disabled=film.scrollLeft+film.clientWidth>=film.scrollWidth-2
      pager.querySelector("span").textContent=(first+1)+"–"+Math.min(first+2,5)+" of 5"
    }
    arrows.forEach((button,i)=>button.onclick=()=>{
      const step=film.children[1].offsetLeft-film.children[0].offsetLeft
      film.scrollBy({left:i?step:-step,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
    })
    film.onscroll=position
    if(typeof ResizeObserver!=='undefined')new ResizeObserver(position).observe(film)
    function draw() {
      for (let b of root.querySelectorAll("[data-ed]"))
        b.setAttribute("aria-pressed", +b.dataset.ed === k);
      for (let b of root.querySelectorAll("[data-tier]"))
        b.setAttribute("aria-pressed", !!+b.dataset.tier === pro);
      find(".edFilm").innerHTML = Array.from(
        { length: 5 },
        (_, i) =>
          '<img loading="lazy" src="../landing/media/edition' +
          k +
          Number(pro) +
          i +
          '.webp" alt="' +
          data[k][0] +
          " " +
          (pro ? "Pro" : "Free") +
          " screenshot " +
          (i + 1) +
          '">',
      ).join("");
      film.scrollLeft=0
      position()
      find(".edFoot div").innerHTML =
        "<b>" +
        data[k][0] +
        " · " +
        (pro ? "Pro collection" : "Free starter") +
        "</b><p>" +
        (pro
          ? data[k][2]
          : "Editable patterned backgrounds, five layouts and individual PNG exports.") +
        "</p>";
      if (apply)
        find(".edApply").textContent =
          "Apply " +
          data[k][0] +
          " " +
          (pro ? "Pro" : "Free") +
          " to a copy of my project →";
      find(".edOpen").textContent = pro ? "Edit Pro sample ↗" : "Start free ↗";
    }
    for (let b of root.querySelectorAll("[data-ed]"))
      b.onclick = () => {
        k = +b.dataset.ed;
        draw();
      };
    for (let b of root.querySelectorAll("[data-tier]"))
      b.onclick = () => {
        pro = !!+b.dataset.tier;
        draw();
      };
    find(".edOpen").onclick = () =>
      open
        ? open(k, pro)
        : location.assign(
            "../studio/index.html?edition=" +
              k +
              "&style=" +
              (pro ? "pro" : "free"),
          );
    draw();
  }
  return { mount };
})();
if (document.querySelector("#editionsLab"))
  Compare.mount(document.querySelector("#editionsLab"));
