"use server";

import { headers } from "next/headers";
import { DomainError } from "@/domain/errors";
import { logError } from "@/lib/logger";
import { reservationInputSchema } from "@/schemas/reservation";
import { rateLimit } from "../rate-limit";
import { createReservation, getAvailableSlots } from "../services/reservations";

export type ReservationState =
  | { ok: true; code: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function createReservationAction(
  _previous: ReservationState | null,
  formData: FormData,
): Promise<ReservationState> {
  const parsed = reservationInputSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues)
      fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "Confira os campos destacados.", fieldErrors };
  }
  try {
    const ip =
      (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "local";
    await rateLimit(`reservation:${ip}`, 10, 3600);
    const { code } = await createReservation(parsed.data);
    return { ok: true, code };
  } catch (error) {
    if (error instanceof DomainError)
      return { ok: false, error: error.message };
    logError("reservation_failed", error);
    return {
      ok: false,
      error:
        "Não foi possível enviar agora. Tente de novo ou ligue para a casa.",
    };
  }
}

export async function getSlotsAction(date: string) {
  return getAvailableSlots(String(date));
}
