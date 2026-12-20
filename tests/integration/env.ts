import { existsSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");

// resetDb apaga dados: nunca deixar apontar para um banco que não seja o de teste.
const url = process.env.DATABASE_URL_TEST;
if (!url || !new URL(url).pathname.endsWith("_test")) {
  throw new Error(
    "DATABASE_URL_TEST deve apontar para um banco terminado em _test",
  );
}
process.env.DATABASE_URL = url;
