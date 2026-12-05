import { createContext } from "react";

import type { AuthSession, LoginInput } from "../types/auth";

export interface AuthContextValue {
    session: AuthSession | null;
    isAuthenticated: boolean;
    isAdmin: boolean;
    login: (input: LoginInput) => Promise<void>;
    logout: () => Promise<void>;
    invalidateSession: (token: string) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
