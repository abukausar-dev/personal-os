import { BentoCard } from "@/components/ui/BentoCard";
import { ProgressRing } from "@/components/ui/ProgressRing";

export default function TodayPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <p className="text-xs uppercase tracking-widest text-amber-400">
                        Command Center
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">
                        Today
                    </h1>
                </div>
                <ProgressRing percentage={0} />
            </div>

            <BentoCard
                title="Today Bento Grid"
                subtitle="Phase 5A & 5B will wire Water, Sleep, Move, Reading, Energy, Habits, Streaks, Today's Plan, The List, Clear Your Head, and One Line a Day."
            >
                <p className="text-sm text-zinc-400">
                    Foundation shell is ready and authenticated.
                </p>
            </BentoCard>
        </div>
    );
}
