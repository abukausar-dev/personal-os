import { Types } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import {
    TimeBlock,
    type ITimeBlock,
    type TimeBlockCategory,
    type TimeBlockColor,
    type TimeBlockResponse,
    type WeekTimeBlocksResponse,
} from "./timeBlock.model.js";

const MINUTES_PER_DAY = 1440;

export interface CreateTimeBlockInput {
    title: string;
    date: string;
    startMinutes: number;
    durationMinutes?: number | undefined;
    category?: TimeBlockCategory | undefined;
    color?: TimeBlockColor | undefined;
    completed?: boolean | undefined;
    taskId?: string | null | undefined;
}

export interface UpdateTimeBlockInput {
    title?: string | undefined;
    date?: string | undefined;
    startMinutes?: number | undefined;
    durationMinutes?: number | undefined;
    category?: TimeBlockCategory | undefined;
    color?: TimeBlockColor | undefined;
    completed?: boolean | undefined;
    taskId?: string | null | undefined;
}

function addUtcDays(dateStr: string, days: number): string {
    const [y, m, d] = dateStr.split("-");
    const dt = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
    dt.setUTCDate(dt.getUTCDate() + days);
    return dt.toISOString().slice(0, 10);
}

function assertValidObjectId(id: string, label: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
        throw new AppError(`Invalid ${label}`, 400);
    }
    return new Types.ObjectId(id);
}

function toTimeBlockResponse(block: ITimeBlock): TimeBlockResponse {
    return {
        id: block._id.toString(),
        userId: block.userId.toString(),
        title: block.title,
        date: block.date,
        startMinutes: block.startMinutes,
        durationMinutes: block.durationMinutes,
        category: block.category,
        color: block.color,
        completed: block.completed,
        taskId: block.taskId ? block.taskId.toString() : null,
        createdAt: block.createdAt,
        updatedAt: block.updatedAt,
    };
}

export async function getWeekTimeBlocks(
    userId: string,
    weekStart: string
): Promise<WeekTimeBlocksResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const weekEnd = addUtcDays(weekStart, 6);

    const blocks = await TimeBlock.find({
        userId: objectUserId,
        date: { $gte: weekStart, $lte: weekEnd },
    }).sort({ date: 1, startMinutes: 1 });

    return {
        weekStart,
        weekEnd,
        blocks: blocks.map(toTimeBlockResponse),
    };
}

export async function createTimeBlock(
    userId: string,
    input: CreateTimeBlockInput
): Promise<TimeBlockResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const durationMinutes = input.durationMinutes ?? 60;

    if (input.startMinutes + durationMinutes > MINUTES_PER_DAY) {
        throw new AppError("Time block cannot extend past midnight (1440 minutes)", 400);
    }

    const resolvedTaskId =
        input.taskId && input.taskId.length > 0
            ? assertValidObjectId(input.taskId, "task ID")
            : null;

    const block = await TimeBlock.create({
        userId: objectUserId,
        title: input.title.trim(),
        date: input.date,
        startMinutes: input.startMinutes,
        durationMinutes,
        category: input.category ?? "deep-work",
        color: input.color ?? "amber",
        completed: input.completed ?? false,
        taskId: resolvedTaskId,
    });

    return toTimeBlockResponse(block);
}

export async function updateTimeBlock(
    userId: string,
    blockId: string,
    input: UpdateTimeBlockInput
): Promise<TimeBlockResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const objectBlockId = assertValidObjectId(blockId, "time block ID");

    const existing = await TimeBlock.findOne({
        _id: objectBlockId,
        userId: objectUserId,
    });

    if (!existing) {
        throw new AppError("Time block not found", 404);
    }

    const nextStart = input.startMinutes ?? existing.startMinutes;
    const nextDuration = input.durationMinutes ?? existing.durationMinutes;

    if (nextStart + nextDuration > MINUTES_PER_DAY) {
        throw new AppError("Time block cannot extend past midnight (1440 minutes)", 400);
    }

    if (input.title !== undefined) existing.title = input.title.trim();
    if (input.date !== undefined) existing.date = input.date;
    if (input.startMinutes !== undefined) existing.startMinutes = input.startMinutes;
    if (input.durationMinutes !== undefined) existing.durationMinutes = input.durationMinutes;
    if (input.category !== undefined) existing.category = input.category;
    if (input.color !== undefined) existing.color = input.color;
    if (input.completed !== undefined) existing.completed = input.completed;
    if (input.taskId !== undefined) {
        existing.taskId =
            input.taskId && input.taskId.length > 0
                ? assertValidObjectId(input.taskId, "task ID")
                : null;
    }

    await existing.save();
    return toTimeBlockResponse(existing);
}

export async function deleteTimeBlock(userId: string, blockId: string): Promise<void> {
    const objectUserId = new Types.ObjectId(userId);
    const objectBlockId = assertValidObjectId(blockId, "time block ID");

    const deleted = await TimeBlock.findOneAndDelete({
        _id: objectBlockId,
        userId: objectUserId,
    });

    if (!deleted) {
        throw new AppError("Time block not found", 404);
    }
}
