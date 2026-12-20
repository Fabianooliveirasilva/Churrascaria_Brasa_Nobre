import { z } from "zod";

const optional = (max: number) =>
  z.string().trim().max(max, `Use no máximo ${max} caracteres.`).optional();

export const cartItemsSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(40),
      quantity: z.number().int().min(1).max(50),
    }),
  )
  .max(30, "Pedido grande demais para o site. Ligue para a casa.");

const required = (message: string, max: number) =>
  z
    .string(message)
    .trim()
    .min(1, message)
    .max(max, `Use no máximo ${max} caracteres.`);

const common = {
  items: cartItemsSchema.min(1, "O carrinho está vazio."),
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome.")
    .max(80, "Nome muito longo."),
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .pipe(z.string().regex(/^\d{10,11}$/, "Informe o telefone com DDD.")),
  paymentMethod: z.enum(
    ["PIX", "CARD_ONLINE", "PAY_ON_PICKUP", "PAY_ON_DELIVERY"],
    "Escolha como pagar.",
  ),
  notes: optional(300),
};

// União por tipo: todos os campos que faltam aparecem de uma vez.
export const orderInputSchema = z.discriminatedUnion(
  "type",
  [
    z.object({
      type: z.literal("PICKUP"),
      ...common,
      pickupTime: required("Escolha o horário de retirada.", 5),
    }),
    z.object({
      type: z.literal("DELIVERY"),
      ...common,
      deliveryAreaId: required("Escolha o bairro.", 40),
      address: z.object({
        street: required("Informe a rua.", 120),
        number: required("Informe o número.", 20),
        complement: optional(60),
        reference: optional(120),
      }),
    }),
  ],
  "Escolha retirada ou delivery.",
);

export type OrderInput = z.output<typeof orderInputSchema>;
