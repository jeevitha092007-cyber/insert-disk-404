import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

// Build two entry pages. Vercel serves 404.html with a real
// HTTP 404 status for any URL that has no file.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        notfound: resolve(import.meta.dirname, "404.html"),
      },
    },
  },
});
