import { expect, test } from "@playwright/test";
import { login, sql, uniqueIp } from "./helpers";

test.beforeEach(({ page }) => uniqueIp(page));

async function cleanup() {
  await sql(`DELETE FROM "Reservation" WHERE name LIKE 'E2E %'`);
  await sql(`DELETE FROM "Product" WHERE name LIKE 'E2E %'`);
  await sql(`DELETE FROM "MenuCategory" WHERE name LIKE 'E2E %'`);
  await sql(`DELETE FROM "RodizioPlan" WHERE name LIKE 'E2E %'`);
}
test.beforeAll(cleanup);
test.afterAll(cleanup);

test("preço alterado no painel aparece no cardápio", async ({ page }) => {
  await login(page);
  await page.goto("/admin/cardapio");
  await page.getByText("Nova categoria").click();
  const newCategory = page.getByRole("form", { name: "Nova categoria" });
  await newCategory.getByLabel("Nome").fill("E2E Categoria");
  await newCategory.getByRole("button", { name: "Salvar" }).click();

  const section = page.getByRole("region", { name: "E2E Categoria" });
  await section.getByText("Novo produto").click();
  const newProduct = section.getByRole("form", { name: "Novo produto" });
  await newProduct.getByLabel("Nome").fill("E2E Cupim");
  await newProduct.getByLabel("Descrição").fill("Assado lentamente");
  await newProduct.getByLabel("Preço (R$)").fill("55,00");
  await newProduct.getByRole("button", { name: "Salvar" }).click();

  await section.getByText("Editar E2E Cupim").click();
  const edit = section.getByRole("form", { name: "Editar E2E Cupim" });
  await edit.getByLabel("Preço (R$)").fill("61,50");
  await edit.getByRole("button", { name: "Salvar" }).click();
  await expect(edit.getByRole("status")).toHaveText("Salvo.");

  await page.goto("/cardapio");
  await expect(
    page.getByRole("article").filter({ hasText: "E2E Cupim" }),
  ).toContainText("61,50");
});

test("plano desativado some do site", async ({ page }) => {
  await login(page);
  await page.goto("/admin/rodizio");
  await page.getByText("Novo plano").click();
  const form = page.getByRole("form", { name: "Novo plano" });
  await form.getByLabel("Nome").fill("E2E Plano");
  await form.getByLabel("Descrição").fill("Teste");
  await form.getByLabel("Itens incluídos").fill("Tudo");
  await form.getByLabel("Condições").fill("Por pessoa");
  await form.getByLabel("Categoria de cliente 1").fill("Adulto");
  await form.getByLabel("Preço 1 (R$)").fill("70,00");
  await form.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByText("Editar E2E Plano")).toBeVisible();
  await page.goto("/rodizio");
  await expect(page.getByRole("heading", { name: "E2E Plano" })).toBeVisible();

  await page.goto("/admin/rodizio");
  await page.getByText("Editar E2E Plano").click();
  const edit = page.getByRole("form", { name: "Editar E2E Plano" });
  await edit.getByLabel("Ativo no site").uncheck();
  await edit.getByRole("button", { name: "Salvar" }).click();
  await expect(edit.getByRole("status")).toHaveText("Salvo.");
  await page.goto("/rodizio");
  await expect(page.getByRole("heading", { name: "E2E Plano" })).toHaveCount(0);
});

test("confirma uma reserva pendente", async ({ page }) => {
  await sql(
    `INSERT INTO "Reservation" (id, code, name, phone, date, time, "partySize", modality, "updatedAt")
     VALUES ('e2e-res', 'E2E234', 'E2E Carla', '11999998888', CURRENT_DATE + 5, '19:00', 2, 'UNDECIDED', now())`,
  );
  await login(page);
  await page.goto("/admin/reservas");
  const card = page.getByRole("article").filter({ hasText: "E2E Carla" });
  await card.getByRole("button", { name: "Confirmar" }).click();
  await expect(card).toHaveCount(0);
  await page.goto("/admin/reservas?status=CONFIRMED");
  await expect(card).toContainText("Confirmada");
  await expect(card.getByRole("button", { name: "Confirmar" })).toHaveCount(0);
});
