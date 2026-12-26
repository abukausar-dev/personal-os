---
name: new-backend-module
description: Step-by-step recipe to scaffold, wire, and verify a new 4-file Express + Mongoose + Zod backend module in server/src/modules/.
---

# New Backend Module Runbook

Use this runbook whenever creating a new feature module in `server/src/modules/<feature>/`.

## Steps

1. **Plan First**: Present the schema fields, Zod validation rules, and REST endpoints to the user and wait for approval.
2. **Create the 4 files** inside `server/src/modules/<feature>/`:
   - `<feature>.model.ts`: Define TypeScript interface (`I<Feature>`) and Mongoose `Schema` with `timestamps: true`, proper `userId` index (once auth is enabled), and field constraints.
   - `<feature>.service.ts`: Implement pure async DB operations. Throw `AppError` for 404/409/403 cases. No Express imports.
   - `<feature>.controller.ts`: Define Zod schemas (or import them), parse typed input, call service, and return `{ success: true, data }`.
   - `<feature>.route.ts`: Create Express `Router`, attach `requireAuth` and `validate(...)` middleware, and export `<feature>Routes`.
3. **Mount Route**: Register `app.use('/api/<kebab-feature>', <feature>Routes)` in `server/src/app.ts` *before* `errorHandler`.
4. **Update Docs**: Add the exact endpoint request/response shapes to `docs/API_CONTRACT.md` and check off the module in `docs/MASTERPLAN.md`.
5. **Verify**:
   - Run `pnpm --dir server build` and confirm exit code 0.
   - Confirm all relative imports end with `.js` and zero `any` types exist.
