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
            icon={<ListTodo className="h-4 w-4 text-zinc-300" />}
            headerRight={
                <span className="text-xs tabular-nums text-zinc-400">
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
                        className="flex-1 rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-white/25"
                    />
                    <button
                        type="submit"
                        aria-label="Add to The List"
                        className="flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-3 text-zinc-200 transition hover:bg-white/10 active:scale-95"
                    >
                        <Plus className="h-4 w-4" />
                    </button>
                </form>

                <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
                    {tasks.length === 0 ? (
                        <li className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-zinc-500">
                            Inbox zero. Capture quick to-dos anytime.
                        </li>
                    ) : (
                        tasks.map((task) => (
                            <li
                                key={task.id}
                                className="group/item flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2.5 transition hover:border-white/15"
                            >
                                <button
                                    type="button"
                                    onClick={() => onToggle(task)}
                                    className="flex flex-1 items-center gap-2.5 text-left"
                                >
                                    <span
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                                            task.completed
                                                ? "border-emerald-400 bg-emerald-500 text-zinc-950"
                                                : "border-white/20 bg-transparent text-transparent"
                                        }`}
                                    >
                                        <Check className="h-3.5 w-3.5 stroke-[3]" />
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
                                            className="inline-flex items-center gap-0.5 rounded-md border border-blue-500/25 bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-medium text-blue-300 opacity-0 transition hover:bg-blue-500/20 group-hover/item:opacity-100"
                                        >
                                            Today
                                            <ArrowUpRight className="h-3 w-3" />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => onDelete(task)}
                                        aria-label={`Delete ${task.title}`}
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
