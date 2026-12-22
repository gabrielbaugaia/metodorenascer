// /atendimento é o acompanhamento interno, com respostas automáticas: não é o suporte oficial, que é só por e-mail.
// A tela é montada com sessão e dados simulados; nenhuma conta é criada e nada chega ao servidor.
import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/hooks/useEntitlements", () => ({
  useEntitlements: () => ({ isFull: true, isTrialing: false, isBlocked: false, trialUsage: { used_support_count: 0 }, markUsed: vi.fn(), loading: false }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }) }, from: () => ({}) } }));
vi.mock("@/components/layout/ClientLayout", () => ({ ClientLayout: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock("@/components/onboarding/PageTutorial", () => ({ PageTutorial: () => null, PageTutorialBanner: () => null }));
vi.mock("@/components/access/UpgradeModal", () => ({ UpgradeModal: () => null }));
vi.mock("@/services/platform", () => ({ isNative: false }));
vi.mock("@capacitor/browser", () => ({ Browser: { open: vi.fn() } }));

import Suporte from "@/pages/Suporte";

afterEach(cleanup);

describe("/atendimento", () => {
  it("se apresenta como acompanhamento interno e aponta o suporte oficial por e-mail", () => {
    render(<Suporte />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Acompanhamento");
    const text = document.body.textContent ?? "";
    expect(text).toContain("respostas automáticas");
    expect(text).toContain("Suporte oficial");
    expect(document.querySelector('a[href="mailto:suporte@gabrielbau.com.br"]')).not.toBeNull();
  });

  it("não promete conversa pessoal, não cita o Stripe e não leva a pagamento", () => {
    render(<Suporte />);
    const text = document.body.textContent ?? "";
    expect(text).not.toMatch(/Falar com (o )?Mentor|Aqui é o Gabriel|falar com o Gabriel|Suporte 24h/i);
    expect(text).not.toMatch(/stripe/i);
    const links = Array.from(document.querySelectorAll("a")).map((a) => a.getAttribute("href") ?? "");
    expect(links.filter((href) => !href.startsWith("mailto:suporte@gabrielbau.com.br"))).toEqual([]);
  });

  it("as perguntas frequentes dizem que o espaço não é o suporte oficial e trazem a regra de cancelamento aprovada", () => {
    const source = readFileSync("src/pages/Suporte.tsx", "utf8");
    expect(source).toContain("Este espaço é o suporte oficial?");
    expect(source).toContain("somente pelo e-mail suporte@gabrielbau.com.br");
    expect(source).toContain("a qualquer tempo, pelo canal onde você comprou");
    expect(source).toContain("canceladas na própria loja");
    expect(source).not.toMatch(/falar com o Gabriel Baú|perguntar ao Gabriel Baú|aviso de 30 dias/);
  });

  it("o menu do aluno chama a tela de Acompanhamento, não de Suporte", () => {
    const sidebar = readFileSync("src/components/layout/ClientSidebar.tsx", "utf8");
    expect(sidebar).toMatch(/Acompanhamento/);
    expect(sidebar).not.toMatch(/label: "Suporte"|title: "Suporte"|name: "Suporte"/);
  });
});
