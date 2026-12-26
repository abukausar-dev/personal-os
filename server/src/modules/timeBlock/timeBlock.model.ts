import { Document, model, Schema, Types } from "mongoose";

export type TimeBlockCategory =
    | "deep-work"
    | "meeting"
    | "health"
    | "personal"
    | "admin";

export type TimeBlockColor = "amber" | "blue" | "emerald" | "violet" | "rose";

export interface ITimeBlock extends Document {
    userId: Types.ObjectId;
    title: string;
    date: string;
    startMinutes: number;
    durationMinutes: number;
    category: TimeBlockCategory;
    color: TimeBlockColor;
    completed: boolean;
    taskId: Types.ObjectId | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface TimeBlockResponse {
    id: string;
    userId: string;
    title: string;
    date: string;
    startMinutes: number;
    durationMinutes: number;
    category: TimeBlockCategory;
    color: TimeBlockColor;
    completed: boolean;
    taskId: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface WeekTimeBlocksResponse {
    weekStart: string;
    weekEnd: string;
    blocks: TimeBlockResponse[];
}

const timeBlockSchema = new Schema<ITimeBlock>(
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
            maxlength: 150,
        },
        date: {
            type: String,
            required: true,
            index: true,
        },
        startMinutes: {
            type: Number,
            required: true,
            min: 0,
            max: 1425,
        },
        durationMinutes: {
            type: Number,
            default: 60,
            min: 15,
            max: 720,
        },
        category: {
            type: String,
            enum: ["deep-work", "meeting", "health", "personal", "admin"],
            default: "deep-work",
        },
        color: {
            type: String,
            enum: ["amber", "blue", "emerald", "violet", "rose"],
            default: "amber",
        },
        completed: {
            type: Boolean,
            default: false,
        },
        taskId: {
            type: Schema.Types.ObjectId,
            ref: "Task",
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

timeBlockSchema.index({ userId: 1, date: 1, startMinutes: 1 });

export const TimeBlock = model<ITimeBlock>("TimeBlock", timeBlockSchema);
