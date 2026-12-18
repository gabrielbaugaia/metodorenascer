import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminMensagens from "@/pages/admin/AdminMensagens";

export const Route = createFileRoute("/admin/mensagens")({
  component: () => (
    <AdminGuard>
      <AdminMensagens />
    </AdminGuard>
  ),
});
