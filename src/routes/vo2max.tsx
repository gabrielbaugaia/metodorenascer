import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Vo2Max from "@/pages/Vo2Max";

export const Route = createFileRoute("/vo2max")({
  component: () => (
    <SubscriptionGuard>
      <Vo2Max />
    </SubscriptionGuard>
  ),
});
