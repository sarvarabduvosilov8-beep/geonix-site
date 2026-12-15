// Shared account helpers. The browser talks to the server only through
// /api/auth/*; activity is recorded for signed-in students so their teacher
// sees per-student statistics.

export type Role = 'admin' | 'teacher' | 'student' | 'user';

export interface AccountUser {
  id: string;
  username: string;
  role: Role;
  first_name: string;
  last_name: string;
  school: string;
  class_name: string;
  avatar_url: string | null;
  active: number;
  created_at: number;
  last_seen_at: number | null;
}

export interface StudentRow extends AccountUser {
  year?: string;
  class_id?: string | null;
  teacher_id?: string;
  teacher_name?: string | null;
  join_token?: string | null;
  activity_count: number;
  lessons: number;
  problems: number;
  models: number;
  ai: number;
  desmos: number;
  game_count: number;
  game_score: number;
  score_total: number;
  last_activity_at: number | null;
}

export interface TeacherRow extends AccountUser {
  name: string;
  class_count?: number;
  student_count?: number;
  activity_count?: number;
  last_activity_at?: number | null;
}

export interface ActivityRow {
  id: number;
  kind: string;
  detail: string | null;
  score: number | null;
  created_at: number;
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Admin',
  teacher: "O'qituvchi",
  student: "O'quvchi",
  user: 'Foydalanuvchi'
};

export const ACTIVITY_LABEL: Record<string, string> = {
  lesson_done: 'Dars tugatildi',
  problem_solved: 'Masala yechildi',
  problem_attempt: 'Masala urinish',
  game_score: "O'yin balli",
  model_saved: 'Model saqlandi',
  ai_asked: 'AI ga savol',
  desmos_used: 'Desmos ishlatildi',
  login: 'Kirdi'
};

export function activityLabel(kind: string) {
  return ACTIVITY_LABEL[kind] || kind;
}

export async function api<T = any>(path: string, opts: RequestInit = {}): Promise<{ res: Response; data: T }> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(path, {
      credentials: 'include',
      signal: controller.signal,
      ...opts,
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) }
    });
    const data = (await res.json().catch(() => ({}))) as T;
    return { res, data };
  } catch (e) {
    return { res: { ok: false, status: 0 } as Response, data: { error: String(e) } as T };
  } finally {
    clearTimeout(t);
  }
}

/** Record one activity for the signed-in student (no-op for guests). */
export function logActivity(kind: string, detail?: string | null, score?: number | null) {
  fetch('/api/auth/activity', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, detail: detail ?? null, score: score ?? null })
  }).catch(() => {});
}

export function userDisplayName(u: AccountUser | null | undefined) {
  if (!u) return '';
  const name = `${u.first_name || ''} ${u.last_name || ''}`.trim();
  return name || u.username || '';
}

export function initials(u: AccountUser | null | undefined) {
  if (!u) return '?';
  const a = (u.first_name || '').trim()[0] || '';
  const b = (u.last_name || '').trim()[0] || '';
  return (a + b || u.username?.[0] || '?').toUpperCase();
}

export function formatDate(ts: number | null | undefined) {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString('uz-UZ');
}

export function formatDateTime(ts: number | null | undefined) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('uz-UZ');
}

// Login darvozasi uchun umumiy yordamchilar. Mehmon tanlovi bitta
// sessiya (tab) davomida eslab qolinadi; login'dan keyin foydalanuvchi
// saytning bosh sahifasiga tushadi.
const GUEST_KEY = 'geonix.guest';
const AFTER_LOGIN_KEY = 'geonix.afterLogin';

export function isGuestMode() {
  try {
    return sessionStorage.getItem(GUEST_KEY) === '1';
  } catch {
    return false;
  }
}

export function setGuestMode() {
  try {
    sessionStorage.setItem(GUEST_KEY, '1');
  } catch {}
}

export function clearGuestMode() {
  try {
    sessionStorage.removeItem(GUEST_KEY);
  } catch {}
}

export function getAfterLoginPath() {
  try {
    const v = sessionStorage.getItem(AFTER_LOGIN_KEY);
    return v && v.startsWith('/') && !v.startsWith('//') ? v : '/lab';
  } catch {
    return '/lab';
  }
}

export function setAfterLoginPath(p: string) {
  try {
    sessionStorage.setItem(AFTER_LOGIN_KEY, p);
  } catch {}
}

export function clearAfterLoginPath() {
  try {
    sessionStorage.removeItem(AFTER_LOGIN_KEY);
  } catch {}
}
