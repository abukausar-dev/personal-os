import { Document, model, Schema, Types } from "mongoose";

export type TaskBucket = "today" | "list";
export type TaskPriority = "low" | "medium" | "high";

export interface ITask extends Document {
    userId: Types.ObjectId;
    title: string;
    completed: boolean;
    bucket: TaskBucket;
    date: string | null;
    timeLabel: string;
    priority: TaskPriority;
    order: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface TaskResponse {
    id: string;
    userId: string;
    title: string;
    completed: boolean;
    bucket: TaskBucket;
    date: string | null;
    timeLabel: string;
    priority: TaskPriority;
    order: number;
    createdAt: Date;
    updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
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
            maxlength: 200,
        },
        completed: {
            type: Boolean,
            default: false,
        },
        bucket: {
            type: String,
            enum: ["today", "list"],
            default: "list",
            index: true,
        },
        date: {
            type: String,
            default: null,
            index: true,
        },
        timeLabel: {
            type: String,
            default: "",
            trim: true,
            maxlength: 20,
        },
        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium",
        },
        order: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

taskSchema.index({ userId: 1, bucket: 1, date: 1, order: 1 });

export const Task = model<ITask>("Task", taskSchema);
