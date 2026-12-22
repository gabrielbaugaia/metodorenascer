import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

import { LegalLinks } from "@/components/legal/LegalLinks";

export const LEGAL_SITE = "https://app.gabrielbau.com.br";

/** Título, descrição e endereço oficial de uma página legal. */
export function legalHead(path: string, title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: `${LEGAL_SITE}${path}` },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${LEGAL_SITE}${path}` }],
  };
}

/** Ponto ainda não confirmado: fica visível na prévia e impede a publicação do texto. */
export function Pending({ children }: { children: ReactNode }) {
  return (
    <mark
      data-legal-pending
      className="rounded-sm bg-primary/20 px-1 font-medium text-foreground"
    >
      [{children}]
    </mark>
  );
}

export function LegalPage({
  title,
  updated,
  updatedLabel = "Atualizada em",
  children,
}: {
  title: string;
  updated?: ReactNode;
  updatedLabel?: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-2xl px-5 py-12 md:py-16">
        <Link
          to="/"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          Gabriel Baú Consultoria
        </Link>
        <h1 className="mt-6 font-[Fraunces,serif] text-3xl leading-tight md:text-4xl">
          {title}
        </h1>
        {updated ? (
          <p className="mt-2 text-sm text-muted-foreground">
            {updatedLabel} {updated}
          </p>
        ) : null}
        <div className="mt-10 space-y-8 text-base leading-relaxed [&_h2]:mb-3 [&_h2]:font-[Fraunces,serif] [&_h2]:text-xl [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline [&_a]:underline-offset-4 [&_section]:break-words">
          {children}
        </div>
        <footer className="mt-14 border-t border-border pt-6 text-sm text-muted-foreground">
          <LegalLinks />
          <p className="mt-4">
            GABRIEL BAU DE SOUZA · CNPJ 46.348.763/0001-29 · Rua Bonnard 132,
            CEP 06465-134, Barueri/SP
          </p>
        </footer>
      </div>
    </main>
  );
}
