import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { handleAi } from './worker/ai.js';
import { handleImage } from './worker/image.js';
import { createDevDb, createDevFiles } from './worker/devDb.mjs';
import { handleAuth } from './worker/auth.js';
import { handleArenaAi, handleArenaAnalyze } from './worker/arenaAi.js';
import workerApp from './worker/index.js';


function prefixPath(mount: string, url: string) {
  const clean = String(url || '').split('?')[0];
  return clean.startsWith(mount) ? clean : mount + clean;
}

function makeAiMiddleware(path: string, handler: (request: Request, env: Record<string, string | undefined>) => Promise<Response>) {
  return async (req: any, res: any) => {
    try {
      const chunks: Buffer[] = [];
      for await (const c of req as any) chunks.push(Buffer.from(c));
      const body = Buffer.concat(chunks);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers || {})) {
        if (v == null) continue;
        headers.set(k, Array.isArray(v) ? v.join(', ') : String(v));
      }
      const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin : '';
      const base = /^https?:\/\/[^/]+$/.test(originHeader) ? originHeader : 'http://localhost';
      const request = new Request(`${base}${prefixPath(path, req.originalUrl || req.url)}`, {
        method: req.method ?? 'GET',
        headers,
        body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body
      });
      const env = {
        GROQ_API_KEY: process.env.GROQ_API_KEY,
        GROQ_MODEL: process.env.GROQ_MODEL,
        GROQ_VISION_MODEL: process.env.GROQ_VISION_MODEL,
        POLLINATIONS_API_KEY: process.env.POLLINATIONS_API_KEY,
        SESSION_SECRET: process.env.SESSION_SECRET || 'geonix-dev-secret',
        DB: (globalThis as any).__geonixDb ?? getDevDb(),
        FILES: (globalThis as any).__geonixFiles ?? getDevFiles()
      } as unknown as Record<string, any>;
      const response = await handler(request, env);
      res.statusCode = response.status;
      response.headers.forEach((value: string, key: string) => res.setHeader(key, value));
      const buf = Buffer.from(await response.arrayBuffer());
      res.end(buf);
    } catch (e) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: String(e) }));
    }
  };
}

let devDbSingleton: unknown;
let devFilesSingleton: unknown;
function getDevDb() {
  if (!devDbSingleton) devDbSingleton = createDevDb();
  return devDbSingleton;
}
function getDevFiles() {
  if (!devFilesSingleton) devFilesSingleton = createDevFiles();
  return devFilesSingleton;
}

const aiDevPlugin: Plugin = {
  name: 'geonix-ai-dev',
  configureServer(server) {
    server.middlewares.use('/api/student', makeAiMiddleware('/api/student', handleAuth));
    server.middlewares.use('/api/teacher', makeAiMiddleware('/api/teacher', handleAuth));
    server.middlewares.use('/api/admin', makeAiMiddleware('/api/admin', handleAuth));
    server.middlewares.use('/api/auth', makeAiMiddleware('/api/auth', handleAuth));
    server.middlewares.use('/api/avatar', makeAiMiddleware('/api/avatar', handleAuth));
    server.middlewares.use('/api/support', makeAiMiddleware('/api/support', handleAuth));
    server.middlewares.use('/api/ai', makeAiMiddleware('/api/ai', handleAi));
    server.middlewares.use('/api/image', makeAiMiddleware('/api/image', handleImage));
    server.middlewares.use('/api/arena/ai', makeAiMiddleware('/api/arena/ai', handleArenaAi));
    server.middlewares.use('/api/arena/analyze', makeAiMiddleware('/api/arena/analyze', handleArenaAnalyze));
    server.middlewares.use('/api/lessons', makeAiMiddleware('/api/lessons', workerApp.fetch));
    server.middlewares.use('/api/problems', makeAiMiddleware('/api/problems', workerApp.fetch));
    server.middlewares.use('/api/pages', makeAiMiddleware('/api/pages', workerApp.fetch));
  },
  configurePreviewServer(server) {
    server.middlewares.use('/api/student', makeAiMiddleware('/api/student', handleAuth));
    server.middlewares.use('/api/teacher', makeAiMiddleware('/api/teacher', handleAuth));
    server.middlewares.use('/api/admin', makeAiMiddleware('/api/admin', handleAuth));
    server.middlewares.use('/api/auth', makeAiMiddleware('/api/auth', handleAuth));
    server.middlewares.use('/api/avatar', makeAiMiddleware('/api/avatar', handleAuth));
    server.middlewares.use('/api/support', makeAiMiddleware('/api/support', handleAuth));
    server.middlewares.use('/api/ai', makeAiMiddleware('/api/ai', handleAi));
    server.middlewares.use('/api/image', makeAiMiddleware('/api/image', handleImage));
    server.middlewares.use('/api/arena/ai', makeAiMiddleware('/api/arena/ai', handleArenaAi));
    server.middlewares.use('/api/arena/analyze', makeAiMiddleware('/api/arena/analyze', handleArenaAnalyze));
    server.middlewares.use('/api/lessons', makeAiMiddleware('/api/lessons', workerApp.fetch));
    server.middlewares.use('/api/problems', makeAiMiddleware('/api/problems', workerApp.fetch));
    server.middlewares.use('/api/pages', makeAiMiddleware('/api/pages', workerApp.fetch));
  }
};

export default defineConfig({
  plugins: [
    react(),
    aiDevPlugin,
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'],
      manifest: {
        id: '/',
        name: 'GEONIX — 3D geometriya laboratoriyasi',
        short_name: 'GEONIX',
        description: "Interaktiv 3D geometriya laboratoriyasi: kesimlar, funksiyalar, hisoblar va masalalar.",
        lang: 'uz',
        dir: 'ltr',
        theme_color: '#05070d',
        background_color: '#05070d',
        display: 'standalone',
        display_override: ['standalone', 'minimal-ui'],
        orientation: 'any',
        scope: '/',
        start_url: '/',
        categories: ['education', 'productivity'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2,ttf,webmanifest}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            urlPattern: /\/api\/(problems|lessons)(\/[^/?]+)?(\?.*)?$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'geonix-content',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 80, maxAgeSeconds: 7 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] }
            }
          }
        ]
      }
    })
  ],
  server: { host: '0.0.0.0', port: 3000 }
});
