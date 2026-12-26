import { Types } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import {
    Habit,
    type HabitResponse,
    type HabitsListResponse,
    type HabitSummary,
    type IHabit,
    type ToggleHabitResponse,
} from "./habit.model.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface CreateHabitInput {
    title: string;
    color?: string | undefined;
    icon?: string | undefined;
    order?: number | undefined;
}

export interface UpdateHabitInput {
    title?: string | undefined;
    color?: string | undefined;
    icon?: string | undefined;
    order?: number | undefined;
    archived?: boolean | undefined;
}

function parseUtcDate(dateStr: string): Date {
    const [y, m, d] = dateStr.split("-");
    return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
}

function formatUtcDate(date: Date): string {
    return date.toISOString().slice(0, 10);
}

function shiftUtcDate(dateStr: string, offsetDays: number): string {
    const d = parseUtcDate(dateStr);
    d.setUTCDate(d.getUTCDate() + offsetDays);
    return formatUtcDate(d);
}

export function computeCurrentStreak(completedDates: string[], referenceDate: string): number {
    if (completedDates.length === 0) return 0;

    const dateSet = new Set(completedDates);
    let cursor = dateSet.has(referenceDate)
        ? referenceDate
        : shiftUtcDate(referenceDate, -1);

    if (!dateSet.has(cursor)) {
        return 0;
    }

    let streak = 0;
    while (dateSet.has(cursor)) {
        streak += 1;
        cursor = shiftUtcDate(cursor, -1);
    }

    return streak;
}

export function computeLongestStreak(completedDates: string[]): number {
    if (completedDates.length === 0) return 0;

    const uniqueSorted = Array.from(new Set(completedDates)).sort();
    let longest = 1;
    let current = 1;

    for (let i = 1; i < uniqueSorted.length; i += 1) {
        const prev = uniqueSorted[i - 1];
        const curr = uniqueSorted[i];
        if (!prev || !curr) continue;

        const diffDays = Math.round(
            (parseUtcDate(curr).getTime() - parseUtcDate(prev).getTime()) / MS_PER_DAY
        );

        if (diffDays === 1) {
            current += 1;
            if (current > longest) longest = current;
        } else {
            current = 1;
        }
    }

    return longest;
}

function toHabitResponse(habit: IHabit, referenceDate: string): HabitResponse {
    const uniqueDates = Array.from(new Set(habit.completedDates)).sort();
    return {
        id: habit._id.toString(),
        userId: habit.userId.toString(),
        title: habit.title,
        color: habit.color,
        icon: habit.icon,
        order: habit.order,
        archived: habit.archived,
        completedDates: uniqueDates,
        completedOnDate: uniqueDates.includes(referenceDate),
        currentStreak: computeCurrentStreak(uniqueDates, referenceDate),
        longestStreak: computeLongestStreak(uniqueDates),
        createdAt: habit.createdAt,
        updatedAt: habit.updatedAt,
    };
}

function buildSummary(activeHabits: IHabit[], referenceDate: string): HabitSummary {
    const totalActive = activeHabits.length;
    let completedToday = 0;
    const unionDates = new Set<string>();

    for (const habit of activeHabits) {
        if (habit.completedDates.includes(referenceDate)) {
            completedToday += 1;
        }
        for (const d of habit.completedDates) {
            unionDates.add(d);
        }
    }

    const allDates = Array.from(unionDates);

    return {
        date: referenceDate,
        completedToday,
        totalActive,
        activeStreak: computeCurrentStreak(allDates, referenceDate),
        longestStreak: computeLongestStreak(allDates),
    };
}

function assertValidObjectId(id: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid habit ID", 400);
    }
    return new Types.ObjectId(id);
}

export async function listHabits(
    userId: string,
    referenceDate: string,
    includeArchived = false
): Promise<HabitsListResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const filter = includeArchived
        ? { userId: objectUserId }
        : { userId: objectUserId, archived: false };

    const habits = await Habit.find(filter).sort({ order: 1, createdAt: 1 });
    const activeHabits = includeArchived
        ? habits.filter((h) => !h.archived)
        : habits;

    return {
        habits: habits.map((h) => toHabitResponse(h, referenceDate)),
        summary: buildSummary(activeHabits, referenceDate),
    };
}

export async function createHabit(
    userId: string,
    input: CreateHabitInput,
    referenceDate: string
): Promise<HabitResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const existingCount = await Habit.countDocuments({ userId: objectUserId, archived: false });

    const habit = await Habit.create({
        userId: objectUserId,
        title: input.title.trim(),
        color: input.color ?? "amber",
        icon: input.icon ?? "flame",
        order: input.order ?? existingCount,
    });

    return toHabitResponse(habit, referenceDate);
}

export async function updateHabit(
    userId: string,
    habitId: string,
    input: UpdateHabitInput,
    referenceDate: string
): Promise<HabitResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const objectHabitId = assertValidObjectId(habitId);

    const cleanUpdates = Object.fromEntries(
        Object.entries(input).filter(([, value]) => value !== undefined)
    );

    const updated = await Habit.findOneAndUpdate(
        { _id: objectHabitId, userId: objectUserId },
        { $set: cleanUpdates },
        { new: true, runValidators: true }
    );

    if (!updated) {
        throw new AppError("Habit not found", 404);
    }

    return toHabitResponse(updated, referenceDate);
}

export async function deleteHabit(userId: string, habitId: string): Promise<void> {
    const objectUserId = new Types.ObjectId(userId);
    const objectHabitId = assertValidObjectId(habitId);

    const deleted = await Habit.findOneAndDelete({
        _id: objectHabitId,
        userId: objectUserId,
    });

    if (!deleted) {
        throw new AppError("Habit not found", 404);
    }
}

export async function toggleHabitCompletion(
    userId: string,
    habitId: string,
    date: string
): Promise<ToggleHabitResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const objectHabitId = assertValidObjectId(habitId);

    const habit = await Habit.findOne({ _id: objectHabitId, userId: objectUserId });
    if (!habit) {
        throw new AppError("Habit not found", 404);
    }

    const exists = habit.completedDates.includes(date);
    if (exists) {
        habit.completedDates = habit.completedDates.filter((d) => d !== date);
    } else {
        habit.completedDates.push(date);
    }

    await habit.save();

    const activeHabits = await Habit.find({ userId: objectUserId, archived: false });

    return {
        habit: toHabitResponse(habit, date),
        summary: buildSummary(activeHabits, date),
    };
}
