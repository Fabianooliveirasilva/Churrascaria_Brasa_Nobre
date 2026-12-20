import { shiftsOn, type Shift } from "./opening-hours";
import { formatHHmm, parseHHmm, toLocalParts } from "./time";

export type OrderType = "PICKUP" | "DELIVERY";
export type OrderStatus =
  | "RECEIVED"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

export const ORDER_FLOW: Record<OrderType, OrderStatus[]> = {
  PICKUP: ["RECEIVED", "CONFIRMED", "PREPARING", "READY", "COMPLETED"],
  DELIVERY: [
    "RECEIVED",
    "CONFIRMED",
    "PREPARING",
    "OUT_FOR_DELIVERY",
    "COMPLETED",
  ],
};

export function canTransitionOrder(
  type: OrderType,
  from: OrderStatus,
  to: OrderStatus,
): boolean {
  if (from === "COMPLETED" || from === "CANCELLED") return false;
  if (to === "CANCELLED") return true;
  const flow = ORDER_FLOW[type];
  const current = flow.indexOf(from);
  return current >= 0 && flow[current + 1] === to;
}

/** Horários de retirada ainda possíveis hoje. */
export function pickupTimeOptions(
  shifts: Shift[],
  now: Date,
  prepMinutes: number,
  stepMinutes = 15,
): string[] {
  const { weekday, minutes } = toLocalParts(now);
  const earliest = minutes + prepMinutes;
  const options: string[] = [];
  for (const shift of shiftsOn(shifts, weekday)) {
    const from = Math.max(parseHHmm(shift.opensAt), earliest);
    const close = parseHHmm(shift.closesAt);
    for (
      let t = Math.ceil(from / stepMinutes) * stepMinutes;
      t < close;
      t += stepMinutes
    ) {
      options.push(formatHHmm(t));
    }
  }
  return options;
}
