import { Document, model, Schema, Types } from "mongoose";

export interface IHabit extends Document {
    userId: Types.ObjectId;
    title: string;
    color: string;
    icon: string;
    order: number;
    archived: boolean;
    completedDates: string[];
    createdAt: Date;
    updatedAt: Date;
}

export interface HabitResponse {
    id: string;
    userId: string;
    title: string;
    color: string;
    icon: string;
    order: number;
    archived: boolean;
    completedDates: string[];
    completedOnDate: boolean;
    currentStreak: number;
    longestStreak: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface HabitSummary {
    date: string;
    completedToday: number;
    totalActive: number;
    activeStreak: number;
    longestStreak: number;
}

export interface HabitsListResponse {
    habits: HabitResponse[];
    summary: HabitSummary;
}

export interface ToggleHabitResponse {
    habit: HabitResponse;
    summary: HabitSummary;
}

const habitSchema = new Schema<IHabit>(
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
            maxlength: 100,
        },
        color: {
            type: String,
            default: "amber",
            trim: true,
            maxlength: 30,
        },
        icon: {
            type: String,
            default: "flame",
            trim: true,
            maxlength: 30,
        },
        order: {
            type: Number,
            default: 0,
            min: 0,
        },
        archived: {
            type: Boolean,
            default: false,
            index: true,
        },
        completedDates: {
            type: [String],
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

habitSchema.index({ userId: 1, archived: 1, order: 1 });

export const Habit = model<IHabit>("Habit", habitSchema);
