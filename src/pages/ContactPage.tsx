import { useState } from "react";
import type { FormEvent } from "react";

const initialForm = {
    fullName: "",
    email: "",
    phone: "",
    topic: "",
    city: "",
    priority: "normal",
    message: "",
    confirmation: false,
};

type ContactFormData = typeof initialForm;

export default function ContactPage() {
    const [form, setForm] = useState<ContactFormData>(initialForm);

    const [submitted, setSubmitted] = useState(false);

    function updateField<K extends keyof ContactFormData>(
        field: K,
        value: ContactFormData[K],
    ): void {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));

        setSubmitted(false);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        setSubmitted(true);
        setForm(initialForm);
    }

    return (
        <main className="content-main contact-page">
            <h1>Зворотний зв'язок</h1>

            <p>
                Маєте пропозицію щодо World Clock або хочете запропонувати нове місто? Заповніть
                форму нижче.
            </p>

            <form className="feedback-form" onSubmit={handleSubmit}>
                <fieldset>
                    <legend>Контактна інформація</legend>

                    <div className="form-field">
                        <label htmlFor="full-name">Ім'я *</label>

                        <input
                            id="full-name"
                            type="text"
                            autoComplete="name"
                            minLength={2}
                            maxLength={60}
                            required
                            value={form.fullName}
                            onChange={(event) => updateField("fullName", event.target.value)}
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="email">Електронна пошта *</label>

                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={form.email}
                            onChange={(event) => updateField("email", event.target.value)}
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="phone">Номер телефону</label>

                        <input
                            id="phone"
                            type="tel"
                            autoComplete="tel"
                            value={form.phone}
                            onChange={(event) => updateField("phone", event.target.value)}
                        />
                    </div>
                </fieldset>

                <fieldset>
                    <legend>Повідомлення</legend>

                    <div className="form-field">
                        <label htmlFor="topic">Тема звернення *</label>

                        <select
                            id="topic"
                            required
                            value={form.topic}
                            onChange={(event) => updateField("topic", event.target.value)}
                        >
                            <option value="">Оберіть тему</option>
                            <option value="suggestion">Пропозиція</option>
                            <option value="new-city">Нове місто</option>
                            <option value="bug">Повідомлення про помилку</option>
                            <option value="other">Інше</option>
                        </select>
                    </div>

                    <div className="form-field">
                        <label htmlFor="city">Назва міста (необов'язково)</label>

                        <input
                            id="city"
                            type="text"
                            maxLength={100}
                            placeholder="Наприклад, Прага"
                            value={form.city}
                            onChange={(event) => updateField("city", event.target.value)}
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="priority">Пріоритет звернення</label>

                        <select
                            id="priority"
                            value={form.priority}
                            onChange={(event) => updateField("priority", event.target.value)}
                        >
                            <option value="normal">Звичайний</option>
                            <option value="high">Високий</option>
                        </select>
                    </div>

                    <div className="form-field">
                        <label htmlFor="message">Текст повідомлення *</label>

                        <textarea
                            id="message"
                            rows={6}
                            minLength={10}
                            maxLength={1000}
                            required
                            aria-describedby="message-hint"
                            placeholder="Опишіть вашу пропозицію..."
                            value={form.message}
                            onChange={(event) => updateField("message", event.target.value)}
                        />

                        <small id="message-hint">Введіть від 10 до 1000 символів.</small>
                    </div>
                </fieldset>

                <div className="form-field form-consent">
                    <input
                        id="confirmation"
                        type="checkbox"
                        required
                        checked={form.confirmation}
                        onChange={(event) => updateField("confirmation", event.target.checked)}
                    />

                    <label htmlFor="confirmation">
                        Підтверджую, що надана інформація є коректною. *
                    </label>
                </div>

                <button type="submit">Надіслати повідомлення</button>

                <p className="form-note">* Обов'язкові поля.</p>

                {submitted && (
                    <p className="success-message" role="status">
                        Форму успішно перевірено. Це демонстраційна версія, повідомлення не
                        надсилається на сервер.
                    </p>
                )}
            </form>
        </main>
    );
}
