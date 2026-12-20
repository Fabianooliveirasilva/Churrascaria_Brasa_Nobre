import { z } from "zod";

const optional = (max: number) => z.string().trim().max(max, `Use no máximo ${max} caracteres.`).optional();

export const cartItemsSchema = z
  .array(z.object({ productId: z.string().min(1).max(40), quantity: z.number().int().min(1).max(50) }))
  .max(30, "Pedido grande demais para o site. Ligue para a casa.");

export const orderInputSchema = z
  .object({
    type: z.enum(["PICKUP", "DELIVERY"], "Escolha retirada ou delivery."),
    items: cartItemsSchema.min(1, "O carrinho está vazio."),
    name: z.string().trim().min(2, "Informe seu nome.").max(80, "Nome muito longo."),
    phone: z
      .string()
      .transform((v) => v.replace(/\D/g, ""))
      .pipe(z.string().regex(/^\d{10,11}$/, "Informe o telefone com DDD.")),
    pickupTime: z.string().max(5).optional(),
    deliveryAreaId: z.string().max(40).optional(),
    address: z
      .object({ street: optional(120), number: optional(20), complement: optional(60), reference: optional(120) })
      .optional(),
    paymentMethod: z.enum(["PIX", "CARD_ONLINE", "PAY_ON_PICKUP", "PAY_ON_DELIVERY"], "Escolha como pagar."),
    notes: optional(300),
  })
  .superRefine((order, ctx) => {
    const missing = (path: string[], message: string) => ctx.addIssue({ code: "custom", path, message });
    if (order.type === "PICKUP") {
      if (!order.pickupTime) missing(["pickupTime"], "Escolha o horário de retirada.");
      return;
    }
    if (!order.deliveryAreaId) missing(["deliveryAreaId"], "Escolha o bairro.");
    if (!order.address?.street) missing(["address", "street"], "Informe a rua.");
    if (!order.address?.number) missing(["address", "number"], "Informe o número.");
  });

export type OrderInput = z.output<typeof orderInputSchema>;
