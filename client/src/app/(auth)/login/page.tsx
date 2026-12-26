"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

export default function LoginPage() {
    const router = useRouter();
    const { login, isLoading, error, clearError } = useAuthStore();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const ok = await login(email, password);
        if (ok) {
            router.replace("/");
        }
    }

    return (
        <div className="rounded-2xl border border-white/10 bg-[#111216] p-8 shadow-2xl">
            <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                    <Sparkles className="h-5 w-5" />
                </span>
                <div>
                    <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
                        Personal OS 2027
                    </h1>
                    <p className="text-xs text-zinc-400">
                        Sign in to your command center
                    </p>
                </div>
            </div>

            {error && (
                <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="email"
                        className="mb-1.5 block text-xs font-medium text-zinc-400"
                    >
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                            if (error) clearError();
                            setEmail(e.target.value);
                        }}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-white/10 bg-[#0b0c10] px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-amber-500/50"
                    />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="mb-1.5 block text-xs font-medium text-zinc-400"
                    >
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                            if (error) clearError();
                            setPassword(e.target.value);
                        }}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-white/10 bg-[#0b0c10] px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-amber-500/50"
                    />
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:opacity-60"
                >
                    {isLoading ? "Signing in..." : "Sign in"}
                    <ArrowRight className="h-4 w-4" />
                </button>
            </form>

            <p className="mt-6 text-center text-xs text-zinc-500">
                New to Personal OS 2027?{" "}
                <Link
                    href="/register"
                    className="font-medium text-amber-400 transition hover:text-amber-300"
                >
                    Create an account
                </Link>
            </p>
        </div>
    );
}
