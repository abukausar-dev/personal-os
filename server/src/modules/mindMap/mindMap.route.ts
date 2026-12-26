import { Router, type Router as ExpressRouter } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import * as mindMapController from "./mindMap.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/", mindMapController.listMindMaps);

router.post(
    "/",
    validate({ body: mindMapController.createMindMapBodySchema }),
    mindMapController.createMindMap
);

router.get(
    "/:id",
    validate({ params: mindMapController.mindMapIdParamsSchema }),
    mindMapController.getMindMap
);

router.put(
    "/:id",
    validate({
        params: mindMapController.mindMapIdParamsSchema,
        body: mindMapController.updateMindMapBodySchema,
    }),
    mindMapController.updateMindMap
);

router.delete(
    "/:id",
    validate({ params: mindMapController.mindMapIdParamsSchema }),
    mindMapController.deleteMindMap
);

export const mindMapRoutes: ExpressRouter = router;
