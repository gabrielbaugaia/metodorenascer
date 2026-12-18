import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminConvites from "@/pages/admin/AdminConvites";

export const Route = createFileRoute("/admin/convites")({
  component: () => (
    <AdminGuard>
      <AdminConvites />
    </AdminGuard>
  ),
});
