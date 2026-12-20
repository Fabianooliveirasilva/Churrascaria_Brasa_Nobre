import { expect, test } from "@playwright/test";
import { expectNoSeriousViolations } from "./axe";

// Usa os dados de demonstração do seed.
test("home apresenta as duas modalidades, horários e contato", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Picanha no espeto, fogo de verdade",
  );
  const compare = page.getByRole("region", {
    name: "Duas formas de aproveitar",
  });
  await expect(compare.getByRole("heading", { name: "Rodízio" })).toBeVisible();
  await expect(
    compare.getByRole("heading", { name: "À la carte" }),
  ).toBeVisible();
  const visit = page.getByRole("region", { name: "Visite a casa" });
  await expect(visit).toContainText("Terça a domingo");
  await expect(visit).toContainText("11:30–15:00 e 19:00–23:00");
  await expect(page.getByRole("contentinfo")).toContainText("Demonstração");
  await expect(page.getByRole("contentinfo")).toContainText(
    "Imagens ilustrativas",
  );
});

test("cardápio navega por categoria", async ({ page }) => {
  await page.goto("/cardapio");
  await page
    .getByRole("navigation", { name: "Categorias" })
    .getByRole("link", { name: "Bebidas" })
    .click();
  await expect(page).toHaveURL(/#bebidas$/);
  await expect(page.getByRole("heading", { name: "Bebidas" })).toBeInViewport();
  await expect(
    page.getByRole("article").filter({ hasText: "Picanha" }),
  ).toContainText("porção de 400 g");
});

test("rodízio mostra preços e não tem carrinho", async ({ page }) => {
  await page.goto("/rodizio");
  await expect(
    page.getByRole("article").filter({ hasText: "Rodízio Tradicional" }),
  ).toContainText("89,90");
  await expect(
    page.getByRole("button", { name: /adicionar|carrinho/i }),
  ).toHaveCount(0);
});

test("menu do celular abre e fecha pelo teclado", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menu" });
  const link = page.getByRole("banner").getByRole("link", { name: "Rodízio" });
  await expect(link).toBeHidden();
  await toggle.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(link).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});

for (const path of ["/", "/rodizio", "/cardapio", "/reservas"]) {
  test(`${path} sem violações graves de acessibilidade`, async ({ page }) => {
    await page.goto(path);
    await expectNoSeriousViolations(page);
  });

  test(`${path} sem rolagem horizontal`, async ({ page }) => {
    for (const width of [360, 768, 1440, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      expect(overflow, `largura ${width}`).toBeLessThanOrEqual(0);
    }
  });
}

test("créditos das fotos ficam acessíveis pelo rodapé", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Créditos das imagens" })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Créditos das imagens" }),
  ).toBeVisible();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Farofa" }),
  ).toContainText("CC");
  await expectNoSeriousViolations(page);
});

test("marca, carrinho e menu cabem numa linha no celular", async ({ page }) => {
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const banner = page.getByRole("banner");
    const brand = await banner
      .getByRole("link", { name: "Brasa Nobre" })
      .boundingBox();
    const menu = await banner
      .getByRole("button", { name: "Menu" })
      .boundingBox();
    expect(Math.abs(brand!.y - menu!.y), `largura ${width}`).toBeLessThan(12);
  }
});
