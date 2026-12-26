import { Document, model, Schema, Types } from "mongoose";

export interface ILifeWheelCategory {
    key: string;
    label: string;
    score: number;
    notes: string;
}

export interface ILifeWheel extends Document {
    userId: Types.ObjectId;
    year: number;
    categories: ILifeWheelCategory[];
    createdAt: Date;
    updatedAt: Date;
}

export interface LifeWheelResponse {
    id: string;
    userId: string;
    year: number;
    categories: ILifeWheelCategory[];
    averageScore: number;
    createdAt: Date;
    updatedAt: Date;
}

export const DEFAULT_LIFE_WHEEL_CATEGORIES: readonly ILifeWheelCategory[] = [
    { key: "mind", label: "Mind", score: 5, notes: "" },
    { key: "health", label: "Health", score: 5, notes: "" },
    { key: "career", label: "Career", score: 5, notes: "" },
    { key: "money", label: "Money", score: 5, notes: "" },
    { key: "family", label: "Family", score: 5, notes: "" },
    { key: "growth", label: "Growth", score: 5, notes: "" },
    { key: "fun", label: "Fun", score: 5, notes: "" },
    { key: "environment", label: "Environment", score: 5, notes: "" },
] as const;

const lifeWheelCategorySchema = new Schema<ILifeWheelCategory>(
    {
        key: { type: String, required: true, trim: true, maxlength: 40 },
        label: { type: String, required: true, trim: true, maxlength: 60 },
        score: { type: Number, required: true, min: 1, max: 10 },
        notes: { type: String, default: "", trim: true, maxlength: 500 },
    },
    { _id: false }
);

const lifeWheelSchema = new Schema<ILifeWheel>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        year: {
            type: Number,
            required: true,
            min: 2020,
            max: 2100,
            default: 2027,
        },
        categories: {
            type: [lifeWheelCategorySchema],
            default: () => DEFAULT_LIFE_WHEEL_CATEGORIES.map((c) => ({ ...c })),
        },
    },
    {
        timestamps: true,
    }
);

lifeWheelSchema.index({ userId: 1, year: 1 }, { unique: true });

export const LifeWheel = model<ILifeWheel>("LifeWheel", lifeWheelSchema);
