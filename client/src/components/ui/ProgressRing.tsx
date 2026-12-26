"use client";

interface ProgressRingProps {
    percentage: number;
    size?: number;
    strokeWidth?: number;
    label?: string;
}

export function ProgressRing({
    percentage,
    size = 74,
    strokeWidth = 6,
    label,
}: ProgressRingProps) {
    const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (clamped / 100) * circumference;

    return (
        <div
            className="relative inline-flex shrink-0 items-center justify-center rounded-full bg-[#0b0c10] p-1 shadow-[0_0_28px_rgba(245,158,11,0.14)] ring-1 ring-white/10"
            style={{ width: size + 8, height: size + 8 }}
            role="progressbar"
            aria-valuenow={clamped}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={label ?? `${clamped}% complete`}
        >
            <svg width={size} height={size} className="-rotate-90 overflow-visible">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth={strokeWidth}
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="url(#personalOsRingGrad)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    style={{
                        filter:
                            clamped > 0
                                ? "drop-shadow(0 0 6px rgba(245, 158, 11, 0.45))"
                                : undefined,
                    }}
                    className="transition-[stroke-dashoffset] duration-500 ease-out"
                />
                <defs>
                    <linearGradient
                        id="personalOsRingGrad"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                    >
                        <stop offset="0%" stopColor="#f59e0b" />
                        <stop offset="55%" stopColor="#fbbf24" />
                        <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="absolute flex flex-col items-center justify-center leading-none">
                <span className="text-sm font-bold tracking-tight tabular-nums text-zinc-50">
                    {clamped}%
                </span>
                <span className="mt-0.5 text-[9px] font-medium uppercase tracking-widest text-zinc-400">
                    Day
                </span>
            </div>
        </div>
    );
}
