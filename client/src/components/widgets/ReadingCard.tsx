"use client";

import { BookOpen, Minus, Plus } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";

interface ReadingCardProps {
    pages: number;
    goal: number;
    onChange: (nextPages: number) => void;
}

export function ReadingCard({ pages, goal, onChange }: ReadingCardProps) {
    const percentage = Math.min(100, Math.round((pages / Math.max(1, goal)) * 100));

    return (
        <BentoCard
            title="Reading"
            subtitle={`Goal ${goal} pages`}
            icon={<BookOpen className="h-4 w-4 text-emerald-400" />}
            headerRight={
                <span className="text-xs font-medium tabular-nums text-emerald-300">
                    {percentage}%
                </span>
            }
        >
            <div className="flex h-36 flex-col justify-between">
                <div>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-semibold tracking-tight tabular-nums text-zinc-50">
                            {pages}
                        </span>
                        <span className="text-xs text-zinc-400">/ {goal} pages</span>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500 ease-out"
                            style={{ width: `${percentage}%` }}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                    <button
                        type="button"
                        onClick={() => onChange(Math.max(0, pages - 5))}
                        disabled={pages <= 0}
                        className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#0b0c10] py-2 text-xs text-zinc-400 transition hover:border-white/20 hover:text-zinc-100 active:scale-95 disabled:opacity-40"
                    >
                        <Minus className="h-3 w-3" />5
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(Math.min(2000, pages + 5))}
                        className="flex items-center justify-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25 active:scale-95"
                    >
                        <Plus className="h-3 w-3" />5p
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(Math.min(2000, pages + 10))}
                        className="flex items-center justify-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25 active:scale-95"
                    >
                        <Plus className="h-3 w-3" />10p
                    </button>
                </div>
            </div>
        </BentoCard>
    );
}
