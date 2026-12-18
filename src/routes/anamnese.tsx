import { createFileRoute } from "@tanstack/react-router";
import { AuthGuard } from "@/components/auth/AuthGuard";
import Anamnese from "@/pages/Anamnese";

export const Route = createFileRoute("/anamnese")({
  component: () => (
    <AuthGuard>
      <Anamnese />
    </AuthGuard>
  ),
});
