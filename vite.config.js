import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: "127.0.0.1",
    watch: {
      // These dirs hold ~180k files (Python venv + ML datasets). Chokidar does
      // not read .gitignore, so without this it recursively watches all of them
      // and starves the libuv threadpool, leaving requests hanging forever.
      ignored: [
        "**/venv/**",
        "**/datasets/**",
        "**/runs/**",
        "**/__pycache__/**",
        "**/dist/**",
        "**/*.mp4",
      ],
    },
  },
});
