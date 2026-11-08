import type { Theme } from "./types/city";

function initTheme(): void {
    const toggle = document.querySelector<HTMLButtonElement>(".theme-toggle");
    if (!toggle) return;

    const icon = toggle.querySelector<HTMLElement>(".theme-toggle__icon");
    const text = toggle.querySelector<HTMLElement>(".theme-toggle__text");
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

    const getSavedTheme = (): Theme | null => {
        try {
            const saved = localStorage.getItem("theme");
            return saved === "light" || saved === "dark" ? saved : null;
        } catch {
            return null;
        }
    };

    let selectedTheme = getSavedTheme();

    const applyTheme = (theme: Theme): void => {
        document.body.dataset.theme = theme;

        const isDark = theme === "dark";

        toggle.setAttribute("aria-pressed", String(isDark));
        toggle.setAttribute(
            "aria-label",
            isDark ? "Увімкнути світлу тему" : "Увімкнути темну тему",
        );

        if (icon) icon.textContent = isDark ? "☀" : "☾";
        if (text) text.textContent = isDark ? "Світла тема" : "Темна тема";
    };

    applyTheme(selectedTheme ?? (systemTheme.matches ? "dark" : "light"));

    toggle.addEventListener("click", () => {
        const nextTheme: Theme = document.body.dataset.theme === "dark" ? "light" : "dark";

        selectedTheme = nextTheme;

        try {
            localStorage.setItem("theme", nextTheme);
        } catch {
            // Тема працює навіть без доступу до сховища.
        }

        applyTheme(nextTheme);
    });

    systemTheme.addEventListener("change", (event) => {
        if (!selectedTheme) applyTheme(event.matches ? "dark" : "light");
    });
}

initTheme();
