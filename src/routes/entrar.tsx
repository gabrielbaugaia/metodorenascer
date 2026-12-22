import { createFileRoute, redirect } from "@tanstack/react-router";

// /auth é a entrada oficial do aluno; /entrar fica só como endereço antigo.
export const Route = createFileRoute("/entrar")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/auth${location.searchStr}`, statusCode: 301 });
  },
});
