// The model's materials (DESIGN §4.2). Board stands, card lies.
import * as THREE from 'three';

export const COLORS = {
  boardFace: '#AF987B', boardEdge: '#DCC5A0', boardPale: '#C4AC8A',
  cardFace: '#59554F', cardEdge: '#6E655A', cardScore: '#3A332B',
  ink: '#1C1610', note: '#655C52', paper: '#F1F1EE', regA: '#8A857D', board: '#8C7251', boardDeep: '#6E5638', ground: '#2B231A',
};

export function createMaterials({ grain, scuff }) {
  const std = (name, color, roughness, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, clipShadows: true, ...extra });
    m.name = name;
    return m;
  };

  // One full set per level band; each set carries its own clipping planes.
  function bandSet(planes, band) {
    const p = { clippingPlanes: planes, side: THREE.DoubleSide, shadowSide: THREE.FrontSide };
    const set = {
      boardFace: std('board.face', COLORS.boardFace, 0.84, { ...p, bumpMap: grain, bumpScale: 0.12 }),
      boardEdge: std('board.edge', COLORS.boardEdge, 0.9, { ...p, bumpMap: grain, bumpScale: 0.08 }),
      boardPale: std('board.pale', COLORS.boardPale, 0.88, { ...p, bumpMap: grain, bumpScale: 0.1, map: scuff }),
      cardFace: std('card.face', COLORS.cardFace, 0.93, { ...p, bumpMap: grain, bumpScale: 0.25 }),
      cardEdge: std('card.edge', COLORS.cardEdge, 0.95, p),
      drawFace: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, clippingPlanes: planes,
        polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide }),
      score: new THREE.LineBasicMaterial({ color: COLORS.cardScore, transparent: true, opacity: 0.55, clippingPlanes: planes }),
      scoreInk: new THREE.LineBasicMaterial({ color: COLORS.ink, clippingPlanes: planes, toneMapped: false }),
    };
    set.drawFace.name = 'draw.face';
    set.score.name = 'card.score';
    set.band = band;
    return set;
  }

  function capMaterial(name, color) {
    const m = std(name, color, 0.9, {
      side: THREE.DoubleSide,
      stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc,
      stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp,
    });
    m.clipShadows = false;
    return m;
  }
  const caps = {
    board: capMaterial('cap.board', COLORS.boardEdge),
    card: capMaterial('cap.card', COLORS.cardEdge),
    poche: new THREE.MeshBasicMaterial({ color: COLORS.ink, toneMapped: false, side: THREE.DoubleSide,
      stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc,
      stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp }),
  };
  caps.poche.name = 'draw.poche';

  const ground = new THREE.ShadowMaterial({ color: COLORS.ground, opacity: 0.27, depthWrite: false });
  ground.name = 'ground';

  return { bandSet, caps, ground };
}
