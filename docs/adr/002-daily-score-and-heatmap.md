# ADR 002: Daily Completion Score & Yearly Heatmap Aggregation

## Status
Proposed (Phase 2A)

## Context
Both the Today view's circular **ProgressRing** and the 2027 view's **Yearly Contribution Heatmap** need a consistent, deterministic daily completion score (`0..100`) and intensity level (`0..4`).

## Decision
Compute the daily score on the server in `dailyLog.service.ts` from weighted targets (e.g., Water, Sleep, Move, Reading, Energy check-in, One Line a Day, plus completed Habits when available), and map `0..100` to heatmap intensity levels:
- `0`: `score === 0`
- `1`: `1..25`
- `2`: `26..50`
- `3`: `51..75`
- `4`: `76..100`

## Consequences
- Single source of truth for progress across `/` and `/2027`.
- Fast yearly heatmap query using a single indexed range scan on `{ userId, date: { $gte: '2027-01-01', $lte: '2027-12-31' } }`.
