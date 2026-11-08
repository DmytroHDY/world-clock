import { categoryNames, type City, type LoadingState, type RegionFilter } from "./types/city";
import { isCityCategory, isCityList } from "./utils/validation";

function initCities(): void {
    const grid = document.querySelector<HTMLElement>("#city-grid");
    const search = document.querySelector<HTMLInputElement>("#city-search");
    const filter = document.querySelector<HTMLSelectElement>("#continent-filter");
    const status = document.querySelector<HTMLElement>("#cities-status");
    const dialog = document.querySelector<HTMLDialogElement>("#city-dialog");
    const title = document.querySelector<HTMLElement>("#city-dialog-title");
    const country = document.querySelector<HTMLElement>("#city-dialog-country");
    const continent = document.querySelector<HTMLElement>("#city-dialog-continent");
    const time = document.querySelector<HTMLTimeElement>("#city-dialog-time");
    const date = document.querySelector<HTMLElement>("#city-dialog-date");
    const timezone = document.querySelector<HTMLElement>("#city-dialog-timezone");
    const description = document.querySelector<HTMLElement>("#city-dialog-description");
    const close = dialog?.querySelector<HTMLButtonElement>("[data-close-dialog]");

    if (
        !grid ||
        !search ||
        !filter ||
        !status ||
        !dialog ||
        !title ||
        !country ||
        !continent ||
        !time ||
        !date ||
        !timezone ||
        !description ||
        !close
    )
        return;

    let state: LoadingState<City[]> = { status: "loading" };
    let activeCity: City | null = null;
    let lastFocusedElement: HTMLElement | null = null;

    const timeFormatters = new Map<string, Intl.DateTimeFormat>();
    const dateFormatters = new Map<string, Intl.DateTimeFormat>();

    function getFormatter(zone: string, kind: "time" | "date"): Intl.DateTimeFormat {
        const cache = kind === "time" ? timeFormatters : dateFormatters;
        const existing = cache.get(zone);

        if (existing) return existing;

        const options: Intl.DateTimeFormatOptions =
            kind === "time"
                ? { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }
                : { weekday: "long", day: "numeric", month: "long", year: "numeric" };

        const formatter = new Intl.DateTimeFormat("uk-UA", {
            ...options,
            timeZone: zone,
        });

        cache.set(zone, formatter);

        return formatter;
    }

    function getCityTime(zone: string, now: Date): string {
        return getFormatter(zone, "time").format(now);
    }

    function createCityCard(city: City): HTMLButtonElement {
        const card = document.createElement("button");

        card.type = "button";
        card.className = "city-card";
        card.dataset.cityId = city.id;

        // Дані JSON вставляються як текст, а не як HTML.
        const addText = (tag: "span" | "time", className: string, content: string): void => {
            const element = document.createElement(tag);

            element.className = className;
            element.textContent = content;

            card.append(element);
        };

        addText("span", "city-card__name", city.name);
        addText("span", "city-card__country", city.country);
        addText("span", "city-card__continent", categoryNames[city.category]);
        addText("span", "city-card__time-label", "Місцевий час");
        addText("time", "city-card__time", getCityTime(city.timezone, new Date()));

        return card;
    }

    const renderCities = (): void => {
        grid.setAttribute("aria-busy", String(state.status === "loading"));

        if (state.status === "loading") {
            status.textContent = "Завантаження міст...";
            grid.replaceChildren();
            return;
        }

        if (state.status === "error") {
            status.textContent = state.message;
            grid.replaceChildren();
            return;
        }

        const cities = state.data;
        const term = search.value.trim().toLocaleLowerCase("uk-UA");

        const selected: RegionFilter = isCityCategory(filter.value) ? filter.value : "all";

        const filtered = cities.filter((city) => {
            const searchable = [
                city.name,
                city.country,
                city.timezone,
                city.description,
                categoryNames[city.category],
            ]
                .join(" ")
                .toLocaleLowerCase("uk-UA");

            return searchable.includes(term) && (selected === "all" || city.category === selected);
        });

        const fragment = document.createDocumentFragment();

        filtered.forEach((city) => fragment.append(createCityCard(city)));

        grid.replaceChildren(fragment);

        status.textContent = filtered.length
            ? `Знайдено міст: ${filtered.length} із ${cities.length}.`
            : "Міст за заданими критеріями не знайдено.";
    };

    const updateDialogTime = (city: City, now: Date): void => {
        time.textContent = getCityTime(city.timezone, now);
        time.dateTime = now.toISOString();
        date.textContent = getFormatter(city.timezone, "date").format(now);
    };

    const updateCityTimes = (): void => {
        if (state.status !== "success") return;

        const cities = state.data;
        const now = new Date();

        grid.querySelectorAll<HTMLButtonElement>(".city-card").forEach((card) => {
            const city = cities.find((item) => item.id === card.dataset.cityId);
            const element = card.querySelector<HTMLTimeElement>(".city-card__time");

            if (city && element) {
                element.textContent = getCityTime(city.timezone, now);
                element.dateTime = now.toISOString();
            }
        });

        if (dialog.open && activeCity) updateDialogTime(activeCity, now);
    };

    const openCityDialog = (city: City, trigger: HTMLElement): void => {
        activeCity = city;
        lastFocusedElement = trigger;

        title.textContent = city.name;
        country.textContent = city.country;
        continent.textContent = categoryNames[city.category];
        timezone.textContent = city.timezone;
        description.textContent = city.description;

        updateDialogTime(city, new Date());

        dialog.showModal();
        close.focus();
    };

    grid.addEventListener("click", (event) => {
        if (!(event.target instanceof Element) || state.status !== "success") return;

        const card = event.target.closest<HTMLButtonElement>(".city-card");

        if (!card || !grid.contains(card)) return;

        const city = state.data.find((item) => item.id === card.dataset.cityId);

        if (city) openCityDialog(city, card);
    });

    search.addEventListener("input", renderCities);
    filter.addEventListener("change", renderCities);
    close.addEventListener("click", () => dialog.close());

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
        if (lastFocusedElement?.isConnected) lastFocusedElement.focus();

        activeCity = null;
        lastFocusedElement = null;
    });

    const loadCities = async (): Promise<void> => {
        state = { status: "loading" };

        renderCities();

        try {
            const response = await fetch("./data/cities.json");

            if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

            const data: unknown = await response.json();

            if (!isCityList(data)) throw new Error("Invalid cities data format.");

            state = { status: "success", data };

            renderCities();
            updateCityTimes();
        } catch (error: unknown) {
            console.error("Failed to load cities:", error);

            state = {
                status: "error",
                message:
                    "Не вдалося завантажити міста. Перевірте файл JSON і перезавантажте сторінку.",
            };

            renderCities();
        }
    };

    void loadCities();

    window.setInterval(updateCityTimes, 1000);
}

initCities();
