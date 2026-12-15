// Adaptive graphics quality for phones, tablets and desktops.
// Keeps geometry and canvas work inside a 60 fps budget on weaker devices.

export interface Quality {
  tier: 'low' | 'mid' | 'high';
  surfaceSeg: number;
  paramSeg: number;
  implicitRes: number;
  curveSamples: number;
  maxDpr: number;
  software: boolean;
}

let cached: Quality | null = null;

/** Software renderers (SwiftShader, llvmpipe, VMs, headless) need the light path. */
function isSoftwareRenderer(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || '');
    const lose = gl.getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render|angle \\(google/i.test(name);
  } catch {
    return false;
  }
}

export function getQuality(): Quality {
  if (cached) return cached;
  const nav = typeof navigator === 'undefined' ? null : navigator;
  const win = typeof window === 'undefined' ? null : window;
  const cores = nav?.hardwareConcurrency ?? 4;
  const coarse = win?.matchMedia?.('(pointer: coarse)').matches ?? false;
  const screenMin = typeof window !== 'undefined' && window.screen ? Math.min(window.screen.width, window.screen.height) : 1080;

  const software = isSoftwareRenderer();
  let tier: Quality['tier'] = 'high';
  if (cores <= 2 || software || (coarse && (cores <= 4 || screenMin <= 430))) tier = 'low';
  else if (coarse || cores <= 6) tier = 'mid';

  if (tier === 'low') {
    cached = { tier, surfaceSeg: 28, paramSeg: 24, implicitRes: 16, curveSamples: 380, maxDpr: 1.5, software };
  } else if (tier === 'mid') {
    cached = { tier, surfaceSeg: 36, paramSeg: 30, implicitRes: 20, curveSamples: 600, maxDpr: 1.75, software };
  } else {
    cached = { tier, surfaceSeg: 42, paramSeg: 34, implicitRes: 24, curveSamples: 800, maxDpr: 2, software };
  }
  return cached;
}
