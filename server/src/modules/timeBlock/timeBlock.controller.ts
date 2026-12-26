import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import * as timeBlockService from "./timeBlock.service.js";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const dateStringSchema = z
    .string()
    .regex(DATE_REGEX, "Date must be in YYYY-MM-DD format");

const categorySchema = z.enum(["deep-work", "meeting", "health", "personal", "admin"]);
const colorSchema = z.enum(["amber", "blue", "emerald", "violet", "rose"]);

export const weekQuerySchema = z.object({
    weekStart: dateStringSchema.optional(),
});

export const timeBlockIdParamsSchema = z.object({
    id: z.string().min(1, "Time block ID is required"),
});

export const createTimeBlockBodySchema = z.object({
    title: z.string().trim().min(1, "Title is required").max(150),
    date: dateStringSchema,
    startMinutes: z.number().int().min(0).max(1425),
    durationMinutes: z.number().int().min(15).max(720).optional(),
    category: categorySchema.optional(),
    color: colorSchema.optional(),
    completed: z.boolean().optional(),
    taskId: z.string().nullable().optional(),
});

export const updateTimeBlockBodySchema = z
    .object({
        title: z.string().trim().min(1).max(150).optional(),
        date: dateStringSchema.optional(),
        startMinutes: z.number().int().min(0).max(1425).optional(),
        durationMinutes: z.number().int().min(15).max(720).optional(),
        category: categorySchema.optional(),
        color: colorSchema.optional(),
        completed: z.boolean().optional(),
        taskId: z.string().nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field must be provided to update",
    });

type CreateTimeBlockBody = z.infer<typeof createTimeBlockBodySchema>;
type UpdateTimeBlockBody = z.infer<typeof updateTimeBlockBodySchema>;

function getCurrentMondayUtc(): string {
    const now = new Date();
    const utcDay = now.getUTCDay(); // 0 = Sun, 1 = Mon, ...
    const diffToMonday = utcDay === 0 ? -6 : 1 - utcDay;
    const monday = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diffToMonday)
    );
    return monday.toISOString().slice(0, 10);
}

function getAuthenticatedUserId(req: Request): string {
    if (!req.userId) {
        throw new AppError("Authentication required", 401);
    }
    return req.userId;
}

export async function getWeekTimeBlocks(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const parsed = weekQuerySchema.parse(req.query);
    const weekStart = parsed.weekStart ?? getCurrentMondayUtc();

    const data = await timeBlockService.getWeekTimeBlocks(userId, weekStart);
    res.status(200).json({
        success: true,
        data,
    });
}

export async function createTimeBlock(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const body = req.body as CreateTimeBlockBody;

    const data = await timeBlockService.createTimeBlock(userId, body);
    res.status(201).json({
        success: true,
        message: "Time block created",
        data,
    });
}

export async function updateTimeBlock(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const blockId = String(req.params.id ?? "");
    const body = req.body as UpdateTimeBlockBody;

    const data = await timeBlockService.updateTimeBlock(userId, blockId, body);
    res.status(200).json({
        success: true,
        message: "Time block updated",
        data,
    });
}

export async function deleteTimeBlock(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const blockId = String(req.params.id ?? "");

    await timeBlockService.deleteTimeBlock(userId, blockId);
    res.status(200).json({
        success: true,
        message: "Time block deleted",
        data: null,
    });
}
