import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminMetricas from "@/pages/admin/AdminMetricas";

export const Route = createFileRoute("/admin/metricas")({
  component: () => (
    <AdminGuard>
      <AdminMetricas />
    </AdminGuard>
  ),
});
