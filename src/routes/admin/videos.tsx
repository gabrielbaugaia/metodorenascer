import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminVideos from "@/pages/admin/AdminVideos";

export const Route = createFileRoute("/admin/videos")({
  component: () => (
    <AdminGuard>
      <AdminVideos />
    </AdminGuard>
  ),
});
