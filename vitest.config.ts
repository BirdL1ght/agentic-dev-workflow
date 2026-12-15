import { defineConfig } from "vitest/config";

export default defineConfig({
  cacheDir: process.env.VITEST_CACHE_DIR ?? "node_modules/.vite",
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
