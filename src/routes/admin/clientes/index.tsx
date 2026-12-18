import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminClientes from "@/pages/admin/AdminClientes";

export const Route = createFileRoute("/admin/clientes/")({
  component: () => (
    <AdminGuard>
      <AdminClientes />
    </AdminGuard>
  ),
});
