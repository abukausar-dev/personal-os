"use client";

import { create } from "zustand";
import { api, ApiError } from "@/lib/api";
import type { SafeUserDTO } from "@/types";

interface AuthState {
    user: SafeUserDTO | null;
    isLoading: boolean;
    isInitialized: boolean;
    error: string | null;
    checkAuth: () => Promise<void>;
    login: (email: string, password: string) => Promise<boolean>;
    register: (name: string, email: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isLoading: false,
    isInitialized: false,
    error: null,

    checkAuth: async () => {
        set({ isLoading: true });
        try {
            const user = await api.get<SafeUserDTO>("/auth/me");
            set({ user, isLoading: false, isInitialized: true, error: null });
        } catch {
            set({ user: null, isLoading: false, isInitialized: true });
        }
    },

    login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
            const user = await api.post<SafeUserDTO>("/auth/login", { email, password });
            set({ user, isLoading: false, isInitialized: true, error: null });
            return true;
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Unable to sign in";
            set({ isLoading: false, error: message });
            return false;
        }
    },

    register: async (name: string, email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
            const user = await api.post<SafeUserDTO>("/auth/register", {
                name,
                email,
                password,
            });
            set({ user, isLoading: false, isInitialized: true, error: null });
            return true;
        } catch (err) {
            const message =
                err instanceof ApiError ? err.message : "Unable to create account";
            set({ isLoading: false, error: message });
            return false;
        }
    },

    logout: async () => {
        try {
            await api.post<null>("/auth/logout");
        } finally {
            set({ user: null, error: null, isInitialized: true });
        }
    },

    clearError: () => set({ error: null }),
}));
