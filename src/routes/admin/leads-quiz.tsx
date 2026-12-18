import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminLeadsQuiz from "@/pages/admin/AdminLeadsQuiz";

export const Route = createFileRoute("/admin/leads-quiz")({
  component: () => (
    <AdminGuard>
      <AdminLeadsQuiz />
    </AdminGuard>
  ),
});
