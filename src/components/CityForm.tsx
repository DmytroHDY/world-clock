import { useState } from "react";
import type { FormEvent } from "react";

import { categoryNames, type CityFormData } from "../types/city";

import { isCityCategory, isValidTimezone } from "../utils/validation";

interface CityFormProps {
    onAdd: (city: CityFormData) => Promise<void>;
}

type FormErrors = Partial<Record<keyof CityFormData, string>>;

const initialForm: CityFormData = {
    name: "",
    country: "",
    timezone: "",
    category: "europe",
    description: "",
};

export default function CityForm({ onAdd }: CityFormProps) {
    const [form, setForm] = useState<CityFormData>(initialForm);

    const [errors, setErrors] = useState<FormErrors>({});

    const [message, setMessage] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);

    const [serverError, setServerError] = useState("");

    function updateField<K extends keyof CityFormData>(
        field: K,
        value: CityFormData[K],
    ): void {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));

        setMessage("");
        setServerError("");
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ): Promise<void> {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        const normalizedForm: CityFormData = {
            ...form,
            name: form.name.trim(),
            country: form.country.trim(),
            timezone: form.timezone.trim(),
            description: form.description.trim(),
        };

        const nextErrors: FormErrors = {};

        if (normalizedForm.name.length < 2) {
            nextErrors.name =
                "Введіть щонайменше 2 символи.";
        }

        if (normalizedForm.country.length < 2) {
            nextErrors.country =
                "Введіть назву країни.";
        }

        if (!isValidTimezone(normalizedForm.timezone)) {
            nextErrors.timezone =
                "Введіть коректний часовий пояс, наприклад Europe/Prague.";
        }

        if (normalizedForm.description.length < 10) {
            nextErrors.description =
                "Опис має містити щонайменше 10 символів.";
        }

        setErrors(nextErrors);
        setMessage("");
        setServerError("");

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        setIsSubmitting(true);

        try {
            await onAdd(normalizedForm);

            setForm(initialForm);

            setMessage(
                "Місто успішно додано до каталогу!",
            );
        } catch (error: unknown) {
            setServerError(
                error instanceof Error
                    ? error.message
                    : "Не вдалося додати місто.",
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form className="feedback-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
                <label htmlFor="new-city-name">Назва міста *</label>

                <input
                    id="new-city-name"
                    value={form.name}
                    maxLength={100}
                    required
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "city-name-error" : undefined}
                    placeholder="Наприклад, Прага"
                    onChange={(event) => updateField("name", event.target.value)}
                />

                {errors.name && (
                    <small id="city-name-error" className="field-error" role="alert">
                        {errors.name}
                    </small>
                )}
            </div>

            <div className="form-field">
                <label htmlFor="new-city-country">Країна *</label>

                <input
                    id="new-city-country"
                    value={form.country}
                    maxLength={100}
                    required
                    aria-invalid={Boolean(errors.country)}
                    aria-describedby={errors.country ? "city-country-error" : undefined}
                    placeholder="Наприклад, Чехія"
                    onChange={(event) => updateField("country", event.target.value)}
                />

                {errors.country && (
                    <small id="city-country-error" className="field-error" role="alert">
                        {errors.country}
                    </small>
                )}
            </div>

            <div className="form-field">
                <label htmlFor="new-city-timezone">Часовий пояс *</label>

                <input
                    id="new-city-timezone"
                    value={form.timezone}
                    maxLength={100}
                    required
                    aria-invalid={Boolean(errors.timezone)}
                    aria-describedby={errors.timezone ? "city-timezone-error" : undefined}
                    placeholder="Europe/Prague"
                    onChange={(event) => updateField("timezone", event.target.value)}
                />

                {errors.timezone && (
                    <small id="city-timezone-error" className="field-error" role="alert">
                        {errors.timezone}
                    </small>
                )}
            </div>

            <div className="form-field">
                <label htmlFor="new-city-region">Регіон</label>

                <select
                    id="new-city-region"
                    value={form.category}
                    onChange={(event) => {
                        const value = event.target.value;

                        if (isCityCategory(value)) {
                            updateField("category", value);
                        }
                    }}
                >
                    {Object.entries(categoryNames).map(([key, name]) => (
                        <option key={key} value={key}>
                            {name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="form-field">
                <label htmlFor="new-city-description">Опис міста *</label>

                <textarea
                    id="new-city-description"
                    value={form.description}
                    rows={4}
                    maxLength={1000}
                    required
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={errors.description ? "city-description-error" : undefined}
                    placeholder="Коротка інформація про місто..."
                    onChange={(event) => updateField("description", event.target.value)}
                />

                {errors.description && (
                    <small id="city-description-error" className="field-error" role="alert">
                        {errors.description}
                    </small>
                )}
            </div>

            <button type="submit" disabled={isSubmitting}>
                {isSubmitting
                    ? "Додавання міста..."
                    : "Додати місто"}
            </button>

            {serverError && (
                <p className="error-message" role="alert">
                    {serverError}
                </p>
            )}

            {message && (
                <p className="success-message" role="status">
                    {message}
                </p>
            )}
        </form>
    );
}
