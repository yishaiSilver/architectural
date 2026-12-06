// The cut: one shared clipping plane, plus stencil section caps (after three.js's
// webgl_clipping_stencil example), one pass per material class so the cut shows the
// right core: board shows its pale core, card shows card.
import * as THREE from 'three';

export const PARK = 1000;

export function createCut({ box, thetaB, solids, caps }) {
  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), PARK);
  const group = new THREE.Group();
  group.name = 'cut-caps';
  group.visible = false;

  const size = box.getSize(new THREE.Vector3()).length() * 1.2;
  const capGeo = new THREE.PlaneGeometry(size, size);
  const capMeshes = [];

  ['board', 'card'].forEach((cls, i) => {
    const geom = solids[cls];
    if (!geom) return;
    // note: Material.clone() would copy the planes, so each pass gets the shared plane array directly
    const pass = (side, op) => new THREE.MeshBasicMaterial({ depthWrite: false, depthTest: false, colorWrite: false,
      stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, clippingPlanes: [plane], side,
      stencilFail: op, stencilZFail: op, stencilZPass: op });
    const back = pass(THREE.BackSide, THREE.IncrementWrapStencilOp);
    const front = pass(THREE.FrontSide, THREE.DecrementWrapStencilOp);
    const mb = new THREE.Mesh(geom, back); mb.renderOrder = 10 + i * 2;
    const mf = new THREE.Mesh(geom, front); mf.renderOrder = 10 + i * 2;
    const cap = new THREE.Mesh(capGeo, caps[cls]);
    cap.userData.cls = cls;
    cap.renderOrder = 10 + i * 2 + 1;
    cap.onAfterRender = (renderer) => renderer.clearStencil();
    group.add(mb, mf, cap);
    capMeshes.push(cap);
  });

  const uB = new THREE.Vector3(Math.cos(thetaB), 0, -Math.sin(thetaB));
  const corners = [];
  for (let k = 0; k < 8; k++) corners.push(new THREE.Vector3(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z));
  const projB = corners.map((c) => c.dot(uB));
  const range = {
    plan: [0.12, box.max.y + 0.02],
    across: [box.min.x - 0.02, box.max.x + 0.02],
    turned: [Math.min(...projB) + 0.02, Math.max(...projB) - 0.02],
  };

  const state = { mode: 'none', s: 0.5 };

  function value(mode, s) { const r = range[mode]; return r[0] + (r[1] - r[0]) * s; }

  function apply(mode, s) {
    state.mode = mode; state.s = s;
    if (mode === 'none') { plane.normal.set(0, -1, 0); plane.constant = PARK; group.visible = false; return; }
    const v = value(mode, s);
    if (mode === 'plan') { plane.normal.set(0, -1, 0); plane.constant = v; }
    else if (mode === 'across') { plane.normal.set(-1, 0, 0); plane.constant = v; }
    else { plane.normal.copy(uB).negate(); plane.constant = v; }
    group.visible = true;
    const p = plane.coplanarPoint(new THREE.Vector3());
    for (const cap of capMeshes) {
      cap.position.copy(p);
      cap.lookAt(p.x - plane.normal.x, p.y - plane.normal.y, p.z - plane.normal.z);
    }
  }

  // corners of the plane's intersection with the box x 1.15, for the blade line
  function outline() {
    if (state.mode === 'none') return null;
    const c = box.getCenter(new THREE.Vector3()), h = box.getSize(new THREE.Vector3()).multiplyScalar(0.575);
    const lo = c.clone().sub(h), hi = c.clone().add(h);
    const v = value(state.mode, state.s);
    if (state.mode === 'plan') return [[lo.x, v, lo.z], [hi.x, v, lo.z], [hi.x, v, hi.z], [lo.x, v, hi.z]];
    if (state.mode === 'across') return [[v, lo.y, lo.z], [v, lo.y, hi.z], [v, hi.y, hi.z], [v, hi.y, lo.z]];
    // turned: the line p.uB = v across the xz rectangle
    const pts = [];
    const ex = [[lo.x, lo.z, hi.x, lo.z], [hi.x, lo.z, hi.x, hi.z], [hi.x, hi.z, lo.x, hi.z], [lo.x, hi.z, lo.x, lo.z]];
    for (const [x0, z0, x1, z1] of ex) {
      const a = x0 * uB.x + z0 * uB.z - v, b = x1 * uB.x + z1 * uB.z - v;
      if ((a <= 0) !== (b <= 0)) { const t = a / (a - b); pts.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]); }
    }
    if (pts.length < 2) return null;
    return [[pts[0][0], lo.y, pts[0][1]], [pts[1][0], lo.y, pts[1][1]], [pts[1][0], hi.y, pts[1][1]], [pts[0][0], hi.y, pts[0][1]]];
  }

  function setDrawing(on, poche) {
    for (const cap of capMeshes) cap.material = on ? poche : caps[cap.userData.cls];
  }

  return { plane, group, state, apply, value, range, outline, setDrawing };
}
