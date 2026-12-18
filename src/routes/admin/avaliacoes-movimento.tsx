import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminAvaliacoesMovimento from "@/pages/admin/AdminAvaliacoesMovimento";

export const Route = createFileRoute("/admin/avaliacoes-movimento")({
  component: () => (
    <AdminGuard>
      <AdminAvaliacoesMovimento />
    </AdminGuard>
  ),
});
