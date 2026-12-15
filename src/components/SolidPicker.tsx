import Glyph from './Glyph';
import { SOLID_SPECS, SolidKind } from '../lib/solids';

export default function SolidPicker({
  kind,
  onSelect,
  columns = 2,
  compact = false
}: {
  kind: SolidKind;
  onSelect: (k: SolidKind) => void;
  columns?: 2 | 3;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="grid grid-cols-6 gap-1">
        {SOLID_SPECS.map((s) => (
          <button
            key={s.kind}
            type="button"
            onClick={() => onSelect(s.kind)}
            title={s.name}
            aria-label={s.name}
            aria-pressed={kind === s.kind}
            className={`min-h-[44px] flex h-9 items-center justify-center rounded-lg border transition-all ${
              kind === s.kind
                ? 'border-cyan-300/45 bg-cyan-300/[0.16] text-cyan-100'
                : 'border-white/[0.07] bg-white/[0.03] text-slate-400 hover:bg-white/[0.07] hover:text-slate-200'
            }`}
          >
            <Glyph kind={s.kind} />
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className={`min-h-[44px] grid gap-1.5 ${columns === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
      {SOLID_SPECS.map((s) => (
        <button
          key={s.kind}
          type="button"
          onClick={() => onSelect(s.kind)}
          title={s.name}
          className={`min-h-[44px] flex items-center gap-2 rounded-xl border px-2 py-2 text-left text-[11.5px] font-medium transition-all ${
            kind === s.kind
              ? 'border-cyan-300/40 bg-cyan-300/[0.14] text-cyan-50'
              : 'border-white/[0.07] bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
          }`}
        >
          <span className={kind === s.kind ? 'text-cyan-200' : 'text-slate-400'}>
            <Glyph kind={s.kind} />
          </span>
          <span className="leading-tight">{s.short}</span>
        </button>
      ))}
    </div>
  );
}
