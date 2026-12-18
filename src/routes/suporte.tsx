import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Suporte from "@/pages/Suporte";

export const Route = createFileRoute("/suporte")({
  component: () => (
    <SubscriptionGuard>
      <Suporte />
    </SubscriptionGuard>
  ),
});
