
const themeToggle = document.querySelector(".theme-toggle");

if (themeToggle) {
    const themeIcon = themeToggle.querySelector(".theme-toggle__icon");
    const themeText = themeToggle.querySelector(".theme-toggle__text");
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

    function getInitialTheme() {
        const savedTheme = localStorage.getItem("theme");

        if (savedTheme === "light" || savedTheme === "dark") {
            return savedTheme;
        }

        return systemTheme.matches ? "dark" : "light";
    }

    function applyTheme(theme) {
        document.body.dataset.theme = theme;

        const isDark = theme === "dark";

        themeToggle.setAttribute("aria-pressed", String(isDark));
        themeToggle.setAttribute(
            "aria-label",
            isDark ? "Увімкнути світлу тему" : "Увімкнути темну тему"
        );

        if (themeIcon) {
            themeIcon.textContent = isDark ? "☀" : "☾";
        }

        if (themeText) {
            themeText.textContent = isDark ? "Світла тема" : "Темна тема";
        }
    }

    applyTheme(getInitialTheme());

    themeToggle.addEventListener("click", () => {
        const currentTheme = document.body.dataset.theme;
        const nextTheme = currentTheme === "dark" ? "light" : "dark";

        localStorage.setItem("theme", nextTheme);
        applyTheme(nextTheme);
    });

    systemTheme.addEventListener("change", (event) => {
        if (!localStorage.getItem("theme")) {
            applyTheme(event.matches ? "dark" : "light");
        }
    });
}
