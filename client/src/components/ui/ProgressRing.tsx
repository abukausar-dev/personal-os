"use client";

interface ProgressRingProps {
    percentage: number;
    size?: number;
    strokeWidth?: number;
    label?: string;
}

export function ProgressRing({
    percentage,
    size = 64,
    strokeWidth = 5,
    label,
}: ProgressRingProps) {
    const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (clamped / 100) * circumference;

    return (
        <div
            className="relative inline-flex items-center justify-center"
            style={{ width: size, height: size }}
            aria-label={label ?? `${clamped}% complete`}
        >
            <svg width={size} height={size} className="-rotate-90">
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
                    className="transition-[stroke-dashoffset] duration-500 ease-out"
                />
                <defs>
                    <linearGradient id="personalOsRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                </defs>
            </svg>
            <span className="absolute text-xs font-semibold tabular-nums text-zinc-100">
                {clamped}%
            </span>
        </div>
    );
}
