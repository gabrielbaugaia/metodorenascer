import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminBlog from "@/pages/admin/AdminBlog";

export const Route = createFileRoute("/admin/blog/")({
  component: () => (
    <AdminGuard>
      <AdminBlog />
    </AdminGuard>
  ),
});
