// Geometry generator: turns model.json (plan coordinates in arbitrary units "u",
// z up from the tabletop) into three.js geometry in scene units (1 = 100 u, y up).
// Every element is built in data space with a right-handed basis, then mapped to
// the scene by one proper rotation + scale, so face winding is never flipped.
import * as THREE from 'three';

export const S = 0.01;          // scene units per u
const EPS = 0.01;

// ---------------------------------------------------------------- frame
export function planFrame(data) {
  const xs = [], ys = [];
  for (const w of data.walls) { xs.push(w.from[0], w.to[0]); ys.push(w.from[1], w.to[1]); }
  for (const s of data.slabs) for (const p of s.outline) { xs.push(p[0]); ys.push(p[1]); }
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
  // data (x, y, z) -> scene ((x - cx) S, z S, -(y - cy) S)
  const toScene = new THREE.Matrix4().set(
    S, 0, 0, -cx * S,
    0, 0, S, 0,
    0, -S, 0, cy * S,
    0, 0, 0, 1);
  const v = (x, y, z = 0) => new THREE.Vector3(x, y, z).applyMatrix4(toScene);
  return { box, cx, cy, toScene, v };
}

// ---------------------------------------------------------------- helpers
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (a) => Math.hypot(a[0], a[1]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];

function wallBasis(w) {
  const d = sub(w.to, w.from), L = len(d), u = [d[0] / L, d[1] / L];
  return { L, u, n: [u[1], -u[0]] };      // n chosen so that (u, z, n) is right-handed
}

function zRange(w, L) {
  if (w.profile) { const zs = w.profile.map((p) => p[1]); return [w.z0 + Math.min(...zs), w.z0 + Math.max(...zs)]; }
  return [w.z0, w.z0 + w.height];
}

// Butt joints: the wall listed first runs through; the other stops at its face.
function computeJoints(walls) {
  const info = walls.map((w) => { const b = wallBasis(w); return { ...b, z: zRange(w, b.L) }; });
  const ends = walls.map(() => [{ ext: 0, trim: 0 }, { ext: 0, trim: 0 }]);
  walls.forEach((wi, i) => {
    const bi = info[i];
    [wi.from, wi.to].forEach((P, k) => {
      walls.forEach((wj, j) => {
        if (i === j) return;
        const bj = info[j];
        if (Math.min(bi.z[1], bj.z[1]) - Math.max(bi.z[0], bj.z[0]) < 1) return;
        const t = dot(sub(P, wj.from), bj.u);
        if (t < -0.8 || t > bj.L + 0.8) return;
        const off = Math.abs(cross(bj.u, sub(P, wj.from)));
        if (off > 0.8) return;
        const sin = Math.abs(cross(bi.u, bj.u));
        if (sin < 0.17) return;                       // collinear continuation
        const cos = Math.abs(dot(bi.u, bj.u));
        const ti = wi.thickness, tj = wj.thickness;
        const isEnd = t < 0.8 || t > bj.L - 0.8;
        if (isEnd && i < j) {
          ends[i][k].ext = Math.max(ends[i][k].ext, Math.min(2.5, (tj / 2) / sin));
        } else {
          const trim = Math.max(0, (tj / 2) / sin - (ti / 2) * cos / sin);
          ends[i][k].trim = Math.max(ends[i][k].trim, trim);
        }
      });
    });
  });
  return ends.map((e) => e.map((x) => (x.trim > 0 ? -x.trim : x.ext)));
}

// Insert a rectangular notch into the outline edge that lies on s = sEdge.
function notch(poly, sEdge, sIn, z0, z1) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    out.push(a);
    if (Math.abs(a[0] - sEdge) < EPS && Math.abs(b[0] - sEdge) < EPS) {
      const lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]);
      if (z0 > lo + EPS && z1 < hi - EPS) {
        if (b[1] > a[1]) out.push([sEdge, z0], [sIn, z0], [sIn, z1], [sEdge, z1]);
        else out.push([sEdge, z1], [sIn, z1], [sIn, z0], [sEdge, z0]);
      }
    }
  }
  return out;
}

// Insert a rectangular notch into the bottom edge (z = 0) between s0 and s1, up to z1.
function notchBottom(poly, s0, s1, z1) {
  const out = [];
  let done = false;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    out.push(a);
    if (done || Math.abs(a[1]) > EPS || Math.abs(b[1]) > EPS) continue;
    const lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]);
    if (s0 > lo + EPS && s1 < hi - EPS) {
      if (b[0] > a[0]) out.push([s0, 0], [s0, z1], [s1, z1], [s1, 0]);
      else out.push([s1, 0], [s1, z1], [s0, z1], [s0, 0]);
      done = true;
    }
  }
  return out;
}

function shapeFrom(poly, holes = []) {
  const shape = new THREE.Shape(poly.map((p) => new THREE.Vector2(p[0], p[1])));
  for (const h of holes) shape.holes.push(h);
  return shape;
}
const rectPath = (s0, z0, s1, z1) => new THREE.Path([
  new THREE.Vector2(s0, z0), new THREE.Vector2(s1, z0), new THREE.Vector2(s1, z1), new THREE.Vector2(s0, z1)]);

function extrude(shape, depth, curveSegments = 32) {
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, steps: 1, curveSegments });
}

// basis matrix in data space: local X -> ex, local Y -> ey, local Z -> ez, origin o (all data space)
function basis(ex, ey, ez, o) {
  return new THREE.Matrix4().makeBasis(new THREE.Vector3(...ex), new THREE.Vector3(...ey), new THREE.Vector3(...ez))
    .setPosition(new THREE.Vector3(...o));
}

// ---------------------------------------------------------------- build
export function buildModel(data) {
  const frame = planFrame(data);
  const { toScene } = frame;
  const datums = data.meta.datums;
  const elements = [];
  const conf = (c) => c || 'medium';

  const place = (geom, m) => { geom.applyMatrix4(new THREE.Matrix4().multiplyMatrices(toScene, m)); return geom; };

  // ---- walls
  const joints = computeJoints(data.walls);
  data.walls.forEach((w, wi) => {
    const { L, u, n } = wallBasis(w);
    const t = w.thickness || 2;
    const [e0, e1] = joints[wi];
    let poly = w.profile ? w.profile.map((p) => [p[0], p[1]]) : [[0, 0], [L, 0], [L, w.height], [0, w.height]];
    poly = poly.map(([s, z]) => [s <= EPS ? s - e0 : s >= L - EPS ? s + e1 : s, z]);
    const sA = -e0, sB = L + e1;
    const holes = [];
    const mullions = [];
    (w.openings || []).forEach((o) => {
      let s0 = o.offset, s1 = o.offset + o.width;
      const z0 = o.sill, z1 = o.sill + o.height;
      if (s0 <= EPS) poly = notch(poly, sA, s1, z0, z1), s0 = sA;
      else if (s1 >= L - EPS) poly = notch(poly, sB, s0, z0, z1), s1 = sB;
      else if (z0 <= EPS) poly = notchBottom(poly, s0, s1, z1);
      else holes.push(rectPath(s0, z0, s1, z1));
      // inset frames: four thin bars set into the opening, either round all of it (frame: bar width)
      // or round parts of it (frames: [[offset from the opening's left edge, width], ...], frameBar)
      const frameRuns = o.frames ? o.frames.map(([fo, fwid]) => [s0 + fo, s0 + fo + fwid]) : o.frame ? [[s0, s1]] : [];
      frameRuns.forEach(([a, b]) => {
        const fw = o.frameBar || o.frame || 1.5, fd = Math.min(1, t * 0.5), dz = (t - fd) / 2;
        mullions.push([a, z0, b, z0 + fw, fd, dz], [a, z1 - fw, b, z1, fd, dz],
          [a, z0 + fw, a + fw, z1 - fw, fd, dz], [b - fw, z0 + fw, b, z1 - fw, fd, dz]);
      });
      if (o.kind === 'mullioned' || o.kind === 'glazed') {
        const nV = o.mullionsAt ? o.mullionsAt.length : o.mullionsV || 0, nH = o.mullionsH || 0, bw = 1.2;
        const hz = [];
        for (let j = 0; j < nH; j++) hz.push(z0 + (o.transomAt ? o.transomAt[j] : (j + 1) / (nH + 1)) * (z1 - z0));
        // horizontal bars run the full width; vertical bars are split at them (no coplanar overlap)
        hz.forEach((z) => mullions.push([s0 - 0.1, z - bw / 2, s1 + 0.1, z + bw / 2]));
        const cuts = [z0 - 0.1, ...hz.flatMap((z) => [z - bw / 2, z + bw / 2]), z1 + 0.1];
        for (let i = 0; i < nV; i++) {
          const s = s0 + (o.mullionsAt ? o.mullionsAt[i] : (i + 1) / (nV + 1)) * (s1 - s0);
          for (let c = 0; c < cuts.length; c += 2) mullions.push([s - bw / 2, cuts[c], s + bw / 2, cuts[c + 1]]);
        }
      }
    });
    // local (s, z, d) -> data: from + u s + n (d - t/2), z0 + z
    const m = basis([u[0], u[1], 0], [0, 0, 1], [n[0], n[1], 0],
      [w.from[0] - n[0] * t / 2, w.from[1] - n[1] * t / 2, w.z0]);
    const geom = place(extrude(shapeFrom(poly, holes), t), m);
    const zs = poly.map((p) => p[1]);
    elements.push({ id: w.id, name: w.name, kind: 'wall', mat: 'board', confidence: conf(w.confidence), seen: w.seen,
      zmin: w.z0 + Math.min(...zs), zmax: w.z0 + Math.max(...zs), geometry: geom,
      line: { from: w.from, to: w.to } });
    mullions.forEach((r, k) => {
      const depth = r[4] || t, mm = r[5] ? m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, r[5])) : m;
      const g = place(extrude(shapeFrom([[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]), depth), mm);
      elements.push({ id: `${w.id}-m${k + 1}`, name: r[4] ? 'Frame' : 'Mullion', parent: w.id, kind: 'mullion', mat: 'board',
        confidence: conf(w.confidence), seen: w.seen, zmin: w.z0 + r[1], zmax: w.z0 + r[3], geometry: g });
    });
  });

  // ---- slabs
  const holesOut = [];
  for (const s of data.slabs) {
    const holes = (s.holes || []).map((h) => {
      if (h.type === 'circle') {
        holesOut.push({ slab: s.id, center: h.center, r: h.r, z: s.z });
        const p = new THREE.Path(); p.absarc(h.center[0], h.center[1], h.r, 0, Math.PI * 2, true); return p;
      }
      return new THREE.Path(h.points.map((q) => new THREE.Vector2(q[0], q[1])));
    });
    const t = s.thickness || 2;
    const geom = place(extrude(shapeFrom(s.outline, holes), t, 32), basis([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, s.z - t]));
    const deck = s.material === 'board' || s.material === 'boardPale';
    elements.push({ id: s.id, name: s.name, kind: deck ? 'deck' : 'slab', mat: deck ? 'deck' : 'card',
      confidence: conf(s.confidence), seen: s.seen, zmin: s.z - t, zmax: s.z, geometry: geom });
  }

  // ---- stairs: one sloped strip of scored card
  const scoreLines = [];
  for (const st of data.stairs) {
    const a = THREE.MathUtils.degToRad(st.angleDeg), dx = Math.cos(a), dy = Math.sin(a);
    const zTop = st.zTop ?? st.z0top, zBot = st.zBottom ?? 0, drop = zTop - zBot, run = st.run;
    const Ls = Math.hypot(run, drop), w = st.width, t = 2;
    const ex = [dx * run / Ls, dy * run / Ls, -drop / Ls];
    const ey = [-dy, dx, 0];
    const ez = [ex[1] * ey[2] - ex[2] * ey[1], ex[2] * ey[0] - ex[0] * ey[2], ex[0] * ey[1] - ex[1] * ey[0]];
    const o = [st.start[0], st.start[1], zTop];
    const m = basis(ex, ey, ez, [o[0] - ez[0] * t, o[1] - ez[1] * t, o[2] - ez[2] * t]);
    const geom = place(extrude(shapeFrom([[0, -w / 2], [Ls, -w / 2], [Ls, w / 2], [0, w / 2]]), t), m);
    elements.push({ id: st.id, name: st.name, kind: 'stair', mat: 'card', confidence: conf(st.confidence), seen: st.seen,
      zmin: zBot - t, zmax: zTop, geometry: geom });
    const top = new THREE.Matrix4().multiplyMatrices(toScene, basis(ex, ey, ez, o));
    for (let k = 0; k < st.count; k++) {
      const f = ((k + 0.5) / st.count) * Ls;
      scoreLines.push(new THREE.Vector3(f, -w / 2 + 0.6, 0.05).applyMatrix4(top), new THREE.Vector3(f, w / 2 - 0.6, 0.05).applyMatrix4(top));
    }
    elements[elements.length - 1].score = scoreLines.slice();
  }

  // ---- bands (levels apart): an element belongs to every band its height range enters
  const bandLo = [-Infinity, datums[0], datums[1]], bandHi = [datums[0], datums[1], Infinity];
  for (const e of elements) {
    e.bands = [0, 1, 2].filter((b) => e.zmax > bandLo[b] + 0.5 && e.zmin < bandHi[b] - 0.5);
    if (!e.bands.length) e.bands = [0];
    e.level = e.bands[0];
    e.geometry.computeBoundingBox();
    e.box = e.geometry.boundingBox.clone();
  }

  const box = new THREE.Box3();
  elements.forEach((e) => box.union(e.box));

  // ---- regulating lines: every wall centre line, extended across the plan box x 1.12
  const reg = regulatingLines(data, frame);

  return { frame, elements, box, holes: holesOut, regulating: reg, datums };
}

function regulatingLines(data, frame) {
  const [x0, y0, x1, y1] = frame.box;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) * 0.56, hh = (y1 - y0) * 0.56;
  const thB = data.meta.gridB.angleDeg;
  const out = { a: [], b: [] };
  const seen = { a: [], b: [] };
  for (const w of data.walls) {
    const d = sub(w.to, w.from), L = len(d), u = [d[0] / L, d[1] / L];
    let ang = ((Math.atan2(u[1], u[0]) * 180) / Math.PI + 180) % 180;
    const near = (a, b) => Math.min(Math.abs(a - b), 180 - Math.abs(a - b)) < 3;
    let g = null;
    if (near(ang, 0) || near(ang, 90)) g = 'a';
    else if (near(ang, thB % 180) || near(ang, (thB + 90) % 180)) g = 'b';
    if (!g) continue;
    // snap the direction to the grid
    const base = g === 'a' ? 0 : thB;
    const cand = [base, base + 90].map((a) => (a * Math.PI) / 180);
    let best = cand[0];
    for (const c of cand) {
      const v = [Math.cos(c), Math.sin(c)];
      if (Math.abs(dot(v, u)) > Math.abs(dot([Math.cos(best), Math.sin(best)], u))) best = c;
    }
    const v = [Math.cos(best), Math.sin(best)];
    const nrm = [-v[1], v[0]];
    const mid = [(w.from[0] + w.to[0]) / 2, (w.from[1] + w.to[1]) / 2];
    const off = dot(nrm, mid);
    const key = Math.round(((best * 180) / Math.PI + 360) % 180);
    // walls a few units apart share one line (no doubled hairlines)
    if (seen[g].some((q) => q.key === key && Math.abs(q.off - off) < 6)) continue;
    seen[g].push({ key, off });
    // clip the infinite line p = mid + v t to the rectangle
    let tmin = -1e9, tmax = 1e9;
    const lims = [[cx - hw, cx + hw], [cy - hh, cy + hh]];
    let ok = true;
    for (let k = 0; k < 2; k++) {
      if (Math.abs(v[k]) < 1e-9) { if (mid[k] < lims[k][0] || mid[k] > lims[k][1]) ok = false; continue; }
      let ta = (lims[k][0] - mid[k]) / v[k], tb = (lims[k][1] - mid[k]) / v[k];
      if (ta > tb) [ta, tb] = [tb, ta];
      tmin = Math.max(tmin, ta); tmax = Math.min(tmax, tb);
    }
    if (!ok || tmax <= tmin) continue;
    out[g].push([mid[0] + v[0] * tmin, mid[1] + v[1] * tmin], [mid[0] + v[0] * tmax, mid[1] + v[1] * tmax]);
  }
  return out;
}

// Split an extrude-style geometry (groups: 0 = caps/faces, 1 = sides/cut edges) into two
// non-indexed geometries, one per material slot.
export function splitByGroup(geom) {
  const parts = [[], []];
  const g = geom.index ? geom.toNonIndexed() : geom;
  const groups = g.groups.length ? g.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }];
  for (const gr of groups) parts[Math.min(1, gr.materialIndex)].push([gr.start, gr.count]);
  return parts.map((ranges) => {
    if (!ranges.length) return null;
    const out = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'uv']) {
      const attr = g.attributes[name]; if (!attr) continue;
      const n = attr.itemSize, total = ranges.reduce((a, r) => a + r[1], 0);
      const arr = new Float32Array(total * n); let o = 0;
      for (const [s, c] of ranges) { arr.set(attr.array.subarray(s * n, (s + c) * n), o); o += c * n; }
      out.setAttribute(name, new THREE.BufferAttribute(arr, n));
    }
    return out;
  });
}
