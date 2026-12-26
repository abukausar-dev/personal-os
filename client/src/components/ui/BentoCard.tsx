import type { ReactNode } from "react";

interface BentoCardProps {
    title?: string;
    subtitle?: string;
    icon?: ReactNode;
    headerRight?: ReactNode;
    children: ReactNode;
    className?: string;
}

export function BentoCard({
    title,
    subtitle,
    icon,
    headerRight,
    children,
    className = "",
}: BentoCardProps) {
    return (
        <section
            className={`group relative flex flex-col rounded-2xl border border-white/10 bg-[#111216] p-5 transition-colors duration-200 hover:border-white/15 ${className}`}
        >
            {(title || icon || headerRight) && (
                <header className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        {icon && (
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] border border-white/10">
                                {icon}
                            </span>
                        )}
                        <div className="min-w-0">
                            {title && (
                                <h2 className="truncate text-sm font-medium tracking-tight text-zinc-100">
                                    {title}
                                </h2>
                            )}
                            {subtitle && (
                                <p className="truncate text-xs text-zinc-500">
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
