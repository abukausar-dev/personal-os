import type { ApiResponse } from "@/types";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export class ApiError extends Error {
    public readonly status: number;
    public readonly details?: unknown;

    constructor(message: string, status: number, details?: unknown) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.details = details;
    }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
    body?: unknown;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, headers, ...rest } = options;

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        credentials: "include",
        headers: {
            ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
            ...headers,
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    const json = (await response.json().catch(() => null)) as ApiResponse<T> | null;

    if (!response.ok || !json?.success) {
        throw new ApiError(
            json?.message ?? `Request failed with status ${response.status}`,
            response.status,
            json?.details
        );
    }

    return json.data;
}

export const api = {
    get: <T>(path: string) => request<T>(path, { method: "GET" }),
    post: <T>(path: string, body?: unknown) =>
        request<T>(path, { method: "POST", body }),
    patch: <T>(path: string, body?: unknown) =>
        request<T>(path, { method: "PATCH", body }),
    put: <T>(path: string, body?: unknown) =>
        request<T>(path, { method: "PUT", body }),
    delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
