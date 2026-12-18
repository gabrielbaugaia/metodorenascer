import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import MeuPerfil from "@/pages/MeuPerfil";

export const Route = createFileRoute("/meu-perfil")({
  component: () => (
    <SubscriptionGuard>
      <MeuPerfil />
    </SubscriptionGuard>
  ),
});
