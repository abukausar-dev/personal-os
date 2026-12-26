"use client";

import { Droplets, Minus, Plus } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";

interface WaterCardProps {
    cups: number;
    goal: number;
    onChange: (nextCups: number) => void;
}

export function WaterCard({ cups, goal, onChange }: WaterCardProps) {
    const percentage = Math.min(100, Math.round((cups / Math.max(1, goal)) * 100));

    return (
        <BentoCard
            title="Water"
            subtitle={`Goal ${goal} cups`}
            icon={<Droplets className="h-4 w-4 text-sky-400" />}
            headerRight={
                <span className="rounded-lg border border-sky-500/20 bg-sky-500/10 px-2 py-0.5 text-xs font-medium tabular-nums text-sky-300">
                    {percentage}%
                </span>
            }
            className="overflow-hidden"
        >
            <div className="relative flex h-36 flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#0b0c10] p-4">
                {/* Animated water fill background */}
                <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-500/30 via-blue-500/15 to-transparent transition-all duration-500 ease-out"
                    style={{ height: `${percentage}%` }}
                />

                <div className="relative z-10 flex items-baseline gap-1.5">
                    <span className="text-3xl font-semibold tracking-tight tabular-nums text-zinc-50">
                        {cups}
                    </span>
                    <span className="text-xs text-zinc-400">/ {goal} cups</span>
                </div>

                <div className="relative z-10 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onChange(Math.max(0, cups - 1))}
                        disabled={cups <= 0}
                        aria-label="Decrease water cups"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#111216]/90 text-zinc-300 transition hover:border-white/20 hover:text-zinc-100 active:scale-95 disabled:opacity-40"
                    >
                        <Minus className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(Math.min(50, cups + 1))}
                        aria-label="Increase water cups"
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/15 py-2 text-xs font-medium text-sky-200 transition hover:bg-sky-500/25 active:scale-[0.98]"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Add Cup
                    </button>
                </div>
            </div>
        </BentoCard>
    );
}
