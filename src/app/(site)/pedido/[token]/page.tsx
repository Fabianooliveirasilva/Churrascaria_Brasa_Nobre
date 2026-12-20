import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/components/site/AutoRefresh";
import { SimulatePayment } from "@/components/site/SimulatePayment";
import { Container } from "@/components/ui/layout";
import { DomainError } from "@/domain/errors";
import { formatBRL } from "@/domain/money";
import { formatTime } from "@/lib/format";
import { ORDER_STATUS, PAYMENT_METHOD } from "@/lib/labels";
import { rateLimit } from "@/server/rate-limit";
import { getOrderByToken } from "@/server/services/orders";

export const metadata: Metadata = {
  title: "Acompanhar pedido",
  robots: { index: false, follow: false },
};

export default async function TrackingPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const ip =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  try {
    // A própria página consulta a cada 20 s (180/h); o limite deixa folga para algumas abas.
    await rateLimit(`track:${ip}`, 600, 3600);
  } catch (error) {
    if (!(error instanceof DomainError)) throw error;
    return (
      <Container className="max-w-2xl pt-12">
        <p role="alert">{error.message}</p>
      </Container>
    );
  }
  const order = await getOrderByToken((await params).token);
  if (!order) notFound();
  const finished = order.status === "COMPLETED" || order.status === "CANCELLED";
  const paid = order.paymentStatus === "SIMULATED_PAID";

  return (
    <Container className="grid max-w-2xl gap-8 pt-12">
      {finished ? null : <AutoRefresh />}
      <div>
        <h1 className="text-4xl sm:text-5xl">Pedido {order.code}</h1>
        <p className="text-cream-300 mt-2">
          {order.type === "PICKUP"
            ? "Retirada no balcão"
            : `Entrega em ${order.areaName}`}
          {order.scheduledFor
            ? `, às ${formatTime(order.scheduledFor)}`
            : `, em cerca de ${order.estimatedMinutes} min`}
          . Contato: <span>{order.phone}</span>
        </p>
        <p className="text-cream-300 mt-2 text-sm">
          Guarde este endereço para acompanhar o pedido.
        </p>
      </div>

      <section aria-labelledby="andamento">
        <h2 id="andamento" className="mb-3 text-2xl">
          Andamento:{" "}
          <span data-testid="current-status">{ORDER_STATUS[order.status]}</span>
        </h2>
        <ol className="border-copper-600 grid gap-2 border-l-2 pl-4">
          {order.events.map((event) => (
            <li key={event.status}>
              <strong>{ORDER_STATUS[event.status]}</strong>{" "}
              <span className="text-cream-300">
                {formatTime(event.createdAt)}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="pagamento"
        className="border-copper-600 grid gap-3 rounded-sm border p-4"
      >
        <h2 id="pagamento" className="text-2xl">
          Pagamento: {PAYMENT_METHOD[order.paymentMethod]}
        </h2>
        <p className="font-bold">DEMONSTRAÇÃO — nenhum valor será cobrado</p>
        {paid ? <p role="status">Pagamento simulado confirmado.</p> : null}
        {!paid &&
        order.status !== "CANCELLED" &&
        order.payment.kind !== "PAY_LATER" ? (
          <>
            {order.payment.kind === "PIX_DEMO" ? (
              <p>
                Código Pix fictício:{" "}
                <code className="break-all">{order.payment.copyPaste}</code>
              </p>
            ) : (
              <p>Nenhum dado de cartão é pedido ou guardado.</p>
            )}
            <SimulatePayment token={(await params).token} />
          </>
        ) : null}
      </section>

      <section aria-labelledby="resumo">
        <h2 id="resumo" className="mb-3 text-2xl">
          Resumo
        </h2>
        <ul className="grid gap-2">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="border-charcoal-700 flex justify-between gap-4 border-b pb-2"
            >
              <span>
                {item.quantity} × {item.name}
              </span>
              <span>{formatBRL(item.lineTotalCents)}</span>
            </li>
          ))}
        </ul>
        {order.deliveryFeeCents > 0 ? (
          <p className="mt-2 text-right">
            Taxa de entrega: {formatBRL(order.deliveryFeeCents)}
          </p>
        ) : null}
        <p className="mt-1 text-right text-xl">
          Total: <strong>{formatBRL(order.totalCents)}</strong>
        </p>
      </section>
    </Container>
  );
}
