"use client";

import { useEffect, useState } from "react";
import { Brain } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";

interface ClearHeadCardProps {
    value: string;
    onSave: (nextValue: string) => void;
}

export function ClearHeadCard({ value, onSave }: ClearHeadCardProps) {
    const [draft, setDraft] = useState(value);
    const [status, setStatus] = useState<"idle" | "dirty" | "saved">("idle");

    useEffect(() => {
        setDraft(value);
        setStatus("idle");
    }, [value]);

    useEffect(() => {
        if (draft === value) return;
        setStatus("dirty");
        const timer = window.setTimeout(() => {
            onSave(draft);
            setStatus("saved");
        }, 700);
        return () => window.clearTimeout(timer);
    }, [draft, value, onSave]);

    return (
        <BentoCard
            title="Clear Your Head"
            subtitle="Unfiltered brain dump scratchpad"
            accent="blue"
            icon={<Brain className="h-4 w-4 text-blue-400" />}
            headerRight={
                <span className="text-[11px] text-zinc-500">
                    {status === "dirty"
                        ? "Saving..."
                        : status === "saved"
                          ? "Saved"
                          : ""}
                </span>
            }
        >
            <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={4}
                maxLength={5000}
                placeholder="Drop random thoughts, ideas, or worries here to clear mental RAM..."
                className="w-full resize-none rounded-xl border border-white/10 bg-[#0b0c10] p-3.5 text-sm leading-relaxed text-zinc-200 placeholder-zinc-600 outline-none transition focus:border-blue-500/40"
            />
        </BentoCard>
    );
}
