import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import * as mindMapService from "./mindMap.service.js";

const accentSchema = z.enum(["amber", "blue", "emerald", "violet", "rose"]);

const nodeSchema = z.object({
    id: z.string().trim().min(1).max(80),
    type: z.string().trim().min(1).max(40).optional(),
    position: z.object({
        x: z.number(),
        y: z.number(),
    }),
    data: z.object({
        label: z.string().trim().min(1).max(120),
        notes: z.string().max(1000).optional(),
        accent: accentSchema.optional(),
        completed: z.boolean().optional(),
    }),
});

const edgeSchema = z.object({
    id: z.string().trim().min(1).max(80),
    source: z.string().trim().min(1).max(80),
    target: z.string().trim().min(1).max(80),
    animated: z.boolean().optional(),
});

const viewportSchema = z.object({
    x: z.number(),
    y: z.number(),
    zoom: z.number().min(0.1).max(4),
});

export const mindMapIdParamsSchema = z.object({
    id: z.string().min(1, "Mind map ID is required"),
});

export const createMindMapBodySchema = z.object({
    title: z.string().trim().min(1, "Title is required").max(120),
    nodes: z.array(nodeSchema).max(200).optional(),
    edges: z.array(edgeSchema).max(400).optional(),
    viewport: viewportSchema.optional(),
});

export const updateMindMapBodySchema = z
    .object({
        title: z.string().trim().min(1).max(120).optional(),
        nodes: z.array(nodeSchema).max(200).optional(),
        edges: z.array(edgeSchema).max(400).optional(),
        viewport: viewportSchema.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field must be provided to update",
    });

type CreateMindMapBody = z.infer<typeof createMindMapBodySchema>;
type UpdateMindMapBody = z.infer<typeof updateMindMapBodySchema>;

function getAuthenticatedUserId(req: Request): string {
    if (!req.userId) {
        throw new AppError("Authentication required", 401);
    }
    return req.userId;
}

export async function listMindMaps(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const data = await mindMapService.listMindMaps(userId);
    res.status(200).json({
        success: true,
        data,
    });
}

export async function createMindMap(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const body = req.body as CreateMindMapBody;

    const data = await mindMapService.createMindMap(userId, body);
    res.status(201).json({
        success: true,
        message: "Mind map created",
        data,
    });
}

export async function getMindMap(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const mapId = String(req.params.id ?? "");

    const data = await mindMapService.getMindMapById(userId, mapId);
    res.status(200).json({
        success: true,
        data,
    });
}

export async function updateMindMap(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const mapId = String(req.params.id ?? "");
    const body = req.body as UpdateMindMapBody;

    const data = await mindMapService.updateMindMap(userId, mapId, body);
    res.status(200).json({
        success: true,
        message: "Mind map updated",
        data,
    });
}

export async function deleteMindMap(req: Request, res: Response): Promise<void> {
    const userId = getAuthenticatedUserId(req);
    const mapId = String(req.params.id ?? "");

    await mindMapService.deleteMindMap(userId, mapId);
    res.status(200).json({
        success: true,
        message: "Mind map deleted",
        data: null,
    });
}
