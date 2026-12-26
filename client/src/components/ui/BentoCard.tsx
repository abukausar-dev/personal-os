import type { ReactNode } from "react";

type AccentTone = "none" | "amber" | "blue" | "emerald" | "sky";

interface BentoCardProps {
    title?: string;
    subtitle?: string;
    icon?: ReactNode;
    headerRight?: ReactNode;
    accent?: AccentTone;
    children: ReactNode;
    className?: string;
}

const ACCENT_TOP_LINE: Record<AccentTone, string> = {
    none: "via-white/15",
    amber: "via-amber-400/35",
    blue: "via-blue-400/35",
    emerald: "via-emerald-400/35",
    sky: "via-sky-400/35",
};

export function BentoCard({
    title,
    subtitle,
    icon,
    headerRight,
    accent = "none",
    children,
    className = "",
}: BentoCardProps) {
    return (
        <section
            className={`bento-enter group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111216]/95 p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_12px_32px_-16px_rgba(0,0,0,0.75)] transition-all duration-200 hover:border-white/20 hover:bg-[#14161c] ${className}`}
        >
            {/* Subtle top specular hairline */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent ${ACCENT_TOP_LINE[accent]} to-transparent opacity-70 transition-opacity duration-200 group-hover:opacity-100`}
            />

            {(title || icon || headerRight) && (
                <header className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        {icon && (
                            <span
                                aria-hidden="true"
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] shadow-inner transition-colors duration-200 group-hover:border-white/15 group-hover:bg-white/[0.06]"
                            >
                                {icon}
                            </span>
                        )}
                        <div className="min-w-0">
                            {title && (
                                <h2 className="truncate text-sm font-semibold tracking-tight text-zinc-100">
                                    {title}
                                </h2>
                            )}
                            {subtitle && (
                                <p className="truncate text-xs text-zinc-400">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    </div>
                    {headerRight && <div className="shrink-0">{headerRight}</div>}
                </header>
            )}
            <div className="flex-1">{children}</div>
        </section>
    );
}
