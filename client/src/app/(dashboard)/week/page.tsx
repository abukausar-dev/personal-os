import { BentoCard } from "@/components/ui/BentoCard";

export default function WeekPage() {
    return (
        <div className="space-y-6">
            <div>
                <p className="text-xs uppercase tracking-widest text-blue-400">
                    Time-Blocking
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">
                    This Week
                </h1>
            </div>
            <BentoCard
                title="Weekly Drag-and-Drop Calendar"
                subtitle="Phase 5C will wire @dnd-kit/core multi-day time blocks to /api/time-blocks."
            >
                <p className="text-sm text-zinc-400">Ready for Phase 5C.</p>
            </BentoCard>
        </div>
    );
}
