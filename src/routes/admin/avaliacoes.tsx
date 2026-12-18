import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminAvaliacoes from "@/pages/admin/AdminAvaliacoes";

export const Route = createFileRoute("/admin/avaliacoes")({
  component: () => (
    <AdminGuard>
      <AdminAvaliacoes />
    </AdminGuard>
  ),
});
