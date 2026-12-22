import { createFileRoute, redirect } from "@tanstack/react-router";

// Oferta antiga: os planos atuais ficam na página de vendas.
export const Route = createFileRoute("/oferta")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "preco", statusCode: 301 });
  },
});
