import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type NeonLevel = 'off' | 'low' | 'mid' | 'strong';

export interface ThemeSettings {
  /** Accent color as a hex string, e.g. #22d3ee. */
  accent: string;
  /** Neon edge glow strength. */
  neon: NeonLevel;
  /** Winter mode: falling snow, snow caps and snow bursts. */
  snow: boolean;
}

export const ACCENTS: { name: string; value: string }[] = [
  { name: 'Muz', value: '#22d3ee' },
  { name: 'Binafsha', value: '#a78bfa' },
  { name: 'Yashil', value: '#34d399' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Pushti', value: '#fb7185' },
  { name: 'Ko‘k', value: '#38bdf8' },
  { name: 'Laym', value: '#84cc16' },
  { name: 'Oq', value: '#e2e8f0' }
];

export const NEON_LEVELS: { value: NeonLevel; label: string }[] = [
  { value: 'off', label: 'O‘chirilgan' },
  { value: 'low', label: 'Past' },
  { value: 'mid', label: 'O‘rta' },
  { value: 'strong', label: 'Kuchli' }
];

export const DEFAULT_THEME: ThemeSettings = { accent: '#22d3ee', neon: 'mid', snow: true };

const STORAGE_KEY = 'geonix.theme.v1';

export function normalizeHex(raw: string): string | null {
  const v = raw.trim();
  const short = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(v);
  if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`.toLowerCase();
  const full = /^#?([0-9a-f]{6})$/i.exec(v);
  if (full) return `#${full[1]}`.toLowerCase();
  return null;
}

export function hexToRgb(hex: string): [number, number, number] {
  const safe = normalizeHex(hex) ?? DEFAULT_THEME.accent;
  return [
    parseInt(safe.slice(1, 3), 16),
    parseInt(safe.slice(3, 5), 16),
    parseInt(safe.slice(5, 7), 16)
  ];
}

function loadSettings(): ThemeSettings {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw) as Partial<ThemeSettings>;
    const accent = typeof parsed.accent === 'string' ? normalizeHex(parsed.accent) : null;
    const neon = parsed.neon;
    return {
      accent: accent ?? DEFAULT_THEME.accent,
      neon: neon === 'off' || neon === 'low' || neon === 'mid' || neon === 'strong' ? neon : DEFAULT_THEME.neon,
      snow: typeof parsed.snow === 'boolean' ? parsed.snow : DEFAULT_THEME.snow
    };
  } catch {
    return DEFAULT_THEME;
  }
}

interface ThemeContextValue {
  settings: ThemeSettings;
  setAccent: (hex: string) => void;
  setNeon: (level: NeonLevel) => void;
  setSnow: (on: boolean) => void;
  reset: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyToDocument(settings: ThemeSettings) {
  if (typeof document === 'undefined') return;
  const [r, g, b] = hexToRgb(settings.accent);
  const root = document.documentElement;
  root.style.setProperty('--accent', normalizeHex(settings.accent) ?? DEFAULT_THEME.accent);
  root.style.setProperty('--accent-rgb', `${r} ${g} ${b}`);
  root.style.setProperty('--accent-soft', `rgba(${r}, ${g}, ${b}, 0.16)`);
  document.body.dataset.neon = settings.neon;
  document.body.dataset.winter = settings.snow ? 'on' : 'off';
  const meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
  if (meta) meta.content = '#05070d';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(() => loadSettings());

  useEffect(() => {
    applyToDocument(settings);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // storage can be blocked: the theme still works for this session
    }
  }, [settings]);

  const setAccent = useCallback((hex: string) => {
    const safe = normalizeHex(hex);
    if (!safe) return;
    setSettings((prev) => ({ ...prev, accent: safe }));
  }, []);
  const setNeon = useCallback((neon: NeonLevel) => setSettings((prev) => ({ ...prev, neon })), []);
  const setSnow = useCallback((snow: boolean) => setSettings((prev) => ({ ...prev, snow })), []);
  const reset = useCallback(() => setSettings(DEFAULT_THEME), []);

  const value = useMemo<ThemeContextValue>(
    () => ({ settings, setAccent, setNeon, setSnow, reset }),
    [settings, setAccent, setNeon, setSnow, reset]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
