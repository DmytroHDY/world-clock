import { isValidTimezone } from "./utils/validation";

function initClock(): void {
    const citySelect = document.querySelector<HTMLSelectElement>("#city-select");
    const clock = document.querySelector<HTMLElement>("#clock");
    const date = document.querySelector<HTMLElement>("#date");

    if (!citySelect || !clock || !date) return;

    const updateClock = (): void => {
        const timezone = citySelect.value;
        if (!isValidTimezone(timezone)) {
            clock.textContent = "Час недоступний";
            date.textContent = "";
            return;
        }

        const now = new Date();

        clock.textContent = new Intl.DateTimeFormat("uk-UA", {
            timeZone: timezone,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
        }).format(now);

        date.textContent = new Intl.DateTimeFormat("uk-UA", {
            timeZone: timezone,
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        }).format(now);
    };

    citySelect.addEventListener("change", updateClock);
    updateClock();
    window.setInterval(updateClock, 1000);
}

initClock();
