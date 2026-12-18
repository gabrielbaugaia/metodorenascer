import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminPlanos from "@/pages/admin/AdminPlanos";

export const Route = createFileRoute("/admin/planos")({
  component: () => (
    <AdminGuard>
      <AdminPlanos />
    </AdminGuard>
  ),
});
