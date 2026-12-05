import { useState } from "react";

import { NavLink } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

interface AuthNavProps {
    onNavigate?: () => void;
}

export default function AuthNav({ onNavigate }: AuthNavProps) {
    const { isAuthenticated, logout } = useAuth();

    const [isSubmitting, setIsSubmitting] = useState(false);

    const [error, setError] = useState("");

    async function handleLogout(): Promise<void> {
        setIsSubmitting(true);
        setError("");

        try {
            await logout();

            onNavigate?.();
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Не вдалося завершити сесію.");
        } finally {
            setIsSubmitting(false);
        }
    }

    if (!isAuthenticated) {
        return (
            <NavLink to="/login" onClick={onNavigate}>
                Увійти
            </NavLink>
        );
    }

    return (
        <div className="auth-nav">
            <button
                className="nav-auth-button"
                type="button"
                disabled={isSubmitting}
                onClick={handleLogout}
            >
                {isSubmitting ? "Вихід..." : "Вийти"}
            </button>

            {error && (
                <small className="auth-nav-error" role="alert">
                    {error}
                </small>
            )}
        </div>
    );
}
