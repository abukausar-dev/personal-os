import { Types } from "mongoose";
import { User, type IDailyGoals } from "../auth/auth.model.js";
import {
    DailyLog,
    type DailyLogHistoryItem,
    type DailyLogHistoryResponse,
    type DailyLogResponse,
    type HeatmapLevel,
    type IDailyLog,
    type YearlyHeatmapResponse,
} from "./dailyLog.model.js";

const DEFAULT_GOALS: IDailyGoals = {
    waterCups: 8,
    sleepHours: 8,
    moveMinutes: 30,
    readingPages: 20,
};

export interface UpdateDailyLogInput {
    waterCups?: number | undefined;
    sleepHours?: number | undefined;
    moveMinutes?: number | undefined;
    readingPages?: number | undefined;
    energy?: number | undefined;
    oneLine?: string | undefined;
    brainDump?: string | undefined;
}

interface ScoreableLog {
    waterCups: number;
    sleepHours: number;
    moveMinutes: number;
    readingPages: number;
    energy: number;
    oneLine: string;
}

async function getUserGoals(userId: string): Promise<IDailyGoals> {
    const user = await User.findById(userId).select("dailyGoals").lean();
    if (!user?.dailyGoals) {
        return DEFAULT_GOALS;
    }
    return user.dailyGoals;
}

export function computeCompletionScore(log: ScoreableLog, goals: IDailyGoals): number {
    const waterRatio = Math.min(1, log.waterCups / Math.max(1, goals.waterCups));
    const sleepRatio = Math.min(1, log.sleepHours / Math.max(1, goals.sleepHours));
    const moveRatio = Math.min(1, log.moveMinutes / Math.max(1, goals.moveMinutes));
    const readingRatio = Math.min(1, log.readingPages / Math.max(1, goals.readingPages));
    const energyPoints = log.energy >= 1 && log.energy <= 5 ? 10 : 0;
    const oneLinePoints = log.oneLine.trim().length > 0 ? 10 : 0;

    const total =
        waterRatio * 20 +
        sleepRatio * 20 +
        moveRatio * 20 +
        readingRatio * 20 +
        energyPoints +
        oneLinePoints;

    return Math.round(total);
}

function scoreToHeatmapLevel(score: number): HeatmapLevel {
    if (score <= 0) return 0;
    if (score <= 25) return 1;
    if (score <= 50) return 2;
    if (score <= 75) return 3;
    return 4;
}

function toDailyLogResponse(log: IDailyLog, goals: IDailyGoals): DailyLogResponse {
    return {
        id: log._id.toString(),
        userId: log.userId.toString(),
        date: log.date,
        waterCups: log.waterCups,
        sleepHours: log.sleepHours,
        moveMinutes: log.moveMinutes,
        readingPages: log.readingPages,
        energy: log.energy,
        oneLine: log.oneLine,
        brainDump: log.brainDump,
        completionScore: computeCompletionScore(log, goals),
        createdAt: log.createdAt,
        updatedAt: log.updatedAt,
    };
}

function buildDateRange(endDate: string, days: number): string[] {
    const [yearStr, monthStr, dayStr] = endDate.split("-");
    const end = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr)));
    const dates: string[] = [];

    for (let i = days - 1; i >= 0; i -= 1) {
        const d = new Date(end);
        d.setUTCDate(end.getUTCDate() - i);
        dates.push(d.toISOString().slice(0, 10));
    }

    return dates;
}

export async function getOrCreateDailyLog(
    userId: string,
    date: string
): Promise<DailyLogResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const [goals, existing] = await Promise.all([
        getUserGoals(userId),
        DailyLog.findOne({ userId: objectUserId, date }),
    ]);

    const log = existing ?? (await DailyLog.create({ userId: objectUserId, date }));
    return toDailyLogResponse(log, goals);
}

export async function updateDailyLogByDate(
    userId: string,
    date: string,
    payload: UpdateDailyLogInput
): Promise<DailyLogResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(([, value]) => value !== undefined)
    );

    const [goals, updatedLog] = await Promise.all([
        getUserGoals(userId),
        DailyLog.findOneAndUpdate(
            { userId: objectUserId, date },
            { $set: cleanPayload },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true,
            }
        ),
    ]);

    return toDailyLogResponse(updatedLog, goals);
}

export async function getDailyLogHistory(
    userId: string,
    endDate: string,
    days: number
): Promise<DailyLogHistoryResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const dates = buildDateRange(endDate, days);
    const startDate = dates[0] ?? endDate;

    const [goals, logs] = await Promise.all([
        getUserGoals(userId),
        DailyLog.find({
            userId: objectUserId,
            date: { $gte: startDate, $lte: endDate },
        }).lean(),
    ]);

    const byDate = new Map(logs.map((item) => [item.date, item]));

    const entries: DailyLogHistoryItem[] = dates.map((date) => {
        const found = byDate.get(date);
        if (!found) {
            return {
                date,
                sleepHours: 0,
                waterCups: 0,
                moveMinutes: 0,
                readingPages: 0,
                energy: 0,
                completionScore: 0,
            };
        }

        return {
            date,
            sleepHours: found.sleepHours,
            waterCups: found.waterCups,
            moveMinutes: found.moveMinutes,
            readingPages: found.readingPages,
            energy: found.energy,
            completionScore: computeCompletionScore(found, goals),
        };
    });

    const sleepLogged = entries.filter((entry) => entry.sleepHours > 0);
    const averageSleepHours =
        sleepLogged.length > 0
            ? Math.round(
                  (sleepLogged.reduce((sum, entry) => sum + entry.sleepHours, 0) /
                      sleepLogged.length) *
                      10
              ) / 10
            : 0;

    return {
        days,
        endDate,
        averageSleepHours,
        entries,
    };
}

export async function getYearlyHeatmap(
    userId: string,
    year: number
): Promise<YearlyHeatmapResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;

    const [goals, logs] = await Promise.all([
        getUserGoals(userId),
        DailyLog.find({
            userId: objectUserId,
            date: { $gte: startDate, $lte: endDate },
        })
            .sort({ date: 1 })
            .lean(),
    ]);

    const entries = logs.map((log) => {
        const score = computeCompletionScore(log, goals);
        return {
            date: log.date,
            score,
            level: scoreToHeatmapLevel(score),
        };
    });

    return { year, entries };
}
