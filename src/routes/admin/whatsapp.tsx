import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminWhatsApp from "@/pages/admin/AdminWhatsApp";

export const Route = createFileRoute("/admin/whatsapp")({
  component: () => (
    <AdminGuard>
      <AdminWhatsApp />
    </AdminGuard>
  ),
});
