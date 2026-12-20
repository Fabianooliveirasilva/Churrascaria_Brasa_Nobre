import { expect, test } from "@playwright/test";

test("cabeçalhos de segurança e scripts com nonce", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (/content.security.policy/i.test(message.text()))
      errors.push(message.text());
  });
  const response = await page.goto("/");
  const headers = response!.headers();
  expect(headers["content-security-policy"]).toMatch(
    /script-src 'self' 'nonce-[^']+' 'strict-dynamic'/,
  );
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

test("endereço de acompanhamento inválido dá 404 em português", async ({
  page,
}) => {
  for (const path of ["/pedido/xyz", `/pedido/${"a".repeat(32)}`]) {
    const response = await page.goto(path);
    expect(response!.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Página não encontrada" }),
    ).toBeVisible();
  }
});
