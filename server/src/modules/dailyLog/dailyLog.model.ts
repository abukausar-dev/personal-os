import { Document, model, Schema, Types } from "mongoose";

export interface IDailyLog extends Document {
    userId: Types.ObjectId;
    date: string;
    waterCups: number;
    sleepHours: number;
    moveMinutes: number;
    readingPages: number;
    energy: number;
    oneLine: string;
    brainDump: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface DailyLogResponse {
    id: string;
    userId: string;
    date: string;
    waterCups: number;
    sleepHours: number;
    moveMinutes: number;
    readingPages: number;
    energy: number;
    oneLine: string;
    brainDump: string;
    completionScore: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface DailyLogHistoryItem {
    date: string;
    sleepHours: number;
    waterCups: number;
    moveMinutes: number;
    readingPages: number;
    energy: number;
    completionScore: number;
}

export interface DailyLogHistoryResponse {
    days: number;
    endDate: string;
    averageSleepHours: number;
    entries: DailyLogHistoryItem[];
}

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

export interface HeatmapEntry {
    date: string;
    score: number;
    level: HeatmapLevel;
}

export interface YearlyHeatmapResponse {
    year: number;
    entries: HeatmapEntry[];
}

const dailyLogSchema = new Schema<IDailyLog>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        date: {
            type: String,
            required: true,
            index: true,
        },
        waterCups: { type: Number, default: 0, min: 0, max: 50 },
        sleepHours: { type: Number, default: 0, min: 0, max: 24 },
        moveMinutes: { type: Number, default: 0, min: 0, max: 1440 },
        readingPages: { type: Number, default: 0, min: 0, max: 2000 },
        energy: { type: Number, default: 0, min: 0, max: 5 },
        oneLine: { type: String, default: "", trim: true, maxlength: 500 },
        brainDump: { type: String, default: "", maxlength: 5000 },
    },
    {
        timestamps: true,
    }
);

dailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

export const DailyLog = model<IDailyLog>("DailyLog", dailyLogSchema);
