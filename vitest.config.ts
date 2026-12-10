import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    fileParallelism: false,
    hookTimeout: 30000,
    testTimeout: 15000,
    setupFiles: ["./tests/setup/vitest.setup.ts"],
    globalSetup: ["tests/setup/globalSetup.ts"],
  },
});
