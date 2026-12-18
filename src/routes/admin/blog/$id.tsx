import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminBlogEditor from "@/pages/admin/AdminBlogEditor";

export const Route = createFileRoute("/admin/blog/$id")({
  component: () => (
    <AdminGuard>
      <AdminBlogEditor />
    </AdminGuard>
  ),
});
