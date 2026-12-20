import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { prisma } from "@/server/db";
import {
  createOrder,
  getCartPreview,
  getOrderByToken,
  getOrderingStatus,
  simulatePayment,
  updateOrderStatus,
} from "@/server/services/orders";
import { resetDb, seedBasics, type SeedRefs } from "./helpers";

// sábado 12:00 em SP (loja aberta) e 16:00 (fechada entre turnos)
const open = new Date("2026-12-19T15:00:00Z");
const closed = new Date("2026-12-19T19:00:00Z");
const code = (value: string) => ({ code: value });

let refs: SeedRefs;
beforeEach(async () => {
  await resetDb();
  refs = await seedBasics();
});
afterAll(() => prisma.$disconnect());

const items = () => [
  { productId: refs.weightProductId, quantity: 2 },
  { productId: refs.unitProductId, quantity: 3 },
];
const pickup = () => ({
  type: "PICKUP" as const,
  items: items(),
  name: "Ana Souza",
  phone: "11987654321",
  pickupTime: "13:00",
  paymentMethod: "PIX" as const,
});
const delivery = () => ({
  type: "DELIVERY" as const,
  items: items(),
  name: "Ana Souza",
  phone: "11987654321",
  deliveryAreaId: refs.areaId,
  address: { street: "Rua das Brasas", number: "42" },
  paymentMethod: "PAY_ON_DELIVERY" as const,
});
const load = (token: string) =>
  prisma.order.findUniqueOrThrow({
    where: { trackingToken: token },
    include: { items: true, events: true },
  });

describe("criação de pedidos", () => {
  test("delivery grava totais do servidor, itens copiados e o primeiro evento", async () => {
    const { trackingToken } = await createOrder(delivery(), open);
    expect(trackingToken).toMatch(/^[A-Za-z0-9_-]{32}$/);
    const order = await load(trackingToken);
    expect(order).toMatchObject({
      subtotalCents: 17892,
      deliveryFeeCents: 800,
      totalCents: 18692,
      estimatedMinutes: 45,
      status: "RECEIVED",
      paymentStatus: "PENDING",
    });
    expect(
      order.items.map((i) => [i.name, i.unitPriceCents, i.quantity]).sort(),
    ).toEqual([
      ["Picanha", 7596, 2],
      ["Refrigerante", 900, 3],
    ]);
    expect(order.events.map((e) => e.status)).toEqual(["RECEIVED"]);
  });

  test("retirada agenda o horário de hoje e não cobra taxa", async () => {
    const order = await load((await createOrder(pickup(), open)).trackingToken);
    expect(order).toMatchObject({
      deliveryFeeCents: 0,
      totalCents: 17892,
      estimatedMinutes: 30,
    });
    expect(order.scheduledFor?.toISOString()).toBe("2026-12-19T16:00:00.000Z");
  });

  test("usa o preço atual do banco, não o da hora em que o carrinho foi montado", async () => {
    await prisma.product.update({
      where: { id: refs.unitProductId },
      data: { priceCents: 1000 },
    });
    const order = await load((await createOrder(pickup(), open)).trackingToken);
    expect(order.totalCents).toBe(15192 + 3000);
  });

  test.each([
    ["indisponível", { available: false }],
    ["desativado", { active: false }],
    ["fora da venda online", { availableOnline: false }],
  ])("recusa item %s citando o nome", async (_, data) => {
    await prisma.product.update({ where: { id: refs.unitProductId }, data });
    await expect(createOrder(pickup(), open)).rejects.toMatchObject({
      code: "PRODUCT_UNAVAILABLE",
      message: expect.stringContaining("Refrigerante"),
    });
    expect(await prisma.order.count()).toBe(0);
  });

  test("recusa item de categoria desativada ou inexistente", async () => {
    await expect(
      createOrder(
        { ...pickup(), items: [{ productId: "nao-existe", quantity: 1 }] },
        open,
      ),
    ).rejects.toMatchObject(code("PRODUCT_UNAVAILABLE"));
    await prisma.menuCategory.update({
      where: { id: refs.categoryId },
      data: { active: false },
    });
    await expect(createOrder(pickup(), open)).rejects.toMatchObject(
      code("PRODUCT_UNAVAILABLE"),
    );
  });

  test("delivery: loja fechada, área inativa e serviço desligado", async () => {
    await expect(createOrder(delivery(), closed)).rejects.toMatchObject(
      code("STORE_CLOSED"),
    );
    await prisma.deliveryArea.update({
      where: { id: refs.areaId },
      data: { active: false },
    });
    await expect(createOrder(delivery(), open)).rejects.toMatchObject(
      code("AREA_UNAVAILABLE"),
    );
    await prisma.businessSettings.update({
      where: { id: "singleton" },
      data: { deliveryEnabled: false },
    });
    await expect(createOrder(delivery(), open)).rejects.toMatchObject(
      code("SERVICE_DISABLED"),
    );
  });

  test("retirada: horário fora das opções, pedido mínimo e pagamento errado", async () => {
    await expect(
      createOrder({ ...pickup(), pickupTime: "12:15" }, open),
    ).rejects.toMatchObject(code("PICKUP_TIME_INVALID"));
    await expect(
      createOrder({ ...pickup(), pickupTime: "16:00" }, open),
    ).rejects.toMatchObject(code("PICKUP_TIME_INVALID"));
    await expect(
      createOrder(
        {
          ...pickup(),
          items: [{ productId: refs.unitProductId, quantity: 1 }],
        },
        open,
      ),
    ).rejects.toMatchObject(code("BELOW_MINIMUM"));
    await expect(
      createOrder({ ...pickup(), paymentMethod: "PAY_ON_DELIVERY" }, open),
    ).rejects.toMatchObject(code("VALIDATION"));
  });
});

describe("depois do pedido", () => {
  test("prévia do carrinho separa o que ficou indisponível", async () => {
    await prisma.product.update({
      where: { id: refs.unitProductId },
      data: { available: false },
    });
    const preview = await getCartPreview([
      ...items(),
      { productId: "sumiu", quantity: 1 },
    ]);
    expect(preview.subtotalCents).toBe(15192);
    expect(preview.lines.map((l) => l.name)).toEqual(["Picanha"]);
    expect(preview.unavailable.map((u) => u.name).sort()).toEqual([
      "Item removido do cardápio",
      "Refrigerante",
    ]);
  });

  test("situação do delivery fora do horário", async () => {
    const status = await getOrderingStatus(closed);
    expect(status.delivery).toMatchObject({
      enabled: true,
      open: false,
      nextOpening: "hoje às 19:00",
    });
    expect(status.pickup.times[0]).toBe("19:00");
    expect(status.delivery.areas).toEqual([
      { id: refs.areaId, name: "Centro", feeCents: 800, estimatedMinutes: 45 },
    ]);
  });

  test("status segue o fluxo do tipo e grava o histórico", async () => {
    const { trackingToken } = await createOrder(delivery(), open);
    const { id } = await load(trackingToken);
    await expect(updateOrderStatus(id, "PREPARING")).rejects.toMatchObject(
      code("INVALID_TRANSITION"),
    );
    for (const status of [
      "CONFIRMED",
      "PREPARING",
      "OUT_FOR_DELIVERY",
      "COMPLETED",
    ] as const) {
      await updateOrderStatus(id, status);
    }
    const order = await load(trackingToken);
    expect(order.events).toHaveLength(5);
    expect(order.paymentStatus).toBe("SIMULATED_PAID");
    await expect(updateOrderStatus(id, "CANCELLED")).rejects.toMatchObject(
      code("INVALID_TRANSITION"),
    );
  });

  test("pagamento simulado só vale para Pix ou cartão", async () => {
    const paid = await createOrder(pickup(), open);
    await simulatePayment(paid.trackingToken);
    expect((await load(paid.trackingToken)).paymentStatus).toBe(
      "SIMULATED_PAID",
    );
    const later = await createOrder(delivery(), open);
    await expect(simulatePayment(later.trackingToken)).rejects.toMatchObject(
      code("VALIDATION"),
    );
  });

  test("acompanhamento não expõe nome, telefone nem endereço", async () => {
    const { trackingToken } = await createOrder(delivery(), open);
    const view = await getOrderByToken(trackingToken);
    expect(view).toMatchObject({
      phone: "(11) *****-4321",
      areaName: "Centro",
      totalCents: 18692,
    });
    expect(JSON.stringify(view)).not.toMatch(/Ana|987654321|Rua das Brasas/);
  });

  test("token inexistente ou malformado não encontra nada", async () => {
    await createOrder(pickup(), open);
    for (const token of [
      "x",
      "a".repeat(32),
      "../../etc/passwd",
      "%".repeat(32),
      "",
    ]) {
      expect(await getOrderByToken(token)).toBeNull();
    }
  });
});
