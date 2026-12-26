"use client";

import { Calendar } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";
import type { HeatmapLevel, YearlyHeatmapDTO } from "@/types";

interface YearlyHeatmapCardProps {
    year: number;
    heatmap: YearlyHeatmapDTO | null;
}

const LEVEL_CLASSES: Record<HeatmapLevel, string> = {
    0: "bg-white/[0.04] border-white/[0.05]",
    1: "bg-amber-500/20 border-amber-500/20",
    2: "bg-amber-500/45 border-amber-500/35",
    3: "bg-amber-400/75 border-amber-400/60",
    4: "bg-amber-400 border-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.35)]",
};

const MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
] as const;

interface CalendarDay {
    date: string;
    score: number;
    level: HeatmapLevel;
    inYear: boolean;
}

function buildYearGrid(year: number, heatmap: YearlyHeatmapDTO | null): CalendarDay[][] {
    const map = new Map(
        (heatmap?.entries ?? []).map((entry) => [entry.date, entry])
    );

    const jan1 = new Date(Date.UTC(year, 0, 1));
    const dec31 = new Date(Date.UTC(year, 11, 31));

    // Align start to Sunday of week 1
    const start = new Date(jan1);
    start.setUTCDate(jan1.getUTCDate() - jan1.getUTCDay());

    const weeks: CalendarDay[][] = [];
    const cursor = new Date(start);

    while (cursor <= dec31 || cursor.getUTCDay() !== 0) {
        const week: CalendarDay[] = [];
        for (let d = 0; d < 7; d += 1) {
            const iso = cursor.toISOString().slice(0, 10);
            const inYear = cursor.getUTCFullYear() === year;
            const found = map.get(iso);
            week.push({
                date: iso,
                score: found?.score ?? 0,
                level: found?.level ?? 0,
                inYear,
            });
            cursor.setUTCDate(cursor.getUTCDate() + 1);
        }
        weeks.push(week);
        if (weeks.length >= 54) break;
    }

    return weeks;
}

export function YearlyHeatmapCard({ year, heatmap }: YearlyHeatmapCardProps) {
    const weeks = buildYearGrid(year, heatmap);
    const activeDays = (heatmap?.entries ?? []).filter((e) => e.score > 0).length;

    return (
        <BentoCard
            title={`${year} Consistency Heatmap`}
            subtitle={`${activeDays} logged ${activeDays === 1 ? "day" : "days"} in ${year}`}
            icon={<Calendar className="h-4 w-4 text-amber-400" />}
            headerRight={
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                    <span>Less</span>
                    {([0, 1, 2, 3, 4] as const).map((lvl) => (
                        <span
                            key={lvl}
                            className={`h-3 w-3 rounded-[3px] border ${LEVEL_CLASSES[lvl]}`}
                        />
                    ))}
                    <span>More</span>
                </div>
            }
        >
            <div className="overflow-x-auto pb-2">
                <div className="inline-block min-w-full">
                    <div className="mb-2 grid grid-cols-12 text-[10px] font-medium text-zinc-500">
                        {MONTHS.map((m) => (
                            <span key={m}>{m}</span>
                        ))}
                    </div>

                    <div className="flex gap-1">
                        {weeks.map((week, wIdx) => (
                            <div key={wIdx} className="flex flex-col gap-1">
                                {week.map((day) => (
                                    <div
                                        key={day.date}
                                        title={
                                            day.inYear
                                                ? `${day.date} · ${day.score}% completion`
                                                : ""
                                        }
                                        className={`h-3 w-3 rounded-[3px] border transition-transform hover:scale-125 ${
                                            day.inYear
                                                ? LEVEL_CLASSES[day.level]
                                                : "border-transparent bg-transparent"
                                        }`}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </BentoCard>
    );
}
