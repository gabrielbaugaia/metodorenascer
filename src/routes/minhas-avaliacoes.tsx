import { createFileRoute } from "@tanstack/react-router";
import { AuthGuard } from "@/components/auth/AuthGuard";
import MinhasAvaliacoes from "@/pages/MinhasAvaliacoes";

export const Route = createFileRoute("/minhas-avaliacoes")({
  component: () => (
    <AuthGuard>
      <MinhasAvaliacoes />
    </AuthGuard>
  ),
});
