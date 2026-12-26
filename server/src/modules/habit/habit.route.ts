import { Router, type Router as ExpressRouter } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import * as habitController from "./habit.controller.js";

const router = Router();

router.use(requireAuth);

router.get(
    "/",
    validate({ query: habitController.listHabitsQuerySchema }),
    habitController.listHabits
);

router.post(
    "/",
    validate({ body: habitController.createHabitBodySchema }),
    habitController.createHabit
);

router.patch(
    "/:id",
    validate({
        params: habitController.habitIdParamsSchema,
        body: habitController.updateHabitBodySchema,
    }),
    habitController.updateHabit
);

router.delete(
    "/:id",
    validate({ params: habitController.habitIdParamsSchema }),
    habitController.deleteHabit
);

router.post(
    "/:id/toggle",
    validate({
        params: habitController.habitIdParamsSchema,
        body: habitController.toggleHabitBodySchema,
    }),
    habitController.toggleHabit
);

export const habitRoutes: ExpressRouter = router;
