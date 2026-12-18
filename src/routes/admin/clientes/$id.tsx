import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminClienteDetalhes from "@/pages/admin/AdminClienteDetalhes";

export const Route = createFileRoute("/admin/clientes/$id")({
  component: () => (
    <AdminGuard>
      <AdminClienteDetalhes />
    </AdminGuard>
  ),
});
