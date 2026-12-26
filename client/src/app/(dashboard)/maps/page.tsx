import { BentoCard } from "@/components/ui/BentoCard";

export default function MapsPage() {
    return (
        <div className="space-y-6">
            <div>
                <p className="text-xs uppercase tracking-widest text-blue-400">
                    Visual Thinking
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">
                    Maps
                </h1>
            </div>
            <BentoCard
                title="Interactive 2027 FOCUS Mind Map"
                subtitle="Phase 5E will wire @xyflow/react nodes and edges to /api/mind-maps."
            >
                <p className="text-sm text-zinc-400">Ready for Phase 5E.</p>
            </BentoCard>
        </div>
    );
}
