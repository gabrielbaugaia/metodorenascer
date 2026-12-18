import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Protocolos from "@/pages/Protocolos";

export const Route = createFileRoute("/protocolos")({
  component: () => (
    <SubscriptionGuard>
      <Protocolos />
    </SubscriptionGuard>
  ),
});
