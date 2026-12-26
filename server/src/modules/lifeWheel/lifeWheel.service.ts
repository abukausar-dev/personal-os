import { Types } from "mongoose";
import {
    DEFAULT_LIFE_WHEEL_CATEGORIES,
    LifeWheel,
    type ILifeWheel,
    type ILifeWheelCategory,
    type LifeWheelResponse,
} from "./lifeWheel.model.js";

export interface UpsertLifeWheelCategoryInput {
    key: string;
    label: string;
    score: number;
    notes?: string | undefined;
}

function computeAverageScore(categories: ILifeWheelCategory[]): number {
    if (categories.length === 0) return 0;
    const sum = categories.reduce((acc, item) => acc + item.score, 0);
    return Math.round((sum / categories.length) * 10) / 10;
}

function toLifeWheelResponse(doc: ILifeWheel): LifeWheelResponse {
    const categories = doc.categories.map((c) => ({
        key: c.key,
        label: c.label,
        score: c.score,
        notes: c.notes,
    }));

    return {
        id: doc._id.toString(),
        userId: doc.userId.toString(),
        year: doc.year,
        categories,
        averageScore: computeAverageScore(categories),
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    };
}

export async function getOrCreateLifeWheel(
    userId: string,
    year: number
): Promise<LifeWheelResponse> {
    const objectUserId = new Types.ObjectId(userId);
    let wheel = await LifeWheel.findOne({ userId: objectUserId, year });

    if (!wheel) {
        wheel = await LifeWheel.create({
            userId: objectUserId,
            year,
            categories: DEFAULT_LIFE_WHEEL_CATEGORIES.map((c) => ({ ...c })),
        });
    }

    return toLifeWheelResponse(wheel);
}

export async function upsertLifeWheel(
    userId: string,
    year: number,
    categories: UpsertLifeWheelCategoryInput[]
): Promise<LifeWheelResponse> {
    const objectUserId = new Types.ObjectId(userId);
    const normalized: ILifeWheelCategory[] = categories.map((c) => ({
        key: c.key.trim().toLowerCase(),
        label: c.label.trim(),
        score: c.score,
        notes: c.notes?.trim() ?? "",
    }));

    const updated = await LifeWheel.findOneAndUpdate(
        { userId: objectUserId, year },
        { $set: { categories: normalized } },
        {
            new: true,
            upsert: true,
            runValidators: true,
            setDefaultsOnInsert: true,
        }
    );

    return toLifeWheelResponse(updated);
}
