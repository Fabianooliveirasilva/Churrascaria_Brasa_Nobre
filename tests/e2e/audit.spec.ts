import { expect, test, type Page } from "@playwright/test";
import { expectNoSeriousViolations } from "./axe";
import { login, sql, uniqueIp } from "./helpers";

const WIDTHS = [360, 390, 768, 1024, 1440, 2560];
const TOKEN = "E2E".padEnd(32, "a");
const PUBLIC = [
  "/",
  "/rodizio",
  "/cardapio",
  "/reservas",
  "/pedido",
  "/creditos",
  `/pedido/${TOKEN}`,
  "/nao-existe",
];
const ADMIN = [
  "",
  "/reservas",
  "/pedidos?tipo=DELIVERY",
  "/cardapio",
  "/rodizio",
  "/horarios",
  "/entrega",
  "/configuracoes",
];

const cleanup = async () => {
  await sql(`DELETE FROM "Order" WHERE name LIKE 'E2E %'`);
  await sql(`DELETE FROM "Reservation" WHERE name LIKE 'E2E %'`);
};

test.beforeAll(async () => {
  await cleanup();
  // Um pedido com textos longos, para as telas de acompanhamento e do painel.
  await sql(
    `INSERT INTO "Order" (id, "trackingToken", code, type, name, phone, street, number, reference, "deliveryAreaId",
       "subtotalCents", "deliveryFeeCents", "totalCents", "estimatedMinutes", "paymentMethod", notes, "updatedAt")
     SELECT 'e2e-audit', $1, 'E2EAUD', 'DELIVERY', 'E2E Nome Muito Comprido Para Testar Quebra De Linha', '11999998888',
       'Rua Comandante Antônio Carlos de Albuquerque Figueiredo', '12345', $2, id, 7596, 800, 8396, 40, 'PIX', $2, now()
     FROM "DeliveryArea" LIMIT 1`,
    [TOKEN, "x".repeat(110)],
  );
  await sql(
    `INSERT INTO "Reservation" (id, code, name, phone, date, time, "partySize", modality, notes, "updatedAt")
     VALUES ('e2e-audit-res', 'E2EAU2', $1, '11999998888', CURRENT_DATE + 5, '19:00', 2, 'UNDECIDED', $2, now())`,
    ["E2E " + "N".repeat(70), "y".repeat(400)],
  );
});
test.afterAll(cleanup);
test.beforeEach(({ page }) => uniqueIp(page));

async function expectNoOverflow(page: Page, path: string) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow, `${path} em ${width}px`).toBeLessThanOrEqual(0);
  }
}

test("páginas públicas: sem violações graves e sem rolagem lateral", async ({
  page,
}) => {
  test.setTimeout(120_000);
  for (const path of PUBLIC) {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await expectNoSeriousViolations(page);
    await expectNoOverflow(page, path);
  }
});

test("painel: sem violações graves e sem rolagem lateral, com formulários abertos", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await login(page);
  for (const path of ADMIN) {
    await page.goto(`/admin${path}`);
    await page.waitForLoadState("networkidle");
    await page.evaluate(() =>
      document.querySelectorAll("details").forEach((d) => (d.open = true)),
    );
    await expectNoSeriousViolations(page);
    await expectNoOverflow(page, `/admin${path}`);
  }
});
