import { expect, test } from "@playwright/test";
import { expectNoSeriousViolations } from "./axe";
import { login, uniqueIp } from "./helpers";

test.beforeEach(({ page }) => uniqueIp(page));

test("o painel exige login", async ({ page }) => {
  for (const path of [
    "/admin",
    "/admin/reservas",
    "/admin/pedidos",
    "/admin/cardapio",
    "/admin/rodizio",
    "/admin/horarios",
    "/admin/entrega",
    "/admin/configuracoes",
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login$/);
  }
  await expectNoSeriousViolations(page);
});

test("senha errada mostra erro genérico", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("E-mail").fill("ninguem@exemplo.local");
  await page.getByLabel("Senha").fill("senha-errada-123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "E-mail ou senha inválidos." }),
  ).toBeVisible();
});

test("entra, percorre o painel e sai", async ({ page }) => {
  await login(page);
  await expectNoSeriousViolations(page);
  const nav = page.getByRole("navigation", { name: "Painel" });
  for (const [link, heading] of [
    ["Reservas", "Reservas"],
    ["Pedidos", "Pedidos"],
    ["Cardápio", "Cardápio"],
    ["Rodízio", "Rodízio"],
    ["Horários", "Horários"],
    ["Entrega", "Áreas de entrega"],
    ["Ajustes", "Configurações"],
  ]) {
    await nav.getByRole("link", { name: link }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: heading }),
    ).toBeVisible();
    await expect(page).toHaveTitle(`${heading} (painel) — Brasa Nobre`);
    await expectNoSeriousViolations(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow, heading).toBeLessThanOrEqual(0);
  }
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});
