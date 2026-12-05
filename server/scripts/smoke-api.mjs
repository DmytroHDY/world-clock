/* global process, fetch, AbortSignal, console */

import assert from "node:assert/strict";
import process from "node:process";
import console from "node:console";
import { randomUUID } from "node:crypto";

const API_URL = (process.env.API_URL ?? "http://localhost:3000/api/v1").replace(/\/+$/, "");

const EMAIL = process.env.ADMIN_EMAIL;
const PASSWORD = process.env.ADMIN_PASSWORD;

const ORIGIN = process.env.TEST_ORIGIN ?? "http://localhost:5173";

let token;
let createdCityId;

async function request(path, method = "GET", body, authToken, extraHeaders = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...extraHeaders,
    };

    if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(10000),
        redirect: "error",
    });

    const text = await response.text();

    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = null;
        }
    }

    return {
        status: response.status,
        headers: response.headers,
        data,
    };
}

function checkStatus(result, expected) {
    assert.equal(result.status, expected, `Expected HTTP ${expected}, received ${result.status}`);
}

async function runTests() {
    if (!EMAIL || !PASSWORD) {
        throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required.");
    }

    console.log("\nStarting World Clock security and API tests...\n");

    // 1. Public catalog

    const list = await request("/cities");

    checkStatus(list, 200);

    assert.ok(Array.isArray(list.data.data));

    console.log("PASS: Public city catalog");

    // 2. Pagination

    const pagination = await request("/cities?page=1&limit=5");

    checkStatus(pagination, 200);

    assert.ok(pagination.data.data.length <= 5);

    assert.equal(pagination.data.pagination.page, 1);

    assert.equal(pagination.data.pagination.limit, 5);

    console.log("PASS: Pagination");

    // 3. Category filtering

    const filtered = await request("/cities?category=europe");

    checkStatus(filtered, 200);

    assert.ok(filtered.data.data.length > 0);

    assert.ok(filtered.data.data.every((city) => city.category === "europe"));

    console.log("PASS: Category filtering");

    // 4. SQL injection protection

    const injection = encodeURIComponent("' OR 1=1 --");

    const injectionResult = await request(`/cities?search=${injection}`);

    checkStatus(injectionResult, 200);

    assert.equal(injectionResult.data.data.length, 0);

    console.log("PASS: SQL injection input");

    // 5. Unauthorized POST

    const unauthorizedCreate = await request("/cities", "POST", {});

    checkStatus(unauthorizedCreate, 401);

    console.log("PASS: Unauthorized POST blocked");

    // 6. Unauthorized PUT

    const missingId = randomUUID();

    const unauthorizedUpdate = await request(`/cities/${missingId}`, "PUT", {});

    checkStatus(unauthorizedUpdate, 401);

    console.log("PASS: Unauthorized PUT blocked");

    // 7. Unauthorized DELETE

    const unauthorizedDelete = await request(`/cities/${missingId}`, "DELETE");

    checkStatus(unauthorizedDelete, 401);

    console.log("PASS: Unauthorized DELETE blocked");

    // 8. Invalid credentials

    const invalidLogin = await request("/auth/login", "POST", {
        email: EMAIL,
        password: randomUUID(),
    });

    checkStatus(invalidLogin, 401);

    console.log("PASS: Invalid credentials rejected");

    // 9. Invalid session token

    const invalidSession = await request("/auth/me", "GET", undefined, "0".repeat(64));

    checkStatus(invalidSession, 401);

    console.log("PASS: Invalid session rejected");

    // 10. Successful administrator login

    const login = await request("/auth/login", "POST", {
        email: EMAIL,
        password: PASSWORD,
    });

    checkStatus(login, 200);

    token = login.data.data.token;

    assert.equal(typeof token, "string");

    assert.match(token, /^[a-f0-9]{64}$/);

    assert.equal(login.data.data.user.role, "admin");

    assert.ok(!("password_hash" in login.data.data.user));

    assert.ok(Date.parse(login.data.data.expiresAt) > Date.now());

    assert.match(login.headers.get("cache-control") ?? "", /no-store/i);

    console.log("PASS: Administrator login");

    // 11. Authenticated session

    const me = await request("/auth/me", "GET", undefined, token);

    checkStatus(me, 200);

    assert.equal(me.data.data.role, "admin");

    assert.ok(!("password_hash" in me.data.data));

    console.log("PASS: Authenticated user");

    // 12. Create city

    const newCity = {
        name: `Test City ${Date.now()}`,
        country: "Austria",
        timezone: "Europe/Vienna",
        category: "europe",
        description: "Temporary city created during security testing.",
    };

    const created = await request("/cities", "POST", newCity, token);

    checkStatus(created, 201);

    createdCityId = created.data.data.id;

    assert.equal(typeof createdCityId, "string");

    assert.equal(created.data.data.name, newCity.name);

    console.log("PASS: Authorized city creation");

    // 13. Read city

    const found = await request(`/cities/${createdCityId}`);

    checkStatus(found, 200);

    assert.equal(found.data.data.id, createdCityId);

    console.log("PASS: Read created city");

    // 14. Update city

    const updatedCity = {
        ...newCity,
        name: "Updated Test City",
        description: "Updated description for security testing.",
    };

    const updated = await request(`/cities/${createdCityId}`, "PUT", updatedCity, token);

    checkStatus(updated, 200);

    assert.equal(updated.data.data.name, updatedCity.name);

    const updatedRead = await request(`/cities/${createdCityId}`);

    checkStatus(updatedRead, 200);

    assert.equal(updatedRead.data.data.description, updatedCity.description);

    console.log("PASS: Authorized city update");

    // 15. Delete city

    const deleted = await request(`/cities/${createdCityId}`, "DELETE", undefined, token);

    checkStatus(deleted, 204);

    console.log("PASS: Authorized city deletion");

    const missing = await request(`/cities/${createdCityId}`);

    checkStatus(missing, 404);

    createdCityId = undefined;

    console.log("PASS: Deleted city returns 404");

    // 16. Helmet security headers

    assert.equal(list.headers.get("x-content-type-options"), "nosniff");

    assert.ok(list.headers.get("content-security-policy"));

    assert.equal(list.headers.get("x-powered-by"), null);

    console.log("PASS: Security headers");

    // 17. Allowed CORS origin

    const allowedCors = await request("/cities", "GET", undefined, undefined, {
        Origin: ORIGIN,
    });

    checkStatus(allowedCors, 200);

    assert.equal(allowedCors.headers.get("access-control-allow-origin"), ORIGIN);

    console.log("PASS: Allowed CORS origin");

    // 18. CORS preflight for Authorization

    const preflight = await request("/cities", "OPTIONS", undefined, undefined, {
        Origin: ORIGIN,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "authorization,content-type",
    });

    checkStatus(preflight, 204);

    assert.match(preflight.headers.get("access-control-allow-headers") ?? "", /authorization/i);

    console.log("PASS: Authorization CORS preflight");

    // 19. Forbidden CORS origin

    const forbiddenCors = await request("/cities", "GET", undefined, undefined, {
        Origin: "https://untrusted.example",
    });

    checkStatus(forbiddenCors, 403);

    assert.equal(forbiddenCors.headers.get("access-control-allow-origin"), null);

    console.log("PASS: Forbidden CORS origin blocked");

    // 20. Logout

    const logout = await request("/auth/logout", "POST", undefined, token);

    checkStatus(logout, 204);

    console.log("PASS: Administrator logout");

    // 21. Revoked session

    const revokedSession = await request("/auth/me", "GET", undefined, token);

    checkStatus(revokedSession, 401);

    token = undefined;

    console.log("PASS: Revoked session rejected");

    console.log("\nAll security and API tests passed successfully!");
}

try {
    await runTests();
} catch (error) {
    console.error("\nAPI test failed:", error);

    process.exitCode = 1;
} finally {
    if (createdCityId && token) {
        try {
            const cleanup = await request(`/cities/${createdCityId}`, "DELETE", undefined, token);

            if (![204, 404].includes(cleanup.status)) {
                console.error("City cleanup failed.");

                process.exitCode = 1;
            }
        } catch {
            console.error("City cleanup failed.");

            process.exitCode = 1;
        }
    }

    if (token) {
        try {
            const cleanup = await request("/auth/logout", "POST", undefined, token);

            if (![204, 401].includes(cleanup.status)) {
                console.error("Session cleanup failed.");

                process.exitCode = 1;
            }
        } catch {
            console.error("Session cleanup failed.");

            process.exitCode = 1;
        }
    }
}
