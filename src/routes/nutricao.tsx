import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Nutricao from "@/pages/Nutricao";

export const Route = createFileRoute("/nutricao")({
  component: () => (
    <SubscriptionGuard>
      <Nutricao />
    </SubscriptionGuard>
  ),
});
