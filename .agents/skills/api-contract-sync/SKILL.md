---
name: api-contract-sync
description: Keep server Zod/Mongoose schemas, docs/API_CONTRACT.md, and client/src/types/ strictly synchronized with zero any types.
---

# API Contract Sync Runbook

Use this runbook whenever an API endpoint, request payload, or response field changes.

## Steps

1. Inspect the backend `<feature>.model.ts`, `<feature>.controller.ts` (Zod schemas), and `<feature>.route.ts`.
2. Update `docs/API_CONTRACT.md` with the exact HTTP method, path, query/body schema, and response JSON envelope.
3. Update the matching TypeScript interfaces in `client/src/types/` (once `client/` is initialized).
4. Run `pnpm --dir server build` (and `pnpm --dir client build` if `client/` exists) to guarantee compile-time contract alignment.
