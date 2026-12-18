import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminTrialCampaigns from "@/pages/admin/AdminTrialCampaigns";

export const Route = createFileRoute("/admin/trial-campaigns")({
  component: () => (
    <AdminGuard>
      <AdminTrialCampaigns />
    </AdminGuard>
  ),
});
