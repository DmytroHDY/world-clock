/* global process, fetch, AbortSignal, console */

import assert from "node:assert/strict";

const API_URL = (process.env.API_URL ?? "http://localhost:3000/api/v1").replace(/\/+$/, "");

let createdCityId;

async function request(path, method = "GET", body) {
    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(10000),
    });

    const data = response.status === 204 ? null : await response.json();

    return {
        status: response.status,
        data,
    };
}

function checkStatus(result, expected) {
    assert.equal(result.status, expected, `Expected HTTP ${expected}, received ${result.status}`);
}

async function runTests() {
    console.log("Starting World Clock API tests...\n");

    // 1. GET — отримання списку міст

    const list = await request("/cities");

    checkStatus(list, 200);

    assert.ok(Array.isArray(list.data.data));

    console.log("PASS: GET /cities");

    // 2. Перевірка пагінації

    const pagination = await request("/cities?page=1&limit=5");

    checkStatus(pagination, 200);

    assert.ok(pagination.data.data.length <= 5);

    assert.equal(pagination.data.pagination.page, 1);

    assert.equal(pagination.data.pagination.limit, 5);

    console.log("PASS: Pagination");

    // 3. Фільтрація за регіоном

    const filtered = await request("/cities?category=europe");

    checkStatus(filtered, 200);

    assert.ok(filtered.data.data.length > 0);

    assert.ok(filtered.data.data.every((city) => city.category === "europe"));

    console.log("PASS: Category filtering");

    // 4. POST — створення міста

    const newCity = {
        name: `Test City ${Date.now()}`,
        country: "Ukraine",
        timezone: "Europe/Kyiv",
        category: "europe",
        description: "Temporary city created during API testing.",
    };

    const created = await request("/cities", "POST", newCity);

    checkStatus(created, 201);

    createdCityId = created.data.data.id;

    assert.equal(typeof createdCityId, "string");

    assert.equal(created.data.data.name, newCity.name);

    console.log("PASS: POST /cities");

    // 5. GET — отримання міста за ID

    const found = await request(`/cities/${createdCityId}`);

    checkStatus(found, 200);

    assert.equal(found.data.data.id, createdCityId);

    console.log("PASS: GET /cities/:id");

    // 6. PUT — оновлення міста

    const updatedCity = {
        ...newCity,
        name: "Updated Test City",
        description: "Updated description for database testing.",
    };

    const updated = await request(`/cities/${createdCityId}`, "PUT", updatedCity);

    checkStatus(updated, 200);

    assert.equal(updated.data.data.name, updatedCity.name);

    const updatedRead = await request(`/cities/${createdCityId}`);

    checkStatus(updatedRead, 200);

    assert.equal(updatedRead.data.data.description, updatedCity.description);

    console.log("PASS: PUT /cities/:id");

    // 7. Перевірка параметризованих запитів

    const injection = encodeURIComponent("' OR 1=1 --");

    const injectionResult = await request(`/cities?search=${injection}`);

    checkStatus(injectionResult, 200);

    assert.equal(injectionResult.data.data.length, 0);

    console.log("PASS: SQL injection input");

    // 8. DELETE — видалення міста

    const deleted = await request(`/cities/${createdCityId}`, "DELETE");

    checkStatus(deleted, 204);

    console.log("PASS: DELETE /cities/:id");

    // 9. Перевірка, що місто видалено

    const missing = await request(`/cities/${createdCityId}`);

    checkStatus(missing, 404);

    createdCityId = undefined;

    console.log("PASS: Deleted city returns 404");

    console.log("\nAll API tests passed successfully!");
}

try {
    await runTests();
} catch (error) {
    console.error("\nAPI test failed:", error);

    process.exitCode = 1;
} finally {
    if (createdCityId) {
        try {
            const cleanup = await request(`/cities/${createdCityId}`, "DELETE");

            if (![204, 404].includes(cleanup.status)) {
                console.error("Cleanup failed:", cleanup.status);

                process.exitCode = 1;
            }
        } catch (error) {
            console.error("Cleanup failed:", error);

            process.exitCode = 1;
        }
    }
}
