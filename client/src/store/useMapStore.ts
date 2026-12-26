"use client";

import { create } from "zustand";
import { api, ApiError } from "@/lib/api";
import type {
    MindMapDTO,
    MindMapEdgeDTO,
    MindMapListItemDTO,
    MindMapNodeDTO,
} from "@/types";

interface SaveMapPayload {
    title?: string;
    nodes: MindMapNodeDTO[];
    edges: MindMapEdgeDTO[];
    viewport?: { x: number; y: number; zoom: number };
}

interface MapState {
    maps: MindMapListItemDTO[];
    activeMap: MindMapDTO | null;
    isLoading: boolean;
    isSaving: boolean;
    error: string | null;
    fetchMaps: () => Promise<void>;
    selectMap: (mapId: string) => Promise<void>;
    createMap: (title: string) => Promise<void>;
    saveActiveMap: (payload: SaveMapPayload) => Promise<void>;
    deleteMap: (mapId: string) => Promise<void>;
}

export const useMapStore = create<MapState>((set, get) => ({
    maps: [],
    activeMap: null,
    isLoading: false,
    isSaving: false,
    error: null,

    fetchMaps: async () => {
        set({ isLoading: true, error: null });
        try {
            const maps = await api.get<MindMapListItemDTO[]>("/mind-maps");
            set({ maps });

            const first = maps[0];
            if (first) {
                const full = await api.get<MindMapDTO>(`/mind-maps/${first.id}`);
                set({ activeMap: full, isLoading: false });
            } else {
                set({ activeMap: null, isLoading: false });
            }
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to load mind maps";
            set({ isLoading: false, error: message });
        }
    },

    selectMap: async (mapId: string) => {
        set({ isLoading: true, error: null });
        try {
            const full = await api.get<MindMapDTO>(`/mind-maps/${mapId}`);
            set({ activeMap: full, isLoading: false });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to open mind map";
            set({ isLoading: false, error: message });
        }
    },

    createMap: async (title: string) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        set({ isLoading: true, error: null });
        try {
            const created = await api.post<MindMapDTO>("/mind-maps", {
                title: trimmed,
            });
            const listItem: MindMapListItemDTO = {
                id: created.id,
                title: created.title,
                nodeCount: created.nodes.length,
                edgeCount: created.edges.length,
                createdAt: created.createdAt,
                updatedAt: created.updatedAt,
            };
            set({
                maps: [listItem, ...get().maps],
                activeMap: created,
                isLoading: false,
            });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to create mind map";
            set({ isLoading: false, error: message });
        }
    },

    saveActiveMap: async (payload: SaveMapPayload) => {
        const current = get().activeMap;
        if (!current) return;

        set({ isSaving: true, error: null });
        try {
            const updated = await api.put<MindMapDTO>(
                `/mind-maps/${current.id}`,
                payload
            );
            set({
                activeMap: updated,
                maps: get().maps.map((m) =>
                    m.id === updated.id
                        ? {
                              ...m,
                              title: updated.title,
                              nodeCount: updated.nodes.length,
                              edgeCount: updated.edges.length,
                              updatedAt: updated.updatedAt,
                          }
                        : m
                ),
                isSaving: false,
            });
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to save mind map";
            set({ isSaving: false, error: message });
        }
    },

    deleteMap: async (mapId: string) => {
        try {
            await api.delete<null>(`/mind-maps/${mapId}`);
            const remaining = get().maps.filter((m) => m.id !== mapId);
            set({ maps: remaining });

            if (get().activeMap?.id === mapId) {
                const next = remaining[0];
                if (next) {
                    await get().selectMap(next.id);
                } else {
                    await get().fetchMaps();
                }
            }
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Failed to delete mind map";
            set({ error: message });
        }
    },
}));
