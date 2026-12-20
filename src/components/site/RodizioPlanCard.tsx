import { Price } from "@/components/ui/Price";
import { formatBRL } from "@/domain/money";
import { weeklyHours } from "@/lib/weekly-hours";
import type { PublicRodizioPlan } from "@/server/services/catalog";

export function RodizioPlanCard({ plan }: { plan: PublicRodizioPlan }) {
  const availability = weeklyHours(
    plan.availability.map((a) => ({
      weekday: a.weekday,
      opensAt: a.startsAt,
      closesAt: a.endsAt,
    })),
  ).filter((row) => row.hours !== "Fechado");
  return (
    <article className="border-copper-400 bg-charcoal-900 flex flex-col gap-5 rounded-sm border-t-2 p-6 sm:p-8">
      <h2 className="text-3xl">{plan.name}</h2>
      <p className="text-cream-300">{plan.description}</p>
      <ul className="grid gap-2">
        {plan.prices.map((price) => (
          <li
            key={price.id}
            className="border-charcoal-700 flex flex-wrap items-baseline justify-between gap-2 border-b pb-2"
          >
            <span>{price.label}</span>
            <Price main={formatBRL(price.priceCents)} />
          </li>
        ))}
      </ul>
      <div>
        <h3 className="text-xl">O que está incluído</h3>
        <p className="text-cream-300 mt-1">{plan.includes}</p>
      </div>
      <div>
        <h3 className="text-xl">Quando</h3>
        {availability.map((row) => (
          <p key={row.days} className="text-cream-300 mt-1">
            {row.days}: {row.hours}
          </p>
        ))}
      </div>
      <p className="text-cream-300 mt-auto text-sm">{plan.conditions}</p>
    </article>
  );
}
