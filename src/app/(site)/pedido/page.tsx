import type { Metadata } from "next";
import { Checkout } from "@/components/site/Checkout";
import { Container } from "@/components/ui/layout";
import { getOrderingStatus } from "@/server/services/orders";

export const metadata: Metadata = {
  title: "Seu pedido",
  description: "Monte o pedido para retirar no balcão ou receber em casa.",
};

export default async function CheckoutPage() {
  const status = await getOrderingStatus();
  return (
    <Container className="max-w-3xl pt-12">
      <h1 className="mb-8 text-4xl sm:text-6xl">Seu pedido</h1>
      <Checkout status={status} />
    </Container>
  );
}
