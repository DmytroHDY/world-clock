import { useState } from "react";
import type { FormEvent } from "react";

import { Navigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
    const { login, isAuthenticated } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        setError("");
        setIsSubmitting(true);

        try {
            await login({
                email: email.trim(),
                password,
            });

            setPassword("");
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Не вдалося виконати вхід.");
        } finally {
            setIsSubmitting(false);
        }
    }

    if (isAuthenticated) {
        return <Navigate to="/cities" replace />;
    }

    return (
        <main className="content-main">
            <section className="content-section login-section">
                <h1>Вхід адміністратора</h1>

                <p>Увійдіть, щоб керувати каталогом міст World Clock.</p>

                <form className="feedback-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
                    <div className="form-field">
                        <label htmlFor="login-email">Електронна пошта</label>

                        <input
                            id="login-email"
                            type="email"
                            value={email}
                            autoComplete="username"
                            maxLength={254}
                            required
                            disabled={isSubmitting}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="login-password">Пароль</label>

                        <input
                            id="login-password"
                            type="password"
                            value={password}
                            autoComplete="current-password"
                            maxLength={128}
                            required
                            disabled={isSubmitting}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                    </div>

                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Виконується вхід..." : "Увійти"}
                    </button>

                    {error && (
                        <p className="error-message" role="alert">
                            {error}
                        </p>
                    )}
                </form>
            </section>
        </main>
    );
}
