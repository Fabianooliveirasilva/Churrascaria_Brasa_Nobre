import { z } from "zod";

export const reservationInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome.")
    .max(80, "Nome muito longo."),
  phone: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .pipe(z.string().regex(/^\d{10,11}$/, "Informe o telefone com DDD.")),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha a data."),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Escolha um horário."),
  partySize: z.coerce
    .number()
    .int("Informe um número inteiro.")
    .min(1, "Informe quantas pessoas."),
  modality: z.enum(
    ["RODIZIO", "A_LA_CARTE", "UNDECIDED"],
    "Escolha uma modalidade.",
  ),
  rodizioPlanId: z.string().max(40).optional(),
  notes: z.string().trim().max(500, "Use no máximo 500 caracteres.").optional(),
});

export type ReservationInput = z.infer<typeof reservationInputSchema>;
