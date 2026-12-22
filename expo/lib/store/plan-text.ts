// What the Plano screen says about a subscription, in the student's words. Pure text: access is decided by the server.
import { longDate } from "../format";

export type PlanState = {
  /** "active", "inactive" or "expired"; a value a newer server adds reads as inactive. */
  status: string;
  /** "admin", "asaas", "apple", "google", "team" or "none"; a value a newer server adds shows no origin. */
  source: string;
  planName: string | null;
  endsAt: string | null;
};

export type PlanText = {
  headline: string;
  /** Where the plan came from; null when there is none. */
  origin: string | null;
  /** The date that matters, already in words; null when there is none. */
  period: string | null;
  /** How this plan is changed or cancelled. */
  manage: "store" | "email" | "none";
};

const ORIGIN: Record<string, string | null> = {
  admin: "Conta de administrador",
  asaas: "Contratado pelo site",
  apple: "Assinatura pela App Store",
  google: "Assinatura pelo Google Play",
  team: "Acesso liberado pela Equipe GB",
  none: null,
};

export function planText(state: PlanState): PlanText {
  if (state.status === "active") {
    return {
      headline: state.planName ? `Plano ${state.planName} ativo` : "Acompanhamento ativo",
      origin: ORIGIN[state.source] ?? null,
      period: state.endsAt ? `Período atual até ${longDate(state.endsAt)}` : null,
      manage: state.source === "apple" || state.source === "google" ? "store" : state.source === "asaas" ? "email" : "none",
    };
  }
  if (state.status === "expired") {
    return {
      headline: state.planName ? `Plano ${state.planName} vencido` : "Plano vencido",
      origin: null,
      period: state.endsAt ? `Venceu em ${longDate(state.endsAt)}` : null,
      manage: "none",
    };
  }
  return { headline: "Sem plano ativo", origin: null, period: null, manage: "none" };
}

export type PaywallOutcome = "active" | "cancelled" | "pending" | "not-confirmed" | "failed" | "unavailable" | "nothing";

/** What the person reads after trying to buy or restore. Only "active" says access was opened. */
export function outcomeText(outcome: PaywallOutcome): string | null {
  switch (outcome) {
    case "active":
      return "Compra confirmada. Seu plano está ativo.";
    case "cancelled":
      return null;
    case "pending":
      return "A loja ainda está aprovando o pagamento. O plano é liberado quando ela confirmar.";
    case "not-confirmed":
      return "A loja não confirmou a compra, então o plano não foi liberado. Nada foi ativado nesta conta.";
    case "failed":
      return "A compra não foi concluída. Nada foi cobrado pelo app.";
    case "nothing":
      return "Nenhuma compra anterior foi encontrada nesta conta da loja.";
    case "unavailable":
      return "Ainda não há compras da loja para restaurar ou concluir nesta versão do app. Nada foi ativado.";
  }
}
