import { z } from "zod";
import { FOOD_IMAGES } from "@/lib/images";

const text = (max: number, message = "Campo obrigatório.") =>
  z
    .string()
    .trim()
    .min(1, message)
    .max(max, `Use no máximo ${max} caracteres.`);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use no máximo ${max} caracteres.`)
    .transform((v) => v || null);
const integer = (min: number, max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, "Informe um número inteiro.")
    .transform(Number)
    .pipe(z.number().min(min, `Mínimo ${min}.`).max(max, `Máximo ${max}.`));
const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe o horário.");
const weekday = z.coerce.number().int().min(0).max(6);
const id = z.string().max(40).optional();

/** "R$ 1.234,56" → 123456. */
export const moneySchema = z
  .string()
  .transform((value) => {
    const clean = value.replace(/R\$|\s/g, "");
    return clean.includes(",")
      ? clean.replace(/\./g, "").replace(",", ".")
      : clean;
  })
  .pipe(
    z.string().regex(/^\d{1,6}(\.\d{1,2})?$/, "Informe um valor como 49,90."),
  )
  .transform((value) => Math.round(Number(value) * 100));

export const categorySchema = z.object({
  id,
  name: text(60),
  sortOrder: integer(0, 999),
  active: z.boolean(),
});

export const productSchema = z
  .object({
    id,
    categoryId: text(40, "Escolha a categoria."),
    name: text(80),
    description: text(300),
    imagePath: z
      .string()
      .refine(
        (v) => v === "" || FOOD_IMAGES.some((image) => image.src === v),
        "Foto inválida.",
      )
      .transform((v) => v || null),
    pricingUnit: z.enum(["UNIT", "PORTION", "WEIGHT_KG"]),
    price: moneySchema,
    portionGrams: z.union([
      z.literal("").transform(() => null),
      integer(50, 5000),
    ]),
    serves: optionalText(40),
    sortOrder: integer(0, 999),
    available: z.boolean(),
    availableOnline: z.boolean(),
    active: z.boolean(),
  })
  .refine(
    (p) =>
      !(p.pricingUnit === "WEIGHT_KG" && p.availableOnline && !p.portionGrams),
    {
      path: ["portionGrams"],
      message: "Para vender online por peso, informe a porção em gramas.",
    },
  )
  .transform(({ price, ...p }) => ({ ...p, priceCents: price }));

export const productFlagsSchema = z
  .object({
    available: z.boolean(),
    availableOnline: z.boolean(),
    active: z.boolean(),
  })
  .partial();

export const rodizioPlanSchema = z.object({
  id,
  name: text(80),
  description: text(300),
  includes: text(600),
  conditions: text(400),
  sortOrder: integer(0, 999),
  active: z.boolean(),
  prices: z
    .array(z.object({ label: text(60), price: moneySchema }))
    .min(1, "Cadastre pelo menos um preço.")
    .max(10),
  availability: z
    .array(z.object({ weekday, startsAt: time, endsAt: time }))
    .max(30),
});

export const deliveryAreaSchema = z.object({
  id,
  name: text(60),
  fee: moneySchema,
  estimatedMinutes: integer(5, 240),
  active: z.boolean(),
});

export const openingHoursSchema = z
  .array(z.object({ weekday, opensAt: time, closesAt: time }))
  .max(40);

export const settingsSchema = z.object({
  name: text(80),
  phone: text(30),
  address: text(160),
  mapUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => v === "" || /^https:\/\/\S+$/.test(v),
      "Use um link que comece com https://",
    )
    .transform((v) => v || null),
  instagram: optionalText(60),
  isDemo: z.boolean(),
  reservationSlotMinutes: integer(15, 240),
  reservationCapacityPerSlot: integer(1, 1000),
  reservationMaxPartySize: integer(1, 100),
  reservationMaxDaysAhead: integer(1, 365),
  reservationMinLeadMinutes: integer(0, 10080),
  reservationLastSlotBeforeCloseMinutes: integer(0, 600),
  pickupEnabled: z.boolean(),
  deliveryEnabled: z.boolean(),
  pickupPrepMinutes: integer(5, 240),
  orderMinTotal: moneySchema,
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(200).pipe(z.email()),
  password: z.string().min(1).max(200),
});

export type CategoryData = z.output<typeof categorySchema>;
export type ProductData = z.output<typeof productSchema>;
export type ProductFlags = z.output<typeof productFlagsSchema>;
export type RodizioPlanData = z.output<typeof rodizioPlanSchema>;
export type DeliveryAreaData = z.output<typeof deliveryAreaSchema>;
export type SettingsData = z.output<typeof settingsSchema>;
