import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import Mqo from "@/pages/Mqo";

export const Route = createFileRoute("/mqo")({
  component: () => (
    <AdminGuard>
      <Mqo />
    </AdminGuard>
  ),
});
