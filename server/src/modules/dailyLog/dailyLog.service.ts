import { DailyLog, type IDailyLog } from './dailyLog.model.js';

// নির্দিষ্ট তারিখের লগ খুঁজে আনবে; না থাকলে নতুন একটা বানিয়ে ফেরত দেবে
export async function getOrCreateDailyLog(date: string): Promise<IDailyLog> {
    let log = await DailyLog.findOne({ date });

    if (!log) {
        log = await DailyLog.create({ date });
    }

    return log;
}

// যেকোনো ফিল্ড (যেমন waterCups, sleepHours, oneLine) আপডেট করার ফাংশন
export async function updateDailyLogByDate(
    date: string,
    payload: Partial<Pick<IDailyLog, 'waterCups' | 'sleepHours' | 'moveMinutes' | 'readingPages' | 'energy' | 'oneLine'>>
): Promise<IDailyLog> {
    const updatedLog = await DailyLog.findOneAndUpdate(
        { date },
        { $set: payload },
        {
            new: true,           // আপডেট হওয়া নতুন ডকুমেন্ট রিটার্ন করবে
            upsert: true,        // যদি ওই তারিখে লগ না থাকে, তবে তৈরি করে আপডেট করবে
            runValidators: true, // স্কিমার min/max রুলগুলো আবার চেক করবে
        }
    );

    return updatedLog;
}