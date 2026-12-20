import { expect, test } from "@playwright/test";
import { expectNoSeriousViolations } from "./axe";
import { login, sql, uniqueIp } from "./helpers";

test.beforeEach(({ page }) => uniqueIp(page));
const cleanup = () => sql(`DELETE FROM "Order" WHERE name LIKE 'E2E %'`);
test.beforeAll(cleanup);
test.afterAll(cleanup);

test("pedido do site é conduzido no painel até ficar pronto", async ({
  page,
  browser,
}) => {
  await page.goto("/cardapio");
  await page
    .getByRole("article")
    .filter({ hasText: "Picanha" })
    .getByRole("button", { name: "Adicionar" })
    .click();
  await page.goto("/pedido");
  await page.getByRole("radio", { name: "Retirar no balcão" }).check();
  await page.getByLabel("Horário de retirada").selectOption("13:00");
  await page.getByLabel("Nome").fill("E2E Painel");
  await page.getByLabel("Telefone").fill("11987654321");
  await page.getByRole("radio", { name: "Pagar na retirada" }).check();
  await page.getByRole("button", { name: "Enviar pedido" }).click();
  await expect(page).toHaveURL(/\/pedido\/[\w-]{32}$/);

  const context = await browser.newContext();
  const admin = await context.newPage();
  await uniqueIp(admin);
  await login(admin);
  await admin
    .getByRole("navigation", { name: "Painel" })
    .getByRole("link", { name: "Pedidos" })
    .click();
  const card = admin.getByRole("article").filter({ hasText: "E2E Painel" });
  await expect(
    card.getByRole("button", { name: "Marcar como: Pronto para retirada" }),
  ).toHaveCount(0);
  await expectNoSeriousViolations(admin);
  for (const next of ["Confirmado", "Em preparo", "Pronto para retirada"]) {
    await card.getByRole("button", { name: `Marcar como: ${next}` }).click();
    await expect(card.getByTestId("status")).toHaveText(next);
  }
  await expect(
    card.getByRole("button", { name: /Saiu para entrega/ }),
  ).toHaveCount(0);
  await context.close();

  await page.reload();
  await expect(page.getByTestId("current-status")).toHaveText(
    "Pronto para retirada",
  );
});
