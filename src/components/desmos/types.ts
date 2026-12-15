export type StudioMode = '2d' | '3d';
export type Tab = 'expr' | 'sliders' | 'param' | 'analysis' | 'ai';

export interface Expr2D {
  id: string;
  expr: string;
  color: string;
  visible: boolean;
}

export type Kind3D = 'surface' | 'parametric' | 'curve3d' | 'polar' | 'implicit';

export interface Item3D {
  id: string;
  kind: Kind3D;
  expr: string;
  expr2: string;
  expr3: string;
  color: string;
  visible: boolean;
  wireframe: boolean;
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  t0: number;
  t1: number;
}

export interface SliderVals {
  a: number;
  b: number;
  c: number;
  d: number;
}

export type ParamMode = '2d' | '3d' | 'polar';

export interface ParamState {
  mode: ParamMode;
  x: string;
  y: string;
  z: string;
  r: string;
  t0: number;
  t1: number;
  speed: number;
  show: boolean;
}

export interface AnalysisState {
  targetId: string;
  x0: number;
  a: number;
  b: number;
  showTangent: boolean;
  showNormal: boolean;
  showIntersections: boolean;
}

export interface AnalysisRow {
  label: string;
  value: string;
  note?: string;
}

export const KIND_DEFAULTS: Record<Kind3D, { expr: string; expr2: string; expr3: string }> = {
  surface: { expr: 'sin(x)*cos(y)', expr2: '', expr3: '' },
  parametric: { expr: 'cos(u)*(2 + cos(v))', expr2: 'sin(u)*(2 + cos(v))', expr3: 'sin(v)' },
  curve3d: { expr: 'cos(t)', expr2: 'sin(t)', expr3: 't/3' },
  polar: { expr: '2*cos(5*theta)', expr2: '', expr3: '' },
  implicit: { expr: 'x^2 + y^2 + z^2 - 4', expr2: '', expr3: '' }
};

export const KIND_LABEL: Record<Kind3D, string> = {
  surface: 'z = f(x, y)',
  parametric: 'Parametrik sirt',
  curve3d: '3D egri chiziq',
  polar: 'Polar',
  implicit: 'Implicit yuza'
};

export const PALETTE = ['#22d3ee', '#a78bfa', '#fb7185', '#fbbf24', '#34d399', '#f472b6', '#60a5fa'];

let seq = 0;
export const nextId = (prefix: string) => `${prefix}${Date.now().toString(36)}${seq++}`;
