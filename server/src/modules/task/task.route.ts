import { Router, type Router as ExpressRouter } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import * as taskController from "./task.controller.js";

const router = Router();

router.use(requireAuth);

router.get(
    "/",
    validate({ query: taskController.listTasksQuerySchema }),
    taskController.listTasks
);

router.post(
    "/",
    validate({ body: taskController.createTaskBodySchema }),
    taskController.createTask
);

// Registered before /:id so "reorder" is never matched as an ObjectId
router.patch(
    "/reorder",
    validate({ body: taskController.reorderTasksBodySchema }),
    taskController.reorderTasks
);

router.patch(
    "/:id",
    validate({
        params: taskController.taskIdParamsSchema,
        body: taskController.updateTaskBodySchema,
    }),
    taskController.updateTask
);

router.delete(
    "/:id",
    validate({ params: taskController.taskIdParamsSchema }),
    taskController.deleteTask
);

export const taskRoutes: ExpressRouter = router;
