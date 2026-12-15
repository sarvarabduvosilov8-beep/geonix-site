# GEONIX — Interaktiv 3D geometriya laboratoriyasi

GEONIX — maktab va oliy ta'lim uchun mo'ljallangan interaktiv 3D geometriya laboratoriyasi.
Kesimlar, formulalar, hisoblar, Geometry AI, o'yinlar, darslar, masalalar va shaxsiy kabinetni birlashtiradi.

## Production havolasi

- Sayt: https://geonix.freebuff.site
- Preview: https://pv-6fe429104b47-a37l-96ecd6bf-9e18-4fb0-a34b-ee4074e4f048.freebuff.site

## Qanday dasturlash tillari va texnologiyalar ishlatilgan

- **TypeScript / TSX** — frontend (React 18 komponentlari va sahifalar)
- **JavaScript (ES modules)** — Cloudflare Worker (backend API, auth, AI proxy, rasm generatsiyasi)
- **HTML / CSS (Tailwind CSS)** — markup va styling
- **SQL** — Cloudflare D1 (foydalanuvchilar, o'qituvchilar, sinflar, o'quvchilar, darslar, masalalar)
- **JSON** — konfiguratsiya va ma'lumotlar (sites-manifest, dars/masala seed)

Asosiy kutubxonalar:
- React 18, Vite 5, Tailwind CSS 3
- Three.js, @react-three/fiber, @react-three/drei (3D)
- mathjs (hisoblar), framer-motion (animatsiyalar)
- vite-plugin-pwa (offline PWA)

## Arxitektura

- Frontend: React + Vite (SPA), `src/`
- Backend: Cloudflare Worker, `worker/` (D1 ma'lumotlar bazasi, R2 fayl saqlash)
- Auth: yagona session cookie, rollar: admin / o'qituvchi / o'quvchi / oddiy foydalanuvchi
- Deploy: Freebuff sites (Cloudflare Workers + D1 + R2)

## Bo'limlar

- Lab (3D laboratoriya), Proyeksiya, Qatlamlar, Kesimlar (Slicer)
- Formulalar, Koordinatalar, Desmos
- Geometry AI (rasm yasash)
- Darslar, Masalalar, O'yinlar (Arena, Duel, Maze, Team Battle)
- Kabinet (admin/o'qituvchi/o'quvchi), Profil, Avatar
- Yaratuvchilar, Yordam, Qo'llab-quvvatlash

## Ishga tushirish (lokal)

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # tsc --noEmit
npm run build        # tsc --noEmit && vite build
```

## Muhit o'zgaruvchilari

`.env.example` ga qarang. Productionda secretlar Cloudflare Worker binding orqali (ADMIN_ID, ADMIN_SETUP_TOKEN, BROWSERLESS_TOKEN, GROQ_API_KEY, POLLINATIONS_API_KEY, SESSION_SECRET) va D1/R2 bindinglari (DB, FILES) sozlangan.

## Litsenziya

Maxsus (barcha huquqlar himoyalangan).
