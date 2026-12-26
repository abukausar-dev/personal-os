---
name: new-bento-widget
description: Step-by-step recipe to build a dark-mode BentoCard widget in client/src/components/widgets/ wired to Zustand and api.ts.
---

# New Bento Widget Runbook

Use this runbook whenever building a new dashboard widget in `client/src/components/widgets/`.

## Steps

1. **Check Contract & Tokens**: Review `docs/API_CONTRACT.md` for the data shape and `docs/DESIGN_SYSTEM.md` for surface colors, typography, and grid spans.
2. **Types & Store**:
   - Ensure strict TypeScript interfaces exist in `client/src/types/`.
   - Add/update the relevant Zustand store slice in `client/src/store/` using `src/lib/api.ts` with optimistic updates and error rollback.
3. **Component Implementation**:
   - Create `client/src/components/widgets/<WidgetName>Card.tsx`.
   - Wrap content in `BentoCard` with clear header, icon, value/interactive control, and empty/loading states.
   - Ensure keyboard accessibility and responsive layout (`390px` mobile to `1440px` desktop).
4. **Mount & Verify**:
   - Place the widget in the target page (`src/app/(dashboard)/...`).
   - Run `pnpm --dir client build` and confirm zero TypeScript or Next.js build errors.
