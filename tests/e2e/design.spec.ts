import { expect, test } from "@playwright/test";
import { expectNoSeriousViolations } from "./axe";

test("vitrine do design system é acessível", async ({ page }) => {
  const response = await page.goto("/design");
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: "Design system" }),
  ).toBeVisible();
  await expectNoSeriousViolations(page);
});
