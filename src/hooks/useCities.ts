import { useEffect, useState } from "react";

import type { City, CityFormData, LoadingState } from "../types/city";
import { isCityList } from "../utils/validation";

export function useCities() {
    const [state, setState] = useState<LoadingState<City[]>>({
        status: "loading",
    });

    useEffect(() => {
        const controller = new AbortController();

        async function loadCities(): Promise<void> {
            try {
                const response = await fetch(`${import.meta.env.BASE_URL}data/cities.json`, {
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }

                const data: unknown = await response.json();

                if (!isCityList(data)) {
                    throw new Error("Invalid cities data format.");
                }

                if (!controller.signal.aborted) {
                    setState({
                        status: "success",
                        data,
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
                        "Не вдалося завантажити міста. Перевірте файл JSON і перезавантажте сторінку.",
                });
            }
        }

        void loadCities();

        return () => {
            controller.abort();
        };
    }, []);

    function addCity(formData: CityFormData): void {
        const newCity: City = {
            ...formData,
            id: `city-${crypto.randomUUID()}`,
        };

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
