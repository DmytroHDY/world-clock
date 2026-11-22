import { Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";

import HomePage from "./pages/HomePage";
import CitiesPage from "./pages/CitiesPage";
import CityDetailsPage from "./pages/CityDetailsPage";
import ContactPage from "./pages/ContactPage";
import NotFoundPage from "./pages/NotFoundPage";

import { useCities } from "./hooks/useCities";

export default function App() {
    const { state, addCity } = useCities();

    return (
        <Layout>
            <Routes>
                <Route path="/" element={<HomePage state={state} />} />

                <Route path="/cities" element={<CitiesPage state={state} onAddCity={addCity} />} />

                <Route path="/cities/:id" element={<CityDetailsPage state={state} />} />

                <Route path="/contact" element={<ContactPage />} />

                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </Layout>
    );
}
