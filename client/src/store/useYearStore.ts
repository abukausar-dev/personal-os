"use client";

import { create } from "zustand";
import { api, ApiError } from "@/lib/api";
import type {
    LifeWheelCategoryDTO,
    LifeWheelDTO,
    YearlyHeatmapDTO,
} from "@/types";

interface YearState {
    year: number;
    lifeWheel: LifeWheelDTO | null;
    heatmap: YearlyHeatmapDTO | null;
    isLoading: boolean;
    isSaving: boolean;
    error: string | null;
    setYear: (year: number) => Promise<void>;
    fetchYearData: (year?: number) => Promise<void>;
    setLocalCategoryScore: (key: string, score: number) => void;
    saveLifeWheel: () => Promise<void>;
}

function computeAverage(categories: LifeWheelCategoryDTO[]): number {
    if (categories.length === 0) return 0;
    const sum = categories.reduce((acc, c) => acc + c.score, 0);
    return Math.round((sum / categories.length) * 10) / 10;
}

export const useYearStore = create<YearState>((set, get) => ({
    year: 2027,
    lifeWheel: null,
    heatmap: null,
    isLoading: false,
    isSaving: false,
    error: null,

    setYear: async (year: number) => {
        set({ year });
        await get().fetchYearData(year);
    },

    fetchYearData: async (year?: number) => {
        const targetYear = year ?? get().year;
        set({ isLoading: true, error: null });

        try {
            const [lifeWheel, heatmap] = await Promise.all([
                api.get<LifeWheelDTO>(`/life-wheel?year=${targetYear}`),
                api.get<YearlyHeatmapDTO>(`/daily-log/heatmap?year=${targetYear}`),
            ]);
            set({ lifeWheel, heatmap, isLoading: false, error: null });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to load yearly data";
            set({ isLoading: false, error: message });
        }
    },

    setLocalCategoryScore: (key: string, score: number) => {
        const current = get().lifeWheel;
        if (!current) return;

        const nextCategories = current.categories.map((cat) =>
            cat.key === key ? { ...cat, score } : cat
        );

        set({
            lifeWheel: {
                ...current,
                categories: nextCategories,
                averageScore: computeAverage(nextCategories),
            },
        });
    },

    saveLifeWheel: async () => {
        const current = get().lifeWheel;
        if (!current) return;

        set({ isSaving: true, error: null });
        try {
            const updated = await api.put<LifeWheelDTO>(
                `/life-wheel?year=${get().year}`,
                { categories: current.categories }
            );
            set({ lifeWheel: updated, isSaving: false });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to save life wheel";
            set({ isSaving: false, error: message });
        }
    },
}));
