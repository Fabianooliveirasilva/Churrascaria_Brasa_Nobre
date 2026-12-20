import { Panel } from "@/components/admin/form";
import { AreaForm } from "@/components/admin/ops-forms";
import { formatBRL } from "@/domain/money";
import { requireAdmin } from "@/server/require-admin";
import { listDeliveryAreas } from "@/server/services/admin";

export const metadata = { title: "Áreas de entrega (painel)" };

export default async function DeliveryAdminPage() {
  await requireAdmin();
  const areas = await listDeliveryAreas();
  return (
    <div className="grid gap-4">
      <h1 className="text-4xl">Áreas de entrega</h1>
      {areas.map((area) => (
        <Panel
          key={area.id}
          title={`Editar ${area.name}`}
          note={`${formatBRL(area.feeCents)}, ${area.estimatedMinutes} min${area.active ? "" : ", desativado"}`}
        >
          <AreaForm area={area} />
        </Panel>
      ))}
      <Panel title="Novo bairro">
        <AreaForm />
      </Panel>
    </div>
  );
}
