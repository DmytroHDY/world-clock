import { useState } from "react";
import type { FormEvent } from "react";

import { useNavigate } from "react-router-dom";

import { categoryNames, type City, type CityFormData } from "../types/city";

import { isCityCategory, isValidTimezone } from "../utils/validation";

interface CityAdminActionsProps {
    city: City;
    onUpdate: (id: string, input: CityFormData) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}

export default function CityAdminActions({ city, onUpdate, onDelete }: CityAdminActionsProps) {
    const navigate = useNavigate();

    const [editing, setEditing] = useState(false);

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");

    async function handleUpdate(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();

        if (busy) {
            return;
        }

        const data = new FormData(event.currentTarget);

        const name = String(data.get("name") ?? "").trim();

        const country = String(data.get("country") ?? "").trim();

        const timezone = String(data.get("timezone") ?? "").trim();

        const category = String(data.get("category") ?? "");

        const description = String(data.get("description") ?? "").trim();

        setError("");
        setMessage("");

        if (
            name.length < 2 ||
            country.length < 2 ||
            description.length < 10 ||
            !isCityCategory(category) ||
            !isValidTimezone(timezone)
        ) {
            setError("Перевірте правильність усіх полів.");

            return;
        }

        setBusy(true);

        try {
            await onUpdate(city.id, {
                name,
                country,
                timezone,
                category,
                description,
            });

            setEditing(false);

            setMessage("Місто успішно оновлено.");
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Не вдалося оновити місто.");
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete(): Promise<void> {
        if (busy) {
            return;
        }

        const confirmed = window.confirm(`Видалити місто "${city.name}"?`);

        if (!confirmed) {
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");

        try {
            await onDelete(city.id);

            navigate("/cities", {
                replace: true,
            });
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Не вдалося видалити місто.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="content-section" aria-labelledby="city-admin-title">
            <h2 id="city-admin-title">Керування містом</h2>

            <div className="admin-actions">
                <button
                    className="primary-button"
                    type="button"
                    disabled={busy}
                    onClick={() => {
                        setEditing(!editing);
                        setError("");
                        setMessage("");
                    }}
                >
                    {editing ? "Скасувати" : "Редагувати місто"}
                </button>

                <button
                    className="danger-button"
                    type="button"
                    disabled={busy}
                    onClick={handleDelete}
                >
                    Видалити місто
                </button>
            </div>

            {editing && (
                <form className="feedback-form" onSubmit={handleUpdate} aria-busy={busy}>
                    <fieldset disabled={busy}>
                        <legend>Редагування інформації</legend>

                        <div className="form-field">
                            <label htmlFor="edit-city-name">Назва міста</label>

                            <input
                                id="edit-city-name"
                                name="name"
                                defaultValue={city.name}
                                minLength={2}
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="edit-city-country">Країна</label>

                            <input
                                id="edit-city-country"
                                name="country"
                                defaultValue={city.country}
                                minLength={2}
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="edit-city-timezone">Часовий пояс</label>

                            <input
                                id="edit-city-timezone"
                                name="timezone"
                                defaultValue={city.timezone}
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="edit-city-category">Регіон</label>

                            <select
                                id="edit-city-category"
                                name="category"
                                defaultValue={city.category}
                            >
                                {Object.entries(categoryNames).map(([key, name]) => (
                                    <option key={key} value={key}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field">
                            <label htmlFor="edit-city-description">Опис міста</label>

                            <textarea
                                id="edit-city-description"
                                name="description"
                                defaultValue={city.description}
                                minLength={10}
                                maxLength={1000}
                                rows={4}
                                required
                            />
                        </div>

                        <button type="submit" disabled={busy}>
                            {busy ? "Збереження..." : "Зберегти зміни"}
                        </button>
                    </fieldset>
                </form>
            )}

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            {message && (
                <p className="success-message" role="status">
                    {message}
                </p>
            )}
        </section>
    );
}
