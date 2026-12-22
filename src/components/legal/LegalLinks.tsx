import { Link } from "@tanstack/react-router";

const LINKS = {
  privacidade: { to: "/privacidade", label: "Privacidade" },
  termos: { to: "/termos", label: "Termos" },
  excluir: { to: "/excluir-conta", label: "Excluir conta" },
  suporte: { to: "/suporte", label: "Suporte" },
} as const;

export type LegalLinkKey = keyof typeof LINKS;

const ALL: LegalLinkKey[] = ["privacidade", "termos", "excluir", "suporte"];

/** Links públicos das páginas legais, usados no rodapé, na entrada do aluno e nas próprias páginas. */
export function LegalLinks({
  items = ALL,
  className,
}: {
  items?: LegalLinkKey[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Páginas legais"
      className={className ?? "flex flex-wrap gap-x-5 gap-y-2"}
    >
      {items.map((key) => (
        <Link
          key={key}
          to={LINKS[key].to}
          className="underline-offset-4 hover:underline"
        >
          {LINKS[key].label}
        </Link>
      ))}
    </nav>
  );
}
