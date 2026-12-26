"use client";

import { useEffect, useState } from "react";
import { PenLine } from "lucide-react";
import { BentoCard } from "@/components/ui/BentoCard";

interface OneLineCardProps {
    value: string;
    onSave: (nextValue: string) => void;
}

export function OneLineCard({ value, onSave }: OneLineCardProps) {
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
            title="One Line a Day"
            subtitle="Capture today in one memorable sentence"
            accent="amber"
            icon={<PenLine className="h-4 w-4 text-amber-400" />}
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
            <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={500}
                placeholder="What mattered most today?"
                className="w-full rounded-xl border border-white/10 bg-[#0b0c10] px-3.5 py-3 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-amber-500/40"
            />
        </BentoCard>
    );
}
