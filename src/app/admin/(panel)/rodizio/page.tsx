import { Panel } from "@/components/admin/form";
import { PlanForm } from "@/components/admin/ops-forms";
import { requireAdmin } from "@/server/require-admin";
import { listRodizioPlans } from "@/server/services/admin";

export const metadata = { title: "Rodízio (painel)" };

export default async function RodizioAdminPage() {
  await requireAdmin();
  const plans = await listRodizioPlans();
  return (
    <div className="grid gap-4">
      <h1 className="text-4xl">Rodízio</h1>
      {plans.map((plan) => (
        <Panel
          key={plan.id}
          title={`Editar ${plan.name}`}
          note={plan.active ? undefined : "desativado"}
        >
          <PlanForm plan={plan} />
        </Panel>
      ))}
      <Panel title="Novo plano">
        {/* A chave muda após criar, limpando o formulário e suas linhas. */}
        <PlanForm key={plans.length} />
      </Panel>
    </div>
  );
}
