import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import * as dailyLogService from "./dailyLog.service.js";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const dateStringSchema = z
    .string()
    .regex(DATE_REGEX, "Date must be in YYYY-MM-DD format");

export const dateQuerySchema = z.object({
    date: dateStringSchema.optional(),
});

export const updateDailyLogBodySchema = z
    .object({
        waterCups: z.number().min(0).max(50).optional(),
        sleepHours: z.number().min(0).max(24).optional(),
        moveMinutes: z.number().min(0).max(1440).optional(),
        readingPages: z.number().min(0).max(2000).optional(),
        energy: z.number().int().min(0).max(5).optional(),
        oneLine: z.string().max(500).optional(),
        brainDump: z.string().max(5000).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field must be provided to update",
    });

export const historyQuerySchema = z.object({
    days: z.coerce.number().int().min(1).max(31).optional(),
    endDate: dateStringSchema.optional(),
});

export const heatmapQuerySchema = z.object({
    year: z.coerce.number().int().min(2020).max(2100).optional(),
});

type UpdateDailyLogBody = z.infer<typeof updateDailyLogBodySchema>;

function getTodayDate(): string {
    return new Date().toISOString().slice(0, 10);
}

function getAuthenticatedUserId(req: Request): string {
    if (!req.userId) {
        throw new AppError("Authentication required", 401);
    }
    return req.userId;
}

export async function getDailyLog(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const date = typeof req.query.date === "string" ? req.query.date : getTodayDate();

    const data = await dailyLogService.getOrCreateDailyLog(userId, date);
    res.status(200).json({
        success: true,
        data,
    });
}

export async function updateDailyLog(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const date = typeof req.query.date === "string" ? req.query.date : getTodayDate();
    const body = req.body as UpdateDailyLogBody;

    const data = await dailyLogService.updateDailyLogByDate(userId, date, body);
    res.status(200).json({
        success: true,
        message: "Daily log updated",
        data,
    });
}

export async function getHistory(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const parsed = historyQuerySchema.parse(req.query);
    const days = parsed.days ?? 7;
    const endDate = parsed.endDate ?? getTodayDate();

    const data = await dailyLogService.getDailyLogHistory(userId, endDate, days);
    res.status(200).json({
        success: true,
        data,
    });
}

export async function getHeatmap(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const parsed = heatmapQuerySchema.parse(req.query);
    const year = parsed.year ?? new Date().getUTCFullYear();

    const data = await dailyLogService.getYearlyHeatmap(userId, year);
    res.status(200).json({
        success: true,
        data,
    });
}
