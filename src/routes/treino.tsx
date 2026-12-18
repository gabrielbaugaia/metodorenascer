import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Treino from "@/pages/Treino";

export const Route = createFileRoute("/treino")({
  component: () => (
    <SubscriptionGuard>
      <Treino />
    </SubscriptionGuard>
  ),
});
