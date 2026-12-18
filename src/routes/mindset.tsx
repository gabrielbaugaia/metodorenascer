import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Mindset from "@/pages/Mindset";

export const Route = createFileRoute("/mindset")({
  component: () => (
    <SubscriptionGuard>
      <Mindset />
    </SubscriptionGuard>
  ),
});
