"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { DomainError } from "@/domain/errors";
import { logError } from "@/lib/logger";
import {
  categorySchema,
  deliveryAreaSchema,
  openingHoursSchema,
  productFlagsSchema,
  productSchema,
  rodizioPlanSchema,
  settingsSchema,
} from "@/schemas/admin";
import { assertAdmin } from "../require-admin";
import * as admin from "../services/admin";
import { updateOrderStatus } from "../services/orders";
import type { ActionResult } from "./result";

/** Sessão → validação → service. Toda action exportada passa por aqui. */
async function run<S extends z.ZodType>(
  schema: S,
  input: unknown,
  task: (data: z.output<S>) => Promise<unknown>,
): Promise<ActionResult> {
  try {
    await assertAdmin(await headers());
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues)
        fieldErrors[issue.path.join(".")] ??= issue.message;
      return { ok: false, error: "Confira os campos destacados.", fieldErrors };
    }
    await task(parsed.data);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    if (error instanceof DomainError)
      return { ok: false, error: error.message };
    logError("admin_action_failed", error);
    return { ok: false, error: "Não foi possível salvar. Tente de novo." };
  }
}

export async function saveCategory(input: unknown) {
  return run(categorySchema, input, admin.upsertCategory);
}

export async function saveProduct(input: unknown) {
  return run(productSchema, input, admin.upsertProduct);
}

export async function setProductFlagsAction(id: string, flags: unknown) {
  return run(
    z.object({ id: z.string(), flags: productFlagsSchema }),
    { id, flags },
    (data) => admin.setProductFlags(data.id, data.flags),
  );
}

export async function saveRodizioPlan(input: unknown) {
  return run(rodizioPlanSchema, input, admin.upsertRodizioPlan);
}

export async function saveDeliveryArea(input: unknown) {
  return run(deliveryAreaSchema, input, admin.upsertDeliveryArea);
}

export async function saveOpeningHours(input: unknown) {
  return run(openingHoursSchema, input, admin.replaceOpeningHours);
}

export async function saveSettings(input: unknown) {
  return run(settingsSchema, input, admin.updateSettings);
}

export async function changeReservationStatus(id: string, status: unknown) {
  return run(
    z.object({
      id: z.string(),
      status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"]),
    }),
    { id, status },
    (data) => admin.updateReservationStatus(data.id, data.status),
  );
}

export async function setServiceEnabled(service: unknown, enabled: unknown) {
  return run(
    z.object({ service: z.enum(["pickup", "delivery"]), enabled: z.boolean() }),
    { service, enabled },
    (data) => admin.setService(data.service, data.enabled),
  );
}

export async function changeOrderStatus(id: string, status: unknown) {
  return run(
    z.object({
      id: z.string(),
      status: z.enum([
        "RECEIVED",
        "CONFIRMED",
        "PREPARING",
        "READY",
        "OUT_FOR_DELIVERY",
        "COMPLETED",
        "CANCELLED",
      ]),
    }),
    { id, status },
    (data) => updateOrderStatus(data.id, data.status),
  );
}
