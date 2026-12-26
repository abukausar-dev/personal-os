"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    CalendarDays,
    Compass,
    LayoutGrid,
    LogOut,
    Network,
    Sparkles,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

const NAV_ITEMS = [
    { href: "/", label: "Today", icon: LayoutGrid },
    { href: "/week", label: "This Week", icon: CalendarDays },
    { href: "/2027", label: "2027", icon: Compass },
    { href: "/maps", label: "Maps", icon: Network },
] as const;

function getInitials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");
}

export function TopNav() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();

    async function handleLogout() {
        await logout();
        router.replace("/login");
    }

    return (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0c10]/80 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                <Link
                    href="/"
                    className="group flex items-center gap-2.5 rounded-xl py-1 transition"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/35 bg-gradient-to-br from-amber-500/20 to-blue-500/10 text-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.18)] transition group-hover:scale-105">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="hidden sm:block">
                        <p className="text-sm font-semibold leading-none tracking-tight text-zinc-100">
                            2027 Planner
                        </p>
                        <p className="mt-0.5 text-[10px] font-medium tracking-wider text-zinc-500">
                            PERSONAL OS
                        </p>
                    </div>
                </Link>

                <nav
                    aria-label="Primary navigation"
                    className="flex items-center gap-1 rounded-2xl border border-white/10 bg-[#111216]/90 p-1 shadow-inner"
                >
                    {NAV_ITEMS.map((item) => {
                        const isActive =
                            item.href === "/"
                                ? pathname === "/"
                                : pathname.startsWith(item.href);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={isActive ? "page" : undefined}
                                className={`relative flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                                    isActive
                                        ? "bg-white/[0.11] text-zinc-50 shadow-[0_1px_0_0_rgba(255,255,255,0.12)_inset]"
                                        : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                                }`}
                            >
                                <Icon
                                    aria-hidden="true"
                                    className={`h-3.5 w-3.5 transition-colors ${
                                        isActive ? "text-amber-400" : "text-zinc-500"
                                    }`}
                                />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-2.5">
                    {user && (
                        <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-[#111216] px-2.5 py-1.5 md:flex">
                            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/15 text-[11px] font-semibold text-amber-300">
                                {getInitials(user.name)}
                            </span>
                            <span className="max-w-[110px] truncate text-xs font-medium text-zinc-300">
                                {user.name}
                            </span>
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={handleLogout}
                        aria-label="Sign out"
                        className="flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-[#111216] px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:border-white/20 hover:bg-white/[0.05] hover:text-zinc-100 active:scale-95"
                    >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Sign out</span>
                    </button>
                </div>
            </div>
        </header>
    );
}
