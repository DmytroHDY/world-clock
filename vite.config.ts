import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
    base: "./",
    build: {
        rollupOptions: {
            input: {
                main: fileURLToPath(new URL("./index.html", import.meta.url)),
                cities: fileURLToPath(new URL("./cities.html", import.meta.url)),
                contact: fileURLToPath(new URL("./contact.html", import.meta.url)),
            },
        },
    },
});
