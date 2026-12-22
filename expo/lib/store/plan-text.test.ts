import { describe, expect, test } from "bun:test";

import { offerMode, outcomeText, planSummary, planText } from "./plan-text";

const NOW = new Date("2026-12-22T09:00:00.000Z");

describe("texto da tela Plano", () => {
  test("ativo mostra a origem e onde se gerencia", () => {
    expect(planText({ status: "active", source: "apple", planName: "Start", endsAt: "2027-01-20T12:00:00.000Z" }, NOW)).toEqual({
      headline: "Plano Start",
      state: "active",
      stateLabel: "Ativo",
      origin: "Assinatura pela App Store",
      period: "Período atual até 20 de jan de 2027",
      manage: "store",
    });
    expect(planText({ status: "active", source: "google", planName: null, endsAt: null }, NOW).manage).toBe("store");
    const site = planText({ status: "active", source: "asaas", planName: "Evolution", endsAt: null }, NOW);
    expect(site.origin).toBe("Contratado pelo site");
    expect(site.manage).toBe("email");
    expect(planText({ status: "active", source: "team", planName: null, endsAt: null }, NOW)).toEqual({
      headline: "Acompanhamento",
      state: "active",
      stateLabel: "Ativo",
      origin: "Acesso liberado pela Equipe GB",
      period: null,
      manage: "none",
    });
  });

  test("acesso ativo nunca aparece como válido até uma data que já passou", () => {
    // O caso visto em 22/12: acesso liberado pela equipe, com um período antigo encerrado em 16/12.
    const text = planText({ status: "active", source: "team", planName: "GRATUITO", endsAt: "2026-12-16T00:14:55.921Z" }, NOW);
    expect(text.period).toBeNull();
    expect(text.headline).toBe("Acesso cortesia");
    expect(text.stateLabel).toBe("Ativo");
    // Uma data futura continua aparecendo.
    expect(planText({ status: "active", source: "team", planName: "GRATUITO", endsAt: "2026-12-27T23:27:09.536Z" }, NOW).period).toBe("Período atual até 27 de dez de 2026");
  });

  test("vencido e inativo nunca dizem ativo nem oferecem gerenciar", () => {
    const expired = planText({ status: "expired", source: "none", planName: "Premium", endsAt: "2026-11-02T00:00:00.000Z" }, NOW);
    expect(expired.headline).toBe("Plano Premium");
    expect(expired.stateLabel).toBe("Vencido");
    expect(expired.period).toBe("Venceu em 2 de nov de 2026");
    expect(expired.manage).toBe("none");
    expect(planText({ status: "inactive", source: "none", planName: null, endsAt: null }, NOW)).toEqual({
      headline: "Sem plano ativo",
      state: "inactive",
      stateLabel: "Sem plano",
      origin: null,
      period: null,
      manage: "none",
    });
    // Um estado que este app ainda não conhece nunca vira ativo.
    expect(planText({ status: "__unknown__", source: "__unknown__", planName: "Start", endsAt: null }, NOW).state).toBe("inactive");
    expect(planText({ status: "active", source: "__unknown__", planName: null, endsAt: null }, NOW).origin).toBeNull();
  });

  test("o perfil mostra o plano sem gritar e sem dizer ativo para quem não tem acesso", () => {
    expect(planSummary({ hasAccess: true, isAdmin: false, planName: "GRATUITO" })).toEqual({ label: "Cortesia", active: true });
    expect(planSummary({ hasAccess: true, isAdmin: false, planName: "AUGE CLUBE" })).toEqual({ label: "Auge Clube", active: true });
    expect(planSummary({ hasAccess: false, isAdmin: false, planName: "GRATUITO" })).toEqual({ label: "Sem plano ativo", active: false });
    expect(planSummary({ hasAccess: true, isAdmin: true, planName: null }).label).toBe("Administrador");
  });

  test("sem compra configurada na loja a tela não vende: sem preço, sem botão, sem restaurar", () => {
    expect(offerMode([{ canBuy: false }, { canBuy: false }, { canBuy: false }])).toBe("info");
    expect(offerMode([])).toBe("info");
    expect(offerMode([{ canBuy: false }, { canBuy: true }])).toBe("store");
  });

  test("só a compra confirmada pelo servidor diz que o plano está ativo", () => {
    for (const outcome of ["pending", "not-confirmed", "failed", "nothing", "unavailable"] as const) {
      expect(outcomeText(outcome)).not.toContain("está ativo");
    }
    expect(outcomeText("unavailable")).toContain("Nada foi ativado");
    expect(outcomeText("cancelled")).toBeNull();
    expect(outcomeText("active")).toContain("está ativo");
  });
});
