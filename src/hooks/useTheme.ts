import { useEffect, useState } from "react";
import type { Theme } from "../types/city";

function getSavedTheme(): Theme | null {
    try {
        const savedTheme = localStorage.getItem("theme");

        if (savedTheme === "light" || savedTheme === "dark") {
            return savedTheme;
        }
    } catch {
        return null;
    }

    return null;
}

function getSystemTheme(): Theme {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useTheme() {
    const [selectedTheme, setSelectedTheme] = useState<Theme | null>(getSavedTheme);

    const [systemTheme, setSystemTheme] = useState<Theme>(getSystemTheme);

    const theme = selectedTheme ?? systemTheme;

    useEffect(() => {
        document.body.dataset.theme = theme;
    }, [theme]);

    useEffect(() => {
        const media = window.matchMedia("(prefers-color-scheme: dark)");

        const handleChange = (event: MediaQueryListEvent): void => {
            setSystemTheme(event.matches ? "dark" : "light");
        };

        media.addEventListener("change", handleChange);

        return () => {
            media.removeEventListener("change", handleChange);
        };
    }, []);

    function toggleTheme(): void {
        const nextTheme: Theme = theme === "dark" ? "light" : "dark";

        setSelectedTheme(nextTheme);

        try {
            localStorage.setItem("theme", nextTheme);
        } catch {
            // Перемикання теми працює навіть без localStorage.
        }
    }

    return {
        theme,
        toggleTheme,
    };
}
