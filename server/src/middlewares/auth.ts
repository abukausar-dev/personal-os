import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const AUTH_COOKIE_NAME = "token";

declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const token = cookies?.[AUTH_COOKIE_NAME];

    if (typeof token !== "string" || token.length === 0) {
        next(new AppError("Authentication required", 401));
        return;
    }

    try {
        const decoded = jwt.verify(token, env.JWT_SECRET);
        if (typeof decoded !== "object" || decoded === null || typeof decoded.sub !== "string") {
            next(new AppError("Invalid authentication token", 401));
            return;
        }

        req.userId = decoded.sub;
        next();
    } catch {
        next(new AppError("Invalid or expired authentication token", 401));
    }
}
