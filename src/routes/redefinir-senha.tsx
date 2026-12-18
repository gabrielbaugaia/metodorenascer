import { createFileRoute } from "@tanstack/react-router";
import RedefinirSenha from "@/pages/RedefinirSenha";

export const Route = createFileRoute("/redefinir-senha")({
  component: RedefinirSenha,
});
