"use client";

import { Activity, Minus, Plus } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";

interface MoveCardProps {
    minutes: number;
    goal: number;
    onChange: (nextMinutes: number) => void;
}

export function MoveCard({ minutes, goal, onChange }: MoveCardProps) {
    const percentage = Math.min(100, Math.round((minutes / Math.max(1, goal)) * 100));

    return (
        <BentoCard
            title="Move"
            subtitle={`Goal ${goal} min`}
            icon={<Activity className="h-4 w-4 text-amber-400" />}
            headerRight={
                <span className="text-xs font-medium tabular-nums text-amber-300">
                    {percentage}%
                </span>
            }
        >
            <div className="flex h-36 flex-col justify-between">
                <div>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-semibold tracking-tight tabular-nums text-zinc-50">
                            {minutes}
                        </span>
                        <span className="text-xs text-zinc-400">min</span>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all duration-500 ease-out"
                            style={{ width: `${percentage}%` }}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                    <button
                        type="button"
                        onClick={() => onChange(Math.max(0, minutes - 5))}
                        disabled={minutes <= 0}
                        className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#0b0c10] py-2 text-xs text-zinc-400 transition hover:border-white/20 hover:text-zinc-100 active:scale-95 disabled:opacity-40"
                    >
                        <Minus className="h-3 w-3" />5
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(Math.min(1440, minutes + 10))}
                        className="flex items-center justify-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/15 py-2 text-xs font-medium text-amber-200 transition hover:bg-amber-500/25 active:scale-95"
                    >
                        <Plus className="h-3 w-3" />10m
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(Math.min(1440, minutes + 30))}
                        className="flex items-center justify-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/15 py-2 text-xs font-medium text-amber-200 transition hover:bg-amber-500/25 active:scale-95"
                    >
                        <Plus className="h-3 w-3" />30m
                    </button>
                </div>
            </div>
        </BentoCard>
    );
}
