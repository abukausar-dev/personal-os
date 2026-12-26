"use client";

import { create } from "zustand";
import { api, ApiError } from "@/lib/api";
import { getTodayDateString } from "@/lib/date";
import type { DailyLogDTO, DailyLogHistoryDTO } from "@/types";

export type DailyLogPatch = Partial<
    Pick<
        DailyLogDTO,
        | "waterCups"
        | "sleepHours"
        | "moveMinutes"
        | "readingPages"
        | "energy"
        | "oneLine"
        | "brainDump"
    >
>;

interface TodayState {
    selectedDate: string;
    dailyLog: DailyLogDTO | null;
    sleepHistory: DailyLogHistoryDTO | null;
    isLoading: boolean;
    isSaving: boolean;
    error: string | null;
    setSelectedDate: (date: string) => Promise<void>;
    fetchTodayData: (date?: string) => Promise<void>;
    patchDailyLog: (patch: DailyLogPatch) => Promise<void>;
}

export const useTodayStore = create<TodayState>((set, get) => ({
    selectedDate: getTodayDateString(),
    dailyLog: null,
    sleepHistory: null,
    isLoading: false,
    isSaving: false,
    error: null,

    setSelectedDate: async (date: string) => {
        set({ selectedDate: date });
        await get().fetchTodayData(date);
    },

    fetchTodayData: async (date?: string) => {
        const targetDate = date ?? get().selectedDate;
        set({ isLoading: true, error: null });

        try {
            const [dailyLog, sleepHistory] = await Promise.all([
                api.get<DailyLogDTO>(`/daily-log?date=${targetDate}`),
                api.get<DailyLogHistoryDTO>(
                    `/daily-log/history?days=7&endDate=${targetDate}`
                ),
            ]);
            set({ dailyLog, sleepHistory, isLoading: false, error: null });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to load today's log";
            set({ isLoading: false, error: message });
        }
    },

    patchDailyLog: async (patch: DailyLogPatch) => {
        const previousLog = get().dailyLog;
        const previousHistory = get().sleepHistory;
        const targetDate = get().selectedDate;

        // Optimistic update
        if (previousLog) {
            const optimisticLog: DailyLogDTO = {
                ...previousLog,
                ...patch,
            };

            let optimisticHistory = previousHistory;
            if (patch.sleepHours !== undefined && previousHistory) {
                const updatedEntries = previousHistory.entries.map((entry) =>
                    entry.date === targetDate
                        ? { ...entry, sleepHours: patch.sleepHours ?? entry.sleepHours }
                        : entry
                );
                const logged = updatedEntries.filter((e) => e.sleepHours > 0);
                const avg =
                    logged.length > 0
                        ? Math.round(
                              (logged.reduce((s, e) => s + e.sleepHours, 0) /
                                  logged.length) *
                                  10
                          ) / 10
                        : 0;

                optimisticHistory = {
                    ...previousHistory,
                    entries: updatedEntries,
                    averageSleepHours: avg,
                };
            }

            set({
                dailyLog: optimisticLog,
                sleepHistory: optimisticHistory,
                isSaving: true,
                error: null,
            });
        } else {
            set({ isSaving: true, error: null });
        }

        try {
            const updated = await api.patch<DailyLogDTO>(
                `/daily-log?date=${targetDate}`,
                patch
            );
            set({ dailyLog: updated, isSaving: false });

            if (patch.sleepHours !== undefined) {
                const freshHistory = await api.get<DailyLogHistoryDTO>(
                    `/daily-log/history?days=7&endDate=${targetDate}`
                );
                set({ sleepHistory: freshHistory });
            }
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to save changes";
            set({
                dailyLog: previousLog,
                sleepHistory: previousHistory,
                isSaving: false,
                error: message,
            });
        }
    },
}));
