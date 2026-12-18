import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminReels from "@/pages/admin/AdminReels";

export const Route = createFileRoute("/admin/reels")({
  component: () => (
    <AdminGuard>
      <AdminReels />
    </AdminGuard>
  ),
});
