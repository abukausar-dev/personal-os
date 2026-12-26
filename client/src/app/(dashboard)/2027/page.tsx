import { BentoCard } from "@/components/ui/BentoCard";

export default function Year2027Page() {
    return (
        <div className="space-y-6">
            <div>
                <p className="text-xs uppercase tracking-widest text-amber-400">
                    Macro Vision
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">
                    2027
                </h1>
            </div>
            <BentoCard
                title="Life Wheel & Yearly Contribution Heatmap"
                subtitle="Phase 5D will wire Recharts RadarChart + sliders (/api/life-wheel) and 365-day heatmap (/api/daily-log/heatmap)."
            >
                <p className="text-sm text-zinc-400">Ready for Phase 5D.</p>
            </BentoCard>
        </div>
    );
}
