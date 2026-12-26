import { Router, type Router as ExpressRouter } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import * as timeBlockController from "./timeBlock.controller.js";

const router = Router();

router.use(requireAuth);

router.get(
    "/",
    validate({ query: timeBlockController.weekQuerySchema }),
    timeBlockController.getWeekTimeBlocks
);

router.post(
    "/",
    validate({ body: timeBlockController.createTimeBlockBodySchema }),
    timeBlockController.createTimeBlock
);

router.patch(
    "/:id",
    validate({
        params: timeBlockController.timeBlockIdParamsSchema,
        body: timeBlockController.updateTimeBlockBodySchema,
    }),
    timeBlockController.updateTimeBlock
);

router.delete(
    "/:id",
    validate({ params: timeBlockController.timeBlockIdParamsSchema }),
    timeBlockController.deleteTimeBlock
);

export const timeBlockRoutes: ExpressRouter = router;
