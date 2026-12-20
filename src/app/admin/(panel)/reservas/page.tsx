import Link from "next/link";
import { ReservationButtons } from "@/components/admin/actions";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import {
  canTransitionReservation,
  type ReservationStatus,
} from "@/domain/reservations";
import { toLocalParts } from "@/domain/time";
import { MODALITY, RESERVATION_STATUS } from "@/lib/labels";
import { getNow } from "@/lib/now";
import { requireAdmin } from "@/server/require-admin";
import { listReservations } from "@/server/services/admin";

const STATUSES = Object.keys(RESERVATION_STATUS) as ReservationStatus[];
const ACTIONS: { status: ReservationStatus; label: string }[] = [
  { status: "CONFIRMED", label: "Confirmar" },
  { status: "COMPLETED", label: "Concluir" },
  { status: "CANCELLED", label: "Cancelar reserva" },
];
const day = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "UTC",
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
});

export const metadata = { title: "Reservas (painel)" };

export default async function ReservationsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; date?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const date =
    /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? "") &&
    !Number.isNaN(Date.parse(params.date!))
      ? params.date
      : undefined;
  const status =
    STATUSES.find((s) => s === params.status) ??
    (params.status === "ALL" ? undefined : "PENDING");
  const reservations = await listReservations({
    status,
    date,
    today: toLocalParts(getNow()).date,
  });
  return (
    <div className="grid gap-6">
      <h1 className="text-4xl">Reservas</h1>
      <nav aria-label="Status" className="flex flex-wrap gap-x-5">
        {[...STATUSES, "ALL" as const].map((s) => (
          <Link
            key={s}
            href={`/admin/reservas?status=${s}${date ? `&date=${date}` : ""}`}
            aria-current={s === (status ?? "ALL") ? "page" : undefined}
            className="aria-[current=page]:text-copper-300 inline-flex min-h-11 items-center aria-[current=page]:font-bold"
          >
            {s === "ALL" ? "Todas" : `${RESERVATION_STATUS[s]}s`}
          </Link>
        ))}
      </nav>
      <form className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="status" value={status ?? "ALL"} />
        <Field id="date" label="Ver um dia específico">
          <Input id="date" name="date" type="date" defaultValue={date} />
        </Field>
        <Button type="submit" variant="secondary">
          Filtrar
        </Button>
      </form>
      <p className="text-cream-300 text-sm">
        {date ? "Mostrando o dia escolhido." : "Mostrando de hoje em diante."}
      </p>
      {reservations.length === 0 ? <p>Nenhuma reserva neste filtro.</p> : null}
      {reservations.map((r) => (
        <article
          key={r.id}
          className="bg-charcoal-900 grid gap-2 rounded-sm p-4"
        >
          <h2 className="text-2xl">
            {day.format(r.date)} às {r.time}, {r.partySize} pessoas
          </h2>
          <p>
            {r.name}, {r.phone}. Código {r.code}.
          </p>
          <p className="text-cream-300">
            {MODALITY[r.modality]}
            {r.rodizioPlan ? `: ${r.rodizioPlan.name}` : ""}.{" "}
            {RESERVATION_STATUS[r.status]}.
          </p>
          {r.notes ? (
            <p className="text-cream-300">Observações: {r.notes}</p>
          ) : null}
          <ReservationButtons
            id={r.id}
            options={ACTIONS.filter((a) =>
              canTransitionReservation(r.status, a.status),
            )}
          />
        </article>
      ))}
    </div>
  );
}
