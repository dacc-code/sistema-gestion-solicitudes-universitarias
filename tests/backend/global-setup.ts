import { execFileSync } from "node:child_process";

const URL = "postgresql://postgres:postgres@127.0.0.1:5433/sgtest";

export default function setup() {
  const env = { ...process.env, DATABASE_URL: URL, DIRECT_URL: URL };
  // El trigger de Supabase Auth referencia auth.users; se crea un stub en el Postgres de pruebas.
  execFileSync(
    "npx",
    [
      "prisma",
      "db",
      "execute",
      "--url",
      URL,
      "--stdin",
    ],
    {
      env,
      input:
        "CREATE SCHEMA IF NOT EXISTS auth; CREATE TABLE IF NOT EXISTS auth.users (id text PRIMARY KEY, email text, raw_user_meta_data jsonb);",
      stdio: ["pipe", "ignore", "pipe"],
    },
  );
  execFileSync("npx", ["prisma", "migrate", "deploy"], {
    env,
    stdio: "inherit",
  });
}
