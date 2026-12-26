"use client";

import { useRef } from "react";
import { Compass } from "lucide-react";
import {
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    ResponsiveContainer,
    Tooltip,
} from "recharts";
import { BentoCard } from "@/components/ui/BentoCard";
import type { LifeWheelDTO } from "@/types";

interface LifeWheelCardProps {
    wheel: LifeWheelDTO | null;
    isSaving: boolean;
    onScoreChange: (key: string, score: number) => void;
    onCommitSave: () => void;
}

export function LifeWheelCard({
    wheel,
    isSaving,
    onScoreChange,
    onCommitSave,
}: LifeWheelCardProps) {
    const saveTimerRef = useRef<number | null>(null);

    function handleSliderChange(key: string, score: number) {
        onScoreChange(key, score);
        if (saveTimerRef.current !== null) {
            window.clearTimeout(saveTimerRef.current);
        }
        saveTimerRef.current = window.setTimeout(() => {
            onCommitSave();
        }, 450);
    }

    const categories = wheel?.categories ?? [];

    return (
        <BentoCard
            title="Life Wheel"
            subtitle="Rate each dimension 1–10 to shape your year"
            icon={<Compass className="h-4 w-4 text-amber-400" />}
            headerRight={
                <div className="flex items-center gap-2">
                    {isSaving && (
                        <span className="text-[11px] text-zinc-500">Saving...</span>
                    )}
                    <span className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-amber-300">
                        Avg {wheel?.averageScore ?? 0}/10
                    </span>
                </div>
            }
        >
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                {/* Radar Chart */}
                <div className="h-80 w-full lg:col-span-7">
                    {categories.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart
                                cx="50%"
                                cy="50%"
                                outerRadius="74%"
                                data={categories}
                            >
                                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                <PolarAngleAxis
                                    dataKey="label"
                                    tick={{ fill: "#a1a1aa", fontSize: 12 }}
                                />
                                <PolarRadiusAxis
                                    angle={90}
                                    domain={[0, 10]}
                                    tick={{ fill: "#52525b", fontSize: 10 }}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "#0b0c10",
                                        border: "1px solid rgba(255,255,255,0.12)",
                                        borderRadius: "10px",
                                        fontSize: "12px",
                                        color: "#f4f4f5",
                                    }}
                                    formatter={(value) => [`${String(value)} / 10`, "Rating"]}
                                />
                                <Radar
                                    name="Life Wheel"
                                    dataKey="score"
                                    stroke="#f59e0b"
                                    strokeWidth={2}
                                    fill="#f59e0b"
                                    fillOpacity={0.28}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                            Loading Life Wheel...
                        </div>
                    )}
                </div>

                {/* Rating Sliders */}
                <div className="space-y-3 lg:col-span-5">
                    {categories.map((cat) => (
                        <div
                            key={cat.key}
                            className="rounded-xl border border-white/10 bg-[#0b0c10] px-3.5 py-2.5"
                        >
                            <div className="mb-1.5 flex items-center justify-between text-xs">
                                <span className="font-medium text-zinc-200">
                                    {cat.label}
                                </span>
                                <span className="font-semibold tabular-nums text-amber-300">
                                    {cat.score}/10
                                </span>
                            </div>
                            <input
                                type="range"
                                min={1}
                                max={10}
                                step={1}
                                value={cat.score}
                                onChange={(e) =>
                                    handleSliderChange(cat.key, Number(e.target.value))
                                }
                                aria-label={`${cat.label} rating`}
                                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-amber-400"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </BentoCard>
    );
}
