"use client";

import { useState, type FormEvent } from "react";
import { Check, Flame, Plus, Repeat, Trash2 } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";
import type { HabitDTO, HabitSummaryDTO } from "@/types";

interface HabitsCardProps {
    habits: HabitDTO[];
    summary: HabitSummaryDTO | null;
    onAdd: (title: string) => void;
    onToggle: (habitId: string) => void;
    onDelete: (habitId: string) => void;
}

export function HabitsCard({
    habits,
    summary,
    onAdd,
    onToggle,
    onDelete,
}: HabitsCardProps) {
    const [title, setTitle] = useState("");

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!title.trim()) return;
        onAdd(title);
        setTitle("");
    }

    return (
        <BentoCard
            title="Habits"
            subtitle="Daily non-negotiables"
            accent="amber"
            icon={<Repeat className="h-4 w-4 text-amber-400" />}
            headerRight={
                <span className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-amber-300">
                    {summary?.completedToday ?? 0}/{summary?.totalActive ?? habits.length}{" "}
                    today
                </span>
            }
        >
            <div className="flex flex-col gap-3">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Add a daily habit..."
                        maxLength={100}
                        aria-label="New habit title"
                        className="h-10 flex-1 rounded-xl border border-white/10 bg-[#0b0c10] px-3.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-amber-500/50"
                    />
                    <button
                        type="submit"
                        aria-label="Add habit"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/15 text-amber-300 transition hover:bg-amber-500/25 active:scale-95"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                </form>

                <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
                    {habits.length === 0 ? (
                        <li className="rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-400">
                            No habits yet. Add your first daily ritual above.
                        </li>
                    ) : (
                        habits.map((habit) => (
                            <li
                                key={habit.id}
                                className="group/item flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2 transition hover:border-white/20"
                            >
                                <button
                                    type="button"
                                    onClick={() => onToggle(habit.id)}
                                    className="flex flex-1 cursor-pointer items-center gap-3 text-left"
                                >
                                    <span
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200 ${
                                            habit.completedOnDate
                                                ? "border-amber-400 bg-amber-500 text-zinc-950 shadow-[0_0_10px_rgba(245,158,11,0.35)]"
                                                : "border-white/20 bg-transparent text-transparent"
                                        }`}
                                    >
                                        <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                                    </span>
                                    <span
                                        className={`text-sm transition ${
                                            habit.completedOnDate
                                                ? "text-zinc-500 line-through"
                                                : "text-zinc-100"
                                        }`}
                                    >
                                        {habit.title}
                                    </span>
                                </button>

                                <div className="flex items-center gap-2">
                                    {habit.currentStreak > 0 && (
                                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-amber-300">
                                            <Flame className="h-3 w-3" aria-hidden="true" />
                                            {habit.currentStreak}
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => onDelete(habit.id)}
                                        aria-label={`Delete ${habit.title}`}
                                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-400 sm:opacity-0 sm:group-hover/item:opacity-100"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                </div>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </BentoCard>
    );
}
