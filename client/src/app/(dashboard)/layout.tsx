"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { TopNav } from "@/components/layout/TopNav";
import { useAuthStore } from "@/store/useAuthStore";

export default function DashboardLayout({ children }: { children: ReactNode }) {
    const router = useRouter();
    const { user, isInitialized, checkAuth } = useAuthStore();

    useEffect(() => {
        if (!isInitialized) {
            void checkAuth();
        }
    }, [isInitialized, checkAuth]);

    useEffect(() => {
        if (isInitialized && !user) {
            router.replace("/login");
        }
    }, [isInitialized, user, router]);

    if (!isInitialized || !user) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#0b0c10]">
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#111216] px-5 py-3 text-xs text-zinc-400">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                    Loading Personal OS 2027...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0b0c10] text-zinc-100">
            <TopNav />
            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
}
