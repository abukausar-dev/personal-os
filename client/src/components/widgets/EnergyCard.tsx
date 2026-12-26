"use client";

import { Zap } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";

interface EnergyCardProps {
    energy: number;
    onChange: (nextEnergy: number) => void;
}

const LEVELS = [
    { value: 1, label: "Low" },
    { value: 2, label: "Meh" },
    { value: 3, label: "Steady" },
    { value: 4, label: "High" },
    { value: 5, label: "Peak" },
] as const;

export function EnergyCard({ energy, onChange }: EnergyCardProps) {
    const activeLevel = LEVELS.find((l) => l.value === energy);

    return (
        <BentoCard
            title="Energy Check-In"
            subtitle={activeLevel ? `Feeling ${activeLevel.label}` : "Tap 1–5 to log"}
            accent="amber"
            icon={<Zap className="h-4 w-4 text-amber-400" />}
            headerRight={
                <span className="rounded-lg border border-white/10 bg-[#0b0c10] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-zinc-200">
                    {energy > 0 ? `${energy} / 5` : "—"}
                </span>
            }
        >
            <div className="flex h-40 flex-col justify-between">
                <div className="grid grid-cols-5 gap-2">
                    {LEVELS.map((item) => {
                        const selected = energy === item.value;
                        return (
                            <button
                                key={item.value}
                                type="button"
                                onClick={() => onChange(item.value)}
                                aria-pressed={selected}
                                className={`flex min-h-[76px] cursor-pointer flex-col items-center justify-center rounded-xl border transition-all duration-200 active:scale-95 ${
                                    selected
                                        ? "border-amber-400/70 bg-gradient-to-b from-amber-500/25 to-amber-500/10 text-amber-100 shadow-[0_0_24px_rgba(245,158,11,0.2)]"
                                        : "border-white/10 bg-[#0b0c10] text-zinc-400 hover:border-white/20 hover:bg-white/[0.04] hover:text-zinc-200"
                                }`}
                            >
                                <span className="text-lg font-bold tabular-nums">
                                    {item.value}
                                </span>
                                <span className="mt-0.5 text-[11px] font-medium opacity-85">
                                    {item.label}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0b0c10]/70 px-3.5 py-2 text-xs text-zinc-400">
                    <span>Daily signal</span>
                    <span className="font-medium text-zinc-200">
                        {activeLevel
                            ? `${activeLevel.label} energy logged`
                            : "Not checked in yet"}
                    </span>
                </div>
            </div>
        </BentoCard>
    );
}
