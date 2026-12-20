import { existsSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import { Client } from "pg";

if (existsSync(".env")) process.loadEnvFile(".env");

export async function sql(query: string, values: unknown[] = []) {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    return await db.query(query, values);
  } finally {
    await db.end();
  }
}

/** Um IP por teste para não esbarrar nos limites de envio. */
export async function uniqueIp(page: Page) {
  const octet = () => Math.floor(Math.random() * 250) + 1;
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": `10.${octet()}.${octet()}.${octet()}`,
  });
}

export async function login(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("E-mail").fill(process.env.ADMIN_EMAIL!);
  await page.getByLabel("Senha").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Hoje" }),
  ).toBeVisible();
  await expect(page).toHaveTitle("Hoje (painel) — Brasa Nobre");
}
