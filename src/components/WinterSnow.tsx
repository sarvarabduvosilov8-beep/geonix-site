import { useEffect, useRef } from 'react';
import { useTheme } from '../lib/theme';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  alpha: number;
  kind: 'snow' | 'burst';
  vx?: number;
  life?: number;
}

/**
 * Winter mode: full-screen snow on a canvas above the UI.
 * Snow never takes pointer events, so the app stays usable.
 * A click or tap throws a small burst of snow.
 */
export default function WinterSnow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { settings } = useTheme();

  useEffect(() => {
    if (!settings.snow) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];

    // Pre-rendered soft sprites are much cheaper than arcs per flake.
    const sprites = [1.1, 1.8, 2.6, 3.4].map((r) => {
      const c = document.createElement('canvas');
      const size = Math.ceil(r * 6);
      c.width = size;
      c.height = size;
      const g = c.getContext('2d')!;
      const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.55, 'rgba(255,255,255,0.85)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return { c, size };
    });

    const build = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      // Snow is soft: drawing at half resolution and upscaling keeps phones smooth.
      canvas.width = Math.round(width / 2);
      canvas.height = Math.round(height / 2);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);

      const target = Math.round((width * height) / 22000);
      const count = Math.max(30, Math.min(reduce ? 45 : 110, target));
      flakes = Array.from({ length: count }, () => spawn());
    };

    const spawn = (): Flake => {
      const r = 0.7 + Math.random() * 2.1;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r,
        vy: (16 + r * 11) * (reduce ? 0.6 : 1) * (0.75 + Math.random() * 0.6),
        sway: 8 + Math.random() * 26,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.55,
        kind: 'snow'
      };
    };

    const burst = (cx: number, cy: number) => {
      const n = reduce ? 7 : 14;
      for (let i = 0; i < n; i += 1) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
        const speed = 55 + Math.random() * 120;
        flakes.push({
          x: cx,
          y: cy,
          r: 0.9 + Math.random() * 1.8,
          vy: 0,
          sway: 0,
          phase: 0,
          alpha: 0.85,
          kind: 'burst',
          vx: Math.cos(a) * speed,
          life: 0.65 + Math.random() * 0.35
        });
      }
      if (flakes.length > 420) flakes = flakes.filter((f) => f.kind === 'snow').slice(0, 200);
    };

    const onPointerDown = (e: PointerEvent) => burst(e.clientX, e.clientY);
    const onResize = () => build();

    build();
    window.addEventListener('resize', onResize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let raf = 0;
    let last = performance.now();
    let lastDraw = 0;
    const frameMs = reduce ? 50 : 33; // 