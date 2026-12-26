import { Router, type Router as ExpressRouter } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import * as lifeWheelController from "./lifeWheel.controller.js";

const router = Router();

router.use(requireAuth);

router.get(
    "/",
    validate({ query: lifeWheelController.lifeWheelQuerySchema }),
    lifeWheelController.getLifeWheel
);

router.put(
    "/",
    validate({
        query: lifeWheelController.lifeWheelQuerySchema,
        body: lifeWheelController.upsertLifeWheelBodySchema,
    }),
    lifeWheelController.updateLifeWheel
);

export const lifeWheelRoutes: ExpressRouter = router;
