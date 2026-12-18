import { createFileRoute } from "@tanstack/react-router";
import { AuthGuard } from "@/components/auth/AuthGuard";
import Dashboard from "@/pages/Dashboard";

export const Route = createFileRoute("/dashboard")({
  component: () => (
    <AuthGuard>
      <Dashboard />
    </AuthGuard>
  ),
});
