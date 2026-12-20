import { expect, test } from "vitest";
import { orderInputSchema } from "@/schemas/order";

test("mostra de uma vez todos os campos que faltam no delivery", () => {
  const result = orderInputSchema.safeParse({
    type: "DELIVERY",
    items: [{ productId: "a", quantity: 1 }],
    name: "",
    phone: "",
    deliveryAreaId: "",
    address: { street: "", number: "" },
  });
  const paths = new Set(result.error!.issues.map((i) => i.path.join(".")));
  expect(paths).toEqual(
    new Set([
      "name",
      "phone",
      "deliveryAreaId",
      "address.street",
      "address.number",
      "paymentMethod",
    ]),
  );
});
