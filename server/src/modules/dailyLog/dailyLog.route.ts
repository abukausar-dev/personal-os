import { Router, type Router as ExpressRouter } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import * as dailyLogController from "./dailyLog.controller.js";

const router = Router();

router.use(requireAuth);

// GET /api/daily-log?date=2026-12-26
router.get(
    "/",
    validate({ query: dailyLogController.dateQuerySchema }),
    dailyLogController.getDailyLog
);

// PATCH /api/daily-log?date=2026-12-26
router.patch(
    "/",
    validate({
        query: dailyLogController.dateQuerySchema,
        body: dailyLogController.updateDailyLogBodySchema,
    }),
    dailyLogController.updateDailyLog
);

// GET /api/daily-log/history?days=7&endDate=2026-12-26
router.get(
    "/history",
    validate({ query: dailyLogController.historyQuerySchema }),
    dailyLogController.getHistory
);

// GET /api/daily-log/heatmap?year=2027
router.get(
    "/heatmap",
    validate({ query: dailyLogController.heatmapQuerySchema }),
    dailyLogController.getHeatmap
);

export const dailyLogRoutes: ExpressRouter = router;
