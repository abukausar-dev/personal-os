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
            icon={<Repeat className="h-4 w-4 text-amber-400" />}
            headerRight={
                <span className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium tabular-nums text-amber-300">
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
                        className="flex-1 rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-amber-500/40"
                    />
                    <button
                        type="submit"
                        aria-label="Add habit"
                        className="flex items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 px-3 text-amber-300 transition hover:bg-amber-500/25 active:scale-95"
                    >
                        <Plus className="h-4 w-4" />
                    </button>
                </form>

                <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
                    {habits.length === 0 ? (
                        <li className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-zinc-500">
                            No habits yet. Add your first daily ritual above.
                        </li>
                    ) : (
                        habits.map((habit) => (
                            <li
                                key={habit.id}
                                className="group/item flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2.5 transition hover:border-white/15"
                            >
                                <button
                                    type="button"
                                    onClick={() => onToggle(habit.id)}
                                    className="flex flex-1 items-center gap-2.5 text-left"
                                >
                                    <span
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                                            habit.completedOnDate
                                                ? "border-amber-400 bg-amber-500 text-zinc-950"
                                                : "border-white/20 bg-transparent text-transparent"
                                        }`}
                                    >
                                        <Check className="h-3.5 w-3.5 stroke-[3]" />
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
                                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-amber-300">
                                            <Flame className="h-3 w-3" />
                                            {habit.currentStreak}
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => onDelete(habit.id)}
                                        aria-label={`Delete ${habit.title}`}
                                        className="text-zinc-600 opacity-0 transition hover:text-rose-400 group-hover/item:opacity-100"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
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
