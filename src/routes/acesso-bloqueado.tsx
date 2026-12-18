import { createFileRoute } from "@tanstack/react-router";
import AcessoBloqueado from "@/pages/AcessoBloqueado";

export const Route = createFileRoute("/acesso-bloqueado")({
  component: AcessoBloqueado,
});
