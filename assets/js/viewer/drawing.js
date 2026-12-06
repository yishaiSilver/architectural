// Line drawing, the blade line and the regulating lines. Loaded by dynamic import()
// on first use (and prefetched when the browser is idle after the first frame).
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { COLORS } from './materials.js';

export function createLines({ bands, elements, regulating, resolution, dpr }) {
  const mats = [];
  const mat = (opts, width = 1.25) => {
    const m = new LineMaterial({ worldUnits: false, ...opts });
    m.userData.cssWidth = width;
    m.linewidth = width * dpr;
    m.resolution.copy(resolution);
    mats.push(m);
    return m;
  };

  // ---- edge sets, per band: solid (seen) and guess (placed by eye)
  const sets = bands.map((band) => {
    const solid = [], guess = [];
    for (const e of elements) {
      if (!e.bands.includes(band.index)) continue;
      if (!e.edges) e.edges = new THREE.EdgesGeometry(e.geometry, 25).attributes.position.array;
      const target = e.confidence === 'low' ? guess : solid;
      for (let i = 0; i < e.edges.length; i++) target.push(e.edges[i]);
    }
    const ink = mat({ color: COLORS.ink, clippingPlanes: band.planes });
    const inkGuess = mat({ color: COLORS.ink, clippingPlanes: band.planes });
    const dashed = mat({ color: COLORS.note, clippingPlanes: band.planes, dashed: true, dashSize: 0.04, gapSize: 0.03 });
    const mk = (pos, m) => {
      if (!pos.length) return null;
      const l = new LineSegments2(new LineSegmentsGeometry().setPositions(pos), m);
      l.visible = false; l.renderOrder = 2; l.frustumCulled = false;
      band.group.add(l);
      return l;
    };
    const s = mk(solid, ink), g = mk(guess, inkGuess);
    if (g) g.computeLineDistances();
    return { solid: s, guess: g, inkGuess, dashed };
  });

  function setVisible(on) {
    for (const s of sets) { if (s.solid) s.solid.visible = on; if (s.guess) s.guess.visible = on; }
  }
  function setGuesses(on) {
    for (const s of sets) if (s.guess) s.guess.material = on ? s.dashed : s.inkGuess;
  }

  // ---- blade line (where the cut plane meets the box x 1.15)
  const bladeMat = mat({ color: COLORS.boardDeep, transparent: true, opacity: 0, depthTest: false }, 1);
  const blade = new LineSegments2(new LineSegmentsGeometry().setPositions(new Float32Array(24)), bladeMat);
  blade.visible = false; blade.renderOrder = 30; blade.frustumCulled = false;
  function setBlade(corners) {
    if (!corners) { blade.visible = false; return; }
    const p = [];
    for (let i = 0; i < 4; i++) p.push(...corners[i], ...corners[(i + 1) % 4]);
    blade.geometry.setPositions(p);
    blade.visible = true;
  }

  // ---- regulating lines (plan step only): grid A gray, grid B tan
  const reg = new THREE.Group(); reg.name = 'regulating';
  const regMats = [];
  [['a', COLORS.note, 0.55], ['b', COLORS.board, 0.75]].forEach(([k, color, op]) => {
    const segs = regulating[k];
    if (!segs.length) return;
    const m = mat({ color, transparent: true, opacity: 0, depthTest: true }, 1);
    m.userData.maxOpacity = op;
    regMats.push(m);
    const l = new LineSegments2(new LineSegmentsGeometry().setPositions(segs), m);
    l.renderOrder = 31; l.frustumCulled = false;
    reg.add(l);
  });
  reg.visible = false;
  function setRegulating(alpha, y) {
    reg.visible = alpha > 0.001;
    reg.position.y = y;
    for (const m of regMats) m.opacity = alpha * m.userData.maxOpacity;
  }

  function setResolution(res, pr) {
    for (const m of mats) { m.resolution.copy(res); m.linewidth = m.userData.cssWidth * pr; }
  }

  return { sets, setVisible, setGuesses, blade, bladeMat, setBlade, reg, setRegulating, setResolution };
}
