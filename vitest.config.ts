import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": process.cwd() + "/src" },
  },
  test: {
    environment: "node",
    globals: true,
    include: ["tests/backend/**/*.test.ts"],
    env: {
      DATABASE_URL: "file:./test.db",
      AUTH_SECRET: "test-only-secret-with-at-least-16-chars",
      NODE_ENV: "test",
    },
    globalSetup: ["./tests/backend/global-setup.ts"],
    setupFiles: ["./tests/backend/setup.ts"],
    pool: "forks",
    poolOptions: { forks: { singleFork: true } },
  },
});
