import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  getSettings,
  setSettings,
  subscribe,
  type SpeechState,
  type SpeechRate,
  type SpeechPitch,
  type SpeechLang
} from '../lib/speech';

const LANG_LABEL: Record<SpeechLang, string> = {
  uz: "O‘zbekcha",
  en: 'Inglizcha',
  ru: 'Ruscha',
  auto: 'Avtomatik'
};

function voiceOrder(a: SpeechSynthesisVoice, b: SpeechSynthesisVoice, lang: SpeechLang): number {
  const score = (v: SpeechSynthesisVoice) => {
    const l = v.lang.toLowerCase();
    if (lang === 'uz' && l.startsWith('uz')) return 0;
    if (lang === 'en' && l.startsWith('en')) return 0;
    if (lang === 'ru' && l.startsWith('ru')) return 0;
    return 1;
  };
  const diff = score(a) - score(b);
  return diff !== 0 ? diff : `${a.lang} ${a.name}`.localeCompare(`${b.lang} ${b.name}`);
}

export default function SpeechSettings() {
  const [state, setState] = useState<SpeechState>(() => ({
    activeId: null,
    chunkIndex: 0,
    chunks: [],
    status: 'idle',
    voices: [],
    message: null
  }));
  const [settings, setLocal] = useState(getSettings());

  useEffect(() => subscribe((s) => flushSync(() => setState(s))), []);

  useEffect(() => {
    setLocal(getSettings());
  }, [state.voices.length]);

  const sorted = [...state.voices].sort((a, b) => voiceOrder(a, b, settings.lang));
  const noUz = settings.lang === 'uz' && state.voices.length > 0 && !state.uzbekAvailable;

  return (
    <div className="mb-2">
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
        <label className="flex items-center gap-1">
          Til
          <select
            value={settings.lang}
            onChange={(e) => {
              const lang = e.target.value as SpeechLang;
              setSettings({ lang, voiceURI: '' });
              setLocal((s) => ({ ...s, lang, voiceURI: '' }));
            }}
            className="rounded-md border border-white/10 bg-black/30 px-2 py-1 text-[11px]"
          >
            {(Object.keys(LANG_LABEL) as SpeechLang[]).map((l) => (
              <option key={l} value={l}>
                {LANG_LABEL[l]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1">
          Tezlik
          <select
            value={settings.rate}
            onChange={(e) => {
              const rate = e.target.value as SpeechRate;
              setSettings({ rate });
              setLocal((s) => ({ ...s, rate }));
            }}
            className="rounded-md border border-white/10 bg-black/30 px-2 py-1 text-[11px]"
          >
            {(['0.75', '1', '1.25', '1.5'] as SpeechRate[]).map((r) => (
              <option key={r} value={r}>
                {r}x
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1">
          Ohang
          <select
            value={settings.pitch}
            onChange={(e) => {
              const pitch = e.target.value as SpeechPitch;
              setSettings({ pitch });
              setLocal((s) => ({ ...s, pitch }));
            }}
            className="rounded-md border border-white/10 bg-black/30 px-2 py-1 text-[11px]"
          >
            <option value="low">Past</option>
            <option value="normal">Normal</option>
            <option value="high">Yuqori</option>
          </select>
        </label>
        <label className="flex min-w-0 items-center gap-1">
          Ovoz
          <select
            value={settings.voiceURI}
            onChange={(e) => {
              const voiceURI = e.target.value;
              setSettings({ voiceURI });
              setLocal((s) => ({ ...s, voiceURI }));
            }}
            className="max-w-[220px] rounded-md border border-white/10 bg-black/30 px-2 py-1 text-[11px]"
          >
            <option value="">Avtomatik</option>
            {sorted.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </label>
      </div>

      {noUz ? (
        <p className="mt-1 text-[10.5px] leading-tight text-amber-300/90">
          O‘zbek ovozi topilmadi. {state.voiceName ? `«${state.voiceName}» (${state.voiceLang})` : 'Mavjud ovoz'} ishlatiladi —
          matn baribir o‘zbekcha o‘qiladi.
        </p>
      ) : null}
      {state.voices.length === 0 ? (
        <p className="mt-1 text-[10.5px] leading-tight text-amber-300/90">
          {state.message || 'Bu qurilmada ovoz topilmadi. Brauzer sozlamalarida ovozni yoqing.'}
        </p>
      ) : settings.lang === 'uz' && state.uzbekAvailable && state.voiceName ? (
        <p className="mt-1 text-[10.5px] leading-tight text-emerald-300/80">
          O‘zbek ovozi faol: {state.voiceName} ({state.voiceLang}).
        </p>
      ) : null}
    </div>
  );
}
