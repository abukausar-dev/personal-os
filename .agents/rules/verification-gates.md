---
trigger: always_on
description: Verification and package-manager quality gates for Personal OS 2027.
---

# Verification Gates

1. **Package Manager**: Always use `pnpm` (never `npm`, `yarn`, or `bun`).
2. **Backend Gate**: After modifying `server/`, run `pnpm --dir server build` and confirm zero TypeScript errors. Smoke-test new/changed endpoints when the server is running.
3. **Frontend Gate**: After modifying `client/`, run `pnpm --dir client build` and confirm zero TypeScript/Next.js build errors.
4. **Masterplan Sync**: After completing a module, check off its item in `docs/MASTERPLAN.md` and update `docs/API_CONTRACT.md` if endpoints changed.
5. **Commit & Push Per Feature**: After a feature/module passes its build/verification gate, commit all related changes with a clear conventional commit message and push to `origin main`.
