import { useState } from "react";

import { Link } from "react-router-dom";

import CityFilters from "../components/CityFilters";
import CityList from "../components/CityList";
import CityModal from "../components/CityModal";
import CityForm from "../components/CityForm";

import { useClock } from "../hooks/useClock";
import { useAuth } from "../hooks/useAuth";

import {
    categoryNames,
    type City,
    type CityFormData,
    type RegionFilter,
    type LoadingState,
} from "../types/city";

interface CitiesPageProps {
    state: LoadingState<City[]>;
    onAddCity: (city: CityFormData) => Promise<void>;
}

export default function CitiesPage({ state, onAddCity }: CitiesPageProps) {
    const { isAdmin } = useAuth();

    const [search, setSearch] = useState("");

    const [region, setRegion] = useState<RegionFilter>("all");

    const [selectedCity, setSelectedCity] = useState<City | null>(null);

    const now = useClock();

    const cities = state.status === "success" ? state.data : [];

    const searchTerm = search.trim().toLocaleLowerCase("uk-UA");

    const filteredCities = cities.filter((city) => {
        const searchableText = [
            city.name,
            city.country,
            city.timezone,
            city.description,
            categoryNames[city.category],
        ]
            .join(" ")
            .toLocaleLowerCase("uk-UA");

        const matchesSearch = searchableText.includes(searchTerm);

        const matchesRegion = region === "all" || city.category === region;

        return matchesSearch && matchesRegion;
    });

    async function handleAddCity(city: CityFormData): Promise<void> {
        await onAddCity(city);

        setSearch("");
        setRegion("all");
    }

    return (
        <main className="content-main cities-page">
            <section className="cities-intro">
                <h1>Міста світу</h1>

                <p>Знайдіть місто, перегляньте інформацію про нього та дізнайтеся місцевий час.</p>
            </section>

            <section
                className="content-section"
                aria-labelledby="catalog-title"
                aria-busy={state.status === "loading"}
            >
                <h2 id="catalog-title">Каталог міст</h2>

                <CityFilters
                    search={search}
                    region={region}
                    onSearchChange={setSearch}
                    onRegionChange={setRegion}
                />

                {state.status === "loading" && (
                    <p className="loading-message" role="status">
                        Завантаження міст...
                    </p>
                )}

                {state.status === "error" && (
                    <div className="error-message" role="alert">
                        {state.message}

                        <button
                            className="primary-button"
                            type="button"
                            onClick={() => window.location.reload()}
                        >
                            Спробувати ще раз
                        </button>
                    </div>
                )}

                {state.status === "success" && (
                    <>
                        <p className="cities-status" role="status">
                            Знайдено міст: {filteredCities.length} із {cities.length}.
                        </p>

                        <CityList cities={filteredCities} now={now} onSelect={setSelectedCity} />
                    </>
                )}
            </section>

            {state.status === "success" && isAdmin && (
                <section className="content-section" aria-labelledby="add-city-title">
                    <h2 id="add-city-title">Додати нове місто</h2>

                    <p>
                        Заповніть форму, щоб додати місто до каталогу World Clock. Нові записи
                        зберігаються у PostgreSQL.
                    </p>

                    <CityForm onAdd={handleAddCity} />
                </section>
            )}

            {state.status === "success" && !isAdmin && (
                <section className="content-section">
                    <h2>Керування каталогом</h2>

                    <p>Додавання та редагування міст доступне лише адміністратору.</p>

                    <Link className="primary-button" to="/login">
                        Увійти як адміністратор
                    </Link>
                </section>
            )}

            {selectedCity && (
                <CityModal city={selectedCity} now={now} onClose={() => setSelectedCity(null)} />
            )}
        </main>
    );
}
