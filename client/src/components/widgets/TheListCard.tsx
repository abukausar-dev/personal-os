"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, ListTodo, Plus, Trash2 } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";
import type { TaskDTO } from "@/types";

interface TheListCardProps {
    tasks: TaskDTO[];
    onAdd: (title: string) => void;
    onToggle: (task: TaskDTO) => void;
    onMoveToToday: (task: TaskDTO) => void;
    onDelete: (task: TaskDTO) => void;
}

export function TheListCard({
    tasks,
    onAdd,
    onToggle,
    onMoveToToday,
    onDelete,
}: TheListCardProps) {
    const [title, setTitle] = useState("");

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!title.trim()) return;
        onAdd(title);
        setTitle("");
    }

    return (
        <BentoCard
            title="The List"
            subtitle="Quick to-dos & backlog"
            icon={<ListTodo className="h-4 w-4 text-zinc-200" />}
            headerRight={
                <span className="rounded-lg border border-white/10 bg-[#0b0c10] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-zinc-300">
                    {tasks.filter((t) => !t.completed).length} open
                </span>
            }
        >
            <div className="flex flex-col gap-3">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Capture a quick to-do..."
                        maxLength={200}
                        aria-label="New to-do item"
                        className="h-10 flex-1 rounded-xl border border-white/10 bg-[#0b0c10] px-3.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-white/30"
                    />
                    <button
                        type="submit"
                        aria-label="Add to The List"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-zinc-100 transition hover:bg-white/12 active:scale-95"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                </form>

                <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
                    {tasks.length === 0 ? (
                        <li className="rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-zinc-400">
                            Inbox zero. Capture quick to-dos anytime.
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
                                                ? "border-emerald-400 bg-emerald-500 text-zinc-950"
                                                : "border-white/20 bg-transparent text-transparent"
                                        }`}
                                    >
                                        <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                                    </span>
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

                                <div className="flex items-center gap-1.5">
                                    {!task.completed && (
                                        <button
                                            type="button"
                                            onClick={() => onMoveToToday(task)}
                                            title="Move to Today's Plan"
                                            className="inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-lg border border-blue-500/30 bg-blue-500/15 px-2 text-[11px] font-medium text-blue-200 transition hover:bg-blue-500/25 sm:opacity-0 sm:group-hover/item:opacity-100"
                                        >
                                            Today
                                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => onDelete(task)}
                                        aria-label={`Delete ${task.title}`}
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
