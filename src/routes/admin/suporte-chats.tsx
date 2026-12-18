import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminSuporteChats from "@/pages/admin/AdminSuporteChats";

export const Route = createFileRoute("/admin/suporte-chats")({
  component: () => (
    <AdminGuard>
      <AdminSuporteChats />
    </AdminGuard>
  ),
});
