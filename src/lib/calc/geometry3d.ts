// Geometry builders for the 3D studio: real sampled surfaces, parametric
// surfaces, space curves and implicit surfaces (marching tetrahedra).

import * as THREE from 'three';

export type Vec3 = [number, number, number];

export interface Range2 {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

const finite = (v: number) => typeof v === 'number' && Number.isFinite(v);

/** z = f(x, y) as an indexed triangle mesh. Cells with non-finite corners are skipped. */
export function surfaceGeometry(f: (x: number, y: number) => number, r: Range2, seg = 56): THREE.BufferGeometry {
  const nx = Math.max(8, Math.min(160, Math.round(seg)));
  const ny = nx;
  const verts: number[] = [];
  const index: number[] = [];
  const map = new Map<string, number>();

  const vertex = (x: number, y: number) => {
    const z = f(x, y);
    if (!finite(z)) return -1;
    const key = `${x},${y}`;
    const cached = map.get(key);
    if (cached !== undefined) return cached;
    const id = verts.length / 3;
    verts.push(x, Math.max(-1e6, Math.min(1e6, z)), y);
    map.set(key, id);
    return id;
  };

  for (let i = 0; i < nx; i++) {
    const x0 = r.xmin + ((r.xmax - r.xmin) * i) / nx;
    const x1 = r.xmin + ((r.xmax - r.xmin) * (i + 1)) / nx;
    for (let j = 0; j < ny; j++) {
      const y0 = r.ymin + ((r.ymax - r.ymin) * j) / ny;
      const y1 = r.ymin + ((r.ymax - r.ymin) * (j + 1)) / ny;
      const a = vertex(x0, y0);
      const b = vertex(x1, y0);
      const c = vertex(x1, y1);
      const d = vertex(x0, y1);
      if (a < 0 || b < 0 || c < 0 || d < 0) continue;
      index.push(a, b, c, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/** Parametric surface (u, v) -> [x, y, z]. */
export function paramSurfaceGeometry(
  fn: (u: number, v: number) => Vec3,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  seg = 48
): THREE.BufferGeometry {
  const n = Math.max(6, Math.min(120, Math.round(seg)));
  const verts: number[] = [];
  const index: number[] = [];
  const ids: number[][] = [];

  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    const row: number[] = [];
    for (let j = 0; j <= n; j++) {
      const v = v0 + ((v1 - v0) * j) / n;
      const p = fn(u, v);
      if (!p.every(finite)) {
        row.push(-1);
        continue;
      }
      row.push(verts.length / 3);
      // math (x, y, z) -> three.js (x, z, y) so z points up
      verts.push(p[0], p[2], p[1]);
    }
    ids.push(row);
  }

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const a = ids[i][j];
      const b = ids[i + 1][j];
      const c = ids[i + 1][j + 1];
      const d = ids[i][j + 1];
      if (a < 0 || b < 0 || c < 0 || d < 0) continue;
      index.push(a, b, c, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/** A sampled 3D curve, split into chunks wherever the samples are not finite. */
export function curveSegments(fn: (t: number) => Vec3, t0: number, t1: number, samples = 900): Vec3[][] {
  const out: Vec3[][] = [];
  let current: Vec3[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = t0 + ((t1 - t0) * i) / samples;
    let p: Vec3;
    try {
      p = fn(t);
    } catch {
      p = [NaN, NaN, NaN];
    }
    if (p.every(finite)) {
      current.push([p[0], p[2], p[1]]);
      const [x, y, z] = p;
      if (Math.abs(x) > 1e5 || Math.abs(y) > 1e5 || Math.abs(z) > 1e5) current = [];
    } else {
      if (current.length > 1) out.push(current);
      current = [];
    }
  }
  if (current.length > 1) out.push(current);
  return out;
}

// Six tetrahedra that tile a unit cube along the 0-7 diagonal.
const TETS: number[][] = [
  [0, 1, 3, 7],
  [0, 1, 5, 7],
  [0, 2, 3, 7],
  [0, 2, 6, 7],
  [0, 4, 5, 7],
  [0, 4, 6, 7]
];

/** Implicit surface F(x, y, z) = iso using surface nets.
 *  One vertex per crossing cell, quads across every sign-changing grid edge,
 *  and normals taken from the field gradient. */
export function implicitGeometry(
  f: (x: number, y: number, z: number) => number,
  range: number,
  res = 22,
  iso = 0
): THREE.BufferGeometry {
  const n = Math.max(8, Math.min(48, Math.round(res)));
  const step = (range * 2) / n;
  const dim = n + 1;
  const vals = new Float64Array(dim * dim * dim);
  const at = (i: number, j: number, k: number) => i + dim * (j + dim * k);
  const px = (i: number) => -range + i * step;

  for (let k = 0; k < dim; k++) {
    for (let j = 0; j < dim; j++) {
      for (let i = 0; i < dim; i++) {
        let v: number;
        try {
          v = f(px(i), px(j), px(k));
        } catch {
          v = NaN;
        }
        vals[at(i, j, k)] = Number.isFinite(v) ? v : NaN;
      }
    }
  }

  const cellVertex = new Int32Array(n * n * n).fill(-1);
  const cellAt = (i: number, j: number, k: number) => i + n * (j + n * k);
  const positions: number[] = [];

  const corners: Vec3[] = [
    [0, 0, 0],
    [1, 0, 0],
    [1, 1, 0],
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
    [1, 1, 1],
    [0, 1, 1]
  ];
  const cellEdges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7]
  ];

  for (let k = 0; k < n; k++) {
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const v: number[] = [];
        for (let c = 0; c < 8; c++) {
          v.push(vals[at(i + corners[c][0], j + corners[c][1], k + corners[c][2])]);
        }
        if (v.some((x) => !Number.isFinite(x))) continue;
        const inside = v.map((x) => x >= iso);
        const ins = inside.filter(Boolean).length;
        if (ins === 0 || ins === 8) continue;

        let sx = 0;
        let sy = 0;
        let sz = 0;
        let count = 0;
        for (const [ea, eb] of cellEdges) {
          if (inside[ea] === inside[eb]) continue;
          const t = (iso - v[ea]) / (v[eb] - v[ea] || 1);
          const c = Math.max(0, Math.min(1, t));
          const a = corners[ea];
          const b = corners[eb];
          sx += a[0] + (b[0] - a[0]) * c;
          sy += a[1] + (b[1] - a[1]) * c;
          sz += a[2] + (b[2] - a[2]) * c;
          count++;
        }
        if (count === 0) continue;
        const gx = px(i) + (sx / count) * step;
        const gy = px(j) + (sy / count) * step;
        const gz = px(k) + (sz / count) * step;
        // three.js space: (x, z_up, y)
        cellVertex[cellAt(i, j, k)] = positions.length / 3;
        positions.push(gx, gz, gy);
      }
    }
  }

  const vAt = (i: number, j: number, k: number) => cellVertex[cellAt(i, j, k)];
  const index: number[] = [];
  const pushQuad = (a: number, b: number, c: number, d: number) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    index.push(a, b, c, a, c, d);
  };
  const changes = (v1: number, v2: number) => Number.isFinite(v1) && Number.isFinite(v2) && v1 >= iso !== v2 >= iso;

  for (let k = 1; k < n; k++) {
    for (let j = 1; j < n; j++) {
      for (let i = 0; i < n; i++) {
        if (!changes(vals[at(i, j, k)], vals[at(i + 1, j, k)])) continue;
        pushQuad(vAt(i, j - 1, k - 1), vAt(i, j, k - 1), vAt(i, j, k), vAt(i, j - 1, k));
      }
    }
  }
  for (let k = 1; k < n; k++) {
    for (let i = 1; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (!changes(vals[at(i, j, k)], vals[at(i, j + 1, k)])) continue;
        pushQuad(vAt(i - 1, j, k - 1), vAt(i, j, k - 1), vAt(i, j, k), vAt(i - 1, j, k));
      }
    }
  }
  for (let j = 1; j < n; j++) {
    for (let i = 1; i < n; i++) {
      for (let k = 0; k < n; k++) {
        if (!changes(vals[at(i, j, k)], vals[at(i, j, k + 1)])) continue;
        pushQuad(vAt(i - 1, j - 1, k), vAt(i, j - 1, k), vAt(i, j, k), vAt(i - 1, j, k));
      }
    }
  }

  const normals: number[] = [];
  const h = step * 0.35;
  for (let v = 0; v < positions.length; v += 3) {
    const x = positions[v];
    const yUp = positions[v + 1];
    const z = positions[v + 2];
    // back to math coordinates for the gradient
    const gx = f(x + h, z, yUp) - f(x - h, z, yUp);
    const gy = f(x, z + h, yUp) - f(x, z - h, yUp);
    const gz = f(x, z, yUp + h) - f(x, z, yUp - h);
    let nx = gx;
    let ny = gz;
    let nz = gy;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;
    normals.push(nx, ny, nz);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(index);
  geo.computeBoundingSphere();
  return geo;
}
