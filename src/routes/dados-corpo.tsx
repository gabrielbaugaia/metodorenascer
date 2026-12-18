import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import DadosCorpo from "@/pages/DadosCorpo";

export const Route = createFileRoute("/dados-corpo")({
  component: () => (
    <SubscriptionGuard>
      <DadosCorpo />
    </SubscriptionGuard>
  ),
});
