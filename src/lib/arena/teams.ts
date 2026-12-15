import type { Team } from './types';

export const TEAM_PALETTE: { name: string; color: string; soft: string }[] = [
  { name: 'Neon', color: '#22d3ee', soft: 'rgba(34,211,238,0.16)' },
  { name: 'Violet', color: '#a78bfa', soft: 'rgba(167,139,250,0.16)' },
  { name: 'Emerald', color: '#34d399', soft: 'rgba(52,211,153,0.16)' },
  { name: 'Amber', color: '#fbbf24', soft: 'rgba(251,191,36,0.16)' },
  { name: 'Rose', color: '#fb7185', soft: 'rgba(251,113,133,0.16)' },
  { name: 'Sky', color: '#38bdf8', soft: 'rgba(56,189,248,0.16)' },
  { name: 'Lime', color: '#a3e635', soft: 'rgba(163,230,53,0.16)' },
  { name: 'Fuchsia', color: '#e879f9', soft: 'rgba(232,121,249,0.16)' }
];

export function parseNames(input: string): string[] {
  const raw = input
    .split(/[\n,;]+/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const name of raw) {
    const key = name.toLocaleLowerCase('uz');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(name);
  }
  return out;
}

export function fairShuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function balancedSizes(count: number, teams: number): number[] {
  const k = Math.max(1, Math.min(teams, Math.max(1, count)));
  const base = Math.floor(count / k);
  const extra = count % k;
  return Array.from({ length: k }, (_, i) => base + (i < extra ? 1 : 0));
}

/**
 * Fair random distribution.
 * Shuffle the students, then give one student to each team in a rotating order.
 * Sizes differ by at most 1 and every student is placed exactly once.
 */
export function distributeTeams(names: string[], teamCount: number, previous?: Team[]): Team[] {
  const clean = names;
  const sizes = balancedSizes(clean.length, teamCount);
  const order = fairShuffle(clean);
  const teams: Team[] = sizes.map((_, i) => {
    const palette = TEAM_PALETTE[i % TEAM_PALETTE.length];
    const prev = previous?.[i];
    return {
      id: prev?.id ?? `team-${i + 1}-${Math.random().toString(36).slice(2, 6)}`,
      name: prev?.name ?? `${i + 1}-jamoa · ${palette.name}`,
      color: prev?.color ?? palette.color,
      colorSoft: prev?.colorSoft ?? palette.soft,
      members: []
    };
  });
  let cursor = 0;
  for (const size of sizes) {
    for (let i = 0; i < size; i++) {
      teams[cursor % teams.length].members.push(order.pop() as string);
      cursor += 1;
    }
  }
  return teams;
}

export function moveMember(teams: Team[], member: string, fromId: string, toId: string): Team[] {
  if (fromId === toId) return teams;
  return teams.map((t) => {
    if (t.id === fromId) return { ...t, members: t.members.filter((m) => m !== member) };
    if (t.id === toId) return { ...t, members: [...t.members, member] };
    return t;
  });
}

export function renameTeam(teams: Team[], id: string, name: string): Team[] {
  return teams.map((t) => (t.id === id ? { ...t, name } : t));
}

export function teamsToText(teams: Team[]): string {
  return teams
    .map((t) => `${t.name} (${t.members.length} kishi)\n${t.members.map((m, i) => `  ${i + 1}. ${m}`).join('\n')}`)
    .join('\n\n');
}

export function teamsToCsv(teams: Team[]): string {
  const rows = [['Jamoa', 'Rang', "O'quvchi"]];
  for (const t of teams) for (const m of t.members) rows.push([t.name, t.color, m]);
  return rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');
}

export function downloadText(filename: string, text: string, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
