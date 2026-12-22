import { describe, expect, test } from "bun:test";

import { outcomeText, planText } from "./plan-text";

describe("texto da tela Plano", () => {
  test("ativo mostra a origem e onde se gerencia", () => {
    expect(planText({ status: "active", source: "apple", planName: "Start", endsAt: "2027-01-20T12:00:00.000Z" })).toEqual({
      headline: "Plano Start ativo",
      origin: "Assinatura pela App Store",
      period: "Período atual até 20 de jan de 2027",
      manage: "store",
    });
    expect(planText({ status: "active", source: "google", planName: null, endsAt: null }).manage).toBe("store");
    const site = planText({ status: "active", source: "asaas", planName: "Evolution", endsAt: null });
    expect(site.origin).toBe("Contratado pelo site");
    expect(site.manage).toBe("email");
    expect(planText({ status: "active", source: "team", planName: null, endsAt: null })).toEqual({
      headline: "Acompanhamento ativo",
      origin: "Acesso liberado pela Equipe GB",
      period: null,
      manage: "none",
    });
  });

  test("vencido e inativo nunca dizem ativo nem oferecem gerenciar", () => {
    const expired = planText({ status: "expired", source: "none", planName: "Premium", endsAt: "2026-11-02T00:00:00.000Z" });
    expect(expired.headline).toBe("Plano Premium vencido");
    expect(expired.period).toBe("Venceu em 2 de nov de 2026");
    expect(expired.manage).toBe("none");
    expect(planText({ status: "inactive", source: "none", planName: null, endsAt: null })).toEqual({
      headline: "Sem plano ativo",
      origin: null,
      period: null,
      manage: "none",
    });
    // Um estado que este app ainda não conhece nunca vira ativo.
    expect(planText({ status: "__unknown__", source: "__unknown__", planName: "Start", endsAt: null }).headline).toBe("Sem plano ativo");
    expect(planText({ status: "active", source: "__unknown__", planName: null, endsAt: null }).origin).toBeNull();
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
