import { Router } from 'express';
import * as dailyLogController from './dailyLog.controller.js';

const router = Router();

// GET  /api/daily-log?date=2026-12-26
router.get('/', dailyLogController.getDailyLog);

// PATCH /api/daily-log?date=2026-12-26
router.patch('/', dailyLogController.updateDailyLog);

import type { Router as ExpressRouter } from 'express';

export const dailyLogRoutes: ExpressRouter = router;