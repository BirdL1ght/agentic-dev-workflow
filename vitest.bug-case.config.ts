import { defineConfig } from "vitest/config";

export default defineConfig({
  cacheDir: process.env.VITEST_CACHE_DIR ?? "node_modules/.vite-bug-case",
  test: {
    include: ["examples/ai-bug-case/**/*.test.ts"],
    environment: "node",
  },
});
