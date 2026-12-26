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
    const goalMet = minutes >= goal;

    return (
        <BentoCard
            title="Move"
            subtitle={`Goal ${goal} min`}
            accent="amber"
            icon={<Activity className="h-4 w-4 text-amber-400" />}
            headerRight={
                <span
                    className={`rounded-lg border px-2 py-0.5 text-xs font-semibold tabular-nums ${
                        goalMet
                            ? "border-amber-400/40 bg-amber-400/20 text-amber-200"
                            : "border-amber-500/20 bg-amber-500/10 text-amber-300"
                    }`}
                >
                    {percentage}%
                </span>
            }
        >
            <div className="flex h-40 flex-col justify-between rounded-xl border border-white/[0.06] bg-[#0b0c10]/70 p-4">
                <div>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-4xl font-bold tracking-tight tabular-nums text-zinc-50">
                            {minutes}
                        </span>
                        <span className="text-xs font-medium text-zinc-400">
                            / {goal} min
                        </span>
                    </div>

                    <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-orange-400 shadow-[0_0_12px_rgba(245,158,11,0.45)] transition-all duration-500 ease-out"
                            style={{ width: `${percentage}%` }}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                    <button
                        type="button"
                        onClick={() => onChange(Math.max(0, minutes - 5))}
                        disabled={minutes <= 0}
                        aria-label="Subtract 5 minutes"
                        className="flex h-9 cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#111216] text-xs font-medium text-zinc-300 transition hover:border-white/20 hover:text-zinc-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Minus className="h-3 w-3" aria-hidden="true" />5
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(Math.min(1440, minutes + 10))}
                        className="flex h-9 cursor-pointer items-center justify-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/15 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 active:scale-95"
                    >
                        <Plus className="h-3 w-3" aria-hidden="true" />10m
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(Math.min(1440, minutes + 30))}
                        className="flex h-9 cursor-pointer items-center justify-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/15 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 active:scale-95"
                    >
                        <Plus className="h-3 w-3" aria-hidden="true" />30m
                    </button>
                </div>
            </div>
        </BentoCard>
    );
}
