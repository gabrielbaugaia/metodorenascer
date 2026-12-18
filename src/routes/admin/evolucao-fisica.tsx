import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminEvolucaoFisica from "@/pages/admin/AdminEvolucaoFisica";

export const Route = createFileRoute("/admin/evolucao-fisica")({
  component: () => (
    <AdminGuard>
      <AdminEvolucaoFisica />
    </AdminGuard>
  ),
});
