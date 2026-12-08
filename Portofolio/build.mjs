import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, "dist");
const files = [
    "index.html",
    "resume.html",
    "admin.html",
    "script.js",
    "resume.js",
    "language.js",
    "portfolio-api.js",
    "site-content.js",
    "inquiry.js",
    "network-clarity.js",
    "skill-analysis.js",
    "style.css",
    "redesign.css",
    "resume.css"
];
const publicAssetExtensions = new Set([".jpeg", ".jpg", ".mp4", ".pdf", ".png", ".webm"]);

function copyPublicAssets(source, destination) {
    mkdirSync(destination, { recursive: true });
    for (const entry of readdirSync(source)) {
        const sourcePath = path.join(source, entry);
        const destinationPath = path.join(destination, entry);
        if (statSync(sourcePath).isDirectory()) {
            copyPublicAssets(sourcePath, destinationPath);
        } else if (publicAssetExtensions.has(path.extname(entry).toLowerCase())) {
            copyFileSync(sourcePath, destinationPath);
        }
    }
}

for (const file of files) {
    if (!existsSync(path.join(root, file))) {
        throw new Error(`Required deployment file is missing: ${file}`);
    }
}
if (!existsSync(path.join(root, "img"))) {
    throw new Error("Required deployment directory is missing: img");
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const file of files) {
    copyFileSync(path.join(root, file), path.join(output, file));
}
copyPublicAssets(path.join(root, "img"), path.join(output, "img"));
console.log(`Built static portfolio in ${path.relative(root, output)}.`);
