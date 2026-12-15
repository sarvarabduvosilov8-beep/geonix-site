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
    const frameMs = reduce ? 50 : 33; // 30 fps is smooth for slow snow and keeps the UI light
    const draw = (now: number) => {
      // Never compete with the Desmos studio: pause while 3D is open or while the
      // user drags/zooms the 2D graph, and run slower on the Desmos page at rest.
      const busy = document.body.dataset.desmosBusy === '1';
      const heavy3d = document.body.dataset.desmos3d === '1';
      if (busy || heavy3d) {
        last = now;
        lastDraw = now;
        raf = requestAnimationFrame(draw);
        return;
      }
      const effective = document.body.dataset.desmosPage === '1' ? Math.max(frameMs, 90) : frameMs;
      if (now - lastDraw < effective) {
        raf = requestAnimationFrame(draw);
        return;
      }
      lastDraw = now;
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);

      for (let i = flakes.length - 1; i >= 0; i -= 1) {
        const f = flakes[i];
        if (f.kind === 'burst') {
          f.life = (f.life ?? 0) - dt;
          if (f.life <= 0) {
            flakes.splice(i, 1);
            continue;
          }
          f.vx = (f.vx ?? 0) * 0.96;
          f.x += (f.vx ?? 0) * dt;
          f.y += f.vy * dt;
          f.vy += 190 * dt;
          ctx.globalAlpha = Math.max(0, Math.min(0.9, f.life * 1.4));
        } else {
          const wind = Math.sin(t * 0.35 + f.phase * 0.15) * 14 + 6;
          f.y += f.vy * dt;
          f.x += (wind + Math.sin(t * 0.9 + f.phase) * f.sway) * dt;
          if (f.y > height + 6) {
            f.y = -6;
            f.x = Math.random() * width;
          }
          if (f.x < -10) f.x = width + 10;
          if (f.x > width + 10) f.x = -10;
          ctx.globalAlpha = f.alpha;
        }
        const spr = f.r < 1.4 ? sprites[0] : f.r < 2.2 ? sprites[1] : f.r < 3 ? sprites[2] : sprites[3];
        const size = spr.size * 0.62;
        const half = size / 2;
        ctx.drawImage(spr.c, f.x - half, f.y - half, size, size);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [settings.snow]);

  if (!settings.snow) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55] h-full w-full"
    />
  );
}
