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
    const goalMet = cups >= goal;

    return (
        <BentoCard
            title="Water"
            subtitle={`Goal ${goal} cups`}
            accent="sky"
            icon={<Droplets className="h-4 w-4 text-sky-400" />}
            headerRight={
                <span
                    className={`rounded-lg border px-2 py-0.5 text-xs font-semibold tabular-nums transition ${
                        goalMet
                            ? "border-sky-400/40 bg-sky-400/20 text-sky-200"
                            : "border-sky-500/20 bg-sky-500/10 text-sky-300"
                    }`}
                >
                    {percentage}%
                </span>
            }
        >
            <div className="relative flex h-40 flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#0b0c10] p-4 shadow-inner">
                {/* Multi-layer animated liquid fill */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-500/35 via-blue-500/18 to-sky-400/5 transition-all duration-500 ease-out"
                    style={{ height: `${percentage}%` }}
                >
                    {percentage > 0 && (
                        <div className="h-px w-full bg-gradient-to-r from-sky-300/20 via-sky-300/80 to-sky-300/20 shadow-[0_0_12px_rgba(56,189,248,0.65)]" />
                    )}
                </div>

                <div className="relative z-10 flex items-baseline gap-1.5">
                    <span className="text-4xl font-bold tracking-tight tabular-nums text-zinc-50">
                        {cups}
                    </span>
                    <span className="text-xs font-medium text-zinc-400">
                        / {goal} cups
                    </span>
                </div>

                <div className="relative z-10 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onChange(Math.max(0, cups - 1))}
                        disabled={cups <= 0}
                        aria-label="Decrease water cups"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#111216]/90 text-zinc-300 transition hover:border-white/20 hover:text-zinc-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(Math.min(50, cups + 1))}
                        aria-label="Increase water cups"
                        className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/20 text-xs font-semibold text-sky-100 shadow-[0_0_20px_rgba(56,189,248,0.12)] transition hover:bg-sky-500/30 active:scale-[0.98]"
                    >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add Cup
                    </button>
                </div>
            </div>
        </BentoCard>
    );
}
