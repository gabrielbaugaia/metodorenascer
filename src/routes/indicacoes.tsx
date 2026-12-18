import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Indicacoes from "@/pages/Indicacoes";

export const Route = createFileRoute("/indicacoes")({
  component: () => (
    <SubscriptionGuard>
      <Indicacoes />
    </SubscriptionGuard>
  ),
});
