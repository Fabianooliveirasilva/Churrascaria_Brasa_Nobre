import { SettingsForm } from "@/components/admin/ops-forms";
import { requireAdmin } from "@/server/require-admin";
import { getSettings } from "@/server/services/settings";

export const metadata = { title: "Configurações (painel)" };

export default async function SettingsAdminPage() {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <div className="grid gap-6">
      <h1 className="text-4xl">Configurações</h1>
      <SettingsForm settings={settings} />
    </div>
  );
}
