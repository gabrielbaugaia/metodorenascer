import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Receitas from "@/pages/Receitas";

export const Route = createFileRoute("/receitas")({
  component: () => (
    <SubscriptionGuard>
      <Receitas />
    </SubscriptionGuard>
  ),
});
