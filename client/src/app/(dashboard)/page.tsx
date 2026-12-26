"use client";

import { useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { ClearHeadCard } from "@/components/widgets/ClearHeadCard";
import { EnergyCard } from "@/components/widgets/EnergyCard";
import { HabitsCard } from "@/components/widgets/HabitsCard";
import { MoveCard } from "@/components/widgets/MoveCard";
import { OneLineCard } from "@/components/widgets/OneLineCard";
import { ReadingCard } from "@/components/widgets/ReadingCard";
import { SleepCard } from "@/components/widgets/SleepCard";
import { StreaksCard } from "@/components/widgets/StreaksCard";
import { TheListCard } from "@/components/widgets/TheListCard";
import { TodayPlanCard } from "@/components/widgets/TodayPlanCard";
import { WaterCard } from "@/components/widgets/WaterCard";
import {
    formatDisplayDate,
    getTodayDateString,
    shiftDateString,
} from "@/lib/date";
import { useAuthStore } from "@/store/useAuthStore";
import { useTodayStore } from "@/store/useTodayStore";

export default function TodayPage() {
    const user = useAuthStore((state) => state.user);
    const {
        selectedDate,
        dailyLog,
        sleepHistory,
        habits,
        habitSummary,
        todayTasks,
        listTasks,
        isLoading,
        error,
        setSelectedDate,
        fetchTodayData,
        patchDailyLog,
        addHabit,
        toggleHabit,
        deleteHabit,
        addTask,
        toggleTask,
        moveTaskToToday,
        deleteTask,
    } = useTodayStore();

    useEffect(() => {
        void fetchTodayData();
    }, [fetchTodayData]);

    const goals = user?.dailyGoals ?? {
        waterCups: 8,
        sleepHours: 8,
        moveMinutes: 30,
        readingPages: 20,
    };

    const todayStr = getTodayDateString();
    const isToday = selectedDate === todayStr;

    const handleSaveBrainDump = useCallback(
        (brainDump: string) => {
            void patchDailyLog({ brainDump });
        },
        [patchDailyLog]
    );

    const handleSaveOneLine = useCallback(
        (oneLine: string) => {
            void patchDailyLog({ oneLine });
        },
        [patchDailyLog]
    );

    return (
        <div className="space-y-6">
            {/* Command Center Header */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#111216] p-5 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-amber-400" />
                        <p className="text-xs font-medium uppercase tracking-widest text-amber-400">
                            {isToday ? "Today" : selectedDate}
                        </p>
                    </div>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50">
                        {formatDisplayDate(selectedDate)}
                    </h1>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0b0c10] p-1">
                        <button
                            type="button"
                            onClick={() =>
                                void setSelectedDate(shiftDateString(selectedDate, -1))
                            }
                            aria-label="Previous day"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => void setSelectedDate(todayStr)}
                            disabled={isToday}
                            className="rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/5 disabled:text-amber-400"
                        >
                            Today
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                void setSelectedDate(shiftDateString(selectedDate, 1))
                            }
                            aria-label="Next day"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    <ProgressRing
                        percentage={dailyLog?.completionScore ?? 0}
                        size={64}
                        strokeWidth={5}
                        label="Daily completion score"
                    />
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                    {error}
                </div>
            )}

            {/* Complete 11-Widget Dark Bento Grid */}
            <div
                className={`grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 transition-opacity duration-200 ${
                    isLoading && !dailyLog ? "opacity-60" : "opacity-100"
                }`}
            >
                {/* Row 1: Water (1) + Sleep 7-night chart (2) + Move (1) */}
                <WaterCard
                    cups={dailyLog?.waterCups ?? 0}
                    goal={goals.waterCups}
                    onChange={(waterCups) => void patchDailyLog({ waterCups })}
                />

                <div className="md:col-span-1 lg:col-span-2">
                    <SleepCard
                        sleepHours={dailyLog?.sleepHours ?? 0}
                        goal={goals.sleepHours}
                        history={sleepHistory}
                        selectedDate={selectedDate}
                        onChange={(sleepHours) => void patchDailyLog({ sleepHours })}
                    />
                </div>

                <MoveCard
                    minutes={dailyLog?.moveMinutes ?? 0}
                    goal={goals.moveMinutes}
                    onChange={(moveMinutes) => void patchDailyLog({ moveMinutes })}
                />

                {/* Row 2: Reading (1) + Energy (2) + Streaks (1) */}
                <ReadingCard
                    pages={dailyLog?.readingPages ?? 0}
                    goal={goals.readingPages}
                    onChange={(readingPages) => void patchDailyLog({ readingPages })}
                />

                <div className="md:col-span-1 lg:col-span-2">
                    <EnergyCard
                        energy={dailyLog?.energy ?? 0}
                        onChange={(energy) => void patchDailyLog({ energy })}
                    />
                </div>

                <StreaksCard summary={habitSummary} />

                {/* Row 3: Today's Plan (2) + Habits (2) */}
                <div className="md:col-span-2 lg:col-span-2">
                    <TodayPlanCard
                        tasks={todayTasks}
                        onAdd={(title, timeLabel) =>
                            void addTask({ title, bucket: "today", timeLabel })
                        }
                        onToggle={(task) => void toggleTask(task)}
                        onDelete={(task) => void deleteTask(task)}
                    />
                </div>

                <div className="md:col-span-2 lg:col-span-2">
                    <HabitsCard
                        habits={habits}
                        summary={habitSummary}
                        onAdd={(title) => void addHabit(title)}
                        onToggle={(id) => void toggleHabit(id)}
                        onDelete={(id) => void deleteHabit(id)}
                    />
                </div>

                {/* Row 4: The List (2) + Clear Your Head (2) */}
                <div className="md:col-span-2 lg:col-span-2">
                    <TheListCard
                        tasks={listTasks}
                        onAdd={(title) => void addTask({ title, bucket: "list" })}
                        onToggle={(task) => void toggleTask(task)}
                        onMoveToToday={(task) => void moveTaskToToday(task)}
                        onDelete={(task) => void deleteTask(task)}
                    />
                </div>

                <div className="md:col-span-2 lg:col-span-2">
                    <ClearHeadCard
                        value={dailyLog?.brainDump ?? ""}
                        onSave={handleSaveBrainDump}
                    />
                </div>

                {/* Row 5: One Line a Day (Full Width) */}
                <div className="md:col-span-2 lg:col-span-4">
                    <OneLineCard
                        value={dailyLog?.oneLine ?? ""}
                        onSave={handleSaveOneLine}
                    />
                </div>
            </div>
        </div>
    );
}
