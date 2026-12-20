import type { ReservationStatus } from "@/domain/reservations";

export const RESERVATION_STATUS: Record<ReservationStatus, string> = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmada",
  CANCELLED: "Cancelada",
  COMPLETED: "Concluída",
};

export const MODALITY = {
  RODIZIO: "Rodízio",
  A_LA_CARTE: "À la carte",
  UNDECIDED: "Decide na hora",
} as const;

export const ORDER_STATUS = {
  RECEIVED: "Recebido",
  CONFIRMED: "Confirmado",
  PREPARING: "Em preparo",
  READY: "Pronto para retirada",
  OUT_FOR_DELIVERY: "Saiu para entrega",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
} as const;

export const PAYMENT_METHOD = {
  PIX: "Pix (simulado)",
  CARD_ONLINE: "Cartão online (simulado)",
  PAY_ON_PICKUP: "Na retirada",
  PAY_ON_DELIVERY: "Na entrega",
} as const;
