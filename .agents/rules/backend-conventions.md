---
trigger: model_decision
description: Backend conventions for Personal OS 2027 (server/ Express 5 + Mongoose 9 + TypeScript ESM).
---

# Backend Conventions (`server/`)

1. **ESM Imports**: `server/package.json` uses `"type": "module"`. Always include the `.js` extension on relative TypeScript imports (e.g., `import { env } from "../config/env.js"`).
2. **4-File Module Pattern**: Every feature in `server/src/modules/<feature>/` must follow:
   - `<feature>.model.ts` — Mongoose schema & exported TS interface.
   - `<feature>.service.ts` — Pure business logic & Mongoose queries (no `req`/`res`).
   - `<feature>.controller.ts` — Express request parsing, calling service, sending JSON response.
   - `<feature>.route.ts` — Express router with `requireAuth` and `validate(...)` middleware.
3. **Validation & Errors**:
   - Validate `req.body`, `req.query`, and `req.params` using Zod schemas via `src/middlewares/validate.ts`.
   - Throw `AppError` (from `src/utils/AppError.ts`) for expected 4xx errors; let Express 5 forward async rejections to `src/middlewares/errorHandler.ts`.
4. **Environment Variables**: Read env vars exclusively from `src/config/env.ts`. Never access `process.env` in feature modules or `db.ts`.
5. **Response Envelope**:
   - Success: `{ success: true, data, message?: string }`
   - Error: `{ success: false, message: string, details?: unknown }`
6. **Strict TypeScript**: Never use `any`. Use explicit interfaces, `unknown`, or Zod `z.infer<typeof schema>`.
