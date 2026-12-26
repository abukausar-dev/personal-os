"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { WeeklyCalendar } from "@/components/widgets/WeeklyCalendar";
import { shiftDateString } from "@/lib/date";
import { getCurrentMondayString, useWeekStore } from "@/store/useWeekStore";

export default function WeekPage() {
    const {
        weekStart,
        blocks,
        isLoading,
        error,
        setWeekStart,
        shiftWeek,
        fetchWeekBlocks,
        createBlock,
        moveBlock,
        toggleBlock,
        deleteBlock,
    } = useWeekStore();

    useEffect(() => {
        void fetchWeekBlocks();
    }, [fetchWeekBlocks]);

    const weekEnd = shiftDateString(weekStart, 6);
    const totalHours =
        Math.round(
            (blocks.reduce((sum, b) => sum + b.durationMinutes, 0) / 60) * 10
        ) / 10;
    const completedCount = blocks.filter((b) => b.completed).length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-white/10 bg-[#111216]/95 p-6 shadow-[0_1px_0_0_rgba(255,255,255,0.05)_inset,0_16px_40px_-20px_rgba(0,0,0,0.8)] sm:flex-row sm:items-center">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent"
                />
                <div>
                    <p className="text-xs font-medium uppercase tracking-widest text-blue-400">
                        Time-Blocking Calendar
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50">
                        This Week
                    </h1>
                    <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                        {weekStart} — {weekEnd} · Drag blocks between days & hours
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2 text-xs text-zinc-300">
                        <Clock className="h-3.5 w-3.5 text-amber-400" />
                        <span className="tabular-nums font-medium">{totalHours}h</span>
                        <span className="text-zinc-500">
                            · {completedCount}/{blocks.length} done
                        </span>
                    </div>

                    <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0b0c10] p-1">
                        <button
                            type="button"
                            onClick={() => void shiftWeek(-1)}
                            aria-label="Previous week"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => void setWeekStart(getCurrentMondayString())}
                            className="rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/5"
                        >
                            Current
                        </button>
                        <button
                            type="button"
                            onClick={() => void shiftWeek(1)}
                            aria-label="Next week"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                    {error}
                </div>
            )}

            <div className={isLoading && blocks.length === 0 ? "opacity-60" : "opacity-100"}>
                <WeeklyCalendar
                    weekStart={weekStart}
                    blocks={blocks}
                    onCreate={createBlock}
                    onMove={moveBlock}
                    onToggle={toggleBlock}
                    onDelete={deleteBlock}
                />
            </div>
        </div>
    );
}
