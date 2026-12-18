import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import ReelsPage from "@/pages/Reels";

export const Route = createFileRoute("/videos")({
  component: () => (
    <SubscriptionGuard>
      <ReelsPage />
    </SubscriptionGuard>
  ),
});
