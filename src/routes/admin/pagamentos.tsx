import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminPagamentos from "@/pages/admin/AdminPagamentos";

export const Route = createFileRoute("/admin/pagamentos")({
  component: () => (
    <AdminGuard>
      <AdminPagamentos />
    </AdminGuard>
  ),
});
