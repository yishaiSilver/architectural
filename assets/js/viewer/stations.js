// Named camera views. Every number comes from model.json; nothing is hard-coded here.
import * as THREE from 'three';

const D2R = Math.PI / 180;
export const MIN_POLAR = 0.0009;
export const MAX_POLAR = 89.5 * D2R;

export function dirFrom(theta, phi) {
  return new THREE.Vector3(Math.sin(phi) * Math.sin(theta), Math.cos(phi), Math.sin(phi) * Math.cos(theta));
}

// Smaller of the two FOVs in the free region is `base` degrees. Returns the vertical FOV (deg).
export function fovRule(aspect, base = 30) {
  if (aspect >= 1) return base;
  return (2 * Math.atan(Math.tan((base / 2) * D2R) / aspect)) / D2R;
}

export function boxCorners(box) {
  const out = [];
  for (let k = 0; k < 8; k++) out.push(new THREE.Vector3(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z));
  return out;
}

const _cam = new THREE.PerspectiveCamera();
const _p = new THREE.Vector3();
// Fit: place the camera at target + dir d so the box fills the free region minus `pad` each side.
export function fitDistance({ dir, target, fov, aspect, pad, box, points }) {
  const R = box.getBoundingSphere(new THREE.Sphere()).radius;
  const vf = fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
  let d = R / Math.sin(Math.min(vf, hf) / 2);
  _cam.fov = fov; _cam.aspect = aspect; _cam.near = 0.01; _cam.far = 1e5; _cam.updateProjectionMatrix();
  const corners = points || boxCorners(box);
  for (let i = 0; i < 4; i++) {
    _cam.position.copy(target).addScaledVector(dir, d);
    _cam.up.set(0, 1, 0);
    _cam.lookAt(target);
    _cam.updateMatrixWorld(true);
    let m = 0;
    for (const c of corners) { _p.copy(c).project(_cam); m = Math.max(m, Math.abs(_p.x), Math.abs(_p.y)); }
    d = d * (m / (1 - 2 * pad));
  }
  return d;
}

export function buildStations(data, frame, box) {
  const center = box.getCenter(new THREE.Vector3());
  const out = new Map();
  const toScene = (p) => frame.v(p[0], p[1], p[2] || 0);
  for (const s of data.stations) {
    const st = { id: s.id, key: s.key, name: s.name, label: s.label, pad: s.pad ?? 0.1, fovBase: 30, target: center.clone(), storyOnly: !!s.storyOnly, lamp: s.lamp || null };
    if (s.thetaDeg !== undefined && s.position === undefined) {
      st.theta = s.thetaDeg * D2R; st.phi = s.phiDeg * D2R;
      if (s.fovDeg) st.fovBase = s.fovDeg;
    } else if (s.position) {
      // keep the solved camera's own view direction (position - target), but centre and fit it on the model
      const tgt = s.targetZ !== undefined ? toScene([s.target[0], s.target[1], s.targetZ]) : center;
      if (s.targetZ !== undefined) st.target = tgt.clone();
      const ownDir = s.photoUp || s.id === 'plan' || s.id === 'elevation';
      const dvec = toScene(s.position).sub(ownDir ? toScene(s.target) : center);
      st.theta = Math.atan2(dvec.x, dvec.z);
      st.phi = Math.acos(THREE.MathUtils.clamp(dvec.y / dvec.length(), -1, 1));
      if (s.phiDeg !== undefined) st.phi = s.phiDeg * D2R;
      if (s.fovDeg && s.fovDeg < 10) st.fovBase = s.fovDeg;
      if (s.photoUp) st.exact = { position: toScene(s.position), target: toScene(s.target), fov: s.fovDeg,
        up: new THREE.Vector3(s.photoUp[0], s.photoUp[2], -s.photoUp[1]) };
    }
    if (s.targetHole) {
      const slab = data.slabs.find((q) => q.id === s.targetHole);
      const h = slab && (slab.holes || []).find((q) => q.type === 'circle');
      if (h) { st.target = toScene([h.center[0], h.center[1], slab.z]); st.hole = { r: h.r * 0.01, span: s.holeSpan || 0.22 }; }
    }
    st.phi = THREE.MathUtils.clamp(st.phi, MIN_POLAR, MAX_POLAR);
    out.set(s.id, st);
  }
  return out;
}
