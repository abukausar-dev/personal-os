"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, Compass, LayoutGrid, LogOut, Network, Sparkles } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

const NAV_ITEMS = [
    { href: "/", label: "Today", icon: LayoutGrid },
    { href: "/week", label: "This Week", icon: CalendarDays },
    { href: "/2027", label: "2027", icon: Compass },
    { href: "/maps", label: "Maps", icon: Network },
] as const;

export function TopNav() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();

    async function handleLogout() {
        await logout();
        router.replace("/login");
    }

    return (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0c10]/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <Link href="/" className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                        <Sparkles className="h-4 w-4" />
                    </span>
                    <span className="hidden text-sm font-semibold tracking-tight text-zinc-100 sm:inline">
                        2027 Planner
                    </span>
                </Link>

                <nav
                    aria-label="Primary navigation"
                    className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#111216] p-1"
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
                                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                                    isActive
                                        ? "bg-white/10 text-zinc-50 shadow-sm"
                                        : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                                }`}
                            >
                                <Icon
                                    className={`h-3.5 w-3.5 ${
                                        isActive ? "text-amber-400" : "text-zinc-500"
                                    }`}
                                />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-3">
                    {user && (
                        <span className="hidden text-xs text-zinc-400 md:inline">
                            {user.name}
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Sign out"
                        className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#111216] px-3 py-1.5 text-xs text-zinc-400 transition hover:border-white/20 hover:text-zinc-100"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Sign out</span>
                    </button>
                </div>
            </div>
        </header>
    );
}
