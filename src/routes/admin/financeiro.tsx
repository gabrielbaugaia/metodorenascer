import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminFinanceiro from "@/pages/admin/AdminFinanceiro";

export const Route = createFileRoute("/admin/financeiro")({
  component: () => (
    <AdminGuard>
      <AdminFinanceiro />
    </AdminGuard>
  ),
});
