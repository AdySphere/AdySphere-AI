import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// base "./" keeps asset paths relative so the build works from any sub-path,
// iframe, SharePoint library, Azure Static Web App or BC control add-in folder.
export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [react(), ...(mode === "single" ? [viteSingleFile()] : [])],
  build: { outDir: mode === "single" ? "dist-single" : "dist" },
  server: { port: 8080, host: true },
}));
