import { Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";

import HomePage from "./pages/HomePage";

import { useCities } from "./hooks/useCities";
import { lazy, Suspense } from "react";

const CitiesPage = lazy(() => import("./pages/CitiesPage"));

const CityDetailsPage = lazy(() => import("./pages/CityDetailsPage"));

const ContactPage = lazy(() => import("./pages/ContactPage"));

const LoginPage = lazy(() => import("./pages/LoginPage"));

const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));


export default function App() {
    const { state, addCity, editCity, removeCity } = useCities();

    return (
        <Layout>
            <Suspense
                fallback={
                    <main className="content-main">
                        <p className="loading-message" role="status">
                            Завантаження сторінки...
                        </p>
                    </main>
                }
            >
                <Routes>
                    <Route path="/" element={<HomePage state={state} />} />

                    <Route path="/login" element={<LoginPage />} />

                    <Route
                        path="/cities"
                        element={<CitiesPage state={state} onAddCity={addCity} />}
                    />

                    <Route
                        path="/cities/:id"
                        element={
                            <CityDetailsPage
                                state={state}
                                onUpdateCity={editCity}
                                onDeleteCity={removeCity}
                            />
                        }
                    />

                    <Route path="/contact" element={<ContactPage />} />

                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </Suspense>
        </Layout>
    );
}
