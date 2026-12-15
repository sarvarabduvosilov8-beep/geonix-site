import { CREATORS } from '../lib/creators';

const TG = 'https://t.me/abduvosilovs';

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.1" cy="6.9" r="1.05" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="currentColor" aria-hidden>
      <path d="M21.6 4.3c-.3-.3-.8-.4-1.3-.2L3.5 10.5c-.5.2-.8.7-.7 1.2.1.5.5.8 1 .9l4.1.9 1.4 5.1c.1.5.5.9 1 .9.4 0 .8-.2 1-.6l2.2-2.9 4.1 3c.3.2.6.3.9.3.2 0 .4-.1.6-.2.4-.2.6-.6.6-1L22 5.6c.1-.5-.1-1-.4-1.3zM9.1 13.1l8.4-5.2-6.9 6.4-.3 2.8-1.2-4z" />
    </svg>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="z-10 min-w-0 shrink-0 border-t border-white/[0.07] bg-[#05070d]/70 px-3 py-2 backdrop-blur-2xl lg:px-5 lg:py-3">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <img src="/logo.svg" alt="GEONIX" className="h-7 w-7 rounded-lg lg:h-8 lg:w-8" />
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[12px] font-semibold tracking-[0.14em] text-white">GEONIX</span>
              <span className="hidden text-[9px] uppercase tracking-[0.18em] text-cyan-300/70 sm:inline">geometry lab</span>
            </div>
            <p className="hidden truncate text-[10px] text-slate-500 sm:block">
              Fazoviy geometriya laboratoriyasi · kesimlar, funksiyalar, qatlamlar va geometry AI
            </p>
            <p className="text-[9.5px] text-slate-500 sm:hidden">© {year} GEONIX</p>
          </div>
        </div>

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:justify-end">
          <div className="min-w-0">
            <div className="text-[8.5px] font-semibold uppercase tracking-[0.18em] text-cyan-300/60">Yaratuvchi</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] leading-tight">
              {CREATORS.map((c, i) => (
                <span key={c.handle} className="inline-flex items-center gap-2.5">
                  {i > 0 ? <span className="h-3 w-px bg-white/10" aria-hidden /> : null}
                  <a
                    href={c.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${c.name} — Instagram ${c.handle}`}
                    className="group inline-flex items-baseline gap-1 text-slate-300 transition-colors hover:text-pink-200"
                  >
                    <span className="font-medium text-slate-200 group-hover:text-pink-200">{c.name}</span>
                    <span className="text-slate-500 group-hover:text-pink-200/80">{c.handle}</span>
                  </a>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {CREATORS.map((c) => (
              <a
                key={c.handle}
                href={c.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram: ${c.handle}`}
                className="group flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-slate-300 transition-colors hover:border-pink-300/40 hover:bg-pink-400/10 hover:text-pink-200"
              >
                <InstagramIcon />
                <span className="text-[10.5px] font-medium">{c.handle}</span>
              </a>
            ))}
            <a
              href={TG}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram: @abduvosilovs"
              className="group flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-slate-300 transition-colors hover:border-sky-300/40 hover:bg-sky-400/10 hover:text-sky-200"
            >
              <TelegramIcon />
              <span className="hidden text-[10.5px] font-medium lg:inline">@abduvosilovs</span>
            </a>
            <a
              href="/qollab-quvvatlash"
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-slate-300 transition-colors hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-cyan-200"
              aria-label="Qo‘llab-quvvatlash"
            >
              <span className="text-[10.5px] font-medium">Qo‘llab-quvvatlash</span>
            </a>
            <div className="hidden text-right text-[9.5px] leading-tight text-slate-500 sm:block">
              <div>© {year} GEONIX</div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
