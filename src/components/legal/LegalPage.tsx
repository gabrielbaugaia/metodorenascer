import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-2xl px-5 py-12 md:py-16">
        <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
          Gabriel Baú Consultoria
        </Link>
        <h1 className="mt-6 font-[Fraunces,serif] text-3xl leading-tight md:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Atualizada em {updated}</p>
        <div className="mt-10 space-y-8 text-base leading-relaxed [&_h2]:mb-3 [&_h2]:font-[Fraunces,serif] [&_h2]:text-xl [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline [&_a]:underline-offset-4">
          {children}
        </div>
      </div>
    </main>
  );
}
