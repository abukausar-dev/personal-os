# Personal OS 2027 — Masterplan Tracker

Living roadmap updated as each module ships. Follow `AGENTS.md`: **one module at a time, plan first, verify before moving on**.

## Phase 0 — Agentic Harness & Backend Hardening
- [x] `AGENTS.md` project constitution
- [x] `.agents/rules/` & `.agents/skills/` workspace customizations
- [x] `docs/` (`MASTERPLAN.md`, `API_CONTRACT.md`, `DESIGN_SYSTEM.md`, ADRs)
- [x] Harden `server/src/config/env.ts` & `db.ts`
- [x] Add `AppError`, `validate` (Zod), and global `errorHandler` middleware

## Phase 1 — Authentication (`server/src/modules/auth/`)
- [x] `auth` 4-file module (`User` model, register, login, logout, me)
- [x] `src/middlewares/auth.ts` (`requireAuth` JWT cookie middleware)
- [x] Scope `dailyLog` by `userId` (`{ userId: 1, date: 1 }` unique index)

## Phase 2 — Today View Backend Modules
- [x] **2A**: `dailyLog` enhancements (Zod validation, `brainDump`, `completionScore`, 7-night history, yearly heatmap endpoint)
- [x] **2B**: `habit` module (CRUD, daily check-in toggle, streak calculator)
- [x] **2C**: `task` module (Today's Plan, The List)

## Phase 3 — Week, 2027 & Maps Backend Modules
- [x] **3A**: `timeBlock` module (`/week` drag-and-drop time blocks)
- [x] **3B**: `lifeWheel` module (`/2027` 8-axis life ratings)
- [x] **3C**: `mindMap` module (`/maps` React Flow nodes, edges, viewport)

## Phase 4 — Frontend Foundation (`client/`)
- [x] Scaffold Next.js (App Router, TS, Tailwind) with `pnpm`
- [x] Install Zustand, Recharts, `@dnd-kit/core`, `@xyflow/react`, `lucide-react`
- [x] Dark-mode design tokens + `BentoCard`, `ProgressRing`, UI primitives
- [x] `src/lib/api.ts`, `src/types/`, `useAuthStore`, `(auth)/` pages, `(dashboard)/layout.tsx`

## Phase 5 — Frontend Views
- [x] **5A**: Today (`/`) — Trackers Bento (`ProgressRing`, Water, Sleep, Move, Reading, Energy, Clear Your Head, One Line)
- [ ] **5B**: Today (`/`) — Productivity Bento (Habits, Streaks, Today's Plan, The List, Clear Your Head)
- [ ] **5C**: This Week (`/week`) — Drag-and-drop weekly time-blocking calendar
- [ ] **5D**: 2027 (`/2027`) — Life Wheel radar chart + sliders + yearly contribution heatmap
- [ ] **5E**: Maps (`/maps`) — Interactive `@xyflow/react` mind map

## Phase 6 — Polish, QA & Deployment
- [ ] Responsive pass, loading/empty/error states, full `pnpm build` checks
- [ ] Deploy `client/` (Vercel) + `server/` (Render/Railway) + MongoDB Atlas production config
