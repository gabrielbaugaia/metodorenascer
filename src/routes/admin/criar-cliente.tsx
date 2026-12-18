import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminCriarCliente from "@/pages/admin/AdminCriarCliente";

export const Route = createFileRoute("/admin/criar-cliente")({
  component: () => (
    <AdminGuard>
      <AdminCriarCliente />
    </AdminGuard>
  ),
});
