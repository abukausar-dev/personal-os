"use client";

import { Moon, Minus, Plus } from "lucide-react";
import {
    Bar,
    BarChart,
    Cell,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
} from "recharts";
import { BentoCard } from "@/components/ui/BentoCard";
import type { DailyLogHistoryDTO } from "@/types";

interface SleepCardProps {
    sleepHours: number;
    goal: number;
    history: DailyLogHistoryDTO | null;
    selectedDate: string;
    onChange: (nextHours: number) => void;
}

function shortDayLabel(dateStr: string): string {
    const [y, m, d] = dateStr.split("-");
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    return dt.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2);
}

export function SleepCard({
    sleepHours,
    goal,
    history,
    selectedDate,
    onChange,
}: SleepCardProps) {
    const chartData = (history?.entries ?? []).map((entry) => ({
        date: entry.date,
        day: shortDayLabel(entry.date),
        hours: entry.sleepHours,
        isSelected: entry.date === selectedDate,
    }));

    return (
        <BentoCard
            title="Sleep"
            subtitle={`7-night avg ${history?.averageSleepHours ?? 0}h · target ${goal}h`}
            accent="blue"
            icon={<Moon className="h-4 w-4 text-blue-400" />}
            headerRight={
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            onChange(Math.max(0, Math.round((sleepHours - 0.5) * 10) / 10))
                        }
                        aria-label="Decrease sleep hours"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#0b0c10] text-zinc-300 transition hover:border-white/20 hover:text-zinc-100 active:scale-95"
                    >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-[3.4rem] text-center text-sm font-bold tabular-nums text-zinc-100">
                        {sleepHours}h
                    </span>
                    <button
                        type="button"
                        onClick={() =>
                            onChange(Math.min(24, Math.round((sleepHours + 0.5) * 10) / 10))
                        }
                        aria-label="Increase sleep hours"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-blue-500/35 bg-blue-500/15 text-blue-200 transition hover:bg-blue-500/25 active:scale-95"
                    >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                </div>
            }
        >
            <div className="h-40 w-full rounded-xl border border-white/[0.06] bg-[#0b0c10]/70 px-2 pt-2">
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            margin={{ top: 10, right: 8, left: 8, bottom: 2 }}
                        >
                            <XAxis
                                dataKey="day"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: "#a1a1aa", fontSize: 11 }}
                            />
                            <ReferenceLine
                                y={goal}
                                stroke="rgba(59,130,246,0.35)"
                                strokeDasharray="3 3"
                            />
                            <Tooltip
                                cursor={{ fill: "rgba(255,255,255,0.04)", radius: 6 }}
                                contentStyle={{
                                    backgroundColor: "#0b0c10",
                                    border: "1px solid rgba(255,255,255,0.14)",
                                    borderRadius: "12px",
                                    fontSize: "12px",
                                    color: "#f4f4f5",
                                }}
                                formatter={(value) => [`${String(value)} hrs`, "Sleep"]}
                            />
                            <Bar dataKey="hours" radius={[7, 7, 4, 4]} maxBarSize={28}>
                                {chartData.map((entry) => (
                                    <Cell
                                        key={entry.date}
                                        fill={
                                            entry.isSelected
                                                ? "#3b82f6"
                                                : entry.hours >= goal
                                                  ? "rgba(59, 130, 246, 0.55)"
                                                  : "rgba(255, 255, 255, 0.14)"
                                        }
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                        Log sleep hours to see your 7-night trend
                    </div>
                )}
            </div>
        </BentoCard>
    );
}
