import { Link } from "react-router-dom";

interface NotFoundPageProps {
    message?: string;
}

export default function NotFoundPage({
    message = "Сторінку, яку ви шукаєте, не знайдено.",
}: NotFoundPageProps) {
    return (
        <main className="content-main not-found-page">
            <section className="content-section">
                <p className="not-found-code">404</p>

                <h1>Сторінку не знайдено</h1>

                <p>{message}</p>

                <Link className="primary-button" to="/">
                    Повернутися на головну
                </Link>
            </section>
        </main>
    );
}
