import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
): void {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.details !== undefined ? { details: err.details } : {}),
        });
        return;
    }

    if (err instanceof ZodError) {
        res.status(400).json({
            success: false,
            message: "Validation failed",
            details: err.issues,
        });
        return;
    }

    if (err instanceof mongoose.Error.ValidationError) {
        res.status(400).json({
            success: false,
            message: "Database validation failed",
            details: Object.values(err.errors).map((e) => e.message),
        });
        return;
    }

    if (err instanceof mongoose.Error.CastError) {
        res.status(400).json({
            success: false,
            message: `Invalid ${err.path}: ${String(err.value)}`,
        });
        return;
    }

    const message =
        env.NODE_ENV === "production"
            ? "Internal server error"
            : err instanceof Error
              ? err.message
              : "Unknown error";

    res.status(500).json({
        success: false,
        message,
    });
}
