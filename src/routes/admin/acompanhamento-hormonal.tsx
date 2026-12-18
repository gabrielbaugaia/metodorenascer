import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminAcompanhamentoHormonal from "@/pages/admin/AdminAcompanhamentoHormonal";

export const Route = createFileRoute("/admin/acompanhamento-hormonal")({
  component: () => (
    <AdminGuard>
      <AdminAcompanhamentoHormonal />
    </AdminGuard>
  ),
});
