// Build finalizer.
//
// The editable Vite template is vite-index.html (so the committed, built
// index.html never becomes a build input). Vite names its single-file output
// after that input, so this script:
//
//   1. renames dist/vite-index.html -> dist/index.html  (for the Pages artifact)
//   2. copies it to the repo-root index.html            (for Pages' legacy
//      "deploy from branch" publisher, which serves the repo root verbatim)
//
// Step 2 is what keeps the live site working even while the repository's Pages
// source is still set to "Deploy from a branch".

import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const built = path.join(root, "dist", "vite-index.html");
const distIndex = path.join(root, "dist", "index.html");
const rootIndex = path.join(root, "index.html");

await mkdir(path.dirname(distIndex), { recursive: true });
await copyFile(built, distIndex);
await copyFile(built, rootIndex);

console.log("[finalize] dist/index.html + root index.html updated from build");
