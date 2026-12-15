// 3D scene helpers: serializable jobs for the worker, result -> geometry,
// and a synchronous fallback for environments without Web Workers.

import * as THREE from 'three';
import type { SceneObject } from '../../components/desmos/Graph3D';
import type { Item3D } from '../../components/desmos/types';
import type { Quality } from '../perf';
import { baseScope, compileExpr } from './expr';
import { curveSegments, implicitGeometry, paramSurfaceGeometry, surfaceGeometry } from './geometry3d';

export interface GeomJob {
  itemId: string;
  kind: Item3D['kind'];
  expr: string;
  expr2: string;
  expr3: string;
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  t0: number;
  t1: number;
  sliders: Record<string, number>;
  quality: { surfaceSeg: number; paramSeg: number; implicitRes: number; curveSamples: number };
}

export interface GeomResult {
  ok: boolean;
  positions?: Float32Array;
  normals?: Float32Array;
  index?: Uint32Array;
  segments?: [number, number, number][][];
}

export function makeGeomJob(item: Item3D, sliders: Record<string, number>, q: Quality): GeomJob {
  return {
    itemId: item.id,
    kind: item.kind,
    expr: item.expr,
    expr2: item.expr2,
    expr3: item.expr3,
    xmin: item.xmin,
    xmax: item.xmax,
    ymin: item.ymin,
    ymax: item.ymax,
    t0: item.t0,
    t1: item.t1,
    sliders: { ...sliders },
    quality: {
      surfaceSeg: q.surfaceSeg,
      paramSeg: q.paramSeg,
      implicitRes: q.implicitRes,
      curveSamples: q.curveSamples
    }
  };
}

export function buildSceneObject(item: Item3D, res: GeomResult | null): SceneObject {
  if (!res || !res.ok) {
    return { id: item.id, kind: item.kind, color: item.color, visible: false, wireframe: item.wireframe, geometry: null };
  }
  let geometry: THREE.BufferGeometry | null = null;
  if (res.positions && res.positions.length > 0) {
    geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(res.positions, 3));
    if (res.normals && res.normals.length > 0) {
      geometry.setAttribute('normal', new THREE.BufferAttribute(res.normals, 3));
    } else {
      geometry.computeVertexNormals();
    }
    if (res.index && res.index.length > 0) geometry.setIndex(new THREE.BufferAttribute(res.index, 1));
    geometry.computeBoundingSphere();
  }
  return {
    id: item.id,
    kind: item.kind,
    color: item.color,
    visible: item.visible,
    wireframe: item.wireframe,
    geometry,
    segments: res.segments
  };
}

/** Synchronous fallback used only when Web Workers are not available. */
export function buildSceneObjectsSync(items3d: Item3D[], sliders: Record<string, number>, q: Quality): SceneObject[] {
  const out: SceneObject[] = [];
  for (const item of items3d) {
    const scope = baseScope(sliders) as Record<string, any>;
    try {
      if (item.kind === 'surface') {
        const c = compileExpr(item.expr, ['x', 'y']);
        const geometry = surfaceGeometry(
          (x, y) => {
            scope.x = x;
            scope.y = y;
            return c.evalAt(scope);
          },
          { xmin: item.xmin, xmax: item.xmax, ymin: item.ymin, ymax: item.ymax },
          q.surfaceSeg
        );
        out.push({ id: item.id, kind: item.kind, color: item.color, visible: item.visible, wireframe: item.wireframe, geometry });
      } else if (item.kind === 'parametric') {
        const cx = compileExpr(item.expr, ['u', 'v']);
        const cy = compileExpr(item.expr2 || '0', ['u', 'v']);
        const cz = compileExpr(item.expr3 || '0', ['u', 'v']);
        const geometry = paramSurfaceGeometry(
          (u, v) => {
            scope.u = u;
            scope.v = v;
            return [cx.evalAt(scope), cy.evalAt(scope), cz.evalAt(scope)];
          },
          item.t0,
          item.t1,
          0,
          Math.PI * 2,
          q.paramSeg
        );
        out.push({ id: item.id, kind: item.kind, color: item.color, visible: item.visible, wireframe: item.wireframe, geometry });
      } else if (item.kind === 'curve3d') {
        const cx = compileExpr(item.expr, ['t']);
        const cy = compileExpr(item.expr2 || '0', ['t']);
        const cz = compileExpr(item.expr3 || '0', ['t']);
        const segments = curveSegments(
          (t) => {
            scope.t = t;
            return [cx.evalAt(scope), cy.evalAt(scope), cz.evalAt(scope)];
          },
          item.t0,
          item.t1,
          q.curveSamples
        );
        out.push({ id: item.id, kind: item.kind, color: item.color, visible: item.visible, wireframe: item.wireframe, segments });
      } else if (item.kind === 'polar') {
        const cr = compileExpr(item.expr, ['theta', 't']);
        const segments = curveSegments(
          (t) => {
            scope.theta = t;
            scope.t = t;
            const r = cr.evalAt(scope);
            return [r * Math.cos(t), r * Math.sin(t), 0];
          },
          item.t0,
          item.t1,
          q.curveSamples
        );
        out.push({ id: item.id, kind: item.kind, color: item.color, visible: item.visible, wireframe: item.wireframe, segments });
      } else {
        const c = compileExpr(item.expr, ['x', 'y', 'z']);
        const range = Math.max(1, Math.abs(item.xmin), Math.abs(item.xmax), Math.abs(item.ymin), Math.abs(item.ymax));
        const geometry = implicitGeometry(
          (x, y, z) => {
            scope.x = x;
            scope.y = y;
            scope.z = z;
            return c.evalAt(scope);
          },
          range,
          q.implicitRes
        );
        out.push({ id: item.id, kind: item.kind, color: item.color, visible: item.visible, wireframe: item.wireframe, geometry });
      }
    } catch {
      out.push({ id: item.id, kind: item.kind, color: item.color, visible: false, wireframe: item.wireframe, geometry: null });
    }
  }
  return out;
}
