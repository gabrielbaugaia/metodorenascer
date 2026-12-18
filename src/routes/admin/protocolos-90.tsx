import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminHyrox90 from "@/pages/admin/AdminHyrox90";

export const Route = createFileRoute("/admin/protocolos-90")({
  component: () => (
    <AdminGuard>
      <AdminHyrox90 />
    </AdminGuard>
  ),
});
