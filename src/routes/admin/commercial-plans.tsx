import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminCommercialPlans from "@/pages/admin/AdminCommercialPlans";

export const Route = createFileRoute("/admin/commercial-plans")({
  component: () => (
    <AdminGuard>
      <AdminCommercialPlans />
    </AdminGuard>
  ),
});
