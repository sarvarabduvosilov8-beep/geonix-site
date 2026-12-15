import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { speak, stop, subscribe, type SpeechState } from '../lib/speech';

export default function SpeakButton({ id, text, className }: { id: string; text: string; className?: string }) {
  const [state, setState] = useState<SpeechState>(() => ({
    activeId: null,
    chunkIndex: 0,
    chunks: [],
    status: 'idle',
    voices: [],
    message: null
  }));

  useEffect(() => subscribe((s) => flushSync(() => setState(s))), []);

  const active = state.activeId === id && state.status === 'speaking';
  const busy = state.activeId === id && state.status === 'speaking' && state.message !== null;

  return (
    <div className="inline-flex flex-col items-start">
      <button
        type="button"
        aria-pressed={active}
        onClick={() => (active ? stop() : speak(id, text))}
        className={
          className ||
          'mt-1 inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11.5px] text-slate-200 hover:bg-white/[0.08]'
        }
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          {active ? (
            <path d="M8 5h3v14H8zM13 5h3v14h-3z" strokeLinejoin="round" />
          ) : (
            <>
              <path d="M4 9.5h3l4-3.5v12l-4-3.5H4z" strokeLinejoin="round" />
              <path d="M15 8.5a5 5 0 010 7M17.5 6a8 8 0 010 12" strokeLinecap="round" />
            </>
          )}
        </svg>
        {active ? (busy ? 'Tayyorlanmoqda…' : "To‘xtatish") : "Ovozli o‘qish"}
      </button>
      {state.message ? (
        <p className="mt-1 max-w-[280px] text-[10.5px] leading-tight text-amber-300/90">{state.message}</p>
      ) : null}
    </div>
  );
}
