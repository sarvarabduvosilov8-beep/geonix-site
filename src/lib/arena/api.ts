import type { ArenaQuestion, ArenaResult, Difficulty, LiveSessionState, SavedBattle, Team } from './types';

async function call<T>(path: string, opts: RequestInit = {}): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('Internet aloqasi yo‘q. Bu amal uchun internet kerak.');
  }
  let res: Response;
  try {
    res = await fetch(path, {
      credentials: 'include',
      ...opts,
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) }
    });
  } catch {
    throw new Error('Internet aloqasi yo‘q yoki server javob bermadi.');
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data?.error || `Server xatosi (${res.status})`);
  return data;
}

export interface LiveCreateResponse {
  code: string;
  hostToken: string;
  state: LiveSessionState;
}

export function liveCreate(payload: {
  teams: { name: string; color: string; members: string[] }[];
  gameType: string;
  rounds: number;
  seconds: number;
}): Promise<LiveCreateResponse> {
  return call('/api/arena/session', { method: 'POST', body: JSON.stringify(payload) });
}

export function liveJoin(code: string, teamId: string, member: string): Promise<{ ok: true; state: LiveSessionState }> {
  return call(`/api/arena/session/${encodeURIComponent(code)}/join`, {
    method: 'POST',
    body: JSON.stringify({ teamId, member })
  });
}

export function liveState(code: string): Promise<LiveSessionState> {
  return call(`/api/arena/session/${encodeURIComponent(code)}`);
}

export function livePushQuestion(
  code: string,
  hostToken: string,
  question: ArenaQuestion,
  turn: { teamId: string; member: string }
): Promise<LiveSessionState> {
  return call(`/api/arena/session/${encodeURIComponent(code)}/question`, {
    method: 'POST',
    body: JSON.stringify({ hostToken, question, turn })
  });
}

export function liveAnswer(
  code: string,
  payload: { teamId: string; member: string; option: number }
): Promise<{ correct: boolean; explanation: string; state: LiveSessionState }> {
  return call(`/api/arena/session/${encodeURIComponent(code)}/answer`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function liveFinish(code: string, hostToken: string): Promise<{ state: LiveSessionState; winner: string }> {
  return call(`/api/arena/session/${encodeURIComponent(code)}/finish`, {
    method: 'POST',
    body: JSON.stringify({ hostToken })
  });
}

export function liveHistory(): Promise<{ results: SavedBattle[] }> {
  return call('/api/arena/history');
}

export interface AiQuestionPayload {
  difficulty: Difficulty;
  topic: string;
  count: number;
}

export async function aiGenerate(payload: AiQuestionPayload): Promise<{ questions: ArenaQuestion[]; source: 'groq' | 'local'; note?: string }> {
  return call('/api/arena/ai', { method: 'POST', body: JSON.stringify(payload) });
}

export function aiAnalyze(payload: {
  game: string;
  difficulty: Difficulty;
  wrong: { prompt: string; correct: string; chosen: string; explanation: string }[];
}): Promise<{ analysis: string; tips: string[]; source: 'groq' | 'local' }> {
  return call('/api/arena/analyze', { method: 'POST', body: JSON.stringify(payload) });
}

// ---------------------------------------------------------------------------
// Local persistence
// ---------------------------------------------------------------------------
const LS_RESULTS = 'geonix.arena.results';
const LS_TEAMS = 'geonix.arena.teams';
const LS_BATTLES = 'geonix.arena.battles';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage is optional */
  }
}

export function loadResults(): ArenaResult[] {
  return read<ArenaResult[]>(LS_RESULTS, []);
}
export function saveResult(result: ArenaResult): ArenaResult[] {
  const all = [...loadResults(), result].sort((a, b) => b.date - a.date).slice(0, 80);
  write(LS_RESULTS, all);
  return all;
}
export function loadSavedTeams(): { names: string; teams: Team[]; count: number } | null {
  return read<{ names: string; teams: Team[]; count: number } | null>(LS_TEAMS, null);
}
export function saveTeamsState(names: string, teams: Team[], count: number) {
  write(LS_TEAMS, { names, teams, count });
}
export function loadBattles(): SavedBattle[] {
  return read<SavedBattle[]>(LS_BATTLES, []);
}
export function saveBattle(battle: SavedBattle): SavedBattle[] {
  const all = [battle, ...loadBattles()].slice(0, 60);
  write(LS_BATTLES, all);
  return all;
}

export function bestScore(game: string): number {
  const n = Number(localStorage.getItem('geonix.arena.high.' + game));
  return Number.isFinite(n) ? n : 0;
}
export function writeBest(game: string, value: number) {
  try {
    const best = Math.max(bestScore(game), value);
    localStorage.setItem('geonix.arena.high.' + game, String(best));
  } catch {
    /* ignore */
  }
}

export function postStudentScore(game: string, score: number) {
  fetch('/api/student/activity', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind: 'game_score', detail: game, score })
  }).catch(() => {});
  fetch('/api/auth/activity', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind: 'game_score', detail: game, score })
  }).catch(() => {});
}
