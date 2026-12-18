import { createFileRoute } from "@tanstack/react-router";
import { AuthGuard } from "@/components/auth/AuthGuard";
import MeuProtocolo90 from "@/pages/MeuProtocolo90";

export const Route = createFileRoute("/meu-protocolo")({
  component: () => (
    <AuthGuard>
      <MeuProtocolo90 />
    </AuthGuard>
  ),
});
