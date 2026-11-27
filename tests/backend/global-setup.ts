import { execFileSync } from "node:child_process";

export default function setup() {
  execFileSync(
    "npx",
    ["prisma", "db", "push", "--skip-generate", "--accept-data-loss"],
    {
      env: {
        ...process.env,
        DATABASE_URL: "file:./test.db",
        AUTH_SECRET: "test-only-secret-with-at-least-16-chars",
      },
      stdio: "ignore",
    },
  );
}
