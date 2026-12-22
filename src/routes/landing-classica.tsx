import { createFileRoute, redirect } from "@tanstack/react-router";

// Endereço de uma versão antiga: leva à entrada oficial do aluno.
export const Route = createFileRoute("/landing-classica")({
  beforeLoad: () => {
    throw redirect({ to: "/auth", statusCode: 301 });
  },
});
