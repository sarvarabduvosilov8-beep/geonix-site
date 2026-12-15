// Function Studio analysis rows. Pure calculation, safe to run in a worker.

import { ExprError, baseScope, compileExpr, symbolicDerivative } from './expr';
import {
  Interval,
  LimitSide,
  derivativeAt,
  domainIntervals,
  findExtrema,
  findRoots,
  integrate,
  limitSide,
  rangeSample,
  secondDerivativeAt
} from './numeric';
import { fmt } from '../format';

export interface AnalysisRowLike {
  label: string;
  value: string;
  note?: string;
}

export interface AnalysisArgs {
  expr: string;
  sliders: Record<string, number>;
  x0: number;
  a: number;
  b: number;
}

function lineEquation(m: number, y0: number, x0: number): string {
  if (!Number.isFinite(m)) return 'mavjud emas';
  const b = y0 - m * x0;
  const sign = b >= 0 ? '+' : '−';
  return `y = ${fmt(m, 3)}·x ${sign} ${fmt(Math.abs(b), 3)}`;
}

function limitText(s: LimitSide | null): string {
  if (!s) return '—';
  if (s.infinite === 1) return '+∞';
  if (s.infinite === -1) return '−∞';
  if (!Number.isFinite(s.value)) return 'aniqlanmagan';
  return `≈ ${fmt(s.value, 4)}`;
}

function intervalText(i: Interval): string {
  return `[${fmt(i.a, 2)}; ${fmt(i.b, 2)}]`;
}

export function computeAnalysisRows(args: AnalysisArgs): { rows: AnalysisRowLike[]; error: string | null } {
  const source = args.expr;
  let f: (x: number) => number;
  try {
    const compiled = compileExpr(source, ['x']);
    const scope = baseScope(args.sliders) as Record<string, any>;
    f = (x: number) => {
      scope.x = x;
      return compiled.evalAt(scope);
    };
  } catch (e) {
    return { rows: [], error: e instanceof ExprError ? e.message : 'Ifoda xato.' };
  }

  const x0 = args.x0;
  const a = Math.min(args.a, args.b);
  const b = Math.max(args.a, args.b);
  const y0 = f(x0);
  if (!Number.isFinite(y0)) return { rows: [], error: `f(${fmt(x0, 3)}) aniqlanmagan. Boshqa x₀ tanlang.` };

  const rows: AnalysisRowLike[] = [];
  rows.push({ label: 'f(x₀)', value: fmt(y0, 4) });
  const d1 = derivativeAt(f, x0);
  const d2 = secondDerivativeAt(f, x0);
  rows.push({ label: 'f′(x₀) (sonli)', value: Number.isFinite(d1) ? fmt(d1, 4) : 'aniqlanmagan' });
  rows.push({ label: 'f″(x₀) (sonli)', value: Number.isFinite(d2) ? fmt(d2, 4) : 'aniqlanmagan' });
  const sym = symbolicDerivative(source, 'x');
  rows.push({ label: 'f′(x) (simvolik)', value: sym ?? 'mathjs soddalashtira olmadi' });

  if (b > a) {
    const area = integrate(f, a, b);
    rows.push({
      label: `∫ f(x) dx  [${fmt(a, 2)}; ${fmt(b, 2)}]`,
      value: Number.isFinite(area) ? fmt(area, 5) : 'hisoblanmadi (uzilish)'
    });
    const left = limitSide(f, x0, 'left');
    const right = limitSide(f, x0, 'right');
    rows.push({ label: 'lim x→x₀⁻', value: limitText(left) });
    rows.push({ label: 'lim x→x₀⁺', value: limitText(right) });
    const same = left.infinite === right.infinite && (!Number.isFinite(left.value) || Math.abs(left.value - right.value) < 1e-3);
    rows.push({ label: 'Limit mavjudmi', value: same ? 'ha (chap = o‘ng)' : "yo'q (teng emas)" });

    const ext = findExtrema(f, a, b, 700);
    const mins = ext.filter((e) => e.type === 'min').slice(0, 3);
    const maxs = ext.filter((e) => e.type === 'max').slice(0, 3);
    rows.push({
      label: 'Minimumlar',
      value: mins.length ? mins.map((e) => `(${fmt(e.x, 3)}; ${fmt(e.y, 3)})`).join(', ') : 'topilmadi'
    });
    rows.push({
      label: 'Maksimumlar',
      value: maxs.length ? maxs.map((e) => `(${fmt(e.x, 3)}; ${fmt(e.y, 3)})`).join(', ') : 'topilmadi'
    });

    const roots = findRoots(f, a, b, 800).slice(0, 6);
    rows.push({ label: 'Ildizlar', value: roots.length ? roots.map((r) => fmt(r, 5)).join(', ') : 'topilmadi' });

    const domain = domainIntervals(f, a, b, 800);
    rows.push({
      label: 'Aniqlanish sohasi',
      value: domain.length ? domain.slice(0, 4).map(intervalText).join(' ∪ ') + (domain.length > 4 ? ' …' : '') : 'topilmadi',
      note: 'namuna asosida'
    });
    const range = rangeSample(f, a, b, 1200);
    rows.push({
      label: 'Qiymatlar sohasi',
      value: range ? `[${fmt(range.min, 3)}; ${fmt(range.max, 3)}]` : 'topilmadi',
      note: 'namuna asosida'
    });
  } else {
    rows.push({ label: 'Integral', value: 'oraliq noto‘g‘ri' });
  }

  if (Number.isFinite(d1)) {
    rows.push({ label: 'Urinma tenglamasi', value: lineEquation(d1, y0, x0) });
    rows.push({
      label: 'Normal tenglamasi',
      value: Math.abs(d1) > 1e-12 ? lineEquation(-1 / d1, y0, x0) : 'mavjud emas (urinma gorizontal)'
    });
  } else {
    rows.push({ label: 'Urinma tenglamasi', value: 'hosila aniqlanmagan' });
  }

  return { rows, error: null };
}
