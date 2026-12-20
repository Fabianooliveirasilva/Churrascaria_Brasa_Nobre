import Link from "next/link";
import { OrderButtons } from "@/components/admin/actions";
import { AutoRefresh } from "@/components/site/AutoRefresh";
import { formatBRL } from "@/domain/money";
import {
  canTransitionOrder,
  ORDER_FLOW,
  type OrderStatus,
} from "@/domain/orders";
import { formatTime } from "@/lib/format";
import { ORDER_STATUS, PAYMENT_METHOD } from "@/lib/labels";
import { requireAdmin } from "@/server/require-admin";
import { listOrders } from "@/server/services/orders";

export const metadata = { title: "Pedidos (painel)" };

export default async function OrdersAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; ver?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const type = params.tipo === "DELIVERY" ? "DELIVERY" : "PICKUP";
  const finished = params.ver === "encerrados";
  const orders = await listOrders(type, finished);
  const tab = (href: string, label: string, current: boolean) => (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className="aria-[current=page]:text-copper-300 inline-flex min-h-11 items-center aria-[current=page]:font-bold"
    >
      {label}
    </Link>
  );
  return (
    <div className="grid gap-6">
      <AutoRefresh />
      <h1 className="text-4xl">Pedidos</h1>
      <nav aria-label="Filtro de pedidos" className="flex flex-wrap gap-x-5">
        {tab(
          `/admin/pedidos?tipo=PICKUP${finished ? "&ver=encerrados" : ""}`,
          "Retirada",
          type === "PICKUP",
        )}
        {tab(
          `/admin/pedidos?tipo=DELIVERY${finished ? "&ver=encerrados" : ""}`,
          "Delivery",
          type === "DELIVERY",
        )}
        {tab(`/admin/pedidos?tipo=${type}`, "Em andamento", !finished)}
        {tab(
          `/admin/pedidos?tipo=${type}&ver=encerrados`,
          "Encerrados",
          finished,
        )}
      </nav>
      {orders.length === 0 ? <p>Nenhum pedido aqui.</p> : null}
      {orders.map((order) => {
        const flow = ORDER_FLOW[order.type];
        const options = [...flow, "CANCELLED" as const]
          .filter((to: OrderStatus) =>
            canTransitionOrder(order.type, order.status, to),
          )
          .map((status) => ({
            status,
            label:
              status === "CANCELLED"
                ? "Cancelar pedido"
                : `Marcar como: ${ORDER_STATUS[status]}`,
          }));
        return (
          <article
            key={order.id}
            className="bg-charcoal-900 grid gap-2 rounded-sm p-4"
          >
            <h2 className="text-2xl">
              {order.code}:{" "}
              <span data-testid="status">{ORDER_STATUS[order.status]}</span>
            </h2>
            <p>
              {order.name}, {order.phone}. Feito às{" "}
              {formatTime(order.createdAt)}
              {order.scheduledFor
                ? `, retirada às ${formatTime(order.scheduledFor)}`
                : ""}
              .
            </p>
            {order.type === "DELIVERY" ? (
              <p className="text-cream-300">
                {[
                  `${order.street}, ${order.number}`,
                  order.complement,
                  order.deliveryArea?.name,
                  order.reference,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
            <ul className="text-cream-300">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.name}
                  {item.portionGrams ? ` (${item.portionGrams} g)` : ""}
                </li>
              ))}
            </ul>
            {order.notes ? <p>Observações: {order.notes}</p> : null}
            <p>
              <strong>{formatBRL(order.totalCents)}</strong>,{" "}
              {PAYMENT_METHOD[order.paymentMethod].toLowerCase()},{" "}
              {order.paymentStatus === "SIMULATED_PAID"
                ? "pago (simulado)"
                : "a pagar"}
            </p>
            <OrderButtons id={order.id} options={options} />
          </article>
        );
      })}
    </div>
  );
}
