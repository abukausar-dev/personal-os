import { Document, model, Schema, Types } from "mongoose";

export type MindMapAccent = "amber" | "blue" | "emerald" | "violet" | "rose";

export interface IMindMapNodeData {
    label: string;
    notes: string;
    accent: MindMapAccent;
    completed: boolean;
}

export interface IMindMapNode {
    id: string;
    type: string;
    position: {
        x: number;
        y: number;
    };
    data: IMindMapNodeData;
}

export interface IMindMapEdge {
    id: string;
    source: string;
    target: string;
    animated: boolean;
}

export interface IMindMapViewport {
    x: number;
    y: number;
    zoom: number;
}

export interface IMindMap extends Document {
    userId: Types.ObjectId;
    title: string;
    nodes: IMindMapNode[];
    edges: IMindMapEdge[];
    viewport: IMindMapViewport;
    createdAt: Date;
    updatedAt: Date;
}

export interface MindMapResponse {
    id: string;
    userId: string;
    title: string;
    nodes: IMindMapNode[];
    edges: IMindMapEdge[];
    viewport: IMindMapViewport;
    createdAt: Date;
    updatedAt: Date;
}

export interface MindMapListItem {
    id: string;
    title: string;
    nodeCount: number;
    edgeCount: number;
    createdAt: Date;
    updatedAt: Date;
}

export const STARTER_MIND_MAP_NODES: readonly IMindMapNode[] = [
    {
        id: "root",
        type: "focusNode",
        position: { x: 0, y: 0 },
        data: { label: "2027 FOCUS", notes: "North star goals for 2027", accent: "amber", completed: false },
    },
    {
        id: "gym",
        type: "focusNode",
        position: { x: -300, y: -140 },
        data: { label: "GYM / WORKOUTS", notes: "Build strength & consistency", accent: "emerald", completed: false },
    },
    {
        id: "gym-1",
        type: "focusNode",
        position: { x: -560, y: -140 },
        data: { label: "4x Strength / Week", notes: "Track sessions in Move Card", accent: "emerald", completed: false },
    },
    {
        id: "business",
        type: "focusNode",
        position: { x: 300, y: -140 },
        data: { label: "BUSINESS", notes: "High-leverage projects & career", accent: "blue", completed: false },
    },
    {
        id: "business-1",
        type: "focusNode",
        position: { x: 560, y: -140 },
        data: { label: "Ship Personal OS 2027", notes: "Full-stack MERN capstone", accent: "blue", completed: false },
    },
    {
        id: "travel",
        type: "focusNode",
        position: { x: -300, y: 150 },
        data: { label: "TRAVEL GOALS", notes: "Explore new places", accent: "violet", completed: false },
    },
    {
        id: "travel-1",
        type: "focusNode",
        position: { x: -560, y: 150 },
        data: { label: "2 International Trips", notes: "Save monthly travel fund", accent: "violet", completed: false },
    },
    {
        id: "learning",
        type: "focusNode",
        position: { x: 300, y: 150 },
        data: { label: "LEARNING", notes: "Deep reading & engineering skills", accent: "rose", completed: false },
    },
    {
        id: "learning-1",
        type: "focusNode",
        position: { x: 560, y: 150 },
        data: { label: "Read 24 Books", notes: "20 pages/day in Reading Card", accent: "rose", completed: false },
    },
] as const;

export const STARTER_MIND_MAP_EDGES: readonly IMindMapEdge[] = [
    { id: "e-root-gym", source: "root", target: "gym", animated: true },
    { id: "e-gym-1", source: "gym", target: "gym-1", animated: false },
    { id: "e-root-business", source: "root", target: "business", animated: true },
    { id: "e-business-1", source: "business", target: "business-1", animated: false },
    { id: "e-root-travel", source: "root", target: "travel", animated: true },
    { id: "e-travel-1", source: "travel", target: "travel-1", animated: false },
    { id: "e-root-learning", source: "root", target: "learning", animated: true },
    { id: "e-learning-1", source: "learning", target: "learning-1", animated: false },
] as const;

const nodeSchema = new Schema<IMindMapNode>(
    {
        id: { type: String, required: true, trim: true, maxlength: 80 },
        type: { type: String, default: "focusNode", trim: true, maxlength: 40 },
        position: {
            x: { type: Number, required: true },
            y: { type: Number, required: true },
        },
        data: {
            label: { type: String, required: true, trim: true, maxlength: 120 },
            notes: { type: String, default: "", maxlength: 1000 },
            accent: {
                type: String,
                enum: ["amber", "blue", "emerald", "violet", "rose"],
                default: "amber",
            },
            completed: { type: Boolean, default: false },
        },
    },
    { _id: false }
);

const edgeSchema = new Schema<IMindMapEdge>(
    {
        id: { type: String, required: true, trim: true, maxlength: 80 },
        source: { type: String, required: true, trim: true, maxlength: 80 },
        target: { type: String, required: true, trim: true, maxlength: 80 },
        animated: { type: Boolean, default: false },
    },
    { _id: false }
);

const viewportSchema = new Schema<IMindMapViewport>(
    {
        x: { type: Number, default: 0 },
        y: { type: Number, default: 0 },
        zoom: { type: Number, default: 1, min: 0.1, max: 4 },
    },
    { _id: false }
);

const mindMapSchema = new Schema<IMindMap>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 120,
        },
        nodes: {
            type: [nodeSchema],
            default: [],
        },
        edges: {
            type: [edgeSchema],
            default: [],
        },
        viewport: {
            type: viewportSchema,
            default: () => ({ x: 0, y: 0, zoom: 1 }),
        },
    },
    {
        timestamps: true,
    }
);

mindMapSchema.index({ userId: 1, updatedAt: -1 });

export const MindMap = model<IMindMap>("MindMap", mindMapSchema);
