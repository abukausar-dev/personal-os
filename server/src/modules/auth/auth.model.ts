import { Document, model, Schema } from "mongoose";

export interface IDailyGoals {
    waterCups: number;
    sleepHours: number;
    moveMinutes: number;
    readingPages: number;
}

export interface IUser extends Document {
    name: string;
    email: string;
    passwordHash: string;
    dailyGoals: IDailyGoals;
    createdAt: Date;
    updatedAt: Date;
}

export interface SafeUser {
    id: string;
    name: string;
    email: string;
    dailyGoals: IDailyGoals;
    createdAt: Date;
    updatedAt: Date;
}

const dailyGoalsSchema = new Schema<IDailyGoals>(
    {
        waterCups: { type: Number, default: 8, min: 1 },
        sleepHours: { type: Number, default: 8, min: 1, max: 24 },
        moveMinutes: { type: Number, default: 30, min: 5 },
        readingPages: { type: Number, default: 20, min: 1 },
    },
    { _id: false }
);

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 80,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true,
        },
        passwordHash: {
            type: String,
            required: true,
            select: false,
        },
        dailyGoals: {
            type: dailyGoalsSchema,
            default: () => ({
                waterCups: 8,
                sleepHours: 8,
                moveMinutes: 30,
                readingPages: 20,
            }),
        },
    },
    {
        timestamps: true,
    }
);

export const User = model<IUser>("User", userSchema);
