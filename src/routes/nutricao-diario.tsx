import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import NutricaoTracking from "@/pages/NutricaoTracking";

export const Route = createFileRoute("/nutricao-diario")({
  component: () => (
    <SubscriptionGuard>
      <NutricaoTracking />
    </SubscriptionGuard>
  ),
});
