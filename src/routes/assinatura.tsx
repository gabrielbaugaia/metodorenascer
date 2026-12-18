import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Assinatura from "@/pages/Assinatura";

export const Route = createFileRoute("/assinatura")({
  component: () => (
    <SubscriptionGuard>
      <Assinatura />
    </SubscriptionGuard>
  ),
});
