import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from 'canvas';
import sharp from 'sharp';

async function loadRaster(p) {
  if (p.toLowerCase().endsWith('.webp')) {
    const buf = await sharp(p).png().toBuffer();
    return loadImage(buf);
  }
  return loadImage(p);
}
import { v19StudioScripts, repoRoot } from './v19-script-list.mjs';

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
const RIVA_IMGS = RIVA_TITLES.map((_, i) => `landing/media/demo9-${i}.webp`);
const FREE_EDITIONS = [0, 1, 2];

function createDocument() {
  const images = new Map();
  const empty = () => {};
  const gradient = () => ({ addColorStop: empty });
  const box = () => ({ x: 0, y: 0, width: 900, height: 600 });
  const byId = new Map();

  function element(tag, opts = {}) {
    const el = {
      tagName: String(tag).toUpperCase(),
      id: opts.id || '',
      parentElement: opts.parent || null,
      dataset: opts.dataset || {},
      classList: {
        add: empty,
        remove: empty,
        toggle: empty,
        contains: () => false,
      },
      scrollTo: empty,
      contains: () => false,
      closest: () => null,
      matches: () => false,
      focus: empty,
      click: empty,
      setAttribute: empty,
      insertAdjacentHTML: empty,
      insertBefore: empty,
      append: empty,
      appendChild(child) {
        this.children.push(child);
        child.parentElement = this;
      },
      remove: empty,
      style: {},
      addEventListener: empty,
      getBoundingClientRect: box,
      clientWidth: opts.clientWidth ?? 900,
      clientHeight: opts.clientHeight ?? 600,
      scrollWidth: opts.scrollWidth ?? 2000,
      scrollHeight: opts.scrollHeight ?? 100,
      scrollLeft: 0,
      firstChild: { style: {} },
      children: [],
      innerHTML: '',
      hidden: false,
      open: false,
      close: empty,
      value: '',
      files: [],
      textContent: '',
      onchange: null,
      ondragstart: null,
      ondragover: null,
      ondragleave: null,
      ondrop: null,
      ondragend: null,
      onpointermove: null,
      onkeydown: null,
      onclick: null,
    };
    el.querySelector = (q) => {
      if (q === '.hoverbox') return null;
      if (q.startsWith('#')) return byId.get(q.slice(1)) || null;
      if (q === 'progress') return null;
      return null;
    };
    el.querySelectorAll = () => [];
    el.getContext = () =>
      new Proxy(
        {
          measureText: (s) => ({ width: String(s).length * 11 }),
          createRadialGradient: gradient,
          createLinearGradient: gradient,
          createConicGradient: gradient,
          createPattern: () => ({}),
          getTransform: () => ({ inverse: () => ({}) }),
          fillStyle: '#000',
          strokeStyle: '#000',
          fillRect: empty,
          drawImage: empty,
          scale: empty,
          translate: empty,
          save: empty,
          restore: empty,
          beginPath: empty,
          roundRect: empty,
          arc: empty,
          clip: empty,
          fill: empty,
          stroke: empty,
          fillText: empty,
          createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
          putImageData: empty,
          getImageData: (x, y, w, h) => ({
            data: new Uint8ClampedArray(w * h * 4).fill(255),
            width: w,
            height: h,
          }),
          imageSmoothingQuality: 'high',
          lineWidth: 1,
          textAlign: 'left',
          letterSpacing: 0,
          font: 'bold 20px Inter',
        },
        { get: (o, k) => (k in o ? o[k] : empty) },
      );
    if (el.id) byId.set(el.id, el);
    return el;
  }

  const html = element('html');
  html.dataset = { member: '' };
  const body = element('body');
  const dialog = element('dialog');
  const strip = element('div', { id: 'strip' });
  const panel = element('div', { id: 'panel', hidden: true });
  const upload = element('input', { id: 'upload' });
  const output = element('output');
  const aside = element('aside');
  const header = element('header');
  const footer = element('footer');
  const space = element('div', { id: 'space' });
  body.appendChild(space);
  space.appendChild(strip);

  const document = {
    documentElement: html,
    body,
    fonts: { add: empty, load: async () => {} },
    activeElement: null,
    head: element('head'),
    createElement: (n) => {
      if (n === 'canvas') {
        const cv = createCanvas(1, 1);
        const ctx = cv.getContext('2d');
        ctx.canvas = cv;
        if (!cv.dataset) cv.dataset = {};
        const origDraw = ctx.drawImage.bind(ctx);
        ctx.drawImage = (img, ...args) => origDraw(img?._native ?? img?._img ?? img, ...args);
        return cv;
      }
      return element(n);
    },
    querySelector(sel) {
      if (!sel) return null;
      if (sel.startsWith('#')) return byId.get(sel.slice(1)) || null;
      if (sel === 'dialog') return dialog;
      if (sel === 'output') return output;
      if (sel === 'aside') return aside;
      if (sel === 'header') return header;
      if (sel === 'footer') return footer;
      if (sel === 'body') return body;
      if (sel.startsWith('.')) return null;
      if (sel.startsWith('[')) return null;
      return null;
    },
    querySelectorAll: () => [],
    getElementById: (id) => byId.get(id) || null,
    onclick: null,
    onkeydown: null,
  };
  Object.assign(document, {
    tagName: 'HTML',
    classList: body.classList,
    addEventListener: empty,
  });

  function resolveAsset(v) {
    if (v.startsWith('http')) return v;
    if (v.startsWith('../landing/')) return path.join(repoRoot, v.replace(/^\.\.\//, ''));
    if (v.startsWith('../assets/')) return path.join(repoRoot, v.replace(/^\.\.\//, ''));
    if (v.startsWith('brands/')) return path.join(repoRoot, 'studio', v);
    return path.join(repoRoot, 'studio', v.replace(/^\//, ''));
  }

  class Image {
    constructor() {
      this.width = 600;
      this.height = 800;
      this._src = '';
      this._load = Promise.resolve();
    }
    set src(v) {
      this._src = v;
      const p = resolveAsset(v);
      this._load = loadRaster(p)
        .then((img) => {
          this._native = img;
          this.width = img.width;
          this.height = img.height;
          images.set(v, img);
        })
        .catch((err) => {
          console.warn('Image load failed', v, err.message);
        });
    }
    get src() {
      return this._src;
    }
    async decode() {
      await this._load;
      return this;
    }
  }

  return { document, Image, images };
}

export async function createV19Context() {
  process.chdir(repoRoot);
  let code = '';
  for (const rel of v19StudioScripts) {
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) continue;
    code += fs.readFileSync(abs, 'utf8') + '\n;\n';
  }
  code = code.replace(/\nstart\(\)\s*$/, '');

  const { document, Image } = createDocument();
  const empty = () => {};
  const window = {
    document,
    location: { search: '' },
    addEventListener: empty,
    removeEventListener: empty,
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
    visualViewport: { addEventListener: empty, removeEventListener: empty },
    innerWidth: 1400,
    navigator: { userAgent: 'framekit-phase1' },
  };
  const ctx = vm.createContext({
    document,
    window,
    structuredClone,
    console,
    setTimeout,
    clearTimeout,
    location: window.location,
    Image,
    FontFace: class {
      async load() {}
    },
    IntersectionObserver: class {
      disconnect() {}
    },
    URLSearchParams,
    Path2D: class {},
    innerWidth: 1400,
    navigator: window.navigator,
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
  });

  vm.runInContext(code, ctx);
  return ctx;
}

export function setupRivaProject(ctx) {
  vm.runInContext(
  `(() => {
    const titles = ${JSON.stringify(RIVA_TITLES)};
    const sigs = ${JSON.stringify(RIVA_SIGS)};
    const imgs = ${JSON.stringify(RIVA_IMGS)};
    state.projects = [makeSet('Riva', setsLibrary[0], true, true)];
    state.pi = 0;
    const shots = state.projects[0].lists[0].sets[0].shots;
    while (shots.length < titles.length) shots.push(copy(shots[shots.length - 1]));
    shots.forEach((a, i) => {
      a.title = titles[i];
      a.starterTitle = titles[i];
      a.img = '../' + imgs[i];
      a.color = sigs[i][0];
      a.fg = sigs[i][1];
      a.angle = [0, -7, 7, -4, 0][i];
      a.effect = 'Solid';
      delete a.surface;
    });
    sync();
  })()`,
    ctx,
  );
}

export function setupFreeEditionScreens(ctx) {
  vm.runInContext(
  `(() => {
    state.projects = [Editions.make(0), Editions.make(1), Editions.make(2)];
    state.pi = 0;
    sync();
  })()`,
    ctx,
  );
}

function awaitReady(ctx) {
  return vm.runInContext('(async()=>{await ready})()', ctx);
}

export async function renderRivaScreen(ctx, slot, preview = 3) {
  await awaitReady(ctx);
  const canvas = createCanvas(10, 10);
  const script = `(async()=>{
    const cv = document.createElement('canvas');
    await render(cv, view(d.shots[${slot}]), {...d, slot:${slot}, lang:'en-US'}, ${preview});
    return {w:cv.width,h:cv.height,data:cv.toBuffer('image/png')};
  })()`;
  const result = await vm.runInContext(script, ctx);
  return { width: result.w, height: result.h, png: result.data };
}

export async function renderFreeEditionScreen(ctx, editionIndex, slot, preview = 3) {
  await awaitReady(ctx);
  const script = `(async()=>{
    state.pi = ${editionIndex};
    sync();
    const cv = document.createElement('canvas');
    await render(cv, view(d.shots[${slot}]), {...d, slot:${slot}, lang:'en-US'}, ${preview});
    return {w:cv.width,h:cv.height,data:cv.toBuffer('image/png')};
  })()`;
  const result = await vm.runInContext(script, ctx);
  return { width: result.w, height: result.h, png: result.data };
}

export { RIVA_TITLES, FREE_EDITIONS };