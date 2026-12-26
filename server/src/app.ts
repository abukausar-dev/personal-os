import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { authRoutes } from "./modules/auth/auth.route.js";
import { dailyLogRoutes } from "./modules/dailyLog/dailyLog.route.js";
import { habitRoutes } from "./modules/habit/habit.route.js";
import { taskRoutes } from "./modules/task/task.route.js";

const app: Express = express();

app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true
}))
app.use(express.json());
app.use(cookieParser());

// Health check route
app.get("/api/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        message: "Personal OS 2027 server is running",
        timestamp: new Date().toISOString(),
    })
})

// Feature Routes
app.use('/api/auth', authRoutes);
app.use('/api/daily-log', dailyLogRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/tasks', taskRoutes);

// Global Error Handler (must be registered after all routes)
app.use(errorHandler);

export default app;