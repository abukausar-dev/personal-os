# Personal OS 2027 — Not Another Planner

A dark-mode bento-grid full-stack MERN Personal OS dashboard built with **Next.js 16 (App Router)**, **Express 5**, **TypeScript**, **MongoDB (Mongoose 9)**, **Tailwind CSS 4**, **Zustand**, **Recharts**, **`@dnd-kit/core`**, and **`@xyflow/react`**.

## Core Views

1. **Today (`/`) — Command Center Bento Grid**
   - Live circular SVG completion ring + date switcher
   - **Water** (`+`/`-` animated liquid fill), **Sleep** (7-night `recharts` bar chart + average), **Move**, **Reading**, **Energy Check-In (1–5)**
   - **Streaks**, **Habits** (`completed/total today`), **Today's Plan**, **The List** (one-click move to Today), **Clear Your Head** (auto-saving scratchpad), and **One Line a Day**
2. **This Week (`/week`) — Drag-and-Drop Time-Blocking Calendar**
   - 7-day × hourly grid powered by `@dnd-kit/core` with drag-and-drop across days/slots and quick-create modal
3. **2027 (`/2027`) — Life Wheel & Contribution Heatmap**
   - Interactive 8-pillar rating sliders synced live to a `recharts` `<RadarChart>` + full-year GitHub-style consistency heatmap
4. **Maps (`/maps`) — Interactive Mind Map**
   - Pan/zoom `@xyflow/react` node-and-edge graph auto-seeded with `2027 FOCUS` (`GYM / WORKOUTS`, `BUSINESS`, `TRAVEL GOALS`, `LEARNING`) and a live node inspector

## Repository Structure

- `server/` — Express 5 + TypeScript ESM + Mongoose 9 + Zod (strict 4-file modular pattern: `auth`, `dailyLog`, `habit`, `task`, `timeBlock`, `lifeWheel`, `mindMap`)
- `client/` — Next.js 16 App Router + TypeScript + Tailwind CSS 4 + Zustand
- `docs/` — [MASTERPLAN.md](docs/MASTERPLAN.md), [API_CONTRACT.md](docs/API_CONTRACT.md), [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md), and ADRs
- `.agents/` — Scoped AI rules & reusable module/widget skills

## Quick Start (`pnpm` only)

### 1. Environment Variables
- Copy `server/.env.example` → `server/.env` and set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL=http://localhost:3000`.
- Copy `client/.env.example` → `client/.env.local` and set `NEXT_PUBLIC_API_URL=http://localhost:5000/api`.

### 2. Install & Run Locally
```bash
# Terminal 1 — Backend (http://localhost:5000)
pnpm --dir server install
pnpm --dir server dev

# Terminal 2 — Frontend (http://localhost:3000)
pnpm --dir client install
pnpm --dir client dev
```

### 3. Production Builds
```bash
pnpm --dir server build
pnpm --dir client build
```

## Deployment Checklist
- **Backend (`server/`)**: Deploy on Render / Railway (`pnpm build` → `pnpm start`). Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL=https://<your-vercel-domain>`.
- **Frontend (`client/`)**: Deploy on Vercel with Root Directory `client` and `NEXT_PUBLIC_API_URL=https://<your-backend-domain>/api`.
