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
    const goalMet = pages >= goal;

    return (
        <BentoCard
            title="Reading"
            subtitle={`Goal ${goal} pages`}
            accent="emerald"
            icon={<BookOpen className="h-4 w-4 text-emerald-400" />}
            headerRight={
                <span
                    className={`rounded-lg border px-2 py-0.5 text-xs font-semibold tabular-nums ${
                        goalMet
                            ? "border-emerald-400/40 bg-emerald-400/20 text-emerald-200"
                            : "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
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
                            {pages}
                        </span>
                        <span className="text-xs font-medium text-zinc-400">
                            / {goal} pages
                        </span>
                    </div>

                    <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_12px_rgba(16,185,129,0.45)] transition-all duration-500 ease-out"
                            style={{ width: `${percentage}%` }}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                    <button
                        type="button"
                        onClick={() => onChange(Math.max(0, pages - 5))}
                        disabled={pages <= 0}
                        aria-label="Subtract 5 pages"
                        className="flex h-9 cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#111216] text-xs font-medium text-zinc-300 transition hover:border-white/20 hover:text-zinc-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Minus className="h-3 w-3" aria-hidden="true" />5
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(Math.min(2000, pages + 5))}
                        className="flex h-9 cursor-pointer items-center justify-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 active:scale-95"
                    >
                        <Plus className="h-3 w-3" aria-hidden="true" />5p
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(Math.min(2000, pages + 10))}
                        className="flex h-9 cursor-pointer items-center justify-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 active:scale-95"
                    >
                        <Plus className="h-3 w-3" aria-hidden="true" />10p
                    </button>
                </div>
            </div>
        </BentoCard>
    );
}
