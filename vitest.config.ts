import { defineConfig } from "vitest/config";

const TEST_DB =
  "postgresql://postgres:postgres@127.0.0.1:5433/sgtest";

export default defineConfig({
  resolve: {
    alias: { "@": process.cwd() + "/src" },
  },
  test: {
    environment: "node",
    globals: true,
    include: ["tests/backend/**/*.test.ts"],
    env: {
      DATABASE_URL: TEST_DB,
      DIRECT_URL: TEST_DB,
      AUTH_SECRET: "test-only-secret-with-at-least-16-chars",
      SUPABASE_SERVICE_ROLE_KEY: "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      NODE_ENV: "test",
    },
    globalSetup: ["./tests/backend/global-setup.ts"],
    setupFiles: ["./tests/backend/setup.ts"],
    pool: "forks",
    poolOptions: { forks: { singleFork: true } },
  },
});
