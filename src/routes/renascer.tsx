import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import GabrielBauPage from "@/pages/GabrielBau";

export const Route = createFileRoute("/renascer")({
  component: () => (
    <SubscriptionGuard>
      <GabrielBauPage />
    </SubscriptionGuard>
  ),
});
