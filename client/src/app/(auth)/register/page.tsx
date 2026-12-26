"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

export default function RegisterPage() {
    const router = useRouter();
    const { register, isLoading, error, clearError } = useAuthStore();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const ok = await register(name, email, password);
        if (ok) {
            router.replace("/");
        }
    }

    return (
        <div className="rounded-2xl border border-white/10 bg-[#111216] p-8 shadow-2xl">
            <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
                    <Sparkles className="h-5 w-5" />
                </span>
                <div>
                    <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
                        Create your 2027 OS
                    </h1>
                    <p className="text-xs text-zinc-400">
                        Not Another Planner — start fresh today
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
                        htmlFor="name"
                        className="mb-1.5 block text-xs font-medium text-zinc-400"
                    >
                        Full Name
                    </label>
                    <input
                        id="name"
                        type="text"
                        required
                        minLength={2}
                        value={name}
                        onChange={(e) => {
                            if (error) clearError();
                            setName(e.target.value);
                        }}
                        placeholder="Alex Morgan"
                        className="w-full rounded-xl border border-white/10 bg-[#0b0c10] px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-blue-500/50"
                    />
                </div>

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
                        className="w-full rounded-xl border border-white/10 bg-[#0b0c10] px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-blue-500/50"
                    />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="mb-1.5 block text-xs font-medium text-zinc-400"
                    >
                        Password (min 8 chars)
                    </label>
                    <input
                        id="password"
                        type="password"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => {
                            if (error) clearError();
                            setPassword(e.target.value);
                        }}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-white/10 bg-[#0b0c10] px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-blue-500/50"
                    />
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:opacity-60"
                >
                    {isLoading ? "Creating account..." : "Create account"}
                    <ArrowRight className="h-4 w-4" />
                </button>
            </form>

            <p className="mt-6 text-center text-xs text-zinc-500">
                Already have an account?{" "}
                <Link
                    href="/login"
                    className="font-medium text-amber-400 transition hover:text-amber-300"
                >
                    Sign in
                </Link>
            </p>
        </div>
    );
}
