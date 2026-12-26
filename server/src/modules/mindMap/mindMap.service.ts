import { Types } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import {
    MindMap,
    STARTER_MIND_MAP_EDGES,
    STARTER_MIND_MAP_NODES,
    type IMindMap,
    type IMindMapEdge,
    type IMindMapNode,
    type IMindMapViewport,
    type MindMapAccent,
    type MindMapListItem,
    type MindMapResponse,
} from "./mindMap.model.js";

export interface NodeInput {
    id: string;
    type?: string | undefined;
    position: { x: number; y: number };
    data: {
        label: string;
        notes?: string | undefined;
        accent?: MindMapAccent | undefined;
        completed?: boolean | undefined;
    };
}

export interface EdgeInput {
    id: string;
    source: string;
    target: string;
    animated?: boolean | undefined;
}

export interface CreateMindMapInput {
    title: string;
    nodes?: NodeInput[] | undefined;
    edges?: EdgeInput[] | undefined;
    viewport?: IMindMapViewport | undefined;
}

export interface UpdateMindMapInput {
    title?: string | undefined;
    nodes?: NodeInput[] | undefined;
    edges?: EdgeInput[] | undefined;
    viewport?: IMindMapViewport | undefined;
}

function assertValidObjectId(id: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid mind map ID", 400);
    }
    return new Types.ObjectId(id);
}

function normalizeNodes(nodes: NodeInput[]): IMindMapNode[] {
    return nodes.map((n) => ({
        id: n.id.trim(),
        type: n.type?.trim() || "focusNode",
        position: { x: n.position.x, y: n.position.y },
        data: {
            label: n.data.label.trim(),
            notes: n.data.notes ?? "",
            accent: n.data.accent ?? "amber",
            completed: n.data.completed ?? false,
        },
    }));
}

function normalizeEdges(edges: EdgeInput[]): IMindMapEdge[] {
    return edges.map((e) => ({
        id: e.id.trim(),
        source: e.source.trim(),
        target: e.target.trim(),
        animated: e.animated ?? false,
    }));
}

function toMindMapResponse(doc: IMindMap): MindMapResponse {
    return {
        id: doc._id.toString(),
        userId: doc.userId.toString(),
        title: doc.title,
        nodes: doc.nodes.map((n) => ({
            id: n.id,
            type: n.type,
            position: { x: n.position.x, y: n.position.y },
            data: {
                label: n.data.label,
                notes: n.data.notes,
                accent: n.data.accent,
                completed: n.data.completed,
            },
        })),
        edges: doc.edges.map((e) => ({
            id: e.id,
            source: e.source,
            target: e.target,
            animated: e.animated,
        })),
        viewport: {
            x: doc.viewport.x,
            y: doc.viewport.y,
            zoom: doc.viewport.zoom,
        },
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    };
}

function toMindMapListItem(doc: IMindMap): MindMapListItem {
    return {
        id: doc._id.toString(),
        title: doc.title,
        nodeCount: doc.nodes.length,
        edgeCount: doc.edges.length,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    };
}

export async function listMindMaps(userId: string): Promise<MindMapListItem[]> {
    const objectUserId = new Types.ObjectId(userId);
    let maps = await MindMap.find({ userId: objectUserId }).sort({ updatedAt: -1 });

    if (maps.length === 0) {
        const starter = await MindMap.create({
            userId: objectUserId,
            title: "2027 FOCUS",
            nodes: STARTER_MIND_MAP_NODES.map((n) => ({
                ...n,
                position: { ...n.position },
                data: { ...n.data },
            })),
            edges: STARTER_MIND_MAP_EDGES.map((e) => ({ ...e })),
            viewport: { x: 0, y: 0, zoom: 0.9 },
        });
        maps = [starter];
    }

    return maps.map(toMindMapListItem);
}

export async function createMindMap(
    userId: string,
    input: CreateMindMapInput
): Promise<MindMapResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const defaultNodes: IMindMapNode[] = [
        {
            id: "root",
            type: "focusNode",
            position: { x: 0, y: 0 },
            data: {
                label: input.title.trim(),
                notes: "",
                accent: "amber",
                completed: false,
            },
        },
    ];

    const created = await MindMap.create({
        userId: objectUserId,
        title: input.title.trim(),
        nodes: input.nodes ? normalizeNodes(input.nodes) : defaultNodes,
        edges: input.edges ? normalizeEdges(input.edges) : [],
        viewport: input.viewport ?? { x: 0, y: 0, zoom: 1 },
    });

    return toMindMapResponse(created);
}

export async function getMindMapById(
    userId: string,
    mapId: string
): Promise<MindMapResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const objectMapId = assertValidObjectId(mapId);

    const map = await MindMap.findOne({ _id: objectMapId, userId: objectUserId });
    if (!map) {
        throw new AppError("Mind map not found", 404);
    }

    return toMindMapResponse(map);
}

export async function updateMindMap(
    userId: string,
    mapId: string,
    input: UpdateMindMapInput
): Promise<MindMapResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const objectMapId = assertValidObjectId(mapId);

    const map = await MindMap.findOne({ _id: objectMapId, userId: objectUserId });
    if (!map) {
        throw new AppError("Mind map not found", 404);
    }

    if (input.title !== undefined) map.title = input.title.trim();
    if (input.nodes !== undefined) map.nodes = normalizeNodes(input.nodes);
    if (input.edges !== undefined) map.edges = normalizeEdges(input.edges);
    if (input.viewport !== undefined) map.viewport = input.viewport;

    await map.save();
    return toMindMapResponse(map);
}

export async function deleteMindMap(userId: string, mapId: string): Promise<void> {
    const objectUserId = new Types.ObjectId(userId);
    const objectMapId = assertValidObjectId(mapId);

    const deleted = await MindMap.findOneAndDelete({
        _id: objectMapId,
        userId: objectUserId,
    });

    if (!deleted) {
        throw new AppError("Mind map not found", 404);
    }
}
