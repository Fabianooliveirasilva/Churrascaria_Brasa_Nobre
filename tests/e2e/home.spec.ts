import { expect, test } from "@playwright/test";

test("a página inicial responde em pt-BR", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("heading", { level: 1, name: "Brasa Nobre" })).toBeVisible();
});
