import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import * as taskService from "./task.service.js";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const dateStringSchema = z
    .string()
    .regex(DATE_REGEX, "Date must be in YYYY-MM-DD format");

const bucketSchema = z.enum(["today", "list"]);
const prioritySchema = z.enum(["low", "medium", "high"]);

export const listTasksQuerySchema = z.object({
    bucket: bucketSchema.optional(),
    date: dateStringSchema.optional(),
});

export const taskIdParamsSchema = z.object({
    id: z.string().min(1, "Task ID is required"),
});

export const createTaskBodySchema = z.object({
    title: z.string().trim().min(1, "Title is required").max(200),
    bucket: bucketSchema.optional(),
    date: dateStringSchema.nullable().optional(),
    timeLabel: z.string().trim().max(20).optional(),
    priority: prioritySchema.optional(),
    order: z.number().int().min(0).optional(),
});

export const updateTaskBodySchema = z
    .object({
        title: z.string().trim().min(1).max(200).optional(),
        completed: z.boolean().optional(),
        bucket: bucketSchema.optional(),
        date: dateStringSchema.nullable().optional(),
        timeLabel: z.string().trim().max(20).optional(),
        priority: prioritySchema.optional(),
        order: z.number().int().min(0).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field must be provided to update",
    });

export const reorderTasksBodySchema = z.object({
    items: z
        .array(
            z.object({
                id: z.string().min(1),
                order: z.number().int().min(0),
                bucket: bucketSchema.optional(),
                date: dateStringSchema.nullable().optional(),
            })
        )
        .min(1, "At least one task item is required"),
});

type CreateTaskBody = z.infer<typeof createTaskBodySchema>;
type UpdateTaskBody = z.infer<typeof updateTaskBodySchema>;
type ReorderTasksBody = z.infer<typeof reorderTasksBodySchema>;

function getTodayDate(): string {
    return new Date().toISOString().slice(0, 10);
}

function getAuthenticatedUserId(req: Request): string {
    if (!req.userId) {
        throw new AppError("Authentication required", 401);
    }
    return req.userId;
}

export async function listTasks(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const parsed = listTasksQuerySchema.parse(req.query);

    const data = await taskService.listTasks(userId, parsed);
    res.status(200).json({
        success: true,
        data,
    });
}

export async function createTask(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const body = req.body as CreateTaskBody;

    const data = await taskService.createTask(userId, body, getTodayDate());
    res.status(201).json({
        success: true,
        message: "Task created",
        data,
    });
}

export async function updateTask(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const taskId = String(req.params.id ?? "");
    const body = req.body as UpdateTaskBody;

    const data = await taskService.updateTask(userId, taskId, body);
    res.status(200).json({
        success: true,
        message: "Task updated",
        data,
    });
}

export async function deleteTask(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const taskId = String(req.params.id ?? "");

    await taskService.deleteTask(userId, taskId);
    res.status(200).json({
        success: true,
        message: "Task deleted",
        data: null,
    });
}

export async function reorderTasks(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const body = req.body as ReorderTasksBody;

    const modifiedCount = await taskService.reorderTasks(userId, body.items);
    res.status(200).json({
        success: true,
        message: "Tasks reordered",
        data: { modifiedCount },
    });
}
