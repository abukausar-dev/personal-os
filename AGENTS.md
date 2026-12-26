# AGENTS.md — Personal OS 2027

## Project Overview

A dark-mode bento-grid Personal OS Dashboard (**"2027 Planner"**) built as a full-stack MERN capstone project.

### Core Views

- **Today (`/`)**: Bento grid with circular completion ring, Water, Sleep, Move, Reading, Energy check-in, Habits, Streaks, Today's Plan, The List, Clear Your Head, and One Line a Day.
- **This Week (`/week`)**: Drag-and-drop weekly time-blocking calendar.
- **2027 (`/2027`)**: Life Wheel radar chart with sliders + yearly contribution heatmap.
- **Maps (`/maps`)**: Interactive node-and-edge mind map.

## Tech Stack

- **Package Manager**: Always use `pnpm` (never `npm`, `yarn`, or `bun`).
- **Frontend (`client/`)**: Next.js (App Router), TypeScript, Tailwind CSS, Zustand, Recharts, `@dnd-kit/core`, `@xyflow/react`.
- **Backend (`server/`)**: Node.js, Express, TypeScript, MongoDB (Mongoose), `cors`, `dotenv`, `tsx`.

## Repository Architecture

Split architecture inside the root folder:

- `client/` — Next.js App Router frontend
  - `src/app/` — Route groups `(auth)/` and `(dashboard)/`
  - `src/components/ui/` — Shared primitives (`BentoCard`, `ProgressRing`, buttons)
  - `src/components/widgets/` — Feature widgets (`WaterCard`, `SleepCard`, `HabitsCard`, etc.)
  - `src/lib/api.ts` — Centralized API client wrapper
  - `src/store/` — Zustand state stores
  - `src/types/` — Shared TypeScript interfaces
- `server/` — Express + MongoDB backend
  - `src/config/` — `env.ts`, `db.ts`
  - `src/middlewares/` — `errorHandler.ts`, `auth.ts`
  - `src/modules/<feature>/` — Strict 4-file modular pattern:
    - `<feature>.model.ts` — Mongoose schema & TypeScript interface
    - `<feature>.service.ts` — Pure business logic & DB queries
    - `<feature>.controller.ts` — HTTP request/response handling
    - `<feature>.route.ts` — Express router definitions
  - `src/app.ts` — Express app setup & route mounting
  - `src/server.ts` — Entry point (`await connectDB()` before `app.listen()`)

## Current Project State

`server/` is initialized with TypeScript (`strict: true`), Express, MongoDB Atlas connection, `/api/health`, and the `dailyLog` 4-file module.

## Strict Rules for AI Agents

1. **One Module at a Time**: Never build multiple modules or mix frontend + backend changes in a single step unless explicitly requested.
2. **Plan First**: Before writing code for a new feature, briefly state the plan (files to create/edit, schema/API shape) and wait for confirmation.
3. **TypeScript Discipline**: Never use `any`. Keep types strict and explicit.
4. **Clean Separation**: Keep DB queries strictly inside `*.service.ts` and HTTP handling strictly inside `*.controller.ts`.
5. **Security & Config**: Read environment variables only via `src/config/env.ts`. Never hardcode secrets or URIs.
6. **Teaching Mode**: Briefly explain the key logic behind new files or non-obvious decisions in simple, beginner-friendly terms (Bangla/English as requested).
