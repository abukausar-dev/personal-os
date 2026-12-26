---
trigger: model_decision
description: Frontend conventions for Personal OS 2027 (client/ Next.js App Router + Tailwind + Zustand).
---

# Frontend Conventions (`client/`)

1. **App Router Structure**:
   - Auth pages live under `src/app/(auth)/`.
   - Protected dashboard views live under `src/app/(dashboard)/` (`/`, `/week`, `/2027`, `/maps`).
2. **UI Primitives & Dark Bento Aesthetic**:
   - Wrap dashboard widgets in `src/components/ui/BentoCard.tsx` using the tokens in `docs/DESIGN_SYSTEM.md`.
   - Keep widgets self-contained in `src/components/widgets/` and composable on desktop and mobile grids.
3. **API & State**:
   - All HTTP calls go through `src/lib/api.ts` (`credentials: "include"` for HTTP-only JWT cookies). Never scatter raw `fetch()` calls inside components.
   - Manage view state in Zustand stores (`src/store/`) with optimistic updates and rollback on error.
4. **Type Sync**:
   - Mirror backend response shapes in `src/types/` according to `docs/API_CONTRACT.md`. Never use `any`.
5. **Libraries**:
   - Charts: `recharts`
   - Drag-and-drop: `@dnd-kit/core` (+ `@dnd-kit/sortable`)
   - Mind maps: `@xyflow/react`
