"use client";

import { Flame, Trophy } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";
import type { HabitSummaryDTO } from "@/types";

interface StreaksCardProps {
    summary: HabitSummaryDTO | null;
}

export function StreaksCard({ summary }: StreaksCardProps) {
    const active = summary?.activeStreak ?? 0;
    const longest = summary?.longestStreak ?? 0;

    return (
        <BentoCard
            title="Streaks"
            subtitle="Daily consistency"
            accent="amber"
            icon={<Flame className="h-4 w-4 text-amber-400" />}
            headerRight={
                <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0b0c10] px-2 py-0.5 text-xs font-medium text-zinc-300">
                    <Trophy className="h-3 w-3 text-amber-400" aria-hidden="true" />
                    {longest}d
                </span>
            }
        >
            <div className="relative flex h-40 flex-col justify-between overflow-hidden rounded-xl border border-amber-500/25 bg-gradient-to-br from-amber-500/15 via-[#0b0c10] to-[#0b0c10] p-4">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-500/20 blur-2xl"
                />
                <div className="relative z-10 flex items-baseline gap-2">
                    <span className="text-5xl font-bold tracking-tight tabular-nums text-amber-300 drop-shadow-[0_0_16px_rgba(245,158,11,0.35)]">
                        {active}
                    </span>
                    <span className="text-xs font-medium text-zinc-300">
                        {active === 1 ? "day active" : "days active"}
                    </span>
                </div>
                <p className="relative z-10 text-xs leading-relaxed text-zinc-400">
                    {active > 0
                        ? "Momentum locked in. Complete at least one habit daily to keep it burning."
                        : "Check off a habit today to ignite your streak."}
                </p>
            </div>
        </BentoCard>
    );
}
