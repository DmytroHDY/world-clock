import { useEffect, useState } from "react";

import type { City, CityFormData, LoadingState } from "../types/city";

import { fetchCities, createCity, updateCity, deleteCity } from "../api/cities.api";

import { ApiError } from "../api/http";

import { useAuth } from "./useAuth";

export function useCities() {
    const { session, invalidateSession } = useAuth();

    const [state, setState] = useState<LoadingState<City[]>>({
        status: "loading",
    });

    useEffect(() => {
        const controller = new AbortController();

        async function loadCities(): Promise<void> {
            try {
                const cities = await fetchCities(controller.signal);

                if (!controller.signal.aborted) {
                    setState({
                        status: "success",
                        data: cities,
                    });
                }
            } catch (error: unknown) {
                if (controller.signal.aborted) {
                    return;
                }

                console.error("Failed to load cities:", error);

                setState({
                    status: "error",
                    message:
                        error instanceof Error ? error.message : "Не вдалося завантажити міста.",
                });
            }
        }

        void loadCities();

        return () => {
            controller.abort();
        };
    }, []);

    async function authorizedRequest<T>(action: (token: string) => Promise<T>): Promise<T> {
        if (!session) {
            throw new Error("Потрібно увійти в обліковий запис.");
        }

        const token = session.token;

        try {
            return await action(token);
        } catch (error: unknown) {
            if (error instanceof ApiError && error.status === 401) {
                invalidateSession(token);

                throw new Error("Сесія завершилася. Увійдіть повторно.");
            }

            throw error;
        }
    }

    async function addCity(formData: CityFormData): Promise<void> {
        const newCity = await authorizedRequest((token) => createCity(formData, token));

        setState((previousState) => {
            if (previousState.status !== "success") {
                return previousState;
            }

            return {
                status: "success",
                data: [...previousState.data, newCity],
            };
        });
    }

    async function editCity(id: string, formData: CityFormData): Promise<void> {
        const updatedCity = await authorizedRequest((token) => updateCity(id, formData, token));

        setState((previousState) => {
            if (previousState.status !== "success") {
                return previousState;
            }

            return {
                status: "success",
                data: previousState.data.map((city) => (city.id === id ? updatedCity : city)),
            };
        });
    }

    async function removeCity(id: string): Promise<void> {
        await authorizedRequest((token) => deleteCity(id, token));

        setState((previousState) => {
            if (previousState.status !== "success") {
                return previousState;
            }

            return {
                status: "success",
                data: previousState.data.filter((city) => city.id !== id),
            };
        });
    }

    return {
        state,
        addCity,
        editCity,
        removeCity,
    };
}
