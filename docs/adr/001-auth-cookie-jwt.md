# ADR 001: HTTP-Only Cookie JWT Authentication

## Status
Proposed (Phase 1)

## Context
Personal OS 2027 has a split frontend (`client/` on Next.js) and backend (`server/` on Express). Storing JWTs in `localStorage` exposes tokens to XSS attacks and complicates Next.js middleware/route protection.

## Decision
Issue signed JWTs in `HttpOnly`, `SameSite=Lax` (dev) / `SameSite=None; Secure` (prod) cookies via `cookie-parser`, and configure `cors({ origin: env.CLIENT_URL, credentials: true })` with `credentials: "include"` in `client/src/lib/api.ts`.

## Consequences
- Safer against XSS token theft.
- Every user-owned MongoDB collection carries a `userId: Types.ObjectId` with compound indexes (e.g. `{ userId: 1, date: 1 }`).
- Production deployment requires HTTPS on both frontend and backend origins.
