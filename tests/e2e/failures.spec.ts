import { expect, test, type Page } from "@playwright/test";
import { uniqueIp } from "./helpers";

test.beforeEach(({ page }) => uniqueIp(page));

/** Derruba as chamadas de Server Action (POST), como numa queda de conexão. */
async function dropActions(page: Page) {
  await page.route("**/*", (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );
}

test("carrinho com falha de conexão oferece tentar de novo", async ({
  page,
}) => {
  await page.goto("/cardapio");
  await page.getByRole("button", { name: "Adicionar Picanha" }).click();
  await dropActions(page);
  await page.goto("/pedido");
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Não foi possível carregar o carrinho" }),
  ).toBeVisible();
  await page.unroute("**/*");
  await page.getByRole("button", { name: "Tentar de novo" }).click();
  await expect(page.getByTestId("subtotal")).toContainText("75,96");
});

test("carrinho que o servidor não aceita pode ser esvaziado", async ({
  page,
}) => {
  await page.goto("/cardapio");
  await page.evaluate(() => {
    const items = Array.from({ length: 31 }, (_, i) => ({
      productId: `item-${i}`,
      quantity: 1,
    }));
    localStorage.setItem("brasa:cart:v1", JSON.stringify(items));
  });
  await page.goto("/pedido");
  await page.getByRole("button", { name: "Esvaziar carrinho" }).click();
  await expect(page.getByText("Seu carrinho está vazio.")).toBeVisible();
});

test("horários da reserva com falha de conexão oferecem tentar de novo", async ({
  page,
}) => {
  await page.goto("/reservas");
  await dropActions(page);
  const day = new Date(Date.now() + 5 * 86_400_000);
  if (day.getUTCDay() === 1) day.setUTCDate(day.getUTCDate() + 1);
  await page.getByLabel("Data").fill(day.toISOString().slice(0, 10));
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Não foi possível carregar os horários" }),
  ).toBeVisible();
  await page.unroute("**/*");
  await page.getByRole("button", { name: "Tentar de novo" }).click();
  await expect(page.getByRole("radio", { name: /19:00/ })).toBeVisible();
});

test("envio de reserva sem conexão avisa e mantém o digitado", async ({
  page,
}) => {
  await page.goto("/reservas");
  await page.getByLabel("Nome").fill("Teste Sem Rede");
  await dropActions(page);
  await page.getByRole("button", { name: "Solicitar reserva" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Sem conexão" }),
  ).toBeVisible();
  await expect(page.getByLabel("Nome")).toHaveValue("Teste Sem Rede");
});
