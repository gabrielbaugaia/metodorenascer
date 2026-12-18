import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Evolucao from "@/pages/Evolucao";

export const Route = createFileRoute("/evolucao")({
  component: () => (
    <SubscriptionGuard>
      <Evolucao />
    </SubscriptionGuard>
  ),
});
