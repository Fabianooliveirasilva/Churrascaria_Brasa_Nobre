export type PaymentMethod =
  "PIX" | "CARD_ONLINE" | "PAY_ON_PICKUP" | "PAY_ON_DELIVERY";

export type PaymentInstructions =
  | { kind: "PIX_DEMO"; copyPaste: string }
  | { kind: "CARD_DEMO" }
  | { kind: "PAY_LATER" };

/** Ponto de troca para um gateway real no futuro. */
export interface PaymentProvider {
  startPayment(order: {
    code: string;
    totalCents: number;
    method: PaymentMethod;
  }): PaymentInstructions;
  confirmSimulated(trackingToken: string): Promise<void>;
}
