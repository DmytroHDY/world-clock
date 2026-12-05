import { useState } from "react";

import Clock from "../components/Clock";

import { useClock } from "../hooks/useClock";

import { worldImage } from "../assets/world-timezones";

import type { City, LoadingState } from "../types/city";

interface HomePageProps {
    state: LoadingState<City[]>;
}

export default function HomePage({ state }: HomePageProps) {
    const [selectedCityId, setSelectedCityId] = useState("kyiv");

    const now = useClock();

    const cities = state.status === "success" ? state.data : [];

    const selectedCity = cities.find((city) => city.id === selectedCityId) ?? cities[0];

    return (
        <main className="home-page">
            <section className="clock-page" aria-labelledby="page-title">
                <div className="clock-card">
                    <p className="eyebrow">WORLD CLOCK</p>

                    <h1 id="page-title">Час у світі</h1>

                    <p>Переглядайте поточний час у різних містах світу.</p>

                    {state.status === "loading" && <p role="status">Завантаження міст...</p>}

                    {state.status === "error" && (
                        <p className="error-message" role="alert">
                            {state.message}
                        </p>
                    )}

                    {state.status === "success" && (
                        <>
                            <label className="city-label" htmlFor="city-select">
                                Оберіть місто
                            </label>

                            <select
                                id="city-select"
                                value={selectedCity?.id ?? ""}
                                disabled={cities.length === 0}
                                onChange={(event) => {
                                    setSelectedCityId(event.target.value);
                                }}
                            >
                                {cities.map((city) => (
                                    <option key={city.id} value={city.id}>
                                        {city.name}, {city.country}
                                    </option>
                                ))}
                            </select>

                            {selectedCity ? (
                                <Clock timezone={selectedCity.timezone} now={now} />
                            ) : (
                                <p>Немає доступних міст.</p>
                            )}
                        </>
                    )}
                </div>
            </section>

            <section className="content-section" aria-labelledby="about-title">
                <h2 id="about-title">Про проєкт</h2>

                <p>World Clock — вебзастосунок для перегляду часу в різних часових поясах.</p>

                <h3>Основні можливості</h3>

                <ul>
                    <li>Перегляд поточного часу та дати.</li>

                    <li>Вибір міста зі списку.</li>

                    <li>Автоматичне оновлення часу щосекунди.</li>

                    <li>Пошук та фільтрація міст.</li>

                    <li>Керування каталогом міст адміністратором.</li>

                    <li>Перегляд детальної інформації про місто.</li>
                </ul>
            </section>

            <section className="content-section" aria-labelledby="world-image-title">
                <h2 id="world-image-title">Час у різних куточках світу</h2>

                <figure className="project-figure">
                    <img
                        src={`${import.meta.env.BASE_URL}${worldImage.src}`}
                        alt="Ілюстрація Землі з годинниками, що показують час у різних часових поясах"
                        width={worldImage.width}
                        height={worldImage.height}
                        loading="lazy"
                        decoding="async"
                    />

                    <figcaption>
                        Світові часові пояси допомагають порівнювати місцевий час у різних містах.
                    </figcaption>
                </figure>
            </section>
        </main>
    );
}
