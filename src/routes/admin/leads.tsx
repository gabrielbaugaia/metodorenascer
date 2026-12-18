import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminLeads from "@/pages/admin/AdminLeads";

export const Route = createFileRoute("/admin/leads")({
  component: () => (
    <AdminGuard>
      <AdminLeads />
    </AdminGuard>
  ),
});
