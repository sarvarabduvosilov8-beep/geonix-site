export type Difficulty = 'oson' | "o'rta" | 'qiyin';

export type GameId =
  | 'section'
  | 'rotation'
  | 'net'
  | 'detective'
  | 'formula'
  | 'hidden'
  | 'builder'
  | 'pattern'
  | 'escape'
  | 'duel'
  | 'polyhedron'
  | 'maze'
  | 'volume'
  | 'truefalse'
  | 'olympiad';

export interface GameMeta {
  id: GameId;
  title: string;
  subtitle: string;
  desc: string;
  icon: string;
  accent: string;
  skills: string[];
  mode: 'quiz' | 'duel' | 'maze';
}

export interface VisualSolid {
  kind: 'solid';
  solidKind:
    | 'box'
    | 'prism'
    | 'pyramid'
    | 'cylinder'
    | 'cone'
    | 'sphere'
    | 'frustumCone'
    | 'frustumPyramid'
    | 'tetra'
    | 'octa'
    | 'dodeca'
    | 'icosa';
  params: Record<string, number>;
  section?: { theta: number; phi: number; offset: number };
}

export type NetId = 'cube' | 'pyramid' | 'prism' | 'cone' | 'cylinder' | 'tetra';

export interface VisualNet {
  kind: 'net';
  net: NetId;
}

export interface VisualIso {
  kind: 'iso';
  heights: number[][];
  highlight?: [number, number, number];
}

export interface VisualCubeRot {
  kind: 'rotcube';
  labels: { U: string; D: string; F: string; B: string; L: string; R: string };
  moves: string[];
}

export interface VisualMaze {
  kind: 'maze';
  size: number;
  walls: number[]; // bitmask per cell: 1 up, 2 right, 4 down, 8 left
  start: [number, number];
  end: [number, number];
  path?: [number, number][];
}

export interface VisualPattern {
  kind: 'pattern';
  terms: string[];
}

export interface VisualPieces {
  kind: 'pieces';
  pieces: string[];
}

export interface VisualFormula {
  kind: 'formula';
  formula: string;
  note?: string;
}

export type VisualSpec =
  | VisualSolid
  | VisualNet
  | VisualIso
  | VisualCubeRot
  | VisualMaze
  | VisualPattern
  | VisualPieces
  | VisualFormula;

export interface NumericAnswer {
  min: number;
  max: number;
  step: number;
  answer: number;
  tolerance: number;
  unit?: string;
}

export interface ArenaQuestion {
  id: string;
  game: GameId;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
  visual?: VisualSpec;
  numeric?: NumericAnswer;
  points: number;
  seconds: number;
  ai?: boolean;
}

export interface ArenaResult {
  game: GameId;
  gameTitle: string;
  score: number;
  best: number;
  correct: number;
  total: number;
  difficulty: Difficulty;
  date: number;
  seconds: number;
  source: 'local' | 'live';
  team?: string;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  colorSoft: string;
  members: string[];
}

export interface SavedBattle {
  id: string;
  date: number;
  gameType: string;
  rounds: number;
  teams: { name: string; color: string; score: number }[];
  winner: string;
  tieBreak: boolean;
}

export interface LiveSessionState {
  code: string;
  gameType: string;
  rounds: number;
  seconds: number;
  status: 'lobby' | 'running' | 'finished';
  stage: number;
  totalStages: number;
  teams: { id: string; name: string; color: string; members: string[]; score: number }[];
  question: { id: string; prompt: string; options: string[]; visual?: VisualSpec; difficulty: Difficulty; numeric?: NumericAnswer } | null;
  turn: { teamId: string; member: string } | null;
  endsAt: number | null;
  answered: { teamId: string; member: string; correct: boolean; option: number }[];
  lastResult: { teamId: string; member: string; correct: boolean; option: number; points: number; explanation: string } | null;
  winner: string | null;
  version: number;
  tieBreak: boolean;
}
