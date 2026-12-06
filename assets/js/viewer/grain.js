// Procedural paper/board grain. One DataTexture; no image files (P1).
import * as THREE from 'three';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// tileable value noise of the given period on an n x n grid
function valueNoise(n, period, rand) {
  const cells = n / period;
  const lattice = new Float32Array(cells * cells).map(() => rand());
  const out = new Float32Array(n * n);
  const sm = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const gx = x / period, gy = y / period;
      const x0 = Math.floor(gx) % cells, y0 = Math.floor(gy) % cells;
      const x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
      const fx = sm(gx - Math.floor(gx)), fy = sm(gy - Math.floor(gy));
      const a = lattice[y0 * cells + x0], b = lattice[y0 * cells + x1];
      const c = lattice[y1 * cells + x0], d = lattice[y1 * cells + x1];
      out[y * n + x] = (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
    }
  }
  return out;
}

export function makeGrain(renderer, size = 256) {
  const rand = rng(7);
  const a = valueNoise(size, 64, rand), b = valueNoise(size, 16, rand);
  const data = new Uint8Array(size * size);
  for (let i = 0; i < data.length; i++) {
    // fine matte tooth with faint mottling: the smooth octaves are kept weak, since in a bump map
    // their 8-bit steps read as wood-like contour rings on large faces
    const v = 0.5 + 0.06 * (a[i] - 0.5) + 0.1 * (b[i] - 0.5) + 0.3 * (rand() - 0.5);
    data[i] = Math.max(0, Math.min(255, Math.round(v * 255)));
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RedFormat, THREE.UnsignedByteType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 1;   // anisotropic filtering drew the fine tooth as oriented streaks on large walls
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.repeat.set(1 / 192, 1 / 192);   // about one texel per screen pixel at the Overview: a tooth, not a pattern
  tex.needsUpdate = true;
  tex.name = 'grain';
  return tex;
}

// Low-frequency scuffs for the pale deck (the only observed wear): luminance 0.93-1.0.
export function makeScuff(size = 128) {
  const rand = rng(11);
  const a = valueNoise(size, 32, rand), b = valueNoise(size, 8, rand);
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    let v = 0.7 * a[i] + 0.3 * b[i];
    v = Math.min(1, Math.max(0, (v - 0.35) * 1.6));
    const l = Math.round((0.93 + 0.07 * (1 - v * v)) * 255);
    data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = l; data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.repeat.set(1 / 140, 1 / 140);
  tex.needsUpdate = true;
  tex.name = 'scuff';
  return tex;
}
