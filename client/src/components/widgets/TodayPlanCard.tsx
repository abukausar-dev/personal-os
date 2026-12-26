"use client";

import { useState, type FormEvent } from "react";
import { CalendarClock, Check, Plus, Trash2 } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";
import type { TaskDTO } from "@/types";

interface TodayPlanCardProps {
    tasks: TaskDTO[];
    onAdd: (title: string, timeLabel: string) => void;
    onToggle: (task: TaskDTO) => void;
    onDelete: (task: TaskDTO) => void;
}

export function TodayPlanCard({
    tasks,
    onAdd,
    onToggle,
    onDelete,
}: TodayPlanCardProps) {
    const [title, setTitle] = useState("");
    const [timeLabel, setTimeLabel] = useState("");

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!title.trim()) return;
        onAdd(title, timeLabel.trim());
        setTitle("");
        setTimeLabel("");
    }

    const doneCount = tasks.filter((t) => t.completed).length;

    return (
        <BentoCard
            title="Today's Plan"
            subtitle="Time-blocked priorities"
            accent="blue"
            icon={<CalendarClock className="h-4 w-4 text-blue-400" />}
            headerRight={
                <span className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-blue-300">
                    {doneCount}/{tasks.length}
                </span>
            }
        >
            <div className="flex flex-col gap-3">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <input
                        type="text"
                        value={timeLabel}
                        onChange={(e) => setTimeLabel(e.target.value)}
                        placeholder="09:00"
                        maxLength={20}
                        aria-label="Task time label"
                        className="h-10 w-20 rounded-xl border border-white/10 bg-[#0b0c10] px-2.5 text-xs tabular-nums text-zinc-200 placeholder-zinc-500 outline-none transition focus:border-blue-500/50"
                    />
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Schedule a task for today..."
                        maxLength={200}
                        aria-label="New Today's Plan task"
                        className="h-10 flex-1 rounded-xl border border-white/10 bg-[#0b0c10] px-3.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-blue-500/50"
                    />
                    <button
                        type="submit"
                        aria-label="Add to Today's Plan"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-blue-500/35 bg-blue-500/15 text-blue-300 transition hover:bg-blue-500/25 active:scale-95"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                </form>

                <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
                    {tasks.length === 0 ? (
                        <li className="rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-400">
                            No blocks scheduled yet. Add your top focus items above.
                        </li>
                    ) : (
                        tasks.map((task) => (
                            <li
                                key={task.id}
                                className="group/item flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2 transition hover:border-white/20"
                            >
                                <button
                                    type="button"
                                    onClick={() => onToggle(task)}
                                    className="flex flex-1 cursor-pointer items-center gap-3 text-left"
                                >
                                    <span
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200 ${
                                            task.completed
                                                ? "border-blue-400 bg-blue-500 text-zinc-950 shadow-[0_0_10px_rgba(59,130,246,0.35)]"
                                                : "border-white/20 bg-transparent text-transparent"
                                        }`}
                                    >
                                        <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                                    </span>
                                    {task.timeLabel && (
                                        <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-blue-300">
                                            {task.timeLabel}
                                        </span>
                                    )}
                                    <span
                                        className={`text-sm transition ${
                                            task.completed
                                                ? "text-zinc-500 line-through"
                                                : "text-zinc-100"
                                        }`}
                                    >
                                        {task.title}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => onDelete(task)}
                                    aria-label={`Delete ${task.title}`}
                                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-400 sm:opacity-0 sm:group-hover/item:opacity-100"
                                >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </BentoCard>
    );
}
