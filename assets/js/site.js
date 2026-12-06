// Page: running head, scroll choreography, the instrument panel, the live region, fallbacks.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const params = new URLSearchParams(location.search);
const RENDER = params.get('render');
const DEBUG = params.get('debug') === '1';
const reduced = !matchMedia('(prefers-reduced-motion: no-preference)').matches;
const coarseMQ = matchMedia('(pointer: coarse)');
const narrowMQ = matchMedia('(max-width: 899px)');
let coarse = coarseMQ.matches;

const stage = $('#stage');
const canvas = $('#canvas');
const viewerEl = $('#viewer');
const poster = $('.stage__poster');
const status = $('#viewer-status');

// ------------------------------------------------------------------ live region
let sayTimer = 0;
// settle: announce once, after ~600 ms of quiet (slider drags); otherwise at once
function say(text, { settle = false } = {}) {
  clearTimeout(sayTimer);
  const go = () => { status.textContent = ''; requestAnimationFrame(() => { status.textContent = text; }); };
  if (settle) sayTimer = setTimeout(go, 600);
  else go();
}

// ------------------------------------------------------------------ running head
const headLabel = $('#head-label'), headFolio = $('#head-folio');
const sections = $$('[data-folio]');
let activeStepName = '';
function updateHead() {
  // below 900px the text only starts under the sticky stage, so read the line just beneath it
  const narrow = narrowMQ.matches;
  const mid = narrow ? stage.getBoundingClientRect().bottom + 24 : innerHeight * 0.4;
  let cur = sections[0];
  for (const s of sections) if (s.getBoundingClientRect().top <= mid) cur = s;
  const inStory = cur.id === 'around' && activeStepName;
  // small screens: the step name alone (or the section) and the folio, which never truncates
  const label = narrow && innerWidth < 480 ? (inStory ? activeStepName : cur.dataset.label)
    : cur.dataset.label + (inStory ? ` · ${activeStepName}` : '');
  if (headLabel.textContent !== label) headLabel.textContent = label;
  const folio = `${cur.dataset.folio} / 05`;
  if (headFolio.textContent !== folio) headFolio.textContent = folio;
}
addEventListener('scroll', () => requestAnimationFrame(updateHead), { passive: true });
updateHead();

// ------------------------------------------------------------------ data floor plate
const data = $('#data');
if (data) {
  new IntersectionObserver((es) => { for (const e of es) if (e.intersectionRatio >= 0.35) data.classList.add('is-open'); }, { threshold: [0, 0.35] }).observe(data);
}

// ------------------------------------------------------------------ fallback
function fail(err) {
  if (err) console.warn('Viewer unavailable:', err && err.message ? err.message : err);
  root.classList.add('viewer-failed');
  const tpl = $('#step-renders');
  if (tpl && !$('.step__render')) {
    for (const img of tpl.content.querySelectorAll('img')) {
      const step = $(`.step[data-step="${img.dataset.stepRender}"] .grid`);
      if (!step) continue;
      const el = img.cloneNode(true);
      el.src = el.dataset.src; el.className = 'step__render';
      step.appendChild(el);
    }
  }
}
window.__viewerFail = () => { if (!root.classList.contains('viewer-ready')) fail(); };
if (root.classList.contains('viewer-failed')) fail();

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = window.WebGL2RenderingContext && c.getContext('webgl2');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();   // release the probe context: the page keeps one
    return true;
  } catch (e) { return false; }
}

// ------------------------------------------------------------------ free regions (grid A columns)
function regionFor(ctx) {
  const r = stage.getBoundingClientRect();
  const W = r.width, H = r.height;
  if (RENDER || narrowMQ.matches) return { x: 0, y: 0, w: W, h: H };
  const g = $('#model .grid');
  const gr = g.getBoundingClientRect();
  const gap = parseFloat(getComputedStyle(g).columnGap) || 0;
  const col = (gr.width - 11 * gap) / 12;
  const wide = innerWidth >= 1200;
  const start = { hero: wide ? 6 : 7, story: wide ? 5 : 6, instrument: wide ? 4 : 5 }[ctx] || 6;
  const x = Math.max(0, gr.left - r.left + (start - 1) * (col + gap) - gap / 2);
  // the stage now sits below the running head, so the free region runs its full height
  return { x, y: 0, w: Math.max(200, W - x), h: Math.max(200, H) };
}
function setChromeRegion(reg) {
  stage.style.setProperty('--fx', `${reg.x}px`);
  stage.style.setProperty('--fy', `${reg.y}px`);
  stage.style.setProperty('--fw', `${reg.w}px`);
  stage.style.setProperty('--fh', `${reg.h}px`);
}
setChromeRegion(regionFor('hero'));

// ------------------------------------------------------------------ boot
let viewer = null;
let readyResolve, readyReject;
const ready = new Promise((res, rej) => { readyResolve = res; readyReject = rej; });
ready.catch(() => {});

async function boot() {
  if (RENDER) {
    const w = params.get('w'), h = params.get('h');
    if (w) root.style.setProperty('--rw', `${w}px`);
    if (h) root.style.setProperty('--rh', `${h}px`);
    if (params.get('paper') === '1') root.classList.add('paper');
  }
  if (!hasWebGL()) throw new Error('WebGL 2 is not available');
  const mod = await import('./viewer/index.js');
  viewer = await mod.createViewer({
    stage, canvas, viewerEl, labelsEl: $('.stage__levels'),
    reducedMotion: reduced || !!RENDER, renderMode: !!RENDER,
    modelUrl: new URL('../model/model.json', import.meta.url),
    regionFn: regionFor,
  });
  window.__lampWords = mod.lampWords;
  if (!RENDER && !/^#station-/.test(location.hash)) viewer.setLamp(STEP_LAMP.home[0], STEP_LAMP.home[1]);
  wireViewer(mod);
  await viewer.firstFrame();
  // the 20 s safety net may have shown the fallback renders while a slow connection was still loading:
  // the viewer did arrive, so take the fallback back
  if (root.classList.contains('viewer-failed')) recover();
  root.classList.add('viewer-ready');
  setTimeout(() => {
    if (root.classList.contains('viewer-failed')) return;
    poster.hidden = true; poster.setAttribute('aria-hidden', 'true');
  }, reduced ? 0 : 320);
  readyResolve(viewer);
}
function recover() {
  root.classList.remove('viewer-failed', 'viewer-slow');
  $$('.step__render').forEach((el) => { if (!el.closest('noscript')) el.remove(); });
  viewer.resize(true);
  setChromeRegion(regionFor(context));
}

boot().catch((err) => { fail(err); readyReject(err); });

// ------------------------------------------------------------------ viewer wiring
let context = 'hero';
let activeStep = 'home';
let stepToken = 0;
let instrumentMemory = null;
let stageVisible = 0.0;

function wireViewer(mod) {
  const v = viewer;
  v.on('announce', (t) => say(t));

  // ---- keyboard (only while the viewer has focus)
  viewerEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (stage.classList.contains('is-handling')) { setHandling(false); e.preventDefault(); return; }
      viewerEl.blur(); return;
    }
    v.handleKey(e);
  });
  // handling mode ends on Escape wherever focus is (e.g. still on the button that started it)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !stage.classList.contains('is-handling') || e.defaultPrevented) return;
    setHandling(false); e.preventDefault(); handleBtn.focus();
  });
  $('#focus-viewer').addEventListener('click', () => { viewerEl.tabIndex = 0; viewerEl.focus(); say('Model focused: arrow keys turn it, plus and minus zoom, Escape leaves.'); });

  // ---- touch: one finger scrolls the page unless handling mode is on
  function applyControls() {
    const handling = stage.classList.contains('is-handling');
    v.setControlsEnabled(coarse ? handling : true);
    // OrbitControls sets touch-action: none inline; on touch screens one finger must scroll the page
    canvas.style.touchAction = coarse && !handling ? 'pan-y' : 'none';
  }
  applyControls();
  coarseMQ.addEventListener('change', () => { coarse = coarseMQ.matches; if (!coarse) stage.classList.remove('is-handling'); applyControls(); });
  const handleBtn = $('#handle-toggle');
  function setHandling(on) {
    stage.classList.toggle('is-handling', on);
    handleBtn.setAttribute('aria-pressed', String(on));
    applyControls();
    say(on ? 'Turning the model: drag to turn it, pinch to zoom.' : 'Done turning the model.');
  }
  handleBtn.addEventListener('click', () => setHandling(!stage.classList.contains('is-handling')));
  $$('.tool[data-zoom]').forEach((b) => b.addEventListener('click', () => { v.markInput(); v.dollyBy(b.dataset.zoom === 'in' ? 0.88 : 1.14); }));

  // ---- stage visibility (auto-rotate needs >= 50%; handling mode ends off-screen)
  const headH = () => parseFloat(getComputedStyle(root).getPropertyValue('--head')) || 40;
  new IntersectionObserver((es) => {
    for (const e of es) stageVisible = e.isIntersecting ? e.intersectionRatio : 0;
    if (stageVisible === 0 && stage.classList.contains('is-handling')) setHandling(false);
    updateAuto();
  }, { threshold: [0, 0.5, 1], rootMargin: `-${headH()}px 0px 0px 0px` }).observe(stage);
  // the zoom tools are pinned over the stage only while the instrument is on screen
  new IntersectionObserver((es) => {
    for (const e of es) root.classList.toggle('handle-on', e.isIntersecting);
  }, { threshold: 0, rootMargin: `-${headH()}px 0px 0px 0px` }).observe($('#handle'));
  document.addEventListener('visibilitychange', updateAuto);

  // ---- panel
  wirePanel(mod);

  // ---- station label
  const stName = $('#station-name');
  v.on('station-start', (id, st) => { stName.textContent = id ? st.name : 'Free'; syncViews(id); stationLamp(id, st); });
  v.on('station', (id, st) => { stName.textContent = id ? st.name : 'Free'; syncViews(id); });
  v.on('free', () => { stName.textContent = 'Free'; syncViews(null); stationLamp(null, null); });
  v.on('contextlost', () => { poster.hidden = false; poster.removeAttribute('aria-hidden'); });
  v.on('contextrestored', () => { poster.hidden = true; });

  // ---- steps
  observeSteps();
  narrowMQ.addEventListener('change', () => { observeSteps(); updateHead(); });
  addEventListener('resize', () => setChromeRegion(regionFor(context)));
  addEventListener('resize', () => requestAnimationFrame(updateHead));

  // ---- deep links
  addEventListener('hashchange', deepLink);
  deepLink(true);

  // ---- test hook
  window.__model = {
    ready, viewer: v, renderer: v.renderer, scene: v.scene, camera: v.camera,
    setStation(id, o = {}) { v.setStation(id, o); return settle(); },
    setExplode(t, o = { instant: true }) { v.setLevels(t, o); return settle(); },
    setCut(s, mode = 'plan') { if (s === null || s === undefined) v.setCut('none', 0.69, { instant: true }); else v.setCut(mode, s, { instant: true }); return settle(); },
    setSun(t, height) { v.setLamp(-180 + 360 * t, height ?? v.state.lamp.height); return settle(); },
    setMode(name) {
      if (name === 'drawing' || name === 'line') return v.setDrawing(true).then(() => v.setGuesses(false)).then(settle);
      if (name === 'guesses') return v.setDrawing(true).then(() => v.setGuesses(true)).then(settle);
      return v.setDrawing(false).then(settle);
    },
    reset() { v.reset({ instant: true }); return settle(); },
    settled: settle,
    get frames() { return v.frames; },
    elements: () => v.elementList(),
  };
  if (DEBUG) {
    window.__viewer = {
      get frames() { return v.frames; }, meshes: v.meshes, textures: v.textures, get state() { return v.state; },
      get info() { return v.renderer.info; }, setStation: (id) => v.setStation(id), viewer: v,
    };
  }
  if (RENDER) renderMode();
}

function settle() {
  return new Promise((res) => {
    const check = () => { if (!viewer.isBusy()) requestAnimationFrame(() => requestAnimationFrame(() => res())); else setTimeout(check, 30); };
    viewer.invalidate(); setTimeout(check, 30);
  });
}

// ------------------------------------------------------------------ step states (DESIGN §9.6)
const STEP_STATION = { home: 'overview', s1: 'view-1', s2: 'view-2', s3: 'view-3', s4: 'view-4', plan: 'plan', circle: 'circle' };
const STEP_LAMP = { home: [-55, 42], s4: [-60, 26], plan: [-45, 55], circle: [-70, 30] };

// a station may ask for its own lamp (the Elevation needs raking light); it is undone on leaving,
// and never overrides a lamp the reader has set by hand
let lampBefore = null, lampTouched = false;
function stationLamp(id, st) {
  const v = viewer;
  if (!v || context !== 'instrument') return;
  if (st && st.lamp && id) {
    if (lampTouched) return;
    if (!lampBefore) lampBefore = { ...v.state.lampGoal };
    v.setLamp(st.lamp[0], st.lamp[1], { duration: reduced ? 0 : 600 });
  } else if (lampBefore) {
    if (!lampTouched) v.setLamp(lampBefore.offset, lampBefore.height, { duration: reduced ? 0 : 600 });
    lampBefore = null;
  }
}
const CTX = (step) => (step === 'home' ? 'hero' : step === 'instrument' ? 'instrument' : 'story');

function applyStep(step, { instant = false } = {}) {
  const v = viewer;
  if (!v) return;
  const token = ++stepToken;
  const live = () => token === stepToken;
  const prevContext = context;
  if (prevContext === 'instrument' && step !== 'instrument') instrumentMemory = snapshot();
  context = CTX(step);
  root.classList.toggle('in-instrument', context === 'instrument');
  root.classList.toggle('in-story', context === 'story');
  if (prevContext === 'instrument' && context !== 'instrument') {
    lampBefore = null;
    // the pinned tools hide outside the instrument: do not let focus fall to <body>
    const a = document.activeElement;
    if (a && a.closest && a.closest('.stage__tools')) {
      const h = $(`.step[data-step="${step}"] h3`) || $(`.step[data-step="${step}"] h1`) || $('#h-handle');
      h.tabIndex = -1; h.focus({ preventScroll: true });
    }
  }
  v.setContext(context, { reframe: false });
  setChromeRegion(regionFor(context));
  viewerEl.tabIndex = context === 'story' ? -1 : 0;
  v.setZoomEnabled(true);
  updateAuto();

  if (step === 'instrument') {
    const m = instrumentMemory;
    if (!m) { v.reset({ instant }); return; }
    restore(m, instant);
    return;
  }

  const lamp = STEP_LAMP[step] || [v.LAMP_DEFAULT.offset, v.LAMP_DEFAULT.height];
  v.setLamp(lamp[0], lamp[1], { duration: instant ? 0 : 600 });
  if (step !== 'plan') {
    if (v.state.drawing) v.setDrawing(false, { announce: false });
    v.setRegulating(false, { instant });
    if (v.state.cutMode !== 'none') v.setCut('none', v.state.cutS, { instant: true, announce: false });
  }
  if (step !== 'levels' && v.state.levels > 0) v.setLevels(0, { instant, announce: false });

  if (step === 'levels') {
    // steeper (phi is from the vertical): the bands separate on screen as well as in space
    const dur = v.setStation('overview', { instant, t: 1, theta: 52 * Math.PI / 180, phi: 66 * Math.PI / 180, announce: false, quiet: true });
    v.setLevels(1, { instant, delay: dur * 0.4, announce: false });
    say('Three levels: lifted apart.');
    return;
  }
  if (step === 'plan') {
    v.setCut('none', 0.69, { instant: true, announce: false });
    const dur = v.setStation('plan', { instant, announce: false, quiet: true, onArrive: () => {
      if (!live()) return;
      v.setCut('plan', 0.69, { instant, descend: !instant, announce: false });
      v.setRegulating(true, { instant, delay: instant ? 0 : 700 });
    } });
    if (instant) v.setDrawing(true, { announce: false });
    else setTimeout(() => { if (live()) v.setDrawing(true, { announce: false }); }, dur / 2);
    say('Plan: cut through the middle level and drawn in line.');
    return;
  }
  const st = STEP_STATION[step];
  v.setStation(st, { instant, quiet: step === 'circle' || step === 'home', announce: step !== 'home' && step !== 'circle' });
  if (step === 'circle') say('A round hole, close up.');
}

function snapshot() {
  const v = viewer;
  return { station: v.state.station, view: v.readView(), fitD: v.fitD, levels: v.state.levels, cut: v.state.cutMode, s: v.state.cutS,
    lamp: { ...(lampBefore || v.state.lampGoal) }, drawing: v.state.drawing, guesses: v.state.guesses };
}
function restore(m, instant) {
  const v = viewer;
  lampBefore = null;
  v.setLamp(m.lamp.offset, m.lamp.height, { duration: instant ? 0 : 600 });   // before the station, which may bring its own lamp
  if (m.station) v.setStation(m.station, { instant, announce: false });
  else v.goToView({ ...m.view, region: regionFor('instrument') }, { instant, fit: m.fitD });
  v.setLevels(m.levels, { instant, announce: false });
  if (m.cut !== 'none') v.setCut(m.cut, m.s, { instant, announce: false });
  else v.setCut('none', m.s, { instant: true, announce: false });
  v.setDrawing(m.drawing, { announce: false }).then(() => m.guesses && v.setGuesses(true, { announce: false }));
  v.setRegulating(false, { instant: true });
}

function updateAuto() {
  if (!viewer) return;
  viewer.setAutoRotateAllowed(activeStep === 'home' && stageVisible >= 0.5 && !document.hidden && !reduced);
}

let stepIO = null;
function observeSteps() {
  const steps = $$('.step[data-step]');
  let pending = 0;
  if (stepIO) stepIO.disconnect();
  const band = narrowMQ.matches ? '-68% 0px -22% 0px' : '-45% 0px -45% 0px';
  const io = stepIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const step = e.target.dataset.step;
      if (step === activeStep) continue;
      activeStep = step;
      activeStepName = e.target.dataset.name || '';
      updateHead();
      clearTimeout(pending);
      updateAuto();
      pending = setTimeout(() => applyStep(step, { instant: reduced }), 250);
    }
  }, { rootMargin: band, threshold: 0 });
  steps.forEach((s) => io.observe(s));
}

// ------------------------------------------------------------------ deep links: #station-<id>
function deepLink(initial) {
  const m = /^#station-([\w-]+)$/.exec(location.hash);
  if (!m || !viewer || !viewer.stations.get(m[1])) return;
  const id = m[1];
  const handle = $('#handle');
  handle.scrollIntoView({ behavior: 'instant', block: 'start' });
  activeStep = 'instrument';
  instrumentMemory = { station: id, view: viewer.readView(), levels: 0, cut: 'none', s: 0.69, lamp: { ...viewer.LAMP_DEFAULT }, drawing: false, guesses: false };
  applyStep('instrument', { instant: initial === true || reduced });
}

// ------------------------------------------------------------------ panel
let syncViews = () => {};
function wirePanel(mod) {
  const v = viewer;
  const form = $('#panel');
  form.addEventListener('submit', (e) => e.preventDefault());
  const viewBtns = $$('#views button');
  syncViews = (id) => viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.station === id)));
  viewBtns.forEach((b) => b.addEventListener('click', () => {
    v.markInput();
    v.setStation(b.dataset.station);
    if (context === 'instrument') history.replaceState(null, '', `#station-${b.dataset.station}`);
  }));

  // levels
  const lvBtn = $('#levels-toggle'), lvRange = $('#levels-range');
  const lvWords = (n) => (n === 0 ? 'Together' : n < 40 ? 'Slightly apart' : n < 80 ? 'Apart' : 'Fully apart');
  const syncLevels = (t) => {
    const n = Math.round(t * 100);
    lvRange.value = n; lvRange.setAttribute('aria-valuetext', lvWords(n));
    lvBtn.setAttribute('aria-pressed', String(n > 0));
  };
  lvBtn.addEventListener('click', () => { v.markInput(); const on = lvBtn.getAttribute('aria-pressed') !== 'true'; v.setLevels(on ? 1 : 0, { refit: true }); syncLevels(on ? 1 : 0); });
  lvRange.addEventListener('input', () => { v.markInput(); const t = lvRange.value / 100; v.setLevels(t, { instant: true, announce: false }); syncLevels(t); });
  // a focused slider already speaks its aria-valuetext; announce only drags, once they settle
  const viaKeys = new WeakSet();
  for (const el of $$('#panel input[type="range"]')) {
    el.addEventListener('keydown', () => viaKeys.add(el));
    el.addEventListener('pointerdown', () => viaKeys.delete(el));
  }
  const fromPointer = (el) => !viaKeys.has(el);
  lvRange.addEventListener('change', () => { if (fromPointer(lvRange)) say(`Separation: ${lvWords(Number(lvRange.value)).toLowerCase()}.`, { settle: true }); });
  v.on('levels-target', syncLevels);

  // cut
  const cutBtns = $$('#cut-modes button'), cutRange = $('#cut-range'), ticks = $('#cut-ticks');
  const lo = v.box.min.y, D = v.model.datums.map((d) => d * 0.01);
  const sOfH = (h) => (h - 0.12) / (v.box.max.y + 0.02 - 0.12);
  ticks.innerHTML = '';
  [['Lower level', sOfH((Math.max(lo, 0.12) + D[0]) / 2)], ['Middle level', 0.69]].forEach(([name, s]) => {
    const t = document.createElement('span'); t.textContent = name; t.style.left = `calc(9px + (100% - 18px) * ${s.toFixed(3)})`; ticks.appendChild(t);
  });
  const syncCut = (mode, s) => {
    cutBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cut === mode)));
    cutRange.disabled = mode === 'none';
    cutRange.value = Math.round(s * 100);
    cutRange.setAttribute('aria-valuetext', v.cutWords(mode, s));
    ticks.hidden = mode !== 'plan';
  };
  const DEFAULT_S = { plan: 0.69, across: 0.55, turned: 0.5 };
  cutBtns.forEach((b) => b.addEventListener('click', () => {
    v.markInput();
    const mode = b.dataset.cut;
    if (mode !== 'none' && v.state.levels > 0) say('Levels set down for the cut.');
    v.setCut(mode, mode === 'none' ? v.state.cutS : DEFAULT_S[mode], { suggest: true, blade: mode !== 'none' });
  }));
  cutRange.addEventListener('input', () => { v.markInput(); v.setCut(v.state.cutMode, cutRange.value / 100, { instant: true, blade: true, announce: false }); });
  cutRange.addEventListener('change', () => { if (fromPointer(cutRange)) say(`${v.cutWords(v.state.cutMode, cutRange.value / 100)}.`, { settle: true }); });
  v.on('cut', syncCut);
  syncCut('none', 0.69);

  // lamp
  const dir = $('#lamp-dir'), height = $('#lamp-height'), readout = $('#lamp-readout');
  const W = mod.lampWords;
  const syncLamp = (o, h) => {
    dir.value = Math.round(o); height.value = Math.round(h);
    dir.setAttribute('aria-valuetext', W.dir(o)); height.setAttribute('aria-valuetext', W.height(h));
    readout.textContent = `${W.dir(o)}, ${W.height(h).toLowerCase()}.`;
  };
  const lampInput = () => { v.markInput(); lampTouched = true; v.setLamp(Number(dir.value), Number(height.value)); syncLamp(Number(dir.value), Number(height.value)); };
  dir.addEventListener('input', lampInput); height.addEventListener('input', lampInput);
  const lampSay = (el) => () => { if (fromPointer(el)) say(`Lamp ${W.dir(Number(dir.value)).toLowerCase()}, ${W.height(Number(height.value)).toLowerCase()}.`, { settle: true }); };
  dir.addEventListener('change', lampSay(dir)); height.addEventListener('change', lampSay(height));
  v.on('lamp', (l) => syncLamp(l.offset, l.height));

  // drawing
  const dBtn = $('#drawing-toggle'), gBtn = $('#guesses-toggle'), legend = $('#guesses-legend');
  dBtn.addEventListener('click', () => { v.markInput(); v.setDrawing(dBtn.getAttribute('aria-pressed') !== 'true'); });
  gBtn.addEventListener('click', () => { v.markInput(); v.setGuesses(gBtn.getAttribute('aria-pressed') !== 'true'); });
  v.on('drawing', (on) => { dBtn.setAttribute('aria-pressed', String(on)); gBtn.disabled = !on; if (!on) { gBtn.setAttribute('aria-pressed', 'false'); legend.hidden = true; } });
  v.on('guesses', (on) => { gBtn.setAttribute('aria-pressed', String(on)); legend.hidden = !on; });

  // reset
  $('#reset').addEventListener('click', () => { v.markInput(); lampTouched = false; lampBefore = null; v.reset(); });
  v.on('reset', () => { syncLevels(0); syncCut('none', 0.69); syncLamp(v.LAMP_DEFAULT.offset, v.LAMP_DEFAULT.height); });
}

// ------------------------------------------------------------------ ?render=<step|station>&w=&h=&exact=1
async function renderMode() {
  const v = viewer;
  const key = RENDER;
  const steps = ['home', 's1', 's2', 's3', 's4', 'plan', 'levels', 'circle'];
  if (steps.includes(key)) {
    activeStep = key;
    applyStep(key, { instant: true });
    if (key === 'plan') { await v.setDrawing(true, { announce: false }); await v.ensureLines(); v.setRegulating(true, { instant: true }); await v.ensureLines(); }
  } else if (v.stations.get(key)) {
    v.setStation(key, { instant: true, exact: params.get('exact') === '1' });
  }
  if (params.get('levels')) v.setLevels(Number(params.get('levels')), { instant: true });
  if (params.get('drawing') === '1') await v.setDrawing(true);
  await new Promise((r) => setTimeout(r, 60));
  v.renderNow();
  root.dataset.rendered = '1';
}
