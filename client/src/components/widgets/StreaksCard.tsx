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
            icon={<Flame className="h-4 w-4 text-amber-400" />}
            headerRight={
                <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0b0c10] px-2 py-0.5 text-[11px] text-zinc-400">
                    <Trophy className="h-3 w-3 text-amber-400" />
                    Best {longest}d
                </span>
            }
        >
            <div className="flex h-36 flex-col justify-between rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-[#0b0c10] to-[#0b0c10] p-4">
                <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold tracking-tight tabular-nums text-amber-300">
                        {active}
                    </span>
                    <span className="text-xs font-medium text-zinc-400">
                        {active === 1 ? "day active" : "days active"}
                    </span>
                </div>
                <p className="text-xs text-zinc-400">
                    {active > 0
                        ? "Keep checking off at least one habit daily to extend your streak."
                        : "Check off a habit today to ignite your streak."}
                </p>
            </div>
        </BentoCard>
    );
}
