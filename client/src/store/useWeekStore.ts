"use client";

import { create } from "zustand";
import { api, ApiError } from "@/lib/api";
import { shiftDateString } from "@/lib/date";
import type {
    TimeBlockCategory,
    TimeBlockColor,
    TimeBlockDTO,
    WeekTimeBlocksDTO,
} from "@/types";

export function getCurrentMondayString(): string {
    const now = new Date();
    const day = now.getDay(); // 0 = Sun, 1 = Mon...
    const diff = day === 0 ? -6 : 1 - day;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
    const y = monday.getFullYear();
    const m = String(monday.getMonth() + 1).padStart(2, "0");
    const d = String(monday.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export interface CreateBlockPayload {
    title: string;
    date: string;
    startMinutes: number;
    durationMinutes: number;
    category: TimeBlockCategory;
    color: TimeBlockColor;
}

interface WeekState {
    weekStart: string;
    blocks: TimeBlockDTO[];
    isLoading: boolean;
    error: string | null;
    setWeekStart: (weekStart: string) => Promise<void>;
    shiftWeek: (weeksDelta: number) => Promise<void>;
    fetchWeekBlocks: (weekStart?: string) => Promise<void>;
    createBlock: (payload: CreateBlockPayload) => Promise<void>;
    moveBlock: (blockId: string, date: string, startMinutes: number) => Promise<void>;
    toggleBlock: (block: TimeBlockDTO) => Promise<void>;
    deleteBlock: (blockId: string) => Promise<void>;
}

export const useWeekStore = create<WeekState>((set, get) => ({
    weekStart: getCurrentMondayString(),
    blocks: [],
    isLoading: false,
    error: null,

    setWeekStart: async (weekStart: string) => {
        set({ weekStart });
        await get().fetchWeekBlocks(weekStart);
    },

    shiftWeek: async (weeksDelta: number) => {
        const nextStart = shiftDateString(get().weekStart, weeksDelta * 7);
        await get().setWeekStart(nextStart);
    },

    fetchWeekBlocks: async (weekStart?: string) => {
        const targetStart = weekStart ?? get().weekStart;
        set({ isLoading: true, error: null });
        try {
            const res = await api.get<WeekTimeBlocksDTO>(
                `/time-blocks?weekStart=${targetStart}`
            );
            set({ blocks: res.blocks, isLoading: false, error: null });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to load weekly blocks";
            set({ isLoading: false, error: message });
        }
    },

    createBlock: async (payload: CreateBlockPayload) => {
        try {
            const created = await api.post<TimeBlockDTO>("/time-blocks", payload);
            set({ blocks: [...get().blocks, created], error: null });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to create time block";
            set({ error: message });
        }
    },

    moveBlock: async (blockId: string, date: string, startMinutes: number) => {
        const prev = get().blocks;
        const target = prev.find((b) => b.id === blockId);
        if (!target) return;
        if (target.date === date && target.startMinutes === startMinutes) return;

        // Optimistic move
        set({
            blocks: prev.map((b) =>
                b.id === blockId ? { ...b, date, startMinutes } : b
            ),
            error: null,
        });

        try {
            const updated = await api.patch<TimeBlockDTO>(`/time-blocks/${blockId}`, {
                date,
                startMinutes,
            });
            set({
                blocks: get().blocks.map((b) => (b.id === blockId ? updated : b)),
            });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to move time block";
            set({ blocks: prev, error: message });
        }
    },

    toggleBlock: async (block: TimeBlockDTO) => {
        const prev = get().blocks;
        const nextCompleted = !block.completed;

        set({
            blocks: prev.map((b) =>
                b.id === block.id ? { ...b, completed: nextCompleted } : b
            ),
        });

        try {
            const updated = await api.patch<TimeBlockDTO>(`/time-blocks/${block.id}`, {
                completed: nextCompleted,
            });
            set({
                blocks: get().blocks.map((b) => (b.id === block.id ? updated : b)),
            });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to update block";
            set({ blocks: prev, error: message });
        }
    },

    deleteBlock: async (blockId: string) => {
        const prev = get().blocks;
        set({ blocks: prev.filter((b) => b.id !== blockId) });

        try {
            await api.delete<null>(`/time-blocks/${blockId}`);
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to delete block";
            set({ blocks: prev, error: message });
        }
    },
}));
