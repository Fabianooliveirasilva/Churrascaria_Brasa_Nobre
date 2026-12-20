import { randomBytes } from "node:crypto";
import { DomainError } from "@/domain/errors";
import { isOpenAt, nextOpening } from "@/domain/opening-hours";
import {
  canTransitionOrder,
  pickupTimeOptions,
  type OrderStatus,
} from "@/domain/orders";
import { calculateTotals, unitPriceCents } from "@/domain/pricing";
import { localDateTimeToInstant, toLocalParts } from "@/domain/time";
import { newCode } from "@/lib/codes";
import { maskPhone } from "@/lib/mask";
import { getNow } from "@/lib/now";
import type { CartItem } from "@/lib/cart";
import type { OrderInput } from "@/schemas/order";
import { prisma } from "../db";
import { simulatedPayments } from "../payments/simulated";
import { getOpeningHours, getSettings } from "./settings";

const TOKEN = /^[A-Za-z0-9_-]{32}$/;

async function loadProducts(items: CartItem[]) {
  const quantities = new Map<string, number>();
  for (const { productId, quantity } of items)
    quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
  const products = await prisma.product.findMany({
    where: { id: { in: [...quantities.keys()] } },
    include: { category: { select: { active: true } } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines: { product: (typeof products)[number]; quantity: number }[] = [];
  const unavailable: { productId: string; name: string }[] = [];
  for (const [productId, quantity] of quantities) {
    const product = byId.get(productId);
    const sellable =
      product &&
      product.active &&
      product.available &&
      product.availableOnline &&
      product.category.active &&
      (product.pricingUnit !== "WEIGHT_KG" || product.portionGrams);
    if (sellable) lines.push({ product, quantity });
    else
      unavailable.push({
        productId,
        name: product?.name ?? "Item removido do cardápio",
      });
  }
  return { lines, unavailable };
}

export async function getCartPreview(items: CartItem[]) {
  const { lines, unavailable } = await loadProducts(items);
  const priced = lines.map(({ product, quantity }) => {
    const unit = unitPriceCents(product);
    return {
      productId: product.id,
      name: product.name,
      portionGrams:
        product.pricingUnit === "WEIGHT_KG" ? product.portionGrams : null,
      quantity,
      unitPriceCents: unit,
      lineTotalCents: unit * quantity,
    };
  });
  return {
    lines: priced,
    subtotalCents: priced.reduce((sum, l) => sum + l.lineTotalCents, 0),
    unavailable,
  };
}

export async function getOrderingStatus(now = getNow()) {
  const [settings, shifts, areas] = await Promise.all([
    getSettings(),
    getOpeningHours(),
    prisma.deliveryArea.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, feeCents: true, estimatedMinutes: true },
    }),
  ]);
  const open = isOpenAt(shifts, now);
  return {
    minTotalCents: settings.orderMinTotalCents,
    pickup: {
      enabled: settings.pickupEnabled,
      times: settings.pickupEnabled
        ? pickupTimeOptions(shifts, now, settings.pickupPrepMinutes)
        : [],
    },
    delivery: {
      enabled: settings.deliveryEnabled,
      open,
      nextOpening: open ? null : nextOpening(shifts, now),
      areas,
    },
  };
}

export async function createOrder(
  input: OrderInput,
  now = getNow(),
): Promise<{ trackingToken: string }> {
  const [settings, shifts] = await Promise.all([
    getSettings(),
    getOpeningHours(),
  ]);
  const pickup = input.type === "PICKUP";
  if (pickup ? !settings.pickupEnabled : !settings.deliveryEnabled) {
    throw new DomainError(
      "SERVICE_DISABLED",
      `${pickup ? "A retirada" : "O delivery"} está pausado no momento.`,
    );
  }

  let scheduledFor: Date | null = null;
  let area: { id: string; feeCents: number; estimatedMinutes: number } | null =
    null;
  if (input.type === "PICKUP") {
    const options = pickupTimeOptions(shifts, now, settings.pickupPrepMinutes);
    if (!options.includes(input.pickupTime)) {
      throw new DomainError(
        "PICKUP_TIME_INVALID",
        "Esse horário de retirada não está mais disponível. Escolha outro.",
      );
    }
    scheduledFor = localDateTimeToInstant(
      toLocalParts(now).date,
      input.pickupTime,
    );
  } else {
    if (!isOpenAt(shifts, now)) {
      throw new DomainError(
        "STORE_CLOSED",
        "A casa está fechada agora. O delivery só funciona no horário de atendimento.",
      );
    }
    area = await prisma.deliveryArea.findFirst({
      where: { id: input.deliveryAreaId, active: true },
    });
    if (!area)
      throw new DomainError(
        "AREA_UNAVAILABLE",
        "Não entregamos nesse bairro no momento.",
      );
  }

  const allowed = [
    "PIX",
    "CARD_ONLINE",
    pickup ? "PAY_ON_PICKUP" : "PAY_ON_DELIVERY",
  ];
  if (!allowed.includes(input.paymentMethod)) {
    throw new DomainError(
      "VALIDATION",
      "Essa forma de pagamento não vale para este tipo de pedido.",
    );
  }

  const { lines, unavailable } = await loadProducts(input.items);
  if (unavailable.length > 0) {
    const names = unavailable.map((u) => u.name).join(", ");
    throw new DomainError(
      "PRODUCT_UNAVAILABLE",
      `Indisponível no momento: ${names}. Remova do carrinho para continuar.`,
    );
  }
  const totals = calculateTotals(lines, area?.feeCents ?? 0);
  if (totals.subtotalCents < settings.orderMinTotalCents) {
    throw new DomainError(
      "BELOW_MINIMUM",
      "O pedido está abaixo do valor mínimo.",
    );
  }

  const trackingToken = randomBytes(24).toString("base64url");
  const address = input.type === "DELIVERY" ? input.address : undefined;
  await prisma.order.create({
    data: {
      trackingToken,
      code: newCode(),
      type: input.type,
      name: input.name,
      phone: input.phone,
      scheduledFor,
      deliveryAreaId: area?.id,
      street: address?.street,
      number: address?.number,
      complement: address?.complement || null,
      reference: address?.reference || null,
      subtotalCents: totals.subtotalCents,
      deliveryFeeCents: totals.deliveryFeeCents,
      totalCents: totals.totalCents,
      estimatedMinutes: area?.estimatedMinutes ?? settings.pickupPrepMinutes,
      paymentMethod: input.paymentMethod,
      notes: input.notes || null,
      items: {
        create: totals.lines.map((line, i) => {
          const { product } = lines[i]!;
          return {
            productId: line.productId,
            name: product.name,
            pricingUnit: product.pricingUnit,
            portionGrams:
              product.pricingUnit === "WEIGHT_KG" ? product.portionGrams : null,
            unitPriceCents: line.unitPriceCents,
            quantity: line.quantity,
            lineTotalCents: line.lineTotalCents,
          };
        }),
      },
      events: { create: { status: "RECEIVED" } },
    },
  });
  return { trackingToken };
}

/** Visão pública do acompanhamento: sem nome, telefone completo ou endereço. */
export async function getOrderByToken(token: string) {
  if (!TOKEN.test(token)) return null;
  const order = await prisma.order.findUnique({
    where: { trackingToken: token },
    include: {
      items: {
        select: {
          id: true,
          name: true,
          quantity: true,
          portionGrams: true,
          lineTotalCents: true,
        },
      },
      events: {
        orderBy: { createdAt: "asc" },
        select: { status: true, createdAt: true },
      },
      deliveryArea: { select: { name: true } },
    },
  });
  if (!order) return null;
  return {
    code: order.code,
    type: order.type,
    status: order.status,
    phone: maskPhone(order.phone),
    areaName: order.deliveryArea?.name ?? null,
    scheduledFor: order.scheduledFor,
    estimatedMinutes: order.estimatedMinutes,
    subtotalCents: order.subtotalCents,
    deliveryFeeCents: order.deliveryFeeCents,
    totalCents: order.totalCents,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    payment: simulatedPayments.startPayment({
      code: order.code,
      totalCents: order.totalCents,
      method: order.paymentMethod,
    }),
    items: order.items,
    events: order.events,
  };
}

export async function updateOrderStatus(id: string, to: OrderStatus) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id } });
    if (!order) throw new DomainError("NOT_FOUND", "Pedido não encontrado.");
    const paidOnCompletion =
      to === "COMPLETED" && order.paymentMethod.startsWith("PAY_ON_");
    // O status atual entra no filtro: duas telas abertas não avançam duas vezes.
    const changed = canTransitionOrder(order.type, order.status, to)
      ? (
          await tx.order.updateMany({
            where: { id, status: order.status },
            data: {
              status: to,
              ...(paidOnCompletion ? { paymentStatus: "SIMULATED_PAID" } : {}),
            },
          })
        ).count
      : 0;
    if (!changed)
      throw new DomainError(
        "INVALID_TRANSITION",
        "Essa mudança de status não é permitida.",
      );
    await tx.orderStatusEvent.create({ data: { orderId: id, status: to } });
  });
}

export const simulatePayment = (token: string) =>
  simulatedPayments.confirmSimulated(token);

export function listOrders(type: "PICKUP" | "DELIVERY", finished: boolean) {
  const done: OrderStatus[] = ["COMPLETED", "CANCELLED"];
  return prisma.order.findMany({
    where: { type, status: finished ? { in: done } : { notIn: done } },
    orderBy: { createdAt: finished ? "desc" : "asc" },
    take: 100,
    include: { items: true, deliveryArea: { select: { name: true } } },
  });
}
