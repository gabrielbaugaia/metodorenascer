import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Suporte from "@/pages/Suporte";

export const Route = createFileRoute("/atendimento")({
  component: () => (
    <SubscriptionGuard>
      <Suporte />
    </SubscriptionGuard>
  ),
});
