import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  resolve: { tsconfigPaths: true },
  build: {
    target: "chrome116",
    modulePreload: { polyfill: false },
    rolldownOptions: {
      input: {
        popup: resolve(import.meta.dirname, "popup.html"),
        offscreen: resolve(import.meta.dirname, "offscreen.html"),
        background: resolve(import.meta.dirname, "src/background.ts"),
        "peak-limiter": resolve(import.meta.dirname, "src/audio/peak-limiter.ts"),
      },
      output: {
        entryFileNames: "[name].js",
      },
    },
  },
});
