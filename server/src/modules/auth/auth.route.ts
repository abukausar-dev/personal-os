import { Router, type Router as ExpressRouter } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import * as authController from "./auth.controller.js";

const router = Router();

router.post("/register", validate({ body: authController.registerSchema }), authController.register);
router.post("/login", validate({ body: authController.loginSchema }), authController.login);
router.post("/logout", authController.logout);
router.get("/me", requireAuth, authController.me);

export const authRoutes: ExpressRouter = router;
