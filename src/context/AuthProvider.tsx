import { useCallback, useEffect, useState } from "react";

import type { ReactNode } from "react";

import { AuthContext } from "./AuthContext";

import type { AuthSession, LoginInput } from "../types/auth";

import { login as loginRequest, logout as logoutRequest } from "../api/auth.api";

import { ApiError } from "../api/http";

interface AuthProviderProps {
    children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
    const [session, setSession] = useState<AuthSession | null>(null);

    const invalidateSession = useCallback((token: string): void => {
        setSession((current) => (current?.token === token ? null : current));
    }, []);

    useEffect(() => {
        if (!session) {
            return;
        }

        const delay = Math.max(0, Date.parse(session.expiresAt) - Date.now());

        const timeout = window.setTimeout(() => invalidateSession(session.token), delay);

        return () => {
            window.clearTimeout(timeout);
        };
    }, [session, invalidateSession]);

    async function login(input: LoginInput): Promise<void> {
        const newSession = await loginRequest(input);

        setSession(newSession);
    }

    async function logout(): Promise<void> {
        if (!session) {
            return;
        }

        const token = session.token;

        try {
            await logoutRequest(token);
        } catch (error: unknown) {
            if (!(error instanceof ApiError) || error.status !== 401) {
                throw error;
            }
        }

        invalidateSession(token);
    }

    const isAuthenticated = session !== null;

    const isAdmin = session?.user.role === "admin";

    return (
        <AuthContext.Provider
            value={{
                session,
                isAuthenticated,
                isAdmin,
                login,
                logout,
                invalidateSession,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
