import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

// Aplica as migrations no banco de teste (não destrutivo; os dados são limpos por resetDb).
export default function setup() {
  if (existsSync(".env")) process.loadEnvFile(".env");
  const url = process.env.DATABASE_URL_TEST;
  if (!url) throw new Error("DATABASE_URL_TEST não configurada");
  execSync("npx prisma migrate deploy", {
    stdio: "pipe",
    env: { ...process.env, DATABASE_URL: url },
  });
}
