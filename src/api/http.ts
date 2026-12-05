const configuredUrl: unknown = import.meta.env.VITE_API_URL;

const API_URL = typeof configuredUrl === "string" ? configuredUrl.trim().replace(/\/+$/, "") : "";

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
    ) {
        super(message);
        this.name = "ApiError";
    }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function request(
    path: string,
    options?: RequestInit,
    token?: string,
): Promise<unknown> {
    if (!API_URL) {
        throw new Error("Не налаштовано адресу REST API.");
    }

    const headers = new Headers(options?.headers);

    headers.set("Accept", "application/json");

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
        redirect: "error",
    });

    if (response.status === 204) {
        return null;
    }

    let result: unknown;

    try {
        result = await response.json();
    } catch {
        throw new ApiError(`Некоректна відповідь сервера: ${response.status}`, response.status);
    }

    if (!response.ok) {
        const message =
            isRecord(result) && isRecord(result.error) && typeof result.error.message === "string"
                ? result.error.message
                : `Помилка HTTP: ${response.status}`;

        throw new ApiError(message, response.status);
    }

    return result;
}
