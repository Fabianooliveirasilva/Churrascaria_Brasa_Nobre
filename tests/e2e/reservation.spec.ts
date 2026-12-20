import { expect, test } from "@playwright/test";
import { expectNoSeriousViolations } from "./axe";
import { sql, uniqueIp } from "./helpers";

// Data futura que não cai na segunda (fechado no seed).
function openDate() {
  const day = new Date(Date.now() + 5 * 86_400_000);
  if (day.getUTCDay() === 1) day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
}

test.beforeEach(({ page }) => uniqueIp(page));

test.afterAll(async () => {
  await sql(`DELETE FROM "Reservation" WHERE name LIKE 'E2E %'`);
});

test("faz uma solicitação de reserva", async ({ page }) => {
  await page.goto("/reservas");
  await page.getByLabel("Data").fill(openDate());
  await page.getByRole("radio", { name: /19:00/ }).check();
  await page.getByLabel("Pessoas").fill("2");
  await page.getByRole("radio", { name: "Rodízio" }).check();
  await page
    .getByLabel("Qual rodízio?")
    .selectOption({ label: "Rodízio Tradicional" });
  await page.getByLabel("Nome").fill("E2E Ana");
  await page.getByLabel("Telefone").fill("(11) 98765-4321");
  await page.getByRole("button", { name: "Solicitar reserva" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Solicitação recebida — aguarde a confirmação",
    }),
  ).toBeVisible();
  await expect(page.getByText(/Código [A-Z2-9]{6}/)).toBeVisible();
});

test("mostra os erros por campo, mantém o digitado e foca o primeiro", async ({
  page,
}) => {
  await page.goto("/reservas");
  await page.getByLabel("Data").fill(openDate());
  await page.getByRole("radio", { name: /19:00/ }).check();
  await page.getByLabel("Nome").fill("E2E Bia");
  await page.getByLabel("Telefone").fill("123");
  await page.getByRole("button", { name: "Solicitar reserva" }).click();
  await expect(page.getByText("Informe o telefone com DDD.")).toBeVisible();
  await expect(page.getByLabel("Telefone")).toBeFocused();
  await expect(page.getByLabel("Nome")).toHaveValue("E2E Bia");
  await expectNoSeriousViolations(page);
});

test("grupo grande é orientado a ligar", async ({ page }) => {
  await page.goto("/reservas");
  await page.getByLabel("Pessoas").fill("20");
  await expect(
    page.getByText(/Para grupos com mais de 12 pessoas, ligue/),
  ).toBeVisible();
});

test("o que é digitado em conexão lenta não se perde", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.goto("/reservas", { waitUntil: "commit" });
  await page.getByLabel("Pessoas").fill("20");
  await expect(
    page.getByText(/Para grupos com mais de 12 pessoas, ligue/),
  ).toBeVisible();
});
