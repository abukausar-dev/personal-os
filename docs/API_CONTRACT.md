# API Contract — Personal OS 2027

Base URL (local): `http://localhost:5000/api`
Auth: HTTP-only cookie (`token`) with `credentials: "include"` on client requests.

## Standard Response Envelopes

### Success
```json
{
  "success": true,
  "message": "Optional message",
  "data": {}
}
```

### Error
```json
{
  "success": false,
  "message": "Human-readable error message",
  "details": []
}
```

---

## Implemented Endpoints

### Health
- `GET /api/health` → `200 { status: "ok", message, timestamp }`

### Auth (`/api/auth`)
- `SafeUser` shape:
  ```ts
  interface SafeUserDTO {
    id: string;
    name: string;
    email: string;
    dailyGoals: {
      waterCups: number;
      sleepHours: number;
      moveMinutes: number;
      readingPages: number;
    };
    createdAt: string;
    updatedAt: string;
  }
  ```
- `POST /api/auth/register`
  - Body: `{ name: string (2..80), email: string, password: string (8..128) }`
  - Sets HTTP-only `token` cookie (7 days) → `201 { success: true, message, data: SafeUserDTO }`
- `POST /api/auth/login`
  - Body: `{ email: string, password: string }`
  - Sets HTTP-only `token` cookie (7 days) → `200 { success: true, message, data: SafeUserDTO }`
- `POST /api/auth/logout`
  - Clears `token` cookie → `200 { success: true, message, data: null }`
- `GET /api/auth/me` *(Protected: `requireAuth`)*
  - Returns current user → `200 { success: true, data: SafeUserDTO }`

### Daily Log (`/api/daily-log`) *(Protected: `requireAuth`)*
- `GET /api/daily-log?date=YYYY-MM-DD`
  - Returns (or auto-creates) the authenticated user's daily log for `date` (defaults to today).
  - Data shape:
    ```ts
    interface DailyLogDTO {
      id: string;
      userId: string;
      date: string;            // YYYY-MM-DD
      waterCups: number;       // 0..50
      sleepHours: number;      // 0..24
      moveMinutes: number;     // 0..1440
      readingPages: number;    // 0..2000
      energy: number;          // 0 (unset) or 1..5
      oneLine: string;         // max 500
      brainDump: string;       // max 5000 ("Clear Your Head")
      completionScore: number; // 0..100 computed from user dailyGoals
      createdAt: string;
      updatedAt: string;
    }
    ```
- `PATCH /api/daily-log?date=YYYY-MM-DD`
  - Body: `Partial<Pick<DailyLogDTO, 'waterCups' | 'sleepHours' | 'moveMinutes' | 'readingPages' | 'energy' | 'oneLine' | 'brainDump'>>` (at least 1 field required)
  - Returns updated `DailyLogDTO`.
- `GET /api/daily-log/history?days=7&endDate=YYYY-MM-DD`
  - Returns `{ days, endDate, averageSleepHours, entries: { date, sleepHours, waterCups, moveMinutes, readingPages, energy, completionScore }[] }` (powers the 7-night Sleep Card chart).
- `GET /api/daily-log/heatmap?year=2027`
  - Returns `{ year, entries: { date, score, level: 0 | 1 | 2 | 3 | 4 }[] }` (powers the 2027 Yearly Contribution Heatmap).

### Habits & Streaks (`/api/habits`) *(Protected: `requireAuth`)*
- `HabitDTO` shape:
  ```ts
  interface HabitDTO {
    id: string;
    userId: string;
    title: string;
    color: string;
    icon: string;
    order: number;
    archived: boolean;
    completedDates: string[]; // sorted YYYY-MM-DD
    completedOnDate: boolean;
    currentStreak: number;
    longestStreak: number;
    createdAt: string;
    updatedAt: string;
  }

  interface HabitSummaryDTO {
    date: string;
    completedToday: number;
    totalActive: number;
    activeStreak: number;
    longestStreak: number;
  }
  ```
- `GET /api/habits?date=YYYY-MM-DD&includeArchived=false` → `200 { success: true, data: { habits: HabitDTO[], summary: HabitSummaryDTO } }`
- `POST /api/habits` → Body: `{ title, color?, icon?, order? }` → `201 { success: true, message, data: HabitDTO }`
- `PATCH /api/habits/:id` → Body: `{ title?, color?, icon?, order?, archived? }` → `200 { success: true, message, data: HabitDTO }`
- `DELETE /api/habits/:id` → `200 { success: true, message, data: null }`
- `POST /api/habits/:id/toggle` → Body: `{ date?: YYYY-MM-DD }` → `200 { success: true, message, data: { habit: HabitDTO, summary: HabitSummaryDTO } }`

### Tasks — Today's Plan & The List (`/api/tasks`) *(Protected: `requireAuth`)*
- `TaskDTO` shape:
  ```ts
  interface TaskDTO {
    id: string;
    userId: string;
    title: string;
    completed: boolean;
    bucket: "today" | "list";
    date: string | null; // YYYY-MM-DD for "today" bucket
    timeLabel: string;   // optional e.g. "09:00"
    priority: "low" | "medium" | "high";
    order: number;
    createdAt: string;
    updatedAt: string;
  }
  ```
- `GET /api/tasks?bucket=today|list&date=YYYY-MM-DD` → `200 { success: true, data: TaskDTO[] }`
- `POST /api/tasks` → Body: `{ title, bucket?, date?, timeLabel?, priority?, order? }` → `201 { success: true, message, data: TaskDTO }`
- `PATCH /api/tasks/reorder` → Body: `{ items: { id, order, bucket?, date? }[] }` → `200 { success: true, message, data: { modifiedCount } }`
- `PATCH /api/tasks/:id` → Body: `{ title?, completed?, bucket?, date?, timeLabel?, priority?, order? }` → `200 { success: true, message, data: TaskDTO }`
- `DELETE /api/tasks/:id` → `200 { success: true, message, data: null }`

### Time Blocks — This Week Calendar (`/api/time-blocks`) *(Protected: `requireAuth`)*
- `TimeBlockDTO` shape:
  ```ts
  interface TimeBlockDTO {
    id: string;
    userId: string;
    title: string;
    date: string;            // YYYY-MM-DD
    startMinutes: number;    // 0..1425 (e.g. 540 = 09:00)
    durationMinutes: number; // 15..720 (startMinutes + durationMinutes <= 1440)
    category: "deep-work" | "meeting" | "health" | "personal" | "admin";
    color: "amber" | "blue" | "emerald" | "violet" | "rose";
    completed: boolean;
    taskId: string | null;
    createdAt: string;
    updatedAt: string;
  }
  ```
- `GET /api/time-blocks?weekStart=YYYY-MM-DD` → `200 { success: true, data: { weekStart, weekEnd, blocks: TimeBlockDTO[] } }` *(defaults to current Monday UTC)*
- `POST /api/time-blocks` → Body: `{ title, date, startMinutes, durationMinutes?, category?, color?, completed?, taskId? }` → `201 { success: true, message, data: TimeBlockDTO }`
- `PATCH /api/time-blocks/:id` → Body: `{ title?, date?, startMinutes?, durationMinutes?, category?, color?, completed?, taskId? }` → `200 { success: true, message, data: TimeBlockDTO }`
- `DELETE /api/time-blocks/:id` → `200 { success: true, message, data: null }`

### Life Wheel — 2027 Radar (`/api/life-wheel`) *(Protected: `requireAuth`)*
- `LifeWheelDTO` shape:
  ```ts
  interface LifeWheelCategoryDTO {
    key: string;   // e.g. "mind", "health", "career", "money", "family", "growth", "fun", "environment"
    label: string;
    score: number; // 1..10
    notes: string;
  }

  interface LifeWheelDTO {
    id: string;
    userId: string;
    year: number;
    categories: LifeWheelCategoryDTO[];
    averageScore: number;
    createdAt: string;
    updatedAt: string;
  }
  ```
- `GET /api/life-wheel?year=2027` → `200 { success: true, data: LifeWheelDTO }` *(auto-seeds 8 default categories on first call)*
- `PUT /api/life-wheel?year=2027` → Body: `{ categories: { key, label, score, notes? }[] }` (3..12 items) → `200 { success: true, message, data: LifeWheelDTO }`

### Mind Maps — Interactive Graph (`/api/mind-maps`) *(Protected: `requireAuth`)*
- `MindMapDTO` shape:
  ```ts
  interface MindMapNodeDTO {
    id: string;
    type: string; // "focusNode"
    position: { x: number; y: number };
    data: {
      label: string;
      notes: string;
      accent: "amber" | "blue" | "emerald" | "violet" | "rose";
      completed: boolean;
    };
  }

  interface MindMapEdgeDTO {
    id: string;
    source: string;
    target: string;
    animated: boolean;
  }

  interface MindMapDTO {
    id: string;
    userId: string;
    title: string;
    nodes: MindMapNodeDTO[];
    edges: MindMapEdgeDTO[];
    viewport: { x: number; y: number; zoom: number };
    createdAt: string;
    updatedAt: string;
  }
  ```
- `GET /api/mind-maps` → `200 { success: true, data: { id, title, nodeCount, edgeCount, createdAt, updatedAt }[] }` *(auto-seeds "2027 FOCUS" starter map if empty)*
- `POST /api/mind-maps` → Body: `{ title, nodes?, edges?, viewport? }` → `201 { success: true, message, data: MindMapDTO }`
- `GET /api/mind-maps/:id` → `200 { success: true, data: MindMapDTO }`
- `PUT /api/mind-maps/:id` → Body: `{ title?, nodes?, edges?, viewport? }` → `200 { success: true, message, data: MindMapDTO }`
- `DELETE /api/mind-maps/:id` → `200 { success: true, message, data: null }`

---

## Planned Endpoints (To Be Updated Per Phase)

- **Phase 1 — Auth (`/api/auth`)**: `POST /register`, `POST /login`, `POST /logout`, `GET /me`
- **Phase 2A — Heatmap**: `GET /api/daily-log/heatmap?year=2027`
- **Phase 2B — Habits (`/api/habits`)**: `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id`, `POST /:id/toggle`, `GET /streaks`
- **Phase 2C — Tasks (`/api/tasks`)**: `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id`, `PATCH /reorder`
- **Phase 3A — Time Blocks (`/api/time-blocks`)**: `GET /?weekStart=YYYY-MM-DD`, `POST /`, `PATCH /:id`, `DELETE /:id`
- **Phase 3B — Life Wheel (`/api/life-wheel`)**: `GET /?year=2027`, `PUT /?year=2027`
- **Phase 3C — Mind Maps (`/api/mind-maps`)**: `GET /`, `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`
