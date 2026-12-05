import { Link, useParams } from "react-router-dom";

import Clock from "../components/Clock";

import CityAdminActions from "../components/CityAdminActions";

import { useClock } from "../hooks/useClock";
import { useAuth } from "../hooks/useAuth";

import { categoryNames, type City, type CityFormData, type LoadingState } from "../types/city";

import NotFoundPage from "./NotFoundPage";

interface CityDetailsPageProps {
    state: LoadingState<City[]>;

    onUpdateCity: (id: string, input: CityFormData) => Promise<void>;

    onDeleteCity: (id: string) => Promise<void>;
}

export default function CityDetailsPage({
    state,
    onUpdateCity,
    onDeleteCity,
}: CityDetailsPageProps) {
    const { id } = useParams<{ id: string }>();

    const { isAdmin } = useAuth();

    const now = useClock();

    if (state.status === "loading") {
        return (
            <main className="content-main">
                <p className="loading-message" role="status">
                    Завантаження інформації про місто...
                </p>
            </main>
        );
    }

    if (state.status === "error") {
        return (
            <main className="content-main">
                <p className="error-message" role="alert">
                    {state.message}
                </p>

                <Link to="/cities" className="primary-button">
                    Повернутися до каталогу
                </Link>
            </main>
        );
    }

    const city = state.data.find((item) => item.id === id);

    if (!city) {
        return <NotFoundPage message="Такого міста немає в каталозі." />;
    }

    return (
        <main className="content-main">
            <Link to="/cities" className="back-link">
                ← Повернутися до каталогу
            </Link>

            <section className="content-section city-details">
                <p className="eyebrow">{city.country}</p>

                <h1>{city.name}</h1>

                <span className="city-card__continent">{categoryNames[city.category]}</span>

                <Clock timezone={city.timezone} now={now} />

                <p className="city-dialog__timezone">
                    Часовий пояс: <code>{city.timezone}</code>
                </p>

                <h2>Про місто</h2>

                <p>{city.description}</p>
            </section>

            {isAdmin && (
                <CityAdminActions
                    key={city.id}
                    city={city}
                    onUpdate={onUpdateCity}
                    onDelete={onDeleteCity}
                />
            )}
        </main>
    );
}
