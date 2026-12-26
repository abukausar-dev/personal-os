"use client";

import { useEffect } from "react";
import { LifeWheelCard } from "@/components/widgets/LifeWheelCard";
import { YearlyHeatmapCard } from "@/components/widgets/YearlyHeatmapCard";
import { useYearStore } from "@/store/useYearStore";

const YEARS = [2026, 2027] as const;

export default function Year2027Page() {
    const {
        year,
        lifeWheel,
        heatmap,
        isLoading,
        isSaving,
        error,
        setYear,
        fetchYearData,
        setLocalCategoryScore,
        saveLifeWheel,
    } = useYearStore();

    useEffect(() => {
        void fetchYearData();
    }, [fetchYearData]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-white/10 bg-[#111216]/95 p-6 shadow-[0_1px_0_0_rgba(255,255,255,0.05)_inset,0_16px_40px_-20px_rgba(0,0,0,0.8)] sm:flex-row sm:items-center">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent"
                />
                <div>
                    <p className="text-xs font-medium uppercase tracking-widest text-amber-400">
                        Macro Vision
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50">
                        {year} Overview
                    </h1>
                    <p className="mt-0.5 text-xs text-zinc-400">
                        Balance your 8 life pillars and track daily momentum across the year
                    </p>
                </div>

                <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0b0c10] p-1">
                    {YEARS.map((y) => (
                        <button
                            key={y}
                            type="button"
                            onClick={() => void setYear(y)}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium tabular-nums transition ${
                                year === y
                                    ? "bg-amber-500/20 text-amber-300"
                                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                            }`}
                        >
                            {y}
                        </button>
                    ))}
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                    {error}
                </div>
            )}

            <div
                className={`space-y-6 transition-opacity ${
                    isLoading && !lifeWheel ? "opacity-60" : "opacity-100"
                }`}
            >
                <LifeWheelCard
                    wheel={lifeWheel}
                    isSaving={isSaving}
                    onScoreChange={setLocalCategoryScore}
                    onCommitSave={() => void saveLifeWheel()}
                />

                <YearlyHeatmapCard year={year} heatmap={heatmap} />
            </div>
        </div>
    );
}
