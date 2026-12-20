import { HoursForm } from "@/components/admin/ops-forms";
import { requireAdmin } from "@/server/require-admin";
import { listOpeningHours } from "@/server/services/admin";

export const metadata = { title: "Horários (painel)" };

export default async function HoursAdminPage() {
  await requireAdmin();
  const shifts = await listOpeningHours();
  return (
    <div className="grid gap-6">
      <h1 className="text-4xl">Horários</h1>
      <HoursForm
        shifts={shifts.map(({ weekday, opensAt, closesAt }) => ({
          weekday,
          opensAt,
          closesAt,
        }))}
      />
    </div>
  );
}
