// createViewer(stage) -> one renderer for the whole page. Renders on demand only.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildModel, splitByGroup } from './model.js';
import { createMaterials } from './materials.js';
import { makeGrain, makeScuff } from './grain.js';
import { Tweens, easeInOutCubic, easeBlade } from './tween.js';
import { ContactShadow } from './contact-shadow.js';
import { createCut, PARK } from './cut.js';
import { buildStations, dirFrom, fovRule, fitDistance, boxCorners, MIN_POLAR, MAX_POLAR } from './stations.js';

const D2R = Math.PI / 180;
const CLASS_OF = { wall: 'board', mullion: 'board', deck: 'deck', slab: 'card', stair: 'card' };
const LEVEL_NAMES = ['Lower level', 'Middle level', 'Upper level'];
const LAMP_DEFAULT = { offset: -40, height: 50 };

export const lampWords = {
  dir(v) { const a = Math.abs(v); if (a <= 20) return 'From behind you'; if (a > 100) return 'From behind the model'; return v < 0 ? 'From your left' : 'From your right'; },
  height(v) { return v < 25 ? 'Low' : v <= 55 ? 'Middle' : 'High'; },
};

export async function createViewer(opts) {
  const { stage, canvas, viewerEl, labelsEl, reducedMotion = false, renderMode = false, modelUrl } = opts;
  const listeners = {};
  const emit = (ev, ...a) => (listeners[ev] || []).forEach((f) => f(...a));
  const announce = (text) => emit('announce', text);

  // ------------------------------------------------------------ renderer
  const coarse = matchMedia('(pointer: coarse)').matches;
  const lowTier = coarse || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  let dprCap = renderMode ? 1 : 2;
  let dpr = Math.min(devicePixelRatio || 1, lowTier ? 1.5 : dprCap);
  if (renderMode) dpr = 1;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true,
    stencil: true, powerPreference: 'default', preserveDrawingBuffer: !!renderMode });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.localClippingEnabled = true;
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = null;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.5;
  pmrem.dispose();

  // ------------------------------------------------------------ data + geometry
  const t0 = performance.now();
  const data = await (await fetch(modelUrl)).json();
  const model = buildModel(data);
  const { elements, frame } = model;
  const datums = model.datums.map((d) => d * 0.01);
  const box = model.box.clone();
  const R = box.getBoundingSphere(new THREE.Sphere()).radius;
  const center = box.getCenter(new THREE.Vector3());
  const thetaB = data.meta.gridB.angleDeg * D2R;

  const grain = makeGrain(renderer);
  const scuff = makeScuff();
  const mats = createMaterials({ grain, scuff });

  const cut = createCut({ box, thetaB, caps: mats.caps, solids: {
    board: mergeGeometries(elements.filter((e) => CLASS_OF[e.kind] !== 'card').map((e) => e.geometry)),
    card: mergeGeometries(elements.filter((e) => CLASS_OF[e.kind] === 'card').map((e) => e.geometry)),
  } });

  const modelRoot = new THREE.Group(); modelRoot.name = 'model';
  scene.add(modelRoot);
  const lo = [null, datums[0], datums[1]], hi = [datums[0], datums[1], null];
  const bands = [0, 1, 2].map((b) => {
    const planes = [cut.plane];
    const loP = lo[b] !== null ? new THREE.Plane(new THREE.Vector3(0, 1, 0), -lo[b]) : null;
    const hiP = hi[b] !== null ? new THREE.Plane(new THREE.Vector3(0, -1, 0), hi[b]) : null;
    if (loP) planes.push(loP);
    if (hiP) planes.push(hiP);
    const group = new THREE.Group(); group.name = `level-${b}`;
    modelRoot.add(group);
    const set = mats.bandSet(planes, b);
    const bbox = new THREE.Box3();
    return { index: b, planes, loP, hiP, group, set, meshes: [], scores: [], bbox };
  });

  const matPair = (set, cls) => (cls === 'board' ? [set.boardFace, set.boardEdge] : cls === 'deck' ? [set.boardPale, set.boardEdge] : [set.cardFace, set.cardEdge]);
  for (const band of bands) {
    for (const cls of ['board', 'deck', 'card']) {
      const parts = elements.filter((e) => e.bands.includes(band.index) && CLASS_OF[e.kind] === cls);
      if (!parts.length) continue;
      const faces = [], edges = [];
      for (const e of parts) {
        const [f, g] = splitByGroup(e.geometry);
        if (f) faces.push(f); if (g) edges.push(g);
        const eb = e.box.clone();
        if (lo[band.index] !== null) eb.min.y = Math.max(eb.min.y, lo[band.index]);
        if (hi[band.index] !== null) eb.max.y = Math.min(eb.max.y, hi[band.index]);
        band.bbox.union(eb);
      }
      const geom = mergeGeometries([mergeGeometries(faces), mergeGeometries(edges)], true);
      const mesh = new THREE.Mesh(geom, matPair(band.set, cls));
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.userData = { kind: cls, level: band.index, ids: parts.map((e) => e.id) };
      mesh.userData.modelMats = mesh.material;
      band.meshes.push(mesh);
      band.group.add(mesh);
    }
    for (const e of elements) {
      if (!e.score || !e.bands.includes(band.index)) continue;
      const g = new THREE.BufferGeometry().setFromPoints(e.score);
      const l = new THREE.LineSegments(g, band.set.score);
      l.userData = { kind: 'score', level: band.index };
      l.renderOrder = 1;
      band.scores.push(l);
      band.group.add(l);
    }
  }
  const buildMs = performance.now() - t0;

  // ------------------------------------------------------------ ground, contact shadow, lights
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), mats.ground);
  ground.receiveShadow = true; ground.renderOrder = -2; ground.name = 'ground';
  scene.add(ground);
  const contact = new ContactShadow({ renderer, scene, box, cutPlane: cut.plane });
  scene.add(contact.group);
  scene.add(cut.group);

  const key = new THREE.DirectionalLight(0xfff1de, 1.3);
  key.name = 'lamp';
  key.castShadow = true;
  const shadowSize = lowTier ? 1024 : 2048;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0015;
  key.shadow.normalBias = 0.006;   // about one shadow texel: no acne banding on large board faces
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xe9eef4, 0.45);
  rim.name = 'rim';
  scene.add(rim, rim.target);

  // ------------------------------------------------------------ camera + controls
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = reducedMotion ? 0.25 : 0.08;
  controls.rotateSpeed = 0.6; controls.zoomSpeed = 0.8; controls.panSpeed = 0.6;
  controls.screenSpacePanning = true;
  controls.minPolarAngle = MIN_POLAR;
  controls.maxPolarAngle = MAX_POLAR;
  controls.cursor.copy(center);
  controls.maxTargetRadius = 0.6 * R;
  controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0;
  controls.target.copy(center);

  const stations = buildStations(data, frame, box);
  const tweens = new Tweens();
  const ms = (d) => (reducedMotion ? 0 : d);

  // ------------------------------------------------------------ state
  const state = {
    station: null, context: 'hero',
    levels: 0, cutMode: 'none', cutS: 0.69,
    lamp: { ...LAMP_DEFAULT }, lampGoal: { ...LAMP_DEFAULT }, drawing: false, guesses: false,
    fov: 30, region: { x: 0, y: 0, w: 1, h: 1 }, W: 1, H: 1, exact: false,
  };
  let regionFn = opts.regionFn || (() => ({ x: 0, y: 0, w: state.W, h: state.H }));

  // ------------------------------------------------------------ helpers: boxes
  const offsets = () => [0, 0.9 * state.levels, 1.8 * state.levels];
  function currentBox(t = state.levels) {
    const off = [0, 0.9 * t, 1.8 * t];
    const b = new THREE.Box3();
    bands.forEach((band, i) => { if (!band.bbox.isEmpty()) b.union(band.bbox.clone().translate(new THREE.Vector3(0, off[i], 0))); });
    return b;
  }
  // fit points: the corners of every element's own box (much tighter than the overall box)
  function fitPoints(t = state.levels) {
    const off = [0, 0.9 * t, 1.8 * t];
    const pts = [];
    for (const e of elements) {
      for (const b of e.bands) {
        const eb = e.box.clone();
        if (lo[b] !== null) eb.min.y = Math.max(eb.min.y, lo[b]);
        if (hi[b] !== null) eb.max.y = Math.min(eb.max.y, hi[b]);
        if (eb.min.y > eb.max.y) continue;
        eb.translate(new THREE.Vector3(0, off[b], 0));
        pts.push(...boxCorners(eb));
      }
    }
    return pts;
  }
  let liveBox = currentBox();
  let liveR = liveBox.getBoundingSphere(new THREE.Sphere()).radius;
  let liveCenter = liveBox.getCenter(new THREE.Vector3());

  // ------------------------------------------------------------ projection and views
  function setProjection() {
    const { W, H, region } = state;
    if (state.exact) return;
    const fovCam = 2 * Math.atan(Math.tan((state.fov * D2R) / 2) * (H / Math.max(1, region.h))) / D2R;
    camera.fov = fovCam;
    camera.aspect = W / H;
    const dx = region.x + region.w / 2 - W / 2, dy = region.y + region.h / 2 - H / 2;
    camera.setViewOffset(W, H, -dx, -dy, W, H);
    updateNearFar();
  }
  function updateNearFar() {
    const dc = camera.position.distanceTo(liveCenter);
    camera.near = Math.max(0.05, dc - 1.5 * liveR);
    camera.far = dc + 4 * liveR + 2;
    camera.updateProjectionMatrix();
  }
  function readView() {
    const off = camera.position.clone().sub(controls.target);
    const sph = new THREE.Spherical().setFromVector3(off);
    return { theta: sph.theta, phi: sph.phi, d: sph.radius, fov: state.fov, target: controls.target.clone(), region: { ...state.region } };
  }
  function writeView(v) {
    state.region = v.region; state.fov = v.fov;
    controls.target.copy(v.target);
    camera.position.copy(v.target).addScaledVector(dirFrom(v.theta, v.phi), v.d);
    camera.up.set(0, 1, 0);
    camera.lookAt(v.target);
    setProjection();
  }
  function resetControlsMotion() {
    if (controls._sphericalDelta) controls._sphericalDelta.set(0, 0, 0);
    if (controls._panOffset) controls._panOffset.set(0, 0, 0);
    if ('_scale' in controls) controls._scale = 1;
  }

  function stationView(id, { t = state.levels, theta, phi } = {}) {
    const st = stations.get(id);
    const region = regionFn(state.context);
    const aspect = region.w / region.h;
    const fov = fovRule(aspect, st.fovBase);
    const th = theta ?? st.theta, ph = phi ?? st.phi;
    const dir = dirFrom(th, ph);
    let d;
    if (st.hole) {
      const minFov = Math.min(fov, 2 * Math.atan(Math.tan((fov * D2R) / 2) * aspect) / D2R);
      d = (2 * st.hole.r) / (st.hole.span * 2 * Math.tan((minFov * D2R) / 2));
    } else {
      d = fitDistance({ dir, target: st.target, fov, aspect, pad: st.pad, box: currentBox(t), points: fitPoints(t) });
    }
    return { theta: th, phi: ph, d, fov, target: st.target.clone(), region };
  }

  function angleBetween(a, b) { return dirFrom(a.theta, a.phi).angleTo(dirFrom(b.theta, b.phi)) / D2R; }

  let fitD = 10;
  // zoom limits hang on the last fit distance; the instrument keeps the model clear of the panel
  const limits = () => ({ min: (state.context === 'instrument' ? 0.6 : 0.35) * fitD, max: 2.0 * fitD });
  function applyLimits() {
    const l = limits();
    controls.minDistance = l.min; controls.maxDistance = l.max;
  }
  function freeLimits() { controls.minDistance = 0; controls.maxDistance = Infinity; }
  function tweenView(to, { instant = false, duration, ease = easeInOutCubic, onDone, fit } = {}) {
    const from = readView();
    resetControlsMotion();
    // the tween owns the camera: OrbitControls must not clamp the radius to the old station's limits
    freeLimits();
    let dur = duration ?? THREE.MathUtils.clamp(900 + 5 * angleBetween(from, to), 900, 1800);
    const ratio = Math.max(from.fov, to.fov) / Math.min(from.fov, to.fov);
    if (duration === undefined && ratio > 2) dur = Math.max(dur, 1300);
    if (instant) dur = 0;
    let dth = to.theta - from.theta;
    dth = Math.atan2(Math.sin(dth), Math.cos(dth));
    const hA = 2 * from.d * Math.tan((from.fov * D2R) / 2), hB = 2 * to.d * Math.tan((to.fov * D2R) / 2);
    const lA = Math.log(Math.tan((from.fov * D2R) / 2)), lB = Math.log(Math.tan((to.fov * D2R) / 2));
    const L = (a, b, e) => a + (b - a) * e;
    tweens.add('camera', {
      duration: ms(dur), ease,
      update(e) {
        const fov = (2 * Math.atan(Math.exp(L(lA, lB, e)))) / D2R;
        const h = L(hA, hB, e);
        writeView({
          theta: from.theta + dth * e, phi: L(from.phi, to.phi, e), fov,
          d: h / (2 * Math.tan((fov * D2R) / 2)),
          target: from.target.clone().lerp(to.target, e),
          region: { x: L(from.region.x, to.region.x, e), y: L(from.region.y, to.region.y, e), w: L(from.region.w, to.region.w, e), h: L(from.region.h, to.region.h, e) },
        });
        lampDirty = true;
      },
      done: () => {
        if (fit !== undefined) fitD = fit;
        // panning stays near the model; a station aimed off-centre (the circle) must not be pulled back
        controls.maxTargetRadius = Math.max(0.6 * R, to.target.distanceTo(center) + 1e-3);
        onDone && onDone();
        applyLimits();
      },
    });
    invalidate();
    return ms(dur);
  }

  function setStation(id, { instant = false, exact = false, announce: say = true, t, theta, phi, quiet = false, onArrive } = {}) {
    const st = stations.get(id);
    if (!st) return;
    autoStop(true);
    if (exact && st.exact) {
      // verification only: the solved photo camera, unrefitted
      tweens.cancel('camera');
      state.exact = true;
      camera.clearViewOffset();
      camera.up.copy(st.exact.up);
      camera.position.copy(st.exact.position);
      controls.target.copy(st.exact.target);
      camera.lookAt(st.exact.target);
      camera.fov = st.exact.fov; camera.aspect = state.W / state.H;
      camera.near = 0.5; camera.far = 40; camera.updateProjectionMatrix();
      lampDirty = true; invalidate();
      onArrive && onArrive();
      return 0;
    }
    leaveExact();
    const v = stationView(id, { t, theta, phi });
    state.station = st.storyOnly ? null : id;
    const dur = tweenView(v, {
      instant, fit: v.d,
      onDone: () => {
        onArrive && onArrive();
        if (!quiet) emit('station', st.storyOnly ? null : id, st);
        if (say && !st.storyOnly && !quiet) announce(`View: ${st.name}.`);
      },
    });
    if (!quiet) emit('station-start', state.station, st);
    return dur;
  }
  function leaveExact() {
    if (!state.exact) return;
    state.exact = false; camera.up.set(0, 1, 0);
  }

  function setContext(ctx, { instant = false, reframe = true } = {}) {
    if (state.context === ctx) return;
    state.context = ctx;
    controls.enablePan = ctx === 'instrument';
    if (!reframe) { if (!tweens.has('camera')) applyLimits(); return; }
    // the free region changes; keep the view direction and re-centre in the new region
    const v = readView();
    const to = { ...v, region: regionFn(ctx) };
    const aspect = to.region.w / to.region.h;
    if (state.fov >= 10) to.fov = fovRule(aspect, 30);
    tweenView(to, { instant, duration: 900 });
  }
  function setRegionFn(fn) { regionFn = fn; }

  // ------------------------------------------------------------ levels
  let layoutDirty = true, lampDirty = true, contactStale = false;
  function applyLevels(t) {
    state.levels = t;
    const off = offsets();
    bands.forEach((band, i) => {
      band.group.position.y = off[i];
      if (band.loP) band.loP.constant = -(lo[i] + off[i]);
      if (band.hiP) band.hiP.constant = hi[i] + off[i];
    });
    liveBox = currentBox();
    liveR = liveBox.getBoundingSphere(new THREE.Sphere()).radius;
    liveCenter = liveBox.getCenter(new THREE.Vector3());
    cut.group.visible = state.cutMode !== 'none' && t < 0.001;
    layoutDirty = true; lampDirty = true;
  }
  function setLevels(t, { instant = false, delay = 0, announce: say = true, refit = false } = {}) {
    t = THREE.MathUtils.clamp(t, 0, 1);
    if (refit && !state.exact) {
      // keep the view direction; frame the lifted (or settled) model
      if (state.station && !stations.get(state.station).hole) {
        const v = stationView(state.station, { t });
        tweenView(v, { instant, duration: 900, fit: v.d });
      } else {
        const v = readView();
        const region = regionFn(state.context), aspect = region.w / region.h;
        const fov = state.fov < 10 ? state.fov : fovRule(aspect, 30);
        const d = fitDistance({ dir: dirFrom(v.theta, v.phi), target: center, fov, aspect, pad: 0.08, box: currentBox(t), points: fitPoints(t) });
        tweenView({ ...v, d, fov, target: center.clone(), region }, { instant, duration: 900, fit: d });
      }
    }
    if (t > 0 && state.cutMode !== 'none') { setCut('none', state.cutS, { instant, announce: false }); if (say) announce('Cut removed.'); }
    const a = state.levels;
    tweens.add('levels', { duration: instant ? 0 : ms(900 * Math.max(0.25, Math.abs(t - a))), delay: instant ? 0 : ms(delay),
      update: (e) => applyLevels(a + (t - a) * e), done: () => emit('levels', state.levels) });
    if (say) announce(t === 0 ? 'Levels together.' : t >= 0.8 ? 'Levels apart.' : 'Levels slightly apart.');
    emit('levels-target', t);
    invalidate();
  }

  // ------------------------------------------------------------ cut
  let bladeUntil = 0;
  function applyCut(mode, s) {
    state.cutMode = mode; state.cutS = s;
    cut.apply(mode, s);
    cut.group.visible = mode !== 'none' && state.levels < 0.001;
    layoutDirty = true; lampDirty = true;
    if (lines) lines.setBlade(mode !== 'none' && performance.now() < bladeUntil ? cut.outline() : null);
  }
  function cutWords(mode, s) {
    if (mode === 'none') return 'No cut';
    if (mode === 'plan') {
      const h = cut.value('plan', s);
      if (h > box.max.y) return 'Above the model';
      if (h >= datums[1]) return 'Through the upper level';
      if (h >= datums[0]) return 'Through the middle level';
      return 'Through the lower level';
    }
    return s < 0.15 ? 'Near the start' : s < 0.42 ? 'About a third of the way across' : s < 0.58 ? 'Halfway across' : s < 0.85 ? 'About two thirds of the way across' : 'Near the end';
  }
  const CUT_NAMES = { none: 'No cut', plan: 'Plan cut', across: 'Section across', turned: 'Section on the turned grid' };
  const CUT_VIEWS = { across: { theta: 72, phi: 62 }, turned: { theta: 120, phi: 62 } };
  let lastUserOrbit = -1e9;
  function setCut(mode, s = state.cutS, { instant = false, descend = false, suggest = false, announce: say = true, blade = false } = {}) {
    if (mode !== 'none' && state.levels > 0) setLevels(0, { instant, announce: false });
    const prevMode = state.cutMode;
    if (blade) { bladeUntil = performance.now() + 600; ensureLines(); }
    if (descend && mode !== 'none' && !instant && !reducedMotion) {
      const s0 = mode === 'plan' ? 1 : s;
      applyCut(mode, s0);
      tweens.add('cut', { duration: 700, ease: easeBlade, update: (e) => applyCut(mode, s0 + (s - s0) * e) });
    } else {
      tweens.cancel('cut');
      applyCut(mode, s);
    }
    if (suggest && mode !== prevMode && mode !== 'none' && performance.now() - lastUserOrbit > 3000) {
      const v = readView();
      if (mode === 'plan') { if (v.phi > 55 * D2R) suggestView(v.theta, 38 * D2R, instant); }
      else suggestView(CUT_VIEWS[mode].theta * D2R, CUT_VIEWS[mode].phi * D2R, instant);
    }
    if (say) announce(mode === 'none' ? 'No cut.' : `${CUT_NAMES[mode]}: ${cutWords(mode, s).toLowerCase()}.`);
    emit('cut', mode, s);
    invalidate();
  }
  function suggestView(theta, phi, instant) {
    const region = regionFn(state.context);
    const aspect = region.w / region.h, fov = fovRule(aspect, 30);
    const dir = dirFrom(theta, phi);
    const d = fitDistance({ dir, target: center, fov, aspect, pad: 0.1, box: currentBox(), points: fitPoints() });
    state.station = null; emit('free');
    tweenView({ theta, phi, d, fov, target: center.clone(), region }, { instant, fit: d });
  }

  // ------------------------------------------------------------ lamp
  let lastAz = 1e9;
  function updateLamp(force = false) {
    const off = camera.position.clone().sub(controls.target);
    const az = Math.atan2(off.x, off.z);
    if (!force && !lampDirty && Math.abs(az - lastAz) < 0.05 * D2R) return;
    lastAz = az; lampDirty = false;
    const th = az + state.lamp.offset * D2R, e = Math.max(12, state.lamp.height) * D2R;
    const tgt = liveCenter;
    const dist = 2 * liveR;
    key.position.set(tgt.x + dist * Math.cos(e) * Math.sin(th), tgt.y + dist * Math.sin(e), tgt.z + dist * Math.cos(e) * Math.cos(th));
    key.target.position.copy(tgt);
    const tr = th + 160 * D2R, er = 28 * D2R;
    rim.position.set(tgt.x + dist * Math.cos(er) * Math.sin(tr), tgt.y + dist * Math.sin(er), tgt.z + dist * Math.cos(er) * Math.cos(tr));
    rim.target.position.copy(tgt);
    key.updateMatrixWorld(); key.target.updateMatrixWorld(); rim.updateMatrixWorld(); rim.target.updateMatrixWorld();
    // fit the shadow frustum to the box corners and their shadows on the table
    const L = key.position.clone().sub(tgt).normalize();
    const pts = [];
    for (const c of boxCorners(liveBox)) { pts.push(c); pts.push(c.clone().addScaledVector(L, -c.y / Math.max(0.05, L.y))); }
    key.shadow.updateMatrices(key);
    const sc = key.shadow.camera;
    const mn = new THREE.Vector3(Infinity, Infinity, Infinity), mx = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    for (const p of pts) { const q = p.clone().applyMatrix4(sc.matrixWorldInverse); mn.min(q); mx.max(q); }
    const mX = (mx.x - mn.x) * 0.02, mY = (mx.y - mn.y) * 0.02;
    sc.left = mn.x - mX; sc.right = mx.x + mX; sc.bottom = mn.y - mY; sc.top = mx.y + mY;
    sc.near = -mx.z - 0.1; sc.far = -mn.z + 0.1;
    sc.updateProjectionMatrix();
    key.shadow.updateMatrices(key);
    renderer.shadowMap.needsUpdate = true;
  }
  function setLamp(offset, height, { duration = 0, announce: say = false } = {}) {
    const a = { ...state.lamp };
    state.lampGoal = { offset, height };
    tweens.add('lamp', { duration: ms(duration), update: (e) => {
      state.lamp.offset = a.offset + (offset - a.offset) * e;
      state.lamp.height = a.height + (height - a.height) * e;
      lampDirty = true;
    }, done: () => emit('lamp', state.lamp) });
    if (say) announce(`Lamp ${lampWords.dir(offset).toLowerCase().replace('from ', 'from ')}, ${lampWords.height(height).toLowerCase()}.`);
    invalidate();
  }

  // ------------------------------------------------------------ line drawing (lazy)
  let lines = null, linesPromise = null;
  const resolution = new THREE.Vector2(1, 1);
  function ensureLines() {
    if (!linesPromise) {
      linesPromise = import('./drawing.js').then((mod) => {
        const regulating = {};
        for (const k of ['a', 'b']) {
          const arr = [];
          const segs = model.regulating[k];
          for (const p of segs) { const v = frame.v(p[0], p[1], 0); arr.push(v.x, 0, v.z); }
          regulating[k] = arr;
        }
        lines = mod.createLines({ bands, elements, regulating, resolution, dpr: renderer.getPixelRatio() });
        scene.add(lines.blade, lines.reg);
        lines.setVisible(state.drawing);
        lines.setGuesses(state.guesses);
        invalidate();
        return lines;
      });
    }
    return linesPromise;
  }
  async function setDrawing(on, { announce: say = true } = {}) {
    state.drawing = on;
    if (on) await ensureLines();
    if (state.drawing !== on) return;
    for (const band of bands) {
      for (const m of band.meshes) m.material = on ? [band.set.drawFace, band.set.drawFace] : m.userData.modelMats;
      for (const s of band.scores) s.material = on ? band.set.scoreInk : band.set.score;
    }
    if (lines) lines.setVisible(on);
    cut.setDrawing(on, mats.caps.poche);
    ground.visible = !on;
    contact.group.visible = !on;
    if (!on && contactStale) { layoutDirty = true; contactStale = false; }
    if (!on && state.guesses) setGuesses(false, { announce: false });
    if (say) announce(on ? 'Line drawing on.' : 'Line drawing off. Model view.');
    emit('drawing', on);
    invalidate();
  }
  async function setGuesses(on, { announce: say = true } = {}) {
    state.guesses = on && state.drawing;
    await ensureLines();
    lines.setGuesses(state.guesses);
    if (say) announce(state.guesses ? 'Guesses marked: dashed lines were placed by guess.' : 'Guesses not marked.');
    emit('guesses', state.guesses);
    invalidate();
  }
  let regAlpha = 0;
  function setRegulating(on, { instant = false, delay = 0 } = {}) {
    ensureLines().then(() => {
      const a = regAlpha;
      tweens.add('reg', { duration: instant ? 0 : ms(on ? 400 : 240), delay: instant ? 0 : ms(delay), ease: easeBlade,
        update: (e) => { regAlpha = a + ((on ? 1 : 0) - a) * e; } });
      invalidate();
    });
  }

  // ------------------------------------------------------------ zoom / keys
  function dollyBy(f, { duration = 180 } = {}) {
    const v = readView();
    const l = limits();
    const d = THREE.MathUtils.clamp(v.d * f, l.min, l.max);
    state.station = null; emit('free');
    tweenView({ ...v, d }, { duration, ease: easeBlade });
  }
  function nudge(dTheta, dPhi) {
    const v = readView();
    state.station = null; emit('free');
    tweenView({ ...v, theta: v.theta + dTheta, phi: THREE.MathUtils.clamp(v.phi + dPhi, MIN_POLAR, MAX_POLAR) }, { duration: 180, ease: easeBlade });
  }
  function panBy(fx, fy) {
    const v = readView();
    const h = 2 * v.d * Math.tan((v.fov * D2R) / 2);
    camera.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const tgt = v.target.clone().addScaledVector(right, fx * h).addScaledVector(up, fy * h);
    if (tgt.distanceTo(center) > 0.6 * R) tgt.sub(center).setLength(0.6 * R).add(center);
    state.station = null; emit('free');
    tweenView({ ...v, target: tgt }, { duration: 180, ease: easeBlade });
  }

  // ------------------------------------------------------------ auto-rotate (once per visit)
  const auto = { allowed: false, running: false, speed: 0, angle: 0, done: false, lastInput: performance.now(), rampStart: 0, stopping: false };
  function markInput() { auto.lastInput = performance.now(); autoStop(true); }
  function autoStop(immediate) {
    if (!auto.running) return;
    if (immediate) { auto.running = false; auto.speed = 0; controls.autoRotate = false; }
    else auto.stopping = performance.now();
  }
  function setAutoRotateAllowed(on) {
    auto.allowed = on && !reducedMotion && !renderMode;
    if (!auto.allowed) autoStop(false);
    else { auto.lastInput = Math.max(auto.lastInput, performance.now()); scheduleAutoCheck(); }
    invalidate();
  }
  let autoTimer = 0;
  function scheduleAutoCheck() {
    clearTimeout(autoTimer);
    if (!auto.allowed || auto.done || auto.running) return;
    const wait = Math.max(50, 8000 - (performance.now() - auto.lastInput));
    autoTimer = setTimeout(() => {
      if (!auto.allowed || auto.done || auto.running || document.hidden) return;
      if (performance.now() - auto.lastInput < 7990) { scheduleAutoCheck(); return; }
      auto.running = true; auto.stopping = false; auto.rampStart = performance.now(); controls.autoRotate = true;
      invalidate();
    }, wait);
  }
  function autoStep(now, dt) {
    if (!auto.running) return false;
    let k;
    if (auto.stopping) { const e = Math.min(1, (now - auto.stopping) / 600); k = 1 - easeInOutCubic(e); if (e >= 1) { auto.running = false; controls.autoRotate = false; return false; } }
    else k = easeInOutCubic(Math.min(1, (now - auto.rampStart) / 1500));
    controls.autoRotateSpeed = 0.667 * k;
    auto.angle += ((2 * Math.PI) / 60) * controls.autoRotateSpeed * dt;
    if (auto.angle >= 2 * Math.PI && !auto.stopping) { auto.done = true; auto.stopping = now; }
    lampDirty = true;
    return true;
  }

  // ------------------------------------------------------------ interaction wiring
  let pointerDown = false, userOrbiting = false;
  controls.addEventListener('start', () => {
    userOrbiting = true; markInput(); tweens.cancel('camera'); leaveExact();
    if (state.fov < 10) {
      // leave the near-orthographic views with a reverse dolly-zoom, framed height constant
      const v = readView(); const h = 2 * v.d * Math.tan((v.fov * D2R) / 2);
      const region = state.region; const f1 = fovRule(region.w / region.h, 30), f0 = v.fov;
      freeLimits();
      tweens.add('fov', { duration: ms(600), done: () => { fitD = h / (2 * Math.tan((f1 * D2R) / 2)); applyLimits(); }, update: (e) => {
        const fov = f0 + (f1 - f0) * e; state.fov = fov;
        const d = h / (2 * Math.tan((fov * D2R) / 2));
        const off = camera.position.clone().sub(controls.target).setLength(d);
        camera.position.copy(controls.target).add(off);
        setProjection();
      } });
    }
    invalidate();
  });
  controls.addEventListener('change', () => {
    if (userOrbiting) {
      lastUserOrbit = performance.now();
      if (state.station !== null) { state.station = null; emit('free'); }
    }
    invalidate();
  });
  controls.addEventListener('end', () => { userOrbiting = false; invalidate(); });
  canvas.addEventListener('pointerdown', () => { pointerDown = true; markInput(); invalidate(); });
  window.addEventListener('pointerup', () => { if (pointerDown) { pointerDown = false; invalidate(); } });
  // a plain wheel scrolls the page; only pinch (ctrlKey) reaches OrbitControls
  stage.addEventListener('wheel', (e) => { if (!e.ctrlKey) e.stopPropagation(); else markInput(); }, { capture: true });
  viewerEl.addEventListener('focus', markInput);

  // ------------------------------------------------------------ level labels
  const labelEls = labelsEl ? LEVEL_NAMES.map((n) => { const s = document.createElement('span'); s.className = 'level-label'; s.textContent = n; labelsEl.appendChild(s); return s; }) : [];
  // a few hundred real vertices per band (clamped to the band's heights), so leaders end on the board itself
  const bandPts = bands.map((band, i) => {
    const out = [];
    for (const m of band.meshes) {
      const pos = m.geometry.attributes.position;
      const stride = Math.max(1, Math.floor(pos.count / 300));
      for (let k = 0; k < pos.count; k += stride) {
        const y = THREE.MathUtils.clamp(pos.getY(k), lo[i] ?? -Infinity, hi[i] ?? Infinity);
        out.push(new THREE.Vector3(pos.getX(k), y, pos.getZ(k)));
      }
    }
    return out;
  });
  const textW = [];
  const _q = new THREE.Vector3();
  function updateLabels() {
    if (!labelEls.length) return;
    const reg = state.region;
    const compact = reg.w < 600;   // small stages: the step text names the levels instead
    const show = state.levels >= 0.6 && !state.exact && !compact;
    labelsEl.style.opacity = show ? String(Math.min(1, (state.levels - 0.6) / 0.25)) : '0';
    if (!show) return;
    const off = offsets();
    const rows = bands.map((band, i) => {
      if (!bandPts[i].length) return null;
      let minX = Infinity, sy = 0;
      for (const p of bandPts[i]) {
        _q.copy(p); _q.y += off[i]; _q.project(camera);
        const x = ((_q.x + 1) / 2) * state.W; if (x < minX) minX = x;
      }
      const b = band.bbox.clone().translate(new THREE.Vector3(0, off[i], 0));
      const mid = b.getCenter(new THREE.Vector3()).project(camera);
      sy = ((1 - mid.y) / 2) * state.H;
      return { minX: minX - 6, y: sy };
    });
    labelEls.forEach((el, i) => {
      if (textW[i] === undefined) { const r = document.createRange(); r.selectNodeContents(el); textW[i] = Math.ceil(r.getBoundingClientRect().width); }
    });
    // one column: the labels' right edges line up; each leader runs on to its own level
    const widest = Math.max(...textW);
    let S = Math.min(...rows.filter(Boolean).map((r) => r.minX)) - 24;
    S = Math.max(S, reg.x + widest + 16);
    rows.forEach((r, i) => {
      if (!r) return;
      const lead = Math.max(8, r.minX - S);
      labelEls[i].style.setProperty('--lead', `${Math.round(lead)}px`);
      labelEls[i].style.transform = `translate(${Math.round(S + lead)}px, ${Math.round(r.y)}px)`;
    });
  }

  // ------------------------------------------------------------ render loop (on demand)
  let running = false, quiet = 0, last = 0, visible = true, frames = 0, contactCount = 0;
  const ftimes = [];
  let ladderStep = 0, lastStepDown = 0;
  const ladder = [() => setDpr(1.5), () => { key.shadow.mapSize.set(1024, 1024); key.shadow.map?.dispose(); key.shadow.map = null; }, () => setDpr(1.25), () => setDpr(1.0)];
  function setDpr(v) { if (renderer.getPixelRatio() > v) { renderer.setPixelRatio(v); resize(true); } }

  function canRun() { return visible && !document.hidden && !contextLost; }
  function invalidate() {
    quiet = 0;
    if (running || !canRun()) return;
    running = true; last = performance.now();
    requestAnimationFrame(frameFn);
  }
  const hideForContact = () => [ground, cut.group, ...(lines ? [lines.blade, lines.reg] : []), ...bands.flatMap((b) => [...b.scores, ...b.group.children.filter((c) => c.isLineSegments2)])];
  function shadowSoftness() {
    // PCF taps are radius texels apart: soft at a distance, but stepped ghosts once a close view
    // magnifies a shadow texel past a few pixels. Keep the tap spacing under ~2.5 screen pixels.
    const sc = key.shadow.camera;
    const texel = (sc.right - sc.left) / key.shadow.mapSize.x;
    const d = camera.position.distanceTo(controls.target);
    const px = (2 * d * Math.tan((state.fov * D2R) / 2)) / Math.max(1, state.region.h);
    key.shadow.radius = THREE.MathUtils.clamp((2.5 * px) / Math.max(1e-6, texel), 1, 6);
  }
  function renderOnce(allowContact = true) {
    updateLamp();
    if (!state.exact) shadowSoftness();
    if (layoutDirty && allowContact) {
      if (!state.drawing) contact.update(hideForContact());
      else contactStale = true;
      layoutDirty = false;
    }
    if (lines) {
      const bladeOn = state.cutMode !== 'none' && performance.now() < bladeUntil + 240;
      if (bladeOn) {
        lines.setBlade(cut.outline());
        const left = bladeUntil - performance.now();
        lines.bladeMat.opacity = 0.7 * (left > 0 ? 1 : Math.max(0, 1 + left / 240));
      } else lines.setBlade(null);
      // on the table, under everything: the lines show outside the model and through its voids only
      lines.setRegulating(regAlpha, 0.001);
    }
    renderer.render(scene, camera);
    updateLabels();
    frames++;
  }
  function frameFn(now) {
    if (!canRun()) { running = false; return; }
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const tw = tweens.step(now);
    const ar = autoStep(now, dt);
    // while a camera tween runs it writes the camera itself; OrbitControls only follows afterwards
    const ctl = state.exact || tweens.has('camera') ? false : controls.update(dt);
    if (!state.exact) updateNearFar();
    const busy = tw || ar || ctl || pointerDown || userOrbiting || (lines && performance.now() < bladeUntil + 260);
    const t1 = performance.now();
    renderOnce(!busy || contactCount++ % 3 === 0);
    trackFrame(performance.now() - t1, busy);
    next(busy);
  }
  function next(busy) {
    if (busy) quiet = 0; else quiet++;
    if (busy || quiet < 2) requestAnimationFrame(frameFn);
    else { running = false; if (layoutDirty) invalidate(); scheduleAutoCheck(); }
  }
  function trackFrame(msec, busy) {
    if (!busy || renderMode || navigator.webdriver) return;
    ftimes.push(msec); if (ftimes.length > 45) ftimes.shift();
    if (ftimes.length < 45) return;
    const med = [...ftimes].sort((a, b) => a - b)[22];
    const now = performance.now();
    if (med > 22 && now - lastStepDown > 2000 && ladderStep < ladder.length) { ladder[ladderStep++](); lastStepDown = now; ftimes.length = 0; }
  }

  // ------------------------------------------------------------ size, visibility, context loss
  function resize(force) {
    const r = stage.getBoundingClientRect();
    const W = Math.max(1, Math.round(r.width)), H = Math.max(1, Math.round(r.height));
    if (!force && W === state.W && H === state.H) return;
    state.W = W; state.H = H;
    renderer.setSize(W, H, false);
    renderer.getDrawingBufferSize(resolution);
    if (lines) lines.setResolution(resolution, renderer.getPixelRatio());
    if (state.exact) { camera.aspect = W / H; camera.updateProjectionMatrix(); invalidate(); return; }
    state.region = regionFn(state.context);
    if (state.station && !tweens.has('camera')) {
      const v = stationView(state.station);
      writeView(v);
      fitD = v.d; applyLimits();
    } else {
      const v = readView(); writeView({ ...v, region: state.region });
    }
    invalidate();
  }
  new ResizeObserver(() => resize()).observe(stage);
  // a stage edge tucked under the opaque running head is not visible
  const headPx = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head')) || 40;
  new IntersectionObserver((entries) => {
    for (const e of entries) visible = e.isIntersecting;
    if (visible) invalidate();
  }, { threshold: 0, rootMargin: `-${headPx}px 0px 0px 0px` }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) invalidate(); else autoStop(true); });
  let contextLost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); contextLost = true; running = false; emit('contextlost'); });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false; layoutDirty = true; lampDirty = true;
    renderer.shadowMap.needsUpdate = true;
    emit('contextrestored'); invalidate();
  });

  // ------------------------------------------------------------ initial
  resize(true);
  applyLevels(0);
  applyCut('none', state.cutS);
  writeView(stationView('overview'));
  state.station = 'overview';
  fitD = camera.position.distanceTo(controls.target);
  applyLimits();
  updateLamp(true);
  const tc = performance.now();
  if (renderer.extensions.has('KHR_parallel_shader_compile')) await renderer.compileAsync(scene, camera);
  else renderer.compile(scene, camera);
  const compileMs = performance.now() - tc;

  function reset({ instant = false } = {}) {
    if (state.levels > 0) setLevels(0, { instant, announce: false });
    setCut('none', state.cutS, { instant: true, announce: false });
    setLamp(LAMP_DEFAULT.offset, LAMP_DEFAULT.height, { duration: instant ? 0 : 600 });
    if (state.drawing) setDrawing(false, { announce: false });
    if (state.guesses) setGuesses(false, { announce: false });
    setRegulating(false, { instant: true });
    setStation('overview', { instant, announce: false });
    announce('Reset. Overview, levels together, no cut, lamp from your left, model view.');
    emit('reset');
  }

  const api = {
    renderer, scene, camera, controls, stations, state, elements, box, model, data,
    get frames() { return frames; },
    timings: { buildMs, compileMs },
    on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); return api; },
    invalidate, setStation, setContext, setRegionFn, setLevels, setCut, setLamp, setDrawing, setGuesses, setRegulating,
    reset, dollyBy, nudge, panBy, markInput, setAutoRotateAllowed, cutWords, ensureLines, resize,
    stationView, readView, goToView: (view, o) => tweenView(view, o),
    get fitD() { return fitD; },
    get autoRotate() { return { ...auto }; },
    renderNow() { resize(true); renderOnce(); },
    setControlsEnabled(on) { controls.enabled = on; },
    setRotateEnabled(on) { controls.enableRotate = on; },
    setZoomEnabled(on) { controls.enableZoom = on; },
    meshes() {
      const out = [];
      modelRoot.traverse((o) => { if (o.isMesh && !o.isLineSegments2) { const m = Array.isArray(o.material) ? o.material : [o.material]; out.push({ kind: o.userData.kind, level: o.userData.level, materialNames: [...new Set(m.map((x) => x.name))] }); } });
      return out;
    },
    textures() {
      const set = new Set();
      scene.traverse((o) => { const ms2 = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms2) for (const k of ['map', 'bumpMap']) if (m[k]) set.add(m[k]); });
      return [...set].map((t) => ({ name: t.name, type: t.isDataTexture ? 'DataTexture' : t.isRenderTargetTexture || t.isTexture ? 'RenderTargetTexture' : 'Texture' }))
        .concat([{ name: 'environment', type: 'RenderTargetTexture' }]);
    },
    elementList() { return elements.map((e) => ({ id: e.id, name: e.name, kind: e.kind, level: e.level, bands: e.bands, confidence: e.confidence })); },
    handleKey(e) {
      if (e.altKey || e.metaKey) return false;
      const k = e.key;
      const step = (fn) => { e.preventDefault(); markInput(); fn(); return true; };
      if (e.shiftKey && k.startsWith('Arrow')) {
        return step(() => panBy(k === 'ArrowLeft' ? -0.05 : k === 'ArrowRight' ? 0.05 : 0, k === 'ArrowUp' ? 0.05 : k === 'ArrowDown' ? -0.05 : 0));
      }
      if (e.ctrlKey) return false;
      switch (k) {
        case 'ArrowLeft': return step(() => nudge(-10 * D2R, 0));
        case 'ArrowRight': return step(() => nudge(10 * D2R, 0));
        case 'ArrowUp': return step(() => nudge(0, -6 * D2R));
        case 'ArrowDown': return step(() => nudge(0, 6 * D2R));
        case '+': case '=': return step(() => dollyBy(0.88));
        case '-': case '_': return step(() => dollyBy(1.14));
        case 'e': case 'E': return step(() => setLevels(state.levels > 0.5 ? 0 : 1, { refit: true }));
        case 'd': case 'D': return step(() => setDrawing(!state.drawing));
        case 'r': case 'R': case 'Home': return step(() => reset());
        default:
          if (/^[0-6]$/.test(k)) {
            const st = [...stations.values()].find((s) => s.key === Number(k));
            if (st) return step(() => setStation(st.id));
          }
      }
      return false;
    },
    async firstFrame() {
      renderOnce();
      performance.mark('viewer:first-frame');
      if ('requestIdleCallback' in window) requestIdleCallback(() => ensureLines(), { timeout: 4000 });
      else setTimeout(() => ensureLines(), 1500);
    },
    isBusy() { return tweens.active || (running && !auto.running); },
    LAMP_DEFAULT,
  };
  return api;
}
