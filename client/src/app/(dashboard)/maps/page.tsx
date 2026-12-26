"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Network, Plus, Trash2 } from "lucide-react";
import { MindMapCanvas } from "@/components/widgets/MindMapCanvas";
import { useMapStore } from "@/store/useMapStore";

export default function MapsPage() {
    const {
        maps,
        activeMap,
        isLoading,
        isSaving,
        error,
        fetchMaps,
        selectMap,
        createMap,
        saveActiveMap,
        deleteMap,
    } = useMapStore();

    const [newTitle, setNewTitle] = useState("");

    useEffect(() => {
        void fetchMaps();
    }, [fetchMaps]);

    async function handleCreateMap(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!newTitle.trim()) return;
        await createMap(newTitle);
        setNewTitle("");
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-white/10 bg-[#111216]/95 p-6 shadow-[0_1px_0_0_rgba(255,255,255,0.05)_inset,0_16px_40px_-20px_rgba(0,0,0,0.8)] lg:flex-row lg:items-center">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent"
                />
                <div>
                    <p className="text-xs font-medium uppercase tracking-widest text-blue-400">
                        Visual Thinking
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50">
                        Mind Maps
                    </h1>
                    <p className="mt-0.5 text-xs text-zinc-400">
                        Pan, zoom, click any node to edit or branch sub-goals, and save to MongoDB
                    </p>
                </div>

                <form onSubmit={handleCreateMap} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="New map title..."
                        maxLength={120}
                        className="w-44 rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-blue-500/40 sm:w-56"
                    />
                    <button
                        type="submit"
                        className="flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/15 px-3 py-2 text-xs font-medium text-blue-200 transition hover:bg-blue-500/25"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        New Map
                    </button>
                </form>
            </div>

            {/* Map Switcher Pills */}
            {maps.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    {maps.map((m) => {
                        const isActive = activeMap?.id === m.id;
                        return (
                            <div
                                key={m.id}
                                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition ${
                                    isActive
                                        ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                                        : "border-white/10 bg-[#111216] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => void selectMap(m.id)}
                                    className="flex items-center gap-1.5 font-medium"
                                >
                                    <Network className="h-3.5 w-3.5" />
                                    {m.title}
                                    <span className="text-[10px] opacity-70 tabular-nums">
                                        ({m.nodeCount})
                                    </span>
                                </button>
                                {maps.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => void deleteMap(m.id)}
                                        aria-label={`Delete ${m.title}`}
                                        className="ml-1 text-zinc-500 hover:text-rose-400"
                                    >
                                        <Trash2 className="h-3 w-3" />
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                    {error}
                </div>
            )}

            {activeMap ? (
                <MindMapCanvas
                    map={activeMap}
                    isSaving={isSaving}
                    onSave={saveActiveMap}
                />
            ) : (
                <div className="flex h-[500px] items-center justify-center rounded-2xl border border-white/10 bg-[#111216] text-xs text-zinc-500">
                    {isLoading ? "Loading your 2027 FOCUS mind map..." : "No mind map selected"}
                </div>
            )}
        </div>
    );
}
