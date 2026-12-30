const names = [
  "Field Notes",
  "Night Shift",
  "Daylight",
  "Pulse",
  "Sunday",
  "Orbit",
  "Showroom",
  "Playground",
  "In Focus",
  "Workbench",
];
const order = [0, 7, 3, 8, 1, 9, 2, 5, 6, 4];
const stage = document.querySelector(".stage");
const deck = document.querySelector(".deck");
const choice = document.querySelector("#choice");
const [prev, next] = document.querySelectorAll(".controls button");
let current = 0;
const cards = order.map((id) => {
  const link = document.createElement("a");
  link.href = "../studio/index.html?template=" + id;
  link.setAttribute("aria-label", "Use " + names[id] + " template");
  const image = new Image();
  image.alt = names[id];
  image.src = "covers/p" + id + ".webp";
  image.draggable = false;
  link.append(image);
  deck.append(link);
  return link;
});
function show(delta) {
  current = (current + delta + cards.length) % cards.length;
  cards.forEach((card, i) => {
    const half = Math.floor(cards.length / 2);
    const distance =
      ((i - current + cards.length + half) % cards.length) - half;
    const depth = Math.abs(distance);
    card.style.setProperty("--x", distance);
    card.style.setProperty("--depth", depth);
    card.style.zIndex = 5 - depth;
    card.inert = depth > 3;
    card.tabIndex = -1;
  });
  choice.href = cards[current].href;
  choice.textContent = "Use " + names[order[current]] + " ↗";
}
prev.onclick = () => show(-1);
next.onclick = () => show(1);
document.querySelector("#templates").onkeydown = (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    show(e.key === "ArrowLeft" ? -1 : 1);
  }
};
let start;
stage.addEventListener(
  "touchstart",
  (e) => {
    start = e.touches[0].clientX;
  },
  { passive: true },
);
stage.addEventListener(
  "touchend",
  (e) => {
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 38) {
      e.preventDefault();
      show(dx < 0 ? 1 : -1);
    }
  },
  { passive: false },
);
show(0);
