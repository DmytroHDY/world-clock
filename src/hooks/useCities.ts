import { useEffect, useState } from "react";

import type {
    City,
    CityFormData,
    LoadingState,
} from "../types/city";

import {
    fetchCities,
    createCity,
} from "../api/cities.api";

export function useCities() {
    const [state, setState] = useState<LoadingState<City[]>>({
        status: "loading",
    });

    useEffect(() => {
        const controller = new AbortController();

        async function loadCities(): Promise<void> {
            try {
                const cities = await fetchCities(
                    controller.signal,
                );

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
                        error instanceof Error
                            ? error.message
                            : "Не вдалося завантажити міста.",
                });
            }
        }

        void loadCities();

        return () => {
            controller.abort();
        };
    }, []);

    async function addCity(
        formData: CityFormData,
    ): Promise<void> {
        const newCity = await createCity(formData);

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

    return {
        state,
        addCity,
    };
}