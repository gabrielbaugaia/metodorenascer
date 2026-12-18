import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Cardio from "@/pages/Cardio";

export const Route = createFileRoute("/cardio")({
  component: () => (
    <SubscriptionGuard>
      <Cardio />
    </SubscriptionGuard>
  ),
});
