import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminDashboard from "@/pages/admin/AdminDashboard";

export const Route = createFileRoute("/admin/")({
  component: () => (
    <AdminGuard>
      <AdminDashboard />
    </AdminGuard>
  ),
});
