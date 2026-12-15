import { useEffect, useRef, useState } from 'react';
import { ACCENTS, NEON_LEVELS, useTheme } from '../lib/theme';
import { Toggle } from './ui';

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="3.1" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.9l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.9-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.55 1.7 1.7 0 0 0-1.9.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.55-1.1 1.7 1.7 0 0 0-.34-1.9l-.06-.06A2 2 0 1 1 7.08 4.1l.06.06a1.7 1.7 0 0 0 1.9.34H9.1A1.7 1.7 0 0 0 10.1 3V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.9-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.9v.06a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </svg>
  );
}

export default function ThemeDock() {
  const { settings, setAccent, setNeon, setSnow, reset } = useTheme();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Ko‘rinish sozlamalari"
        aria-expanded={open}
        title="Qor, neon va rang"
        className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
          open ? 'border-cyan-300/45 bg-cyan-300/[0.14] text-cyan-100' : 'border-white/10 bg-white/[0.04] text-slate-300 hover:text-white'
        }`}
      >
        <GearIcon />
      </button>

      {open ? (
        <div className="absolute right-0 top-[calc(100%+10px)] z-[75] w-[300px] max-w-[calc(100vw-20px)] rounded-2xl border border-white/15 bg-[#080d16]/[0.98] p-3 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.95)] backdrop-blur-2xl">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="label">Ko‘rinish</h3>
            <button
              type="button"
              onClick={reset}
              className="min-h-[36px] rounded-lg border border-white/10 px-2.5 py-1 text-[10px] text-slate-400 hover:text-white"
            >
              Tiklash
            </button>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-black/20 p-2.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11.5px] text-slate-300">Rang</span>
              <span className="mono text-[10px] uppercase text-slate-500">{settings.accent}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {ACCENTS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => setAccent(a.value)}
                  aria-label={`rang ${a.name}`}
                  title={a.name}
                  aria-pressed={settings.accent === a.value}
                  className={`h-9 w-9 rounded-lg border-2 transition-transform ${
                    settings.accent === a.value ? 'scale-110 border-white' : 'border-white/15 hover:border-white/40'
                  }`}
                  style={{ background: a.value }}
                />
              ))}
              <label
                className="relative ml-auto flex h-6 cursor-pointer items-center gap-1 rounded-lg border border-white/15 px-1.5 text-[10px] text-slate-300 hover:border-white/35"
                title="O‘z rangim"
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-white/30"
                  style={{ background: ACCENTS.some((a) => a.value === settings.accent) ? 'conic-gradient(#f43f5e,#eab308,#22c55e,#3b82f6,#a855f7,#f43f5e)' : settings.accent }}
                />
                O‘zim
                <input
                  type="color"
                  value={settings.accent}
                  onChange={(e) => setAccent(e.target.value)}
                  aria-label="O‘z rangim"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </label>
            </div>
          </div>

          <div className="mt-2 rounded-xl border border-white/[0.07] bg-black/20 px-2.5 py-1">
            <Toggle label="Qish rejimi (qor)" checked={settings.snow} onChange={setSnow} />
          </div>

          <div className="mt-2 rounded-xl border border-white/[0.07] bg-black/20 p-2.5">
            <div className="mb-1.5 text-[11.5px] text-slate-300">Neon chekka yorug‘lik</div>
            <div className="grid grid-cols-4 gap-1">
              {NEON_LEVELS.map((l) => (
                <button
                  key={l.value}
                  type="button"
                  onClick={() => setNeon(l.value)}
                  aria-pressed={settings.neon === l.value}
                  className={`rounded-lg px-1 py-1.5 text-[10px] font-medium transition-colors ${
                    settings.neon === l.value
                      ? 'bg-cyan-300/[0.16] text-cyan-100 ring-1 ring-cyan-300/40'
                      : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-2 px-1 text-[9.5px] text-slate-500">Tanlov saqlanadi. Rang neon ramka va tugmalarga darhol qo‘llanadi.</p>
        </div>
      ) : null}
    </div>
  );
}
