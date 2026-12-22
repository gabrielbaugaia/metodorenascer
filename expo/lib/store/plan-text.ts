// What the Plano screen says about a subscription, in the student's words. Pure text: access is decided by the server.
import { longDate } from "../format";
import { planLabel } from "../names";

export type PlanState = {
  /** "active", "inactive" or "expired"; a value a newer server adds reads as inactive. */
  status: string;
  /** "admin", "asaas", "apple", "google", "team" or "none"; a value a newer server adds shows no origin. */
  source: string;
  planName: string | null;
  endsAt: string | null;
};

export type PlanText = {
  /** The plan by its name, never shouted: "Plano Start", "Acesso cortesia". */
  headline: string;
  state: "active" | "expired" | "inactive";
  /** The state in one word, shown beside the name. */
  stateLabel: string;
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

const name = (planName: string | null, fallback: string) => {
  const label = planLabel(planName);
  if (!label) return fallback;
  return label === "Cortesia" ? "Acesso cortesia" : `Plano ${label}`;
};

export function planText(state: PlanState, now: Date = new Date()): PlanText {
  const end = state.endsAt ? new Date(state.endsAt) : null;
  const ended = end !== null && end.getTime() <= now.getTime();
  if (state.status === "active") {
    return {
      headline: name(state.planName, "Acompanhamento"),
      state: "active",
      stateLabel: "Ativo",
      origin: ORIGIN[state.source] ?? null,
      // A date already past is the end of an older period, not of this access: it is never shown as "until".
      period: state.endsAt && !ended ? `Período atual até ${longDate(state.endsAt)}` : null,
      manage: state.source === "apple" || state.source === "google" ? "store" : state.source === "asaas" ? "email" : "none",
    };
  }
  if (state.status === "expired") {
    return {
      headline: name(state.planName, "Plano"),
      state: "expired",
      stateLabel: "Vencido",
      origin: null,
      period: state.endsAt ? `Venceu em ${longDate(state.endsAt)}` : null,
      manage: "none",
    };
  }
  return { headline: "Sem plano ativo", state: "inactive", stateLabel: "Sem plano", origin: null, period: null, manage: "none" };
}

/** The plan in one line for the profile: its name and state, with no date. */
export function planSummary(access: { hasAccess: boolean; isAdmin: boolean; planName: string | null }): { label: string; active: boolean } {
  if (access.isAdmin) return { label: "Administrador", active: true };
  if (!access.hasAccess) return { label: "Sem plano ativo", active: false };
  const label = planLabel(access.planName);
  return { label: label ?? "Ativo", active: true };
}

/**
 * Whether the screen may sell. Prices, the buy buttons and "restore" exist only when the store, the server and at
 * least one product agree; otherwise the plans are shown for comparison, with no price and no button.
 */
export function offerMode(cards: readonly { canBuy: boolean }[]): "store" | "info" {
  return cards.some((card) => card.canBuy) ? "store" : "info";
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
