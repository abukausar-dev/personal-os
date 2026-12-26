import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import * as lifeWheelService from "./lifeWheel.service.js";

export const lifeWheelQuerySchema = z.object({
    year: z.coerce.number().int().min(2020).max(2100).optional(),
});

export const upsertLifeWheelBodySchema = z.object({
    categories: z
        .array(
            z.object({
                key: z.string().trim().min(1).max(40),
                label: z.string().trim().min(1).max(60),
                score: z.number().min(1).max(10),
                notes: z.string().max(500).optional(),
            })
        )
        .min(3, "At least 3 life wheel categories are required")
        .max(12, "At most 12 life wheel categories are allowed"),
});

type UpsertLifeWheelBody = z.infer<typeof upsertLifeWheelBodySchema>;

function getAuthenticatedUserId(req: Request): string {
    if (!req.userId) {
        throw new AppError("Authentication required", 401);
    }
    return req.userId;
}

export async function getLifeWheel(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const parsed = lifeWheelQuerySchema.parse(req.query);
    const year = parsed.year ?? 2027;

    const data = await lifeWheelService.getOrCreateLifeWheel(userId, year);
    res.status(200).json({
        success: true,
        data,
    });
}

export async function updateLifeWheel(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const parsed = lifeWheelQuerySchema.parse(req.query);
    const year = parsed.year ?? 2027;
    const body = req.body as UpsertLifeWheelBody;

    const data = await lifeWheelService.upsertLifeWheel(userId, year, body.categories);
    res.status(200).json({
        success: true,
        message: "Life wheel updated",
        data,
    });
}
