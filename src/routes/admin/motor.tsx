import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminMotor from "@/pages/admin/AdminMotor";

export const Route = createFileRoute("/admin/motor")({
  component: () => (
    <AdminGuard>
      <AdminMotor />
    </AdminGuard>
  ),
});
