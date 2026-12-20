import Link from "next/link";
import { ServiceToggle } from "@/components/admin/actions";
import { ORDER_STATUS, RESERVATION_STATUS } from "@/lib/labels";
import { requireAdmin } from "@/server/require-admin";
import { getDashboard } from "@/server/services/dashboard";

export const metadata = { title: "Hoje (painel)" };

export default async function DashboardPage() {
  await requireAdmin();
  const data = await getDashboard();
  const orders = Object.entries(data.ordersInProgress).filter(([status]) => status !== "COMPLETED" && status !== "CANCELLED");
  return (
    <div className="grid gap-10">
      <h1 className="text-4xl">Hoje</h1>
      <section aria-labelledby="reservas-hoje">
        <h2 id="reservas-hoje" className="mb-3 text-2xl">
          Reservas de hoje
        </h2>
        {data.reservationsToday.length === 0 ? <p className="text-cream-300">Nenhuma reserva para hoje.</p> : null}
        <ul className="grid gap-2">
          {data.reservationsToday.map((r) => (
            <li key={r.id} className="flex flex-wrap justify-between gap-2 border-b border-charcoal-700 pb-2">
              <span>
                <strong>{r.time}</strong> {r.name}, {r.partySize} pessoas
              </span>
              <span className="text-cream-300">{RESERVATION_STATUS[r.status]}</span>
            </li>
          ))}
        </ul>
        <Link href="/admin/reservas" className="inline-flex min-h-11 items-center text-copper-300 underline">
          Ver pendentes
        </Link>
      </section>
      <section aria-labelledby="vagas">
        <h2 id="vagas" className="mb-3 text-2xl">
          Próximos horários
        </h2>
        {data.nextSlots.length === 0 ? <p className="text-cream-300">Sem horários de reserva restantes hoje.</p> : null}
        <ul className="flex flex-wrap gap-2">
          {data.nextSlots.map((slot) => (
            <li key={slot.time} className="rounded-sm border border-copper-600 px-3 py-2">
              <strong>{slot.time}</strong> <span className="text-cream-300">{slot.remaining} vagas</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="pedidos">
        <h2 id="pedidos" className="mb-3 text-2xl">
          Pedidos em andamento
        </h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {orders.map(([status, count]) => (
            <div key={status} className="rounded-sm bg-charcoal-900 p-3">
              <dt className="text-sm text-cream-300">{ORDER_STATUS[status as keyof typeof ORDER_STATUS]}</dt>
              <dd className="font-display text-3xl text-copper-400">{count}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="servicos" className="grid gap-3">
        <h2 id="servicos" className="text-2xl">
          Pedidos online
        </h2>
        <ServiceToggle service="pickup" label="Retirada" enabled={data.pickupEnabled} />
        <ServiceToggle service="delivery" label="Delivery" enabled={data.deliveryEnabled} />
      </section>
    </div>
  );
}
