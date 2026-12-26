"use client";

import { useState, type FormEvent } from "react";
import {
    DndContext,
    DragOverlay,
    PointerSensor,
    useDraggable,
    useDroppable,
    useSensor,
    useSensors,
    type DragEndEvent,
    type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Check, GripVertical, Plus, Trash2, X } from "lucide-react";
import { getTodayDateString, shiftDateString } from "@/lib/date";
import type {
    TimeBlockCategory,
    TimeBlockColor,
    TimeBlockDTO,
} from "@/types";
import type { CreateBlockPayload } from "@/store/useWeekStore";

const HOURS = Array.from({ length: 16 }, (_, i) => i + 6); // 06:00 -> 21:00

const COLOR_STYLES: Record<TimeBlockColor, string> = {
    amber: "border-amber-500/40 bg-amber-500/15 text-amber-100",
    blue: "border-blue-500/40 bg-blue-500/15 text-blue-100",
    emerald: "border-emerald-500/40 bg-emerald-500/15 text-emerald-100",
    violet: "border-violet-500/40 bg-violet-500/15 text-violet-100",
    rose: "border-rose-500/40 bg-rose-500/15 text-rose-100",
};

const COLOR_DOTS: { color: TimeBlockColor; bg: string }[] = [
    { color: "amber", bg: "bg-amber-400" },
    { color: "blue", bg: "bg-blue-400" },
    { color: "emerald", bg: "bg-emerald-400" },
    { color: "violet", bg: "bg-violet-400" },
    { color: "rose", bg: "bg-rose-400" },
];

function formatHour(hour: number): string {
    return `${String(hour).padStart(2, "0")}:00`;
}

function formatDayHeader(dateStr: string): { weekday: string; dayNum: string } {
    const [y, m, d] = dateStr.split("-");
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    return {
        weekday: dt.toLocaleDateString("en-US", { weekday: "short" }),
        dayNum: String(dt.getDate()),
    };
}

interface DraggableBlockProps {
    block: TimeBlockDTO;
    onToggle: (block: TimeBlockDTO) => void;
    onDelete: (id: string) => void;
}

function DraggableBlock({ block, onToggle, onDelete }: DraggableBlockProps) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: block.id,
        data: { block },
    });

    const style = {
        transform: CSS.Translate.toString(transform),
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`group/block relative flex items-start justify-between gap-1.5 rounded-lg border px-2 py-1.5 text-xs transition ${
                COLOR_STYLES[block.color]
            } ${isDragging ? "opacity-30" : "opacity-100"} ${
                block.completed ? "opacity-55" : ""
            }`}
        >
            <div className="flex min-w-0 flex-1 items-start gap-1">
                <button
                    type="button"
                    {...listeners}
                    {...attributes}
                    aria-label="Drag block"
                    className="mt-0.5 shrink-0 cursor-grab text-white/50 hover:text-white active:cursor-grabbing"
                >
                    <GripVertical className="h-3.5 w-3.5" />
                </button>
                <div className="min-w-0 flex-1">
                    <p
                        className={`truncate font-medium leading-tight ${
                            block.completed ? "line-through" : ""
                        }`}
                    >
                        {block.title}
                    </p>
                    <p className="mt-0.5 text-[10px] opacity-70 tabular-nums">
                        {block.durationMinutes}m · {block.category}
                    </p>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover/block:opacity-100">
                <button
                    type="button"
                    onClick={() => onToggle(block)}
                    aria-label="Toggle completed"
                    className="rounded p-0.5 hover:bg-black/25"
                >
                    <Check className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onClick={() => onDelete(block.id)}
                    aria-label="Delete block"
                    className="rounded p-0.5 hover:bg-black/25 hover:text-rose-300"
                >
                    <Trash2 className="h-3 w-3" />
                </button>
            </div>
        </div>
    );
}

interface SlotCellProps {
    date: string;
    hour: number;
    blocks: TimeBlockDTO[];
    onQuickAdd: (date: string, startMinutes: number) => void;
    onToggle: (block: TimeBlockDTO) => void;
    onDelete: (id: string) => void;
}

function SlotCell({
    date,
    hour,
    blocks,
    onQuickAdd,
    onToggle,
    onDelete,
}: SlotCellProps) {
    const startMinutes = hour * 60;
    const droppableId = `${date}|${startMinutes}`;
    const { setNodeRef, isOver } = useDroppable({ id: droppableId });

    return (
        <div
            ref={setNodeRef}
            className={`group/slot relative min-h-[58px] border-b border-r border-white/[0.06] p-1 transition-colors ${
                isOver ? "bg-amber-500/15 ring-1 ring-inset ring-amber-400/50" : "hover:bg-white/[0.02]"
            }`}
        >
            <div className="space-y-1">
                {blocks.map((block) => (
                    <DraggableBlock
                        key={block.id}
                        block={block}
                        onToggle={onToggle}
                        onDelete={onDelete}
                    />
                ))}
            </div>
            <button
                type="button"
                onClick={() => onQuickAdd(date, startMinutes)}
                aria-label={`Add block on ${date} at ${formatHour(hour)}`}
                className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-md border border-white/10 bg-[#111216] text-zinc-500 opacity-0 transition hover:border-amber-500/40 hover:text-amber-300 group-hover/slot:opacity-100"
            >
                <Plus className="h-3 w-3" />
            </button>
        </div>
    );
}

interface WeeklyCalendarProps {
    weekStart: string;
    blocks: TimeBlockDTO[];
    onCreate: (payload: CreateBlockPayload) => Promise<void>;
    onMove: (blockId: string, date: string, startMinutes: number) => Promise<void>;
    onToggle: (block: TimeBlockDTO) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}

export function WeeklyCalendar({
    weekStart,
    blocks,
    onCreate,
    onMove,
    onToggle,
    onDelete,
}: WeeklyCalendarProps) {
    const [activeBlock, setActiveBlock] = useState<TimeBlockDTO | null>(null);
    const [draftSlot, setDraftSlot] = useState<{
        date: string;
        startMinutes: number;
    } | null>(null);
    const [title, setTitle] = useState("");
    const [durationMinutes, setDurationMinutes] = useState(60);
    const [color, setColor] = useState<TimeBlockColor>("amber");
    const [category, setCategory] = useState<TimeBlockCategory>("deep-work");

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
    );

    const days = Array.from({ length: 7 }, (_, i) => shiftDateString(weekStart, i));
    const todayStr = getTodayDateString();

    function handleDragStart(event: DragStartEvent) {
        const block = blocks.find((b) => b.id === String(event.active.id)) ?? null;
        setActiveBlock(block);
    }

    function handleDragEnd(event: DragEndEvent) {
        setActiveBlock(null);
        const { active, over } = event;
        if (!over) return;

        const [targetDate, startMinStr] = String(over.id).split("|");
        if (!targetDate || !startMinStr) return;

        void onMove(String(active.id), targetDate, Number(startMinStr));
    }

    async function handleCreateSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!draftSlot || !title.trim()) return;

        await onCreate({
            title: title.trim(),
            date: draftSlot.date,
            startMinutes: draftSlot.startMinutes,
            durationMinutes,
            category,
            color,
        });

        setTitle("");
        setDraftSlot(null);
    }

    return (
        <>
            <DndContext
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#111216]">
                    <div className="min-w-[820px]">
                        {/* Day Header Row */}
                        <div className="grid grid-cols-[68px_repeat(7,minmax(0,1fr))] border-b border-white/10 bg-[#0b0c10]/70">
                            <div className="border-r border-white/10 p-3 text-center text-[11px] font-medium text-zinc-500">
                                Time
                            </div>
                            {days.map((date) => {
                                const { weekday, dayNum } = formatDayHeader(date);
                                const isToday = date === todayStr;
                                return (
                                    <div
                                        key={date}
                                        className={`border-r border-white/[0.06] px-2 py-3 text-center last:border-r-0 ${
                                            isToday ? "bg-amber-500/10" : ""
                                        }`}
                                    >
                                        <p
                                            className={`text-[11px] font-medium uppercase tracking-wider ${
                                                isToday ? "text-amber-400" : "text-zinc-500"
                                            }`}
                                        >
                                            {weekday}
                                        </p>
                                        <p
                                            className={`mt-0.5 text-sm font-semibold tabular-nums ${
                                                isToday ? "text-amber-200" : "text-zinc-200"
                                            }`}
                                        >
                                            {dayNum}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Hourly Rows */}
                        {HOURS.map((hour) => (
                            <div
                                key={hour}
                                className="grid grid-cols-[68px_repeat(7,minmax(0,1fr))]"
                            >
                                <div className="border-b border-r border-white/10 px-2 py-2 text-right text-[11px] tabular-nums text-zinc-500">
                                    {formatHour(hour)}
                                </div>
                                {days.map((date) => {
                                    const slotBlocks = blocks.filter(
                                        (b) =>
                                            b.date === date &&
                                            Math.floor(b.startMinutes / 60) === hour
                                    );
                                    return (
                                        <SlotCell
                                            key={`${date}-${hour}`}
                                            date={date}
                                            hour={hour}
                                            blocks={slotBlocks}
                                            onQuickAdd={(d, startMin) =>
                                                setDraftSlot({ date: d, startMinutes: startMin })
                                            }
                                            onToggle={(b) => void onToggle(b)}
                                            onDelete={(id) => void onDelete(id)}
                                        />
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>

                <DragOverlay>
                    {activeBlock && (
                        <div
                            className={`rounded-lg border px-2.5 py-2 text-xs shadow-2xl ${
                                COLOR_STYLES[activeBlock.color]
                            }`}
                        >
                            <p className="font-medium">{activeBlock.title}</p>
                            <p className="text-[10px] opacity-75">
                                {activeBlock.durationMinutes}m · {activeBlock.category}
                            </p>
                        </div>
                    )}
                </DragOverlay>
            </DndContext>

            {/* Quick-Create Time Block Modal */}
            {draftSlot && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#111216] p-6 shadow-2xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-zinc-100">
                                    New Time Block
                                </h3>
                                <p className="text-xs text-zinc-500">
                                    {draftSlot.date} · {formatHour(Math.floor(draftSlot.startMinutes / 60))}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDraftSlot(null)}
                                className="rounded-lg p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateSubmit} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    required
                                    autoFocus
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Deep work session..."
                                    className="w-full rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500/50"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs text-zinc-400">
                                        Duration
                                    </label>
                                    <select
                                        value={durationMinutes}
                                        onChange={(e) => setDurationMinutes(Number(e.target.value))}
                                        className="w-full rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2 text-xs text-zinc-100 outline-none"
                                    >
                                        <option value={30}>30 min</option>
                                        <option value={60}>60 min</option>
                                        <option value={90}>90 min</option>
                                        <option value={120}>2 hours</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs text-zinc-400">
                                        Category
                                    </label>
                                    <select
                                        value={category}
                                        onChange={(e) =>
                                            setCategory(e.target.value as TimeBlockCategory)
                                        }
                                        className="w-full rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2 text-xs text-zinc-100 outline-none"
                                    >
                                        <option value="deep-work">Deep Work</option>
                                        <option value="meeting">Meeting</option>
                                        <option value="health">Health</option>
                                        <option value="personal">Personal</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-400">
                                    Accent Color
                                </label>
                                <div className="flex items-center gap-2">
                                    {COLOR_DOTS.map((item) => (
                                        <button
                                            key={item.color}
                                            type="button"
                                            onClick={() => setColor(item.color)}
                                            aria-label={item.color}
                                            className={`h-7 w-7 rounded-full ${item.bg} transition ${
                                                color === item.color
                                                    ? "ring-2 ring-white ring-offset-2 ring-offset-[#111216]"
                                                    : "opacity-50 hover:opacity-80"
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400"
                            >
                                Schedule Block
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
