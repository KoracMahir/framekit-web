const SCRIPTS = [
  '/assets/sample.js',
  '/assets/ink.js',
  '/studio/icons.js',
  '/studio/zip.js',
  '/studio/art.js',
  '/studio/geometry.js',
  '/studio/type.js',
  '/studio/draw.js',
  '/studio/projects.js',
  '/studio/brand-art.js',
  '/studio/studio-styles.js',
  '/studio/collections.js',
  '/studio/scenes.js',
  '/studio/gallery.js',
  '/studio/editor.js',
  '/studio/canvas-tools.js',
  '/studio/surfaces.js',
  '/studio/workshop.js',
  '/studio/interface.js',
  '/assets/directions.js',
  '/studio/directions.js',
  '/studio/app.js',
  '/studio/finish.js',
  '/studio/lettering.js',
  '/studio/pages.js',
  '/studio/visual.js',
  '/studio/refine.js',
  '/assets/picks.js',
  '/assets/market.js',
  '/studio/v5.js',
  '/studio/workspace.js',
  '/studio/showroom.js',
  '/assets/compare.js',
  '/studio/editions.js',
  '/studio/plans.js',
  '/studio/account.js',
];

const RIVA_TITLES = [
  'Find a cove',
  'Explore Oia',
  'Drive the coast',
  'Plan each day',
  'Save places',
];
const RIVA_SIGS = [
  ['#0755dc', '#ffffff'],
  ['#bce7ff', '#082873'],
  ['#1047bc', '#ffffff'],
  ['#86e5dc', '#102e50'],
  ['#ffdc78', '#10254a'],
];

async function loadScript(src) {
  await new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Failed ${src}`));
    document.head.append(s);
  });
}

function setupRiva() {
  state.projects = [makeSet('Riva', setsLibrary[0], true, true)];
  state.pi = 0;
  const shots = state.projects[0].lists[0].sets[0].shots;
  while (shots.length < RIVA_TITLES.length) shots.push(structuredClone(shots[shots.length - 1]));
  shots.forEach((a, i) => {
    a.title = RIVA_TITLES[i];
    a.starterTitle = RIVA_TITLES[i];
    a.img = `../landing/media/demo9-${i}.webp`;
    a.color = RIVA_SIGS[i][0];
    a.fg = RIVA_SIGS[i][1];
    a.angle = [0, -7, 7, -4, 0][i];
    a.effect = 'Solid';
    delete a.surface;
  });
  sync();
}

async function boot() {
  for (const src of SCRIPTS) await loadScript(src);
  setupRiva();
  await ready;
  const grid = document.getElementById('grid');
  for (let slot = 0; slot < 5; slot++) {
    const figure = document.createElement('figure');
    const canvas = document.createElement('canvas');
    const cap = document.createElement('figcaption');
    cap.textContent = `${slot + 1}. ${RIVA_TITLES[slot]}`;
    figure.append(canvas, cap);
    grid.append(figure);
    await render(canvas, view(d.shots[slot]), { ...d, slot, lang: 'en-US' }, 3);
  }
}

boot().catch((err) => {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<pre style="color:#b00020;padding:1rem">Renderer failed: ${err.message}</pre>`,
  );
  console.error(err);
});