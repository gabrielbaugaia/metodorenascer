import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import Configuracoes from "@/pages/Configuracoes";

export const Route = createFileRoute("/configuracoes")({
  component: () => (
    <SubscriptionGuard>
      <Configuracoes />
    </SubscriptionGuard>
  ),
});
