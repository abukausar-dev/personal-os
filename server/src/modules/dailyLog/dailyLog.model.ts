import { Document, model, Schema } from 'mongoose';

export interface IDailyLog extends Document {
    date: string;
    waterCups: number;
    sleepHours: number;
    moveMinutes: number;
    readingPages: number;
    energy: number;
    oneLine: string;
}

// ২. Mongoose স্কিমা (ডাটাবেস ভ্যালিডেশনের জন্য)
const dailyLogSchema = new Schema<IDailyLog>(
    {
        date: {
            type: String,
            required: true,
            unique: true, // একই তারিখে দুটো আলাদা লগ যেন তৈরি না হয়
            index: true,  // তারিখ দিয়ে দ্রুত সার্চ করার জন্য ইনডেক্স
        },
        waterCups: { type: Number, default: 0, min: 0 },
        sleepHours: { type: Number, default: 0, min: 0, max: 24 },
        moveMinutes: { type: Number, default: 0, min: 0 },
        readingPages: { type: Number, default: 0, min: 0 },
        energy: { type: Number, default: 3, min: 1, max: 5 },
        oneLine: { type: String, default: '', trim: true },
    },
    {
        timestamps: true, // অটোমেটিক createdAt আর updatedAt যোগ করে
    }
);

export const DailyLog = model<IDailyLog>('DailyLog', dailyLogSchema);