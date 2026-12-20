import { expect, test, type Page } from "@playwright/test";
import { expectNoSeriousViolations } from "./axe";
import { sql, uniqueIp } from "./helpers";

test.beforeEach(({ page }) => uniqueIp(page));
test.afterAll(async () => {
  await sql(`DELETE FROM "Order" WHERE name LIKE 'E2E %'`);
});

const add = (page: Page, product: string) =>
  page
    .getByRole("article")
    .filter({ hasText: product })
    .getByRole("button", { name: "Adicionar" })
    .click();

async function fillCart(page: Page) {
  await page.goto("/cardapio");
  await add(page, "Picanha");
  await add(page, "Refrigerante");
}

test("carrinho soma, muda quantidade e sobrevive ao recarregar", async ({
  page,
}) => {
  await fillCart(page);
  const cart = page.getByRole("banner").getByRole("link", { name: /Carrinho/ });
  await expect(cart).toContainText("2");
  await cart.click();
  await page.getByRole("button", { name: "Aumentar Picanha" }).click();
  await expect(page.getByTestId("subtotal")).toContainText("160,92");
  await page.reload();
  await expect(cart).toContainText("3");
  await expect(page.getByTestId("subtotal")).toContainText("160,92");
});

test("retirada com Pix chega ao acompanhamento e simula o pagamento", async ({
  page,
}) => {
  await fillCart(page);
  await page.goto("/pedido");
  await page.getByRole("radio", { name: "Retirar no balcão" }).check();
  await page.getByLabel("Horário de retirada").selectOption("13:00");
  await page.getByLabel("Nome").fill("E2E Retirada");
  await page.getByLabel("Telefone").fill("(11) 98765-4321");
  await page.getByRole("radio", { name: "Pix (simulado)" }).check();
  await expectNoSeriousViolations(page);
  await page.getByRole("button", { name: "Enviar pedido" }).click();
  await expect(page).toHaveURL(/\/pedido\/[\w-]{32}$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pedido");
  await expect(page.getByText("Recebido").first()).toBeVisible();
  await expect(
    page.getByText("DEMONSTRAÇÃO — nenhum valor será cobrado"),
  ).toBeVisible();
  await expect(page.getByText("(11) *****-4321")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("E2E Retirada");
  await page.getByRole("button", { name: "Simular pagamento" }).click();
  await expect(page.getByText("Pagamento simulado confirmado.")).toBeVisible();
  await expectNoSeriousViolations(page);
  await expect(
    page.getByRole("banner").getByRole("link", { name: /Carrinho/ }),
  ).toContainText("0");
});

test("delivery mostra taxa e total do bairro", async ({ page }) => {
  await fillCart(page);
  await page.goto("/pedido");
  await page.getByRole("radio", { name: "Receber em casa" }).check();
  await page
    .getByLabel("Bairro")
    .selectOption({ label: "Centro — R$ 8,00, cerca de 40 min" });
  await expect(page.getByTestId("total")).toContainText("92,96");
  await page.getByRole("button", { name: "Enviar pedido" }).click();
  await expect(page.getByText("Informe a rua.").first()).toBeVisible();
  await page.getByLabel("Rua").fill("Rua das Brasas");
  await page.getByLabel("Número").fill("42");
  await page.getByLabel("Nome").fill("E2E Entrega");
  await page.getByLabel("Telefone").fill("11987654321");
  await page.getByRole("radio", { name: "Pagar na entrega" }).check();
  await page.getByRole("button", { name: "Enviar pedido" }).click();
  await expect(page).toHaveURL(/\/pedido\/[\w-]{32}$/);
  await expect(page.locator("body")).not.toContainText("Rua das Brasas");
  await expect(
    page.getByRole("button", { name: "Simular pagamento" }),
  ).toHaveCount(0);
});

test("item desativado depois de ir ao carrinho é nomeado e pode ser removido", async ({
  page,
}) => {
  await fillCart(page);
  await sql(
    `UPDATE "Product" SET available = false WHERE slug = 'refrigerante'`,
  );
  try {
    await page.goto("/pedido");
    await expect(
      page.getByRole("alert").filter({ hasText: "Refrigerante" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Enviar pedido" }),
    ).toBeDisabled();
    await page.getByRole("button", { name: "Remover Refrigerante" }).click();
    await expect(
      page.getByRole("button", { name: "Enviar pedido" }),
    ).toBeEnabled();
  } finally {
    await sql(
      `UPDATE "Product" SET available = true WHERE slug = 'refrigerante'`,
    );
  }
});

test("fora do horário o delivery fica indisponível e avisa quando abre", async ({
  page,
}) => {
  const saved = await sql(
    `SELECT id FROM "OpeningHours" WHERE active AND "opensAt" < '19:00'`,
  );
  const ids = saved.rows.map((r) => r.id);
  await sql(`UPDATE "OpeningHours" SET active = false WHERE id = ANY($1)`, [
    ids,
  ]);
  try {
    await fillCart(page);
    await page.goto("/pedido");
    await expect(
      page.getByRole("radio", { name: "Receber em casa" }),
    ).toBeDisabled();
    await expect(page.getByText(/Delivery abre hoje às 19:00/)).toBeVisible();
  } finally {
    await sql(`UPDATE "OpeningHours" SET active = true WHERE id = ANY($1)`, [
      ids,
    ]);
  }
});

test("carrinho vazio convida a ver o cardápio", async ({ page }) => {
  await page.goto("/pedido");
  await expect(page.getByText("Seu carrinho está vazio.")).toBeVisible();
  await expect(
    page.getByRole("main").getByRole("link", { name: "Ver cardápio" }),
  ).toBeVisible();
});
