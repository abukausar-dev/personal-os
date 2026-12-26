import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import * as habitService from "./habit.service.js";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const dateStringSchema = z
    .string()
    .regex(DATE_REGEX, "Date must be in YYYY-MM-DD format");

export const listHabitsQuerySchema = z.object({
    date: dateStringSchema.optional(),
    includeArchived: z.enum(["true", "false"]).optional(),
});

export const habitIdParamsSchema = z.object({
    id: z.string().min(1, "Habit ID is required"),
});

export const createHabitBodySchema = z.object({
    title: z.string().trim().min(1, "Title is required").max(100),
    color: z.string().trim().min(1).max(30).optional(),
    icon: z.string().trim().min(1).max(30).optional(),
    order: z.number().int().min(0).optional(),
});

export const updateHabitBodySchema = z
    .object({
        title: z.string().trim().min(1).max(100).optional(),
        color: z.string().trim().min(1).max(30).optional(),
        icon: z.string().trim().min(1).max(30).optional(),
        order: z.number().int().min(0).optional(),
        archived: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field must be provided to update",
    });

export const toggleHabitBodySchema = z.object({
    date: dateStringSchema.optional(),
});

type CreateHabitBody = z.infer<typeof createHabitBodySchema>;
type UpdateHabitBody = z.infer<typeof updateHabitBodySchema>;
type ToggleHabitBody = z.infer<typeof toggleHabitBodySchema>;

function getTodayDate(): string {
    return new Date().toISOString().slice(0, 10);
}

function getAuthenticatedUserId(req: Request): string {
    if (!req.userId) {
        throw new AppError("Authentication required", 401);
    }
    return req.userId;
}

export async function listHabits(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const parsed = listHabitsQuerySchema.parse(req.query);
    const date = parsed.date ?? getTodayDate();
    const includeArchived = parsed.includeArchived === "true";

    const data = await habitService.listHabits(userId, date, includeArchived);
    res.status(200).json({
        success: true,
        data,
    });
}

export async function createHabit(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const body = req.body as CreateHabitBody;

    const data = await habitService.createHabit(userId, body, getTodayDate());
    res.status(201).json({
        success: true,
        message: "Habit created",
        data,
    });
}

export async function updateHabit(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const habitId = String(req.params.id ?? "");
    const body = req.body as UpdateHabitBody;

    const data = await habitService.updateHabit(userId, habitId, body, getTodayDate());
    res.status(200).json({
        success: true,
        message: "Habit updated",
        data,
    });
}

export async function deleteHabit(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const habitId = String(req.params.id ?? "");

    await habitService.deleteHabit(userId, habitId);
    res.status(200).json({
        success: true,
        message: "Habit deleted",
        data: null,
    });
}

export async function toggleHabit(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const habitId = String(req.params.id ?? "");
    const body = req.body as ToggleHabitBody;
    const date = body.date ?? getTodayDate();

    const data = await habitService.toggleHabitCompletion(userId, habitId, date);
    res.status(200).json({
        success: true,
        message: "Habit completion toggled",
        data,
    });
}
