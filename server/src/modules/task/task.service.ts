import { Types } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import {
    Task,
    type ITask,
    type TaskBucket,
    type TaskPriority,
    type TaskResponse,
} from "./task.model.js";

export interface ListTasksFilter {
    bucket?: TaskBucket | undefined;
    date?: string | undefined;
}

export interface CreateTaskInput {
    title: string;
    bucket?: TaskBucket | undefined;
    date?: string | null | undefined;
    timeLabel?: string | undefined;
    priority?: TaskPriority | undefined;
    order?: number | undefined;
}

export interface UpdateTaskInput {
    title?: string | undefined;
    completed?: boolean | undefined;
    bucket?: TaskBucket | undefined;
    date?: string | null | undefined;
    timeLabel?: string | undefined;
    priority?: TaskPriority | undefined;
    order?: number | undefined;
}

export interface ReorderTaskItem {
    id: string;
    order: number;
    bucket?: TaskBucket | undefined;
    date?: string | null | undefined;
}

function toTaskResponse(task: ITask): TaskResponse {
    return {
        id: task._id.toString(),
        userId: task.userId.toString(),
        title: task.title,
        completed: task.completed,
        bucket: task.bucket,
        date: task.date,
        timeLabel: task.timeLabel,
        priority: task.priority,
        order: task.order,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
    };
}

function assertValidObjectId(id: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid task ID", 400);
    }
    return new Types.ObjectId(id);
}

export async function listTasks(
    userId: string,
    filter: ListTasksFilter
): Promise<TaskResponse[]> {
    const objectUserId = new Types.ObjectId(userId);
    const query: Record<string, unknown> = { userId: objectUserId };

    if (filter.bucket) {
        query.bucket = filter.bucket;
    }
    if (filter.date) {
        query.date = filter.date;
    }

    const tasks = await Task.find(query).sort({ order: 1, createdAt: 1 });
    return tasks.map(toTaskResponse);
}

export async function createTask(
    userId: string,
    input: CreateTaskInput,
    todayDate: string
): Promise<TaskResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const bucket: TaskBucket = input.bucket ?? "list";
    const resolvedDate =
        input.date !== undefined ? input.date : bucket === "today" ? todayDate : null;

    const existingCount = await Task.countDocuments({
        userId: objectUserId,
        bucket,
        ...(resolvedDate !== null ? { date: resolvedDate } : {}),
    });

    const task = await Task.create({
        userId: objectUserId,
        title: input.title.trim(),
        bucket,
        date: resolvedDate,
        timeLabel: input.timeLabel?.trim() ?? "",
        priority: input.priority ?? "medium",
        order: input.order ?? existingCount,
    });

    return toTaskResponse(task);
}

export async function updateTask(
    userId: string,
    taskId: string,
    input: UpdateTaskInput
): Promise<TaskResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const objectTaskId = assertValidObjectId(taskId);

    const cleanUpdates = Object.fromEntries(
        Object.entries(input).filter(([, value]) => value !== undefined)
    );

    const updated = await Task.findOneAndUpdate(
        { _id: objectTaskId, userId: objectUserId },
        { $set: cleanUpdates },
        { new: true, runValidators: true }
    );

    if (!updated) {
        throw new AppError("Task not found", 404);
    }

    return toTaskResponse(updated);
}

export async function deleteTask(userId: string, taskId: string): Promise<void> {
    const objectUserId = new Types.ObjectId(userId);
    const objectTaskId = assertValidObjectId(taskId);

    const deleted = await Task.findOneAndDelete({
        _id: objectTaskId,
        userId: objectUserId,
    });

    if (!deleted) {
        throw new AppError("Task not found", 404);
    }
}

export async function reorderTasks(
    userId: string,
    items: ReorderTaskItem[]
): Promise<number> {
    const objectUserId = new Types.ObjectId(userId);

    const operations = items.map((item) => {
        const objectTaskId = assertValidObjectId(item.id);
        const setFields: Record<string, unknown> = { order: item.order };
        if (item.bucket !== undefined) {
            setFields.bucket = item.bucket;
        }
        if (item.date !== undefined) {
            setFields.date = item.date;
        }

        return {
            updateOne: {
                filter: { _id: objectTaskId, userId: objectUserId },
                update: { $set: setFields },
            },
        };
    });

    const result = await Task.bulkWrite(operations);
    return result.modifiedCount;
}
