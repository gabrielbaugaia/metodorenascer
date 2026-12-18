import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminPlanosVenda from "@/pages/admin/AdminPlanosVenda";

export const Route = createFileRoute("/admin/planos-venda")({
  component: () => (
    <AdminGuard>
      <AdminPlanosVenda />
    </AdminGuard>
  ),
});
