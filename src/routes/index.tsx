import { createFileRoute } from "@tanstack/react-router";
import LandingGB from "@/pages/LandingGB";

export const Route = createFileRoute("/")({
  // O endereço canônico da página de vendas fica aqui, e não na raiz, para não vazar para as outras rotas.
  head: () => ({ links: [{ rel: "canonical", href: "https://app.gabrielbau.com.br/" }] }),
  component: LandingGB,
});
