import { DomainError } from "@/domain/errors";
import { prisma } from "../db";
import type { PaymentProvider } from "./provider";

/** Nenhum valor é cobrado e nenhum dado de cartão é coletado. */
export const simulatedPayments: PaymentProvider = {
  startPayment({ code, method }) {
    if (method === "PIX")
      return { kind: "PIX_DEMO", copyPaste: `DEMONSTRACAO-SEM-VALOR-${code}` };
    if (method === "CARD_ONLINE") return { kind: "CARD_DEMO" };
    return { kind: "PAY_LATER" };
  },
  async confirmSimulated(trackingToken) {
    const { count } = await prisma.order.updateMany({
      where: {
        trackingToken,
        paymentStatus: "PENDING",
        paymentMethod: { in: ["PIX", "CARD_ONLINE"] },
        status: { not: "CANCELLED" },
      },
      data: { paymentStatus: "SIMULATED_PAID" },
    });
    if (!count)
      throw new DomainError(
        "VALIDATION",
        "Este pedido não aceita pagamento simulado agora.",
      );
  },
};
