import { createFileRoute } from "@tanstack/react-router";
import { AuthGuard } from "@/components/auth/AuthGuard";
import MinhasAvaliacoesMovimento from "@/pages/MinhasAvaliacoesMovimento";

export const Route = createFileRoute("/minhas-avaliacoes-movimento")({
  component: () => (
    <AuthGuard>
      <MinhasAvaliacoesMovimento />
    </AuthGuard>
  ),
});
