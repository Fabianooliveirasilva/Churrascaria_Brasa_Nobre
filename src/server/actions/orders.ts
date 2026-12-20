"use server";

import { headers } from "next/headers";
import { DomainError } from "@/domain/errors";
import { logError } from "@/lib/logger";
import { cartItemsSchema, orderInputSchema } from "@/schemas/order";
import { rateLimit } from "../rate-limit";
import {
  createOrder,
  getCartPreview,
  simulatePayment,
} from "../services/orders";
import type { ActionResult } from "./result";

export async function previewCartAction(items: unknown) {
  const parsed = cartItemsSchema.safeParse(items);
  return parsed.success ? getCartPreview(parsed.data) : null;
}

export async function createOrderAction(
  input: unknown,
): Promise<ActionResult & { token?: string }> {
  const parsed = orderInputSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues)
      fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: "Confira os campos destacados.", fieldErrors };
  }
  try {
    const ip =
      (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "local";
    await rateLimit(`order:${ip}`, 10, 3600);
    const { trackingToken } = await createOrder(parsed.data);
    return { ok: true, token: trackingToken };
  } catch (error) {
    if (error instanceof DomainError)
      return { ok: false, error: error.message };
    logError("order_failed", error);
    return {
      ok: false,
      error:
        "Não foi possível enviar o pedido. Tente de novo ou ligue para a casa.",
    };
  }
}

export async function simulatePaymentAction(
  token: string,
): Promise<ActionResult> {
  try {
    await simulatePayment(String(token));
    return { ok: true };
  } catch (error) {
    if (error instanceof DomainError)
      return { ok: false, error: error.message };
    logError("payment_failed", error);
    return { ok: false, error: "Não foi possível agora. Tente de novo." };
  }
}
