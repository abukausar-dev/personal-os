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
    { value: 3, label: "Okay" },
    { value: 4, label: "Good" },
    { value: 5, label: "Peak" },
] as const;

export function EnergyCard({ energy, onChange }: EnergyCardProps) {
    const activeLevel = LEVELS.find((l) => l.value === energy);

    return (
        <BentoCard
            title="Energy Check-In"
            subtitle={activeLevel ? `Feeling ${activeLevel.label}` : "Tap 1–5 to log"}
            icon={<Zap className="h-4 w-4 text-amber-400" />}
            headerRight={
                <span className="text-xs font-semibold tabular-nums text-zinc-300">
                    {energy > 0 ? `${energy}/5` : "—"}
                </span>
            }
        >
            <div className="grid grid-cols-5 gap-2">
                {LEVELS.map((item) => {
                    const selected = energy === item.value;
                    return (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => onChange(item.value)}
                            className={`flex flex-col items-center justify-center rounded-xl border py-3 transition-all active:scale-95 ${
                                selected
                                    ? "border-amber-400/60 bg-amber-500/20 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.18)]"
                                    : "border-white/10 bg-[#0b0c10] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                            }`}
                        >
                            <span className="text-base font-semibold tabular-nums">
                                {item.value}
                            </span>
                            <span className="mt-0.5 text-[10px] opacity-80">
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </BentoCard>
    );
}
