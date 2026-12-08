import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  // Relative base so the build works when served from a subpath such as
  // https://<user>.github.io/<repo>/ (GitHub Pages project sites).
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: {
    // The repo-root index.html is the *built* single-file bundle, committed so
    // GitHub Pages' legacy "deploy from branch" publisher serves the real app
    // instead of the unbuilt source. The editable Vite template lives in
    // vite-index.html to avoid a build feeding on its own output.
    rollupOptions: {
      input: path.resolve(__dirname, "vite-index.html"),
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
