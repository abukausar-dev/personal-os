"use client";

import { useCallback, useEffect, useState } from "react";
import {
    addEdge,
    Background,
    Controls,
    Handle,
    MiniMap,
    Position,
    ReactFlow,
    type Connection,
    type Edge,
    type Node,
    type NodeProps,
    type NodeTypes,
    type OnEdgesChange,
    type OnNodesChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { CheckCircle2, Plus, Save, Trash2, X } from "lucide-react";
import type {
    MindMapAccent,
    MindMapDTO,
    MindMapEdgeDTO,
    MindMapNodeDTO,
} from "@/types";

interface FocusNodeData extends Record<string, unknown> {
    label: string;
    notes: string;
    accent: MindMapAccent;
    completed: boolean;
}

type FocusFlowNode = Node<FocusNodeData, "focusNode">;

const ACCENT_STYLES: Record<
    MindMapAccent,
    { border: string; badge: string; dot: string }
> = {
    amber: {
        border: "border-amber-500/50 bg-[#111216] shadow-[0_0_24px_rgba(245,158,11,0.14)]",
        badge: "text-amber-300",
        dot: "bg-amber-400",
    },
    blue: {
        border: "border-blue-500/50 bg-[#111216] shadow-[0_0_24px_rgba(59,130,246,0.14)]",
        badge: "text-blue-300",
        dot: "bg-blue-400",
    },
    emerald: {
        border: "border-emerald-500/50 bg-[#111216] shadow-[0_0_24px_rgba(16,185,129,0.14)]",
        badge: "text-emerald-300",
        dot: "bg-emerald-400",
    },
    violet: {
        border: "border-violet-500/50 bg-[#111216] shadow-[0_0_24px_rgba(139,92,246,0.14)]",
        badge: "text-violet-300",
        dot: "bg-violet-400",
    },
    rose: {
        border: "border-rose-500/50 bg-[#111216] shadow-[0_0_24px_rgba(244,63,94,0.14)]",
        badge: "text-rose-300",
        dot: "bg-rose-400",
    },
};

const ACCENT_OPTIONS: MindMapAccent[] = [
    "amber",
    "blue",
    "emerald",
    "violet",
    "rose",
];

function FocusNode({ data, selected }: NodeProps<FocusFlowNode>) {
    const style = ACCENT_STYLES[data.accent ?? "amber"];

    return (
        <div
            className={`min-w-[160px] max-w-[240px] rounded-2xl border px-4 py-3 transition ${
                style.border
            } ${selected ? "ring-2 ring-white/70" : ""}`}
        >
            <Handle
                type="target"
                position={Position.Left}
                className="!h-2.5 !w-2.5 !border-2 !border-[#0b0c10] !bg-zinc-400"
            />
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
                    <p
                        className={`text-xs font-semibold tracking-wide ${
                            data.completed
                                ? "text-zinc-500 line-through"
                                : "text-zinc-100"
                        }`}
                    >
                        {data.label}
                    </p>
                </div>
                {data.completed && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                )}
            </div>
            {data.notes && (
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-zinc-400">
                    {data.notes}
                </p>
            )}
            <Handle
                type="source"
                position={Position.Right}
                className="!h-2.5 !w-2.5 !border-2 !border-[#0b0c10] !bg-zinc-400"
            />
        </div>
    );
}

const nodeTypes: NodeTypes = {
    focusNode: FocusNode,
};

function dtoToFlowNodes(nodes: MindMapNodeDTO[]): FocusFlowNode[] {
    return nodes.map((n) => ({
        id: n.id,
        type: "focusNode",
        position: { x: n.position.x, y: n.position.y },
        data: {
            label: n.data.label,
            notes: n.data.notes,
            accent: n.data.accent,
            completed: n.data.completed,
        },
    }));
}

function dtoToFlowEdges(edges: MindMapEdgeDTO[]): Edge[] {
    return edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        animated: e.animated,
        style: { stroke: "rgba(255,255,255,0.25)", strokeWidth: 1.5 },
    }));
}

function flowToDtoNodes(nodes: FocusFlowNode[]): MindMapNodeDTO[] {
    return nodes.map((n) => ({
        id: n.id,
        type: "focusNode",
        position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
        data: {
            label: n.data.label,
            notes: n.data.notes,
            accent: n.data.accent,
            completed: n.data.completed,
        },
    }));
}

function flowToDtoEdges(edges: Edge[]): MindMapEdgeDTO[] {
    return edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        animated: Boolean(e.animated),
    }));
}

interface MindMapCanvasProps {
    map: MindMapDTO;
    isSaving: boolean;
    onSave: (payload: {
        nodes: MindMapNodeDTO[];
        edges: MindMapEdgeDTO[];
    }) => Promise<void>;
}

export function MindMapCanvas({ map, isSaving, onSave }: MindMapCanvasProps) {
    const [nodes, setNodes] = useState<FocusFlowNode[]>(() =>
        dtoToFlowNodes(map.nodes)
    );
    const [edges, setEdges] = useState<Edge[]>(() => dtoToFlowEdges(map.edges));
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [hasUnsaved, setHasUnsaved] = useState(false);

    useEffect(() => {
        setNodes(dtoToFlowNodes(map.nodes));
        setEdges(dtoToFlowEdges(map.edges));
        setSelectedNodeId(null);
        setHasUnsaved(false);
    }, [map.id, map.nodes, map.edges]);

    const onNodesChange: OnNodesChange<FocusFlowNode> = useCallback((changes) => {
        setNodes((nds) => changes.applyTo(nds));
    }, []);

    const onEdgesChange: OnEdgesChange<Edge> = useCallback((changes) => {
        setEdges((eds) => changes.applyTo(eds));
    }, []);

    const onConnect = useCallback((connection: Connection) => {
        setEdges((eds) =>
            addEdge(
                {
                    ...connection,
                    animated: true,
                    style: { stroke: "rgba(255,255,255,0.28)", strokeWidth: 1.5 },
                },
                eds
            )
        );
        setHasUnsaved(true);
    }, []);

    const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

    function updateSelectedNodeData(partial: Partial<FocusNodeData>) {
        if (!selectedNodeId) return;
        setNodes((prev) =>
            prev.map((n) =>
                n.id === selectedNodeId
                    ? { ...n, data: { ...n.data, ...partial } }
                    : n
            )
        );
        setHasUnsaved(true);
    }

    function handleAddChildNode() {
        const parent = selectedNode ?? nodes[0];
        const newId = `node-${Date.now()}`;
        const baseX = parent ? parent.position.x + 260 : 0;
        const baseY = parent
            ? parent.position.y + (Math.random() * 140 - 70)
            : 0;
        const accent: MindMapAccent = parent?.data.accent ?? "amber";

        const newNode: FocusFlowNode = {
            id: newId,
            type: "focusNode",
            position: { x: Math.round(baseX), y: Math.round(baseY) },
            data: {
                label: "New Sub-Goal",
                notes: "",
                accent,
                completed: false,
            },
        };

        setNodes((prev) => [...prev, newNode]);
        if (parent) {
            const newEdge: Edge = {
                id: `e-${parent.id}-${newId}`,
                source: parent.id,
                target: newId,
                animated: false,
                style: { stroke: "rgba(255,255,255,0.25)", strokeWidth: 1.5 },
            };
            setEdges((prev) => [...prev, newEdge]);
        }
        setSelectedNodeId(newId);
        setHasUnsaved(true);
    }

    function handleDeleteSelectedNode() {
        if (!selectedNodeId || nodes.length <= 1) return;
        setNodes((prev) => prev.filter((n) => n.id !== selectedNodeId));
        setEdges((prev) =>
            prev.filter(
                (e) => e.source !== selectedNodeId && e.target !== selectedNodeId
            )
        );
        setSelectedNodeId(null);
        setHasUnsaved(true);
    }

    async function handleSave() {
        await onSave({
            nodes: flowToDtoNodes(nodes),
            edges: flowToDtoEdges(edges),
        });
        setHasUnsaved(false);
    }

    return (
        <div className="relative h-[640px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b0c10]">
            {/* Floating Action Bar */}
            <div className="absolute left-4 top-4 z-20 flex items-center gap-2">
                <button
                    type="button"
                    onClick={handleAddChildNode}
                    className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#111216]/95 px-3 py-2 text-xs font-medium text-zinc-100 shadow-lg backdrop-blur transition hover:border-amber-500/40 hover:text-amber-300"
                >
                    <Plus className="h-3.5 w-3.5" />
                    {selectedNode ? "Add Sub-Node" : "Add Node"}
                </button>

                <button
                    type="button"
                    onClick={() => void handleSave()}
                    disabled={isSaving || !hasUnsaved}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold shadow-lg transition ${
                        hasUnsaved
                            ? "bg-amber-500 text-zinc-950 hover:bg-amber-400"
                            : "border border-white/10 bg-[#111216]/90 text-zinc-500"
                    }`}
                >
                    <Save className="h-3.5 w-3.5" />
                    {isSaving ? "Saving..." : hasUnsaved ? "Save Map" : "Saved"}
                </button>
            </div>

            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeDragStop={() => setHasUnsaved(true)}
                onDelete={() => setHasUnsaved(true)}
                onNodeClick={(_evt, node) => setSelectedNodeId(node.id)}
                onPaneClick={() => setSelectedNodeId(null)}
                fitView
                className="dark"
                proOptions={{ hideAttribution: true }}
            >
                <Background color="rgba(255,255,255,0.06)" gap={24} />
                <Controls className="!border-white/10 !bg-[#111216]" />
                <MiniMap
                    nodeColor="#f59e0b"
                    maskColor="rgba(11,12,16,0.75)"
                    className="!rounded-xl !border !border-white/10 !bg-[#111216]"
                />
            </ReactFlow>

            {/* Selected Node Inspector */}
            {selectedNode && (
                <aside className="absolute right-4 top-4 z-20 w-72 rounded-2xl border border-white/10 bg-[#111216]/95 p-4 shadow-2xl backdrop-blur">
                    <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            Node Details
                        </h3>
                        <button
                            type="button"
                            onClick={() => setSelectedNodeId(null)}
                            className="rounded-lg p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    <div className="space-y-3">
                        <div>
                            <label className="mb-1 block text-[11px] text-zinc-400">
                                Label
                            </label>
                            <input
                                type="text"
                                value={selectedNode.data.label}
                                onChange={(e) =>
                                    updateSelectedNodeData({ label: e.target.value })
                                }
                                maxLength={120}
                                className="w-full rounded-xl border border-white/10 bg-[#0b0c10] px-3 py-2 text-xs text-zinc-100 outline-none focus:border-amber-500/50"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-[11px] text-zinc-400">
                                Notes
                            </label>
                            <textarea
                                rows={3}
                                value={selectedNode.data.notes}
                                onChange={(e) =>
                                    updateSelectedNodeData({ notes: e.target.value })
                                }
                                maxLength={1000}
                                placeholder="Add sub-goal details..."
                                className="w-full resize-none rounded-xl border border-white/10 bg-[#0b0c10] p-2.5 text-xs text-zinc-200 placeholder-zinc-600 outline-none focus:border-amber-500/50"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-[11px] text-zinc-400">
                                Accent
                            </label>
                            <div className="flex items-center gap-2">
                                {ACCENT_OPTIONS.map((acc) => (
                                    <button
                                        key={acc}
                                        type="button"
                                        onClick={() =>
                                            updateSelectedNodeData({ accent: acc })
                                        }
                                        aria-label={acc}
                                        className={`h-6 w-6 rounded-full ${ACCENT_STYLES[acc].dot} transition ${
                                            selectedNode.data.accent === acc
                                                ? "ring-2 ring-white ring-offset-2 ring-offset-[#111216]"
                                                : "opacity-50 hover:opacity-80"
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>

                        <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-zinc-300">
                            <input
                                type="checkbox"
                                checked={selectedNode.data.completed}
                                onChange={(e) =>
                                    updateSelectedNodeData({
                                        completed: e.target.checked,
                                    })
                                }
                                className="accent-emerald-400"
                            />
                            Mark goal completed
                        </label>

                        {nodes.length > 1 && (
                            <button
                                type="button"
                                onClick={handleDeleteSelectedNode}
                                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete Node
                            </button>
                        )}
                    </div>
                </aside>
            )}
        </div>
    );
}
