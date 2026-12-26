"use client";

import { create } from "zustand";
import { api, ApiError } from "@/lib/api";
import { getTodayDateString } from "@/lib/date";
import type {
    DailyLogDTO,
    DailyLogHistoryDTO,
    HabitDTO,
    HabitsListDTO,
    HabitSummaryDTO,
    TaskBucket,
    TaskDTO,
    TaskPriority,
    ToggleHabitDTO,
} from "@/types";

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
    habits: HabitDTO[];
    habitSummary: HabitSummaryDTO | null;
    todayTasks: TaskDTO[];
    listTasks: TaskDTO[];
    isLoading: boolean;
    isSaving: boolean;
    error: string | null;
    setSelectedDate: (date: string) => Promise<void>;
    fetchTodayData: (date?: string) => Promise<void>;
    patchDailyLog: (patch: DailyLogPatch) => Promise<void>;
    addHabit: (title: string) => Promise<void>;
    toggleHabit: (habitId: string) => Promise<void>;
    deleteHabit: (habitId: string) => Promise<void>;
    addTask: (input: {
        title: string;
        bucket: TaskBucket;
        timeLabel?: string;
        priority?: TaskPriority;
    }) => Promise<void>;
    toggleTask: (task: TaskDTO) => Promise<void>;
    moveTaskToToday: (task: TaskDTO) => Promise<void>;
    deleteTask: (task: TaskDTO) => Promise<void>;
}

export const useTodayStore = create<TodayState>((set, get) => ({
    selectedDate: getTodayDateString(),
    dailyLog: null,
    sleepHistory: null,
    habits: [],
    habitSummary: null,
    todayTasks: [],
    listTasks: [],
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
            const [dailyLog, sleepHistory, habitsRes, todayTasks, listTasks] =
                await Promise.all([
                    api.get<DailyLogDTO>(`/daily-log?date=${targetDate}`),
                    api.get<DailyLogHistoryDTO>(
                        `/daily-log/history?days=7&endDate=${targetDate}`
                    ),
                    api.get<HabitsListDTO>(`/habits?date=${targetDate}`),
                    api.get<TaskDTO[]>(`/tasks?bucket=today&date=${targetDate}`),
                    api.get<TaskDTO[]>("/tasks?bucket=list"),
                ]);

            set({
                dailyLog,
                sleepHistory,
                habits: habitsRes.habits,
                habitSummary: habitsRes.summary,
                todayTasks,
                listTasks,
                isLoading: false,
                error: null,
            });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to load today's data";
            set({ isLoading: false, error: message });
        }
    },

    patchDailyLog: async (patch: DailyLogPatch) => {
        const previousLog = get().dailyLog;
        const previousHistory = get().sleepHistory;
        const targetDate = get().selectedDate;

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

    addHabit: async (title: string) => {
        const trimmed = title.trim();
        if (!trimmed) return;

        try {
            const created = await api.post<HabitDTO>("/habits", {
                title: trimmed,
                color: "amber",
                icon: "flame",
            });
            const prevHabits = get().habits;
            const prevSummary = get().habitSummary;
            set({
                habits: [...prevHabits, created],
                habitSummary: prevSummary
                    ? { ...prevSummary, totalActive: prevSummary.totalActive + 1 }
                    : prevSummary,
                error: null,
            });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to add habit";
            set({ error: message });
        }
    },

    toggleHabit: async (habitId: string) => {
        const prevHabits = get().habits;
        const prevSummary = get().habitSummary;
        const targetDate = get().selectedDate;

        // Optimistic toggle
        const target = prevHabits.find((h) => h.id === habitId);
        if (target) {
            const nextDone = !target.completedOnDate;
            set({
                habits: prevHabits.map((h) =>
                    h.id === habitId ? { ...h, completedOnDate: nextDone } : h
                ),
                habitSummary: prevSummary
                    ? {
                          ...prevSummary,
                          completedToday: Math.max(
                              0,
                              prevSummary.completedToday + (nextDone ? 1 : -1)
                          ),
                      }
                    : prevSummary,
                error: null,
            });
        }

        try {
            const res = await api.post<ToggleHabitDTO>(`/habits/${habitId}/toggle`, {
                date: targetDate,
            });
            set({
                habits: get().habits.map((h) => (h.id === habitId ? res.habit : h)),
                habitSummary: res.summary,
            });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to toggle habit";
            set({ habits: prevHabits, habitSummary: prevSummary, error: message });
        }
    },

    deleteHabit: async (habitId: string) => {
        const prevHabits = get().habits;
        const prevSummary = get().habitSummary;
        const removed = prevHabits.find((h) => h.id === habitId);

        set({
            habits: prevHabits.filter((h) => h.id !== habitId),
            habitSummary: prevSummary
                ? {
                      ...prevSummary,
                      totalActive: Math.max(0, prevSummary.totalActive - 1),
                      completedToday: Math.max(
                          0,
                          prevSummary.completedToday - (removed?.completedOnDate ? 1 : 0)
                      ),
                  }
                : prevSummary,
        });

        try {
            await api.delete<null>(`/habits/${habitId}`);
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to delete habit";
            set({ habits: prevHabits, habitSummary: prevSummary, error: message });
        }
    },

    addTask: async ({ title, bucket, timeLabel, priority }) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        const targetDate = get().selectedDate;

        try {
            const created = await api.post<TaskDTO>("/tasks", {
                title: trimmed,
                bucket,
                ...(bucket === "today" ? { date: targetDate } : { date: null }),
                ...(timeLabel ? { timeLabel } : {}),
                ...(priority ? { priority } : {}),
            });

            if (bucket === "today") {
                set({ todayTasks: [...get().todayTasks, created], error: null });
            } else {
                set({ listTasks: [...get().listTasks, created], error: null });
            }
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to create task";
            set({ error: message });
        }
    },

    toggleTask: async (task: TaskDTO) => {
        const nextCompleted = !task.completed;
        const prevToday = get().todayTasks;
        const prevList = get().listTasks;

        if (task.bucket === "today") {
            set({
                todayTasks: prevToday.map((t) =>
                    t.id === task.id ? { ...t, completed: nextCompleted } : t
                ),
            });
        } else {
            set({
                listTasks: prevList.map((t) =>
                    t.id === task.id ? { ...t, completed: nextCompleted } : t
                ),
            });
        }

        try {
            const updated = await api.patch<TaskDTO>(`/tasks/${task.id}`, {
                completed: nextCompleted,
            });
            if (task.bucket === "today") {
                set({
                    todayTasks: get().todayTasks.map((t) =>
                        t.id === task.id ? updated : t
                    ),
                });
            } else {
                set({
                    listTasks: get().listTasks.map((t) =>
                        t.id === task.id ? updated : t
                    ),
                });
            }
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to update task";
            set({ todayTasks: prevToday, listTasks: prevList, error: message });
        }
    },

    moveTaskToToday: async (task: TaskDTO) => {
        const prevToday = get().todayTasks;
        const prevList = get().listTasks;
        const targetDate = get().selectedDate;

        const movedOptimistic: TaskDTO = {
            ...task,
            bucket: "today",
            date: targetDate,
        };

        set({
            listTasks: prevList.filter((t) => t.id !== task.id),
            todayTasks: [...prevToday, movedOptimistic],
        });

        try {
            const updated = await api.patch<TaskDTO>(`/tasks/${task.id}`, {
                bucket: "today",
                date: targetDate,
            });
            set({
                todayTasks: get().todayTasks.map((t) =>
                    t.id === task.id ? updated : t
                ),
            });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to move task";
            set({ todayTasks: prevToday, listTasks: prevList, error: message });
        }
    },

    deleteTask: async (task: TaskDTO) => {
        const prevToday = get().todayTasks;
        const prevList = get().listTasks;

        if (task.bucket === "today") {
            set({ todayTasks: prevToday.filter((t) => t.id !== task.id) });
        } else {
            set({ listTasks: prevList.filter((t) => t.id !== task.id) });
        }

        try {
            await api.delete<null>(`/tasks/${task.id}`);
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to delete task";
            set({ todayTasks: prevToday, listTasks: prevList, error: message });
        }
    },
}));
