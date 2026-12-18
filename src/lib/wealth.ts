import { centsToInput, formatBRL, parseCurrencyToCents, shiftMonth, type FinanceTransaction } from "./finance";

export const WEALTH_CATEGORIES = [
  ["fixed_costs", "Custos fixos"],
  ["emergency", "Reserva de emergência"],
  ["investments", "Investimentos"],
  ["leisure", "Lazer"],
  ["travel", "Viagens"],
] as const;

export type WealthCategory = typeof WEALTH_CATEGORIES[number][0];
export type WealthMovementKind = "deposit" | "withdrawal";
export type WealthPlanScope = "single" | "future";

export interface WealthPlan {
  id: string;
  owner_id: string;
  effective_month: string;
  reference_income_cents: number;
  fixed_costs_bps: number;
  emergency_bps: number;
  investments_bps: number;
  leisure_bps: number;
  travel_bps: number;
  include_extra_income: boolean;
  created_at: string;
  updated_at: string;
}

export interface WealthCategorySettings {
  id: string;
  owner_id: string;
  category: WealthCategory;
  opening_balance_cents: number;
  opening_balance_date: string | null;
  target_cents: number | null;
  created_at: string;
  updated_at: string;
}

export interface WealthMovement {
  id: string;
  owner_id: string;
  category: WealthCategory;
  kind: WealthMovementKind;
  amount_cents: number;
  movement_date: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export const DEFAULT_REFERENCE_INCOME_CENTS = 1831315;
export const DEFAULT_EMERGENCY_TARGET_CENTS = 10620000;

export function defaultWealthPlan(month: string): WealthPlan {
  return {
    id: "default",
    owner_id: "",
    effective_month: month,
    reference_income_cents: DEFAULT_REFERENCE_INCOME_CENTS,
    fixed_costs_bps: 5000,
    emergency_bps: 2000,
    investments_bps: 1500,
    leisure_bps: 1000,
    travel_bps: 500,
    include_extra_income: false,
    created_at: "",
    updated_at: "",
  };
}

export function resolveWealthPlan(plans: WealthPlan[], month: string): WealthPlan {
  return plans
    .filter((plan) => plan.effective_month <= month)
    .sort((a, b) => b.effective_month.localeCompare(a.effective_month))[0] ?? defaultWealthPlan(month);
}

export function wealthPlanBps(plan: WealthPlan): number[] {
  return [plan.fixed_costs_bps, plan.emergency_bps, plan.investments_bps, plan.leisure_bps, plan.travel_bps];
}

export function wealthPlanValues(plan: WealthPlan) {
  return {
    reference_income_cents: plan.reference_income_cents,
    fixed_costs_bps: plan.fixed_costs_bps,
    emergency_bps: plan.emergency_bps,
    investments_bps: plan.investments_bps,
    leisure_bps: plan.leisure_bps,
    travel_bps: plan.travel_bps,
    include_extra_income: plan.include_extra_income,
  };
}

export function parsePercentageToBps(input: string): number | null {
  return parseCurrencyToCents(input.replace("%", "").trim());
}

export const bpsToInput = (bps: number) => centsToInput(bps);
export const wealthCategoryLabel = (category: WealthCategory) => WEALTH_CATEGORIES.find(([value]) => value === category)?.[1] ?? category;

export function allocateExact(totalCents: number, percentagesBps: number[]): number[] {
  if (!Number.isSafeInteger(totalCents) || totalCents < 0 || percentagesBps.some((value) => !Number.isInteger(value) || value < 0)) {
    throw new Error("Valores inválidos para distribuição.");
  }
  if (percentagesBps.reduce((total, value) => total + value, 0) !== 10000) {
    throw new Error("Os percentuais devem somar 100%.");
  }
  const raw = percentagesBps.map((bps) => totalCents * bps / 10000);
  const allocated = raw.map(Math.floor);
  let remainder = totalCents - allocated.reduce((total, value) => total + value, 0);
  const order = raw.map((value, index) => ({ index, fraction: value - allocated[index]! }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (let index = 0; remainder > 0; index = (index + 1) % order.length) {
    allocated[order[index]!.index]! += 1;
    remainder -= 1;
  }
  return allocated;
}

export function isExtraIncome(transaction: Pick<FinanceTransaction, "category" | "series_id">) {
  return transaction.category === "decimo_terceiro" || transaction.series_id === null;
}

function inMonth(date: string | null, month: string) {
  return date !== null && date >= month && date < shiftMonth(month, 1);
}

function signedMovement(movement: WealthMovement) {
  return movement.kind === "deposit" ? movement.amount_cents : -movement.amount_cents;
}

function balanceAt(
  category: WealthCategory,
  settings: WealthCategorySettings | undefined,
  movements: WealthMovement[],
  expenses: FinanceTransaction[],
  nextMonth: string,
) {
  const openingDate = settings?.opening_balance_date ?? null;
  const opening = settings && (!openingDate || openingDate < nextMonth) ? settings.opening_balance_cents : 0;
  const netMovements = movements.reduce((total, movement) => {
    if (movement.category !== category || movement.movement_date >= nextMonth) return total;
    if (openingDate && movement.movement_date < openingDate) return total;
    return total + signedMovement(movement);
  }, 0);
  const spent = expenses.reduce((total, expense) => {
    if (expense.wealth_category !== category || !expense.actual_date || expense.actual_date >= nextMonth) return total;
    if (openingDate && expense.actual_date < openingDate) return total;
    return total + (expense.actual_cents ?? 0);
  }, 0);
  return opening + netMovements - spent;
}

export interface WealthMonthCalculation {
  regularReceived: number;
  extraReceived: number;
  eligibleReceived: number;
  referenceTargets: Record<WealthCategory, number>;
  suggestedAllocations: Record<WealthCategory, number>;
  monthDeposits: number;
  monthWithdrawals: number;
  netContributions: number;
  freeCash: number;
  totalRealBalance: number;
  alerts: string[];
  categories: Record<WealthCategory, {
    referenceTarget: number;
    suggested: number;
    deposits: number;
    withdrawals: number;
    spent: number;
    balance: number;
    target: number | null;
  }>;
}

export function calculateWealthMonth({
  transactions,
  movements,
  categorySettings,
  plan,
  month,
  availableBalance,
}: {
  transactions: FinanceTransaction[];
  movements: WealthMovement[];
  categorySettings: WealthCategorySettings[];
  plan: WealthPlan;
  month: string;
  availableBalance: number;
}): WealthMonthCalculation {
  const nextMonth = shiftMonth(month, 1);
  const received = transactions.filter((row) => row.kind === "income" && inMonth(row.actual_date, month));
  const regularReceived = received.filter((row) => !isExtraIncome(row)).reduce((total, row) => total + (row.actual_cents ?? 0), 0);
  const extraReceived = received.filter(isExtraIncome).reduce((total, row) => total + (row.actual_cents ?? 0), 0);
  const eligibleReceived = regularReceived + (plan.include_extra_income ? extraReceived : 0);
  const reference = allocateExact(plan.reference_income_cents, wealthPlanBps(plan));
  const suggested = allocateExact(eligibleReceived, wealthPlanBps(plan));
  const expenses = transactions.filter((row) => row.kind === "expense" && row.actual_cents !== null && row.actual_date !== null);
  const categories = {} as WealthMonthCalculation["categories"];
  const alerts: string[] = [];
  let totalRealBalance = 0;

  WEALTH_CATEGORIES.forEach(([category, label], index) => {
    const settings = categorySettings.find((item) => item.category === category);
    const categoryMovements = movements.filter((movement) => movement.category === category);
    const deposits = categoryMovements.filter((movement) => movement.kind === "deposit" && inMonth(movement.movement_date, month)).reduce((total, movement) => total + movement.amount_cents, 0);
    const withdrawals = categoryMovements.filter((movement) => movement.kind === "withdrawal" && inMonth(movement.movement_date, month)).reduce((total, movement) => total + movement.amount_cents, 0);
    const spent = expenses.filter((expense) => expense.wealth_category === category && inMonth(expense.actual_date, month)).reduce((total, expense) => total + (expense.actual_cents ?? 0), 0);
    const balance = balanceAt(category, settings, movements, expenses, nextMonth);
    const target = settings?.target_cents ?? (category === "emergency" ? DEFAULT_EMERGENCY_TARGET_CENTS : null);
    categories[category] = { referenceTarget: reference[index]!, suggested: suggested[index]!, deposits, withdrawals, spent, balance, target };
    totalRealBalance += balance;
    if (spent > reference[index]!) alerts.push(`${label}: despesas pagas acima da meta de referência em ${formatBRL(spent - reference[index]!)}.`);
    if (balance < 0) alerts.push(`${label}: saldo real negativo; revise aportes, retiradas ou despesas vinculadas.`);
  });

  const monthDeposits = movements.filter((movement) => movement.kind === "deposit" && inMonth(movement.movement_date, month)).reduce((total, movement) => total + movement.amount_cents, 0);
  const monthWithdrawals = movements.filter((movement) => movement.kind === "withdrawal" && inMonth(movement.movement_date, month)).reduce((total, movement) => total + movement.amount_cents, 0);
  const netContributions = monthDeposits - monthWithdrawals;
  const freeCash = availableBalance - netContributions;
  if (freeCash < 0) alerts.push(`Aportes líquidos superam o caixa livre em ${formatBRL(-freeCash)}.`);

  return {
    regularReceived,
    extraReceived,
    eligibleReceived,
    referenceTargets: Object.fromEntries(WEALTH_CATEGORIES.map(([category], index) => [category, reference[index]])) as Record<WealthCategory, number>,
    suggestedAllocations: Object.fromEntries(WEALTH_CATEGORIES.map(([category], index) => [category, suggested[index]])) as Record<WealthCategory, number>,
    monthDeposits,
    monthWithdrawals,
    netContributions,
    freeCash,
    totalRealBalance,
    alerts,
    categories,
  };
}

export function buildWealthChart(
  movements: WealthMovement[],
  categorySettings: WealthCategorySettings[],
  expenses: FinanceTransaction[],
  selectedMonth: string,
) {
  const firstMonth = shiftMonth(selectedMonth, -5);
  return Array.from({ length: 6 }, (_, index) => {
    const month = shiftMonth(firstMonth, index);
    const nextMonth = shiftMonth(month, 1);
    const total = WEALTH_CATEGORIES.reduce((sum, [category]) => {
      const settings = categorySettings.find((item) => item.category === category);
      return sum + balanceAt(category, settings, movements, expenses, nextMonth);
    }, 0);
    return {
      month,
      label: new Date(`${month}T12:00:00Z`).toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" }).replace(".", ""),
      Total: total / 100,
    };
  });
}
