const cityGrid = document.querySelector("#city-grid");
const citySearch = document.querySelector("#city-search");
const continentFilter = document.querySelector("#continent-filter");
const citiesStatus = document.querySelector("#cities-status");

const cityDialog = document.querySelector("#city-dialog");
const dialogTitle = document.querySelector("#city-dialog-title");
const dialogCountry = document.querySelector("#city-dialog-country");
const dialogContinent = document.querySelector("#city-dialog-continent");
const dialogTime = document.querySelector("#city-dialog-time");
const dialogDate = document.querySelector("#city-dialog-date");
const dialogTimezone = document.querySelector("#city-dialog-timezone");
const dialogDescription = document.querySelector("#city-dialog-description");
const dialogClose = cityDialog.querySelector("[data-close-dialog]");

const categoryNames = {
    europe: "Європа",
    america: "Америка",
    asia: "Азія",
    oceania: "Океанія"
};

let cities = [];
let activeCity = null;
let lastFocusedElement = null;

const timeFormatters = new Map();
const dateFormatters = new Map();

function getTimeFormatter(timezone) {
    if (!timeFormatters.has(timezone)) {
        timeFormatters.set(
            timezone,
            new Intl.DateTimeFormat("uk-UA", {
                timeZone: timezone,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false
            })
        );
    }

    return timeFormatters.get(timezone);
}

function getDateFormatter(timezone) {
    if (!dateFormatters.has(timezone)) {
        dateFormatters.set(
            timezone,
            new Intl.DateTimeFormat("uk-UA", {
                timeZone: timezone,
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            })
        );
    }

    return dateFormatters.get(timezone);
}

function getCategoryName(category) {
    return categoryNames[category] ?? category;
}

function getCityTime(timezone) {
    return getTimeFormatter(timezone).format(new Date());
}

function updateCityTimes() {
    cityGrid.querySelectorAll(".city-card").forEach((card) => {
        const city = cities.find(
            (item) => item.id === card.dataset.cityId
        );

        const timeElement = card.querySelector(".city-card__time");

        if (city && timeElement) {
            timeElement.textContent = getCityTime(city.timezone);
        }
    });

    if (cityDialog.open && activeCity) {
        updateDialogTime(activeCity);
    }
}

function updateDialogTime(city) {
    const now = new Date();

    try {
        dialogTime.textContent = getCityTime(city.timezone);
        dialogDate.textContent = getDateFormatter(city.timezone).format(now);
        dialogTime.dateTime = now.toISOString();
    } catch {
        dialogTime.textContent = "Час недоступний";
        dialogDate.textContent = "";
        dialogTime.removeAttribute("datetime");
    }
}

cityGrid.addEventListener("click", (event) => {
    const card = event.target.closest(".city-card");

    if (!card || !cityGrid.contains(card)) {
        return;
    }

    const city = cities.find(
        (item) => item.id === card.dataset.cityId
    );

    if (!city) {
        return;
    }

    openCityDialog(city, card);
});

function createCityCard(city) {
    const card = document.createElement("button");

    card.type = "button";
    card.className = "city-card";
    card.dataset.cityId = city.id;

    card.innerHTML = `
        <h3 class="city-card__name">${city.name}</h3>
        <p class="city-card__country">${city.country}</p>
        <span class="city-card__continent">
            ${categoryNames[city.category] ?? city.category}
        </span>
        <span class="city-card__time-label">Місцевий час</span>
        <time class="city-card__time">${getCityTime(city.timezone)}</time>
    `;

    return card;
}

function Cities() {
    const searchTerm = citySearch.value.trim().toLocaleLowerCase("uk-UA");
    const selectedCategory = continentFilter.value;

    const filteredCities = cities.filter((city) => {
        const searchableText = [
            city.name,
            city.country,
            city.timezone,
            city.description,
            getCategoryName(city.category)
        ]
            .join(" ")
            .toLocaleLowerCase("uk-UA");

        const matchesSearch = searchableText.includes(searchTerm);
        const matchesCategory =
            selectedCategory === "all" ||
            city.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    const fragment = document.createDocumentFragment();

    filteredCities.forEach((city) => {
        fragment.append(createCityCard(city));
    });

    cityGrid.replaceChildren(fragment);
    cityGrid.setAttribute("aria-busy", "false");

    citiesStatus.textContent = filteredCities.length
        ? `Знайдено міст: ${filteredCities.length} із ${cities.length}.`
        : "Міст за заданими критеріями не знайдено.";
}

function openCityDialog(city, trigger) {
    activeCity = city;
    lastFocusedElement = trigger;

    dialogTitle.textContent = city.name;
    dialogCountry.textContent = city.country;
    dialogContinent.textContent = getCategoryName(city.category);
    dialogTimezone.textContent = city.timezone;
    dialogDescription.textContent = city.description;

    updateDialogTime(city);
    cityDialog.showModal();
    dialogClose.focus();
}

function closeCityDialog() {
    if (cityDialog.open) {
        cityDialog.close();
    }
}

citySearch.addEventListener("input", renderCities);
continentFilter.addEventListener("change", renderCities);
dialogClose.addEventListener("click", closeCityDialog);

cityDialog.addEventListener("click", (event) => {
    if (event.target === cityDialog) {
        closeCityDialog();
    }
});

cityDialog.addEventListener("close", () => {
    if (lastFocusedElement?.isConnected) {
        lastFocusedElement.focus();
    }

    activeCity = null;
    lastFocusedElement = null;
});

async function loadCities() {
    try {
        const response = await fetch("data/cities.json");

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (
            !Array.isArray(data) ||
            !data.every((city) =>
                city &&
                typeof city.id === "string" &&
                typeof city.name === "string" &&
                typeof city.country === "string" &&
                typeof city.timezone === "string" &&
                typeof city.category === "string" &&
                typeof city.description === "string"
            )
        ) {
            throw new Error("Invalid cities data format.");
        }

        cities = data;
        renderCities();
        updateCityTimes();
    } catch (error) {
        console.error("Failed to load cities:", error);

        cityGrid.setAttribute("aria-busy", "false");
        cityGrid.replaceChildren();
        citiesStatus.textContent =
            "Не вдалося завантажити міста. Перевірте файл JSON і перезавантажте сторінку.";
    }
}

loadCities();

setInterval(updateCityTimes, 1000);
