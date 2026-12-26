import type { CookieOptions, Request, Response } from "express";
import { z } from "zod";
import { env } from "../../config/env.js";
import { AUTH_COOKIE_NAME } from "../../middlewares/auth.js";
import { AppError } from "../../utils/AppError.js";
import * as authService from "./auth.service.js";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const registerSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email: z.string().trim().email("Valid email is required"),
    password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const loginSchema = z.object({
    email: z.string().trim().email("Valid email is required"),
    password: z.string().min(1, "Password is required"),
});

type RegisterBody = z.infer<typeof registerSchema>;
type LoginBody = z.infer<typeof loginSchema>;

function getCookieOptions(): CookieOptions {
    const isProd = env.NODE_ENV === "production";
    return {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        maxAge: SEVEN_DAYS_MS,
        path: "/",
    };
}

export async function register(req: Request, res: Response): Promise<void> {
    const body = req.body as RegisterBody;
    const { user, token } = await authService.registerUser(body);

    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
    res.status(201).json({
        success: true,
        message: "Account created successfully",
        data: user,
    });
}

export async function login(req: Request, res: Response): Promise<void> {
    const body = req.body as LoginBody;
    const { user, token } = await authService.loginUser(body);

    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
    res.status(200).json({
        success: true,
        message: "Logged in successfully",
        data: user,
    });
}

export async function logout(_req: Request, res: Response): Promise<void> {
    const isProd = env.NODE_ENV === "production";
    res.clearCookie(AUTH_COOKIE_NAME, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        path: "/",
    });

    res.status(200).json({
        success: true,
        message: "Logged out successfully",
        data: null,
    });
}

export async function me(req: Request, res: Response): Promise<void> {
    if (!req.userId) {
        throw new AppError("Authentication required", 401);
    }

    const user = await authService.getUserById(req.userId);
    res.status(200).json({
        success: true,
        data: user,
    });
}
