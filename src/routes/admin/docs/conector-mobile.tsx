import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminConectorMobileDocs from "@/pages/admin/AdminConectorMobileDocs";

export const Route = createFileRoute("/admin/docs/conector-mobile")({
  component: () => (
    <AdminGuard>
      <AdminConectorMobileDocs />
    </AdminGuard>
  ),
});
