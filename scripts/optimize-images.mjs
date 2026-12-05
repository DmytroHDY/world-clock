import sharp from "sharp";
import console from "node:console";
import { stat, mkdir, writeFile } from "node:fs/promises";

const input = "public/images/world-timezones.png";

const output = "public/images/world-timezones.webp";

const original = await stat(input);

const info = await sharp(input)
    .resize({
        width: 1200,
        withoutEnlargement: true,
    })
    .webp({
        quality: 85,
        effort: 6,
    })
    .toFile(output);

const savedPercent = ((1 - info.size / original.size) * 100).toFixed(2);

await mkdir("src/assets", {
    recursive: true,
});

await writeFile(
    "src/assets/world-timezones.ts",
    `export const worldImage = {
    src: "images/world-timezones.webp",
    width: ${info.width},
    height: ${info.height},
} as const;\n`,
);

console.log("Image optimization completed.");

console.table({
    original: `${(original.size / 1024).toFixed(2)} KB`,
    optimized: `${(info.size / 1024).toFixed(2)} KB`,
    saved: `${savedPercent}%`,
    width: info.width,
    height: info.height,
});
