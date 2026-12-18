export type FinanceKind = "income" | "expense";

export interface FinanceClient {
  id: string;
  owner_id: string;
  profile_id: string | null;
  name: string;
  notes: string | null;
}

export interface FinanceSeries {
  id: string;
  owner_id: string;
  client_id: string | null;
  kind: FinanceKind;
  description: string;
  category: string;
  expected_cents: number;
  due_day: number;
  start_month: string;
  end_month: string | null;
  active: boolean;
  notes: string | null;
}

export interface FinanceTransaction {
  id: string;
  owner_id: string;
  client_id: string | null;
  series_id: string | null;
  kind: FinanceKind;
  description: string;
  category: string;
  expected_cents: number;
  actual_cents: number | null;
  due_date: string;
  competence_month: string;
  actual_date: string | null;
  notes: string | null;
  wealth_category?: "fixed_costs" | "leisure" | "travel" | null;
}

export interface FinanceMonthSettings {
  owner_id: string;
  month: string;
  opening_expected_cents: number;
  opening_actual_cents: number;
  savings_goal_cents: number | null;
}

export interface FinanceSavingsBox {
  id: string;
  owner_id: string;
  name: string;
  target_cents: number | null;
  opening_balance_cents: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export type FinanceSavingsMovementKind = "deposit" | "withdrawal";

export interface FinanceSavingsMovement {
  id: string;
  owner_id: string;
  box_id: string;
  kind: FinanceSavingsMovementKind;
  amount_cents: number;
  movement_date: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export const INCOME_CATEGORIES = [
  ["personal", "Personal"],
  ["salario", "Salário"],
  ["decimo_terceiro", "13º"],
  ["outros", "Outros"],
] as const;

export const EXPENSE_CATEGORIES = [
  ["moradia", "Moradia"],
  ["alimentacao", "Alimentação"],
  ["saude", "Saúde"],
  ["transporte", "Transporte"],
  ["profissional", "Profissional"],
  ["lazer", "Lazer"],
  ["outros", "Outros"],
] as const;

export const categoryLabel = (kind: FinanceKind, category: string) =>
  (kind === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).find(([value]) => value === category)?.[1] ?? category;

const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const formatBRL = (cents: number) => currencyFormatter.format(cents / 100);

export function parseCurrencyToCents(input: string): number | null {
  let value = input.trim().replace(/[R$\s]/g, "");
  if (!value) return null;
  const negative = value.startsWith("-");
  value = value.replace(/-/g, "");
  if (value.includes(",")) value = value.replace(/\./g, "").replace(",", ".");
  else if (/^\d+\.\d{3}$/.test(value)) value = value.replace(".", "");
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const [integer, decimal = ""] = value.split(".");
  const cents = Number(integer) * 100 + Number(decimal.padEnd(2, "0"));
  const result = negative ? -cents : cents;
  return Number.isSafeInteger(result) ? result : null;
}

export const centsToInput = (cents: number | null | undefined) =>
  cents === null || cents === undefined ? "" : (cents / 100).toFixed(2).replace(".", ",");

function datePartsInSaoPaulo(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { year: get("year"), month: get("month"), day: get("day") };
}

export function todaySaoPaulo(date = new Date()) {
  const { year, month, day } = datePartsInSaoPaulo(date);
  return `${year}-${month}-${day}`;
}

export function currentMonthSaoPaulo(date = new Date()) {
  return `${todaySaoPaulo(date).slice(0, 7)}-01`;
}

export function shiftMonth(month: string, amount: number) {
  const [year, monthNumber] = month.split("-").map(Number);
  const shifted = new Date(Date.UTC(year!, monthNumber! - 1 + amount, 1, 12));
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-01`;
}

export function addDaysISO(date: string, days: number) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function formatDateBR(date: string | null | undefined) {
  if (!date) return "—";
  const [year, month, day] = date.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

export function monthLabel(month: string) {
  const label = new Date(`${month}T12:00:00Z`).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function dueDateForMonth(month: string, dueDay: number) {
  const [year, monthNumber] = month.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year!, monthNumber!, 0, 12)).getUTCDate();
  return `${month.slice(0, 7)}-${String(Math.min(dueDay, lastDay)).padStart(2, "0")}`;
}

export type FinanceStatus = "pending" | "partial" | "settled" | "overdue";

export function financeStatus(transaction: Pick<FinanceTransaction, "expected_cents" | "actual_cents" | "due_date">, today: string): FinanceStatus {
  const actual = transaction.actual_cents;
  if (actual !== null && actual >= transaction.expected_cents) return "settled";
  if (actual !== null && actual > 0) return "partial";
  return transaction.due_date < today ? "overdue" : "pending";
}

export function statusLabel(status: FinanceStatus, kind: FinanceKind) {
  if (status === "settled") return kind === "income" ? "Recebido" : "Pago";
  if (status === "partial") return "Parcial";
  if (status === "overdue") return "Atrasado";
  return kind === "income" ? "A receber" : "Pendente";
}

const sum = (rows: FinanceTransaction[], predicate: (row: FinanceTransaction) => boolean, field: "expected_cents" | "actual_cents") =>
  rows.reduce((total, row) => predicate(row) ? total + (row[field] ?? 0) : total, 0);

export function calculateFinanceSummary(
  transactions: FinanceTransaction[],
  month: string,
  settings: FinanceMonthSettings | null,
  today: string,
) {
  const nextMonth = shiftMonth(month, 1);
  const competence = transactions.filter((row) => row.competence_month === month);
  const inCashMonth = (row: FinanceTransaction) => row.actual_date !== null && row.actual_date >= month && row.actual_date < nextMonth;
  const incomeExpected = sum(competence, (row) => row.kind === "income", "expected_cents");
  const expenseExpected = sum(competence, (row) => row.kind === "expense", "expected_cents");
  const incomeReceived = sum(transactions, (row) => row.kind === "income" && inCashMonth(row), "actual_cents");
  const expensePaid = sum(transactions, (row) => row.kind === "expense" && inCashMonth(row), "actual_cents");
  const remaining = (row: FinanceTransaction) => Math.max(row.expected_cents - (row.actual_cents ?? 0), 0);
  const incomeOutstanding = competence.filter((row) => row.kind === "income").reduce((total, row) => total + remaining(row), 0);
  const expenseOutstanding = competence.filter((row) => row.kind === "expense").reduce((total, row) => total + remaining(row), 0);
  const incomeOverdue = competence.filter((row) => row.kind === "income" && remaining(row) > 0 && row.due_date < today).reduce((total, row) => total + remaining(row), 0);
  const expenseOverdue = competence.filter((row) => row.kind === "expense" && remaining(row) > 0 && row.due_date < today).reduce((total, row) => total + remaining(row), 0);
  const recurringIncome = sum(competence, (row) => row.kind === "income" && row.series_id !== null, "expected_cents");
  const recurringExpenses = sum(competence, (row) => row.kind === "expense" && row.series_id !== null, "expected_cents");
  const openingExpected = settings?.opening_expected_cents ?? 0;
  const openingActual = settings?.opening_actual_cents ?? 0;

  return {
    incomeExpected,
    incomeReceived,
    incomeOutstanding,
    incomeOverdue,
    expenseExpected,
    expensePaid,
    expenseOutstanding,
    expenseOverdue,
    openingExpected,
    openingActual,
    forecastBalance: openingExpected + incomeExpected - expenseExpected,
    availableBalance: openingActual + incomeReceived - expensePaid,
    savingsPotential: recurringIncome - recurringExpenses,
    recurringIncome,
    recurringExpenses,
  };
}

export type FinanceSummary = ReturnType<typeof calculateFinanceSummary>;

export function projectFinance(transactions: FinanceTransaction[], today: string, days: 30 | 60 | 90, openingActual: number) {
  const end = addDaysISO(today, days);
  const pending = transactions.filter((row) => row.due_date >= today && row.due_date <= end && (row.actual_cents ?? 0) < row.expected_cents);
  const income = pending.filter((row) => row.kind === "income").reduce((total, row) => total + row.expected_cents - (row.actual_cents ?? 0), 0);
  const expenses = pending.filter((row) => row.kind === "expense").reduce((total, row) => total + row.expected_cents - (row.actual_cents ?? 0), 0);
  return { days, income, expenses, balance: openingActual + income - expenses };
}

export function buildFinanceChart(transactions: FinanceTransaction[], selectedMonth: string) {
  const firstMonth = shiftMonth(selectedMonth, -5);
  return Array.from({ length: 6 }, (_, index) => {
    const month = shiftMonth(firstMonth, index);
    const rows = transactions.filter((row) => row.competence_month === month);
    return {
      month,
      label: new Date(`${month}T12:00:00Z`).toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" }).replace(".", ""),
      Receitas: sum(rows, (row) => row.kind === "income", "expected_cents") / 100,
      Despesas: sum(rows, (row) => row.kind === "expense", "expected_cents") / 100,
    };
  });
}

export function savingsMovementCents(movement: Pick<FinanceSavingsMovement, "kind" | "amount_cents">) {
  return movement.kind === "deposit" ? movement.amount_cents : -movement.amount_cents;
}

export function getSavingsBoxBalance(movements: FinanceSavingsMovement[], boxId: string, openingBalanceCents = 0) {
  return openingBalanceCents + movements.reduce((total, movement) => movement.box_id === boxId ? total + savingsMovementCents(movement) : total, 0);
}

export function calculateSavingsSummary(movements: FinanceSavingsMovement[], month: string, boxes: FinanceSavingsBox[] = []) {
  const nextMonth = shiftMonth(month, 1);
  const openingBalances = boxes.reduce((total, box) => total + box.opening_balance_cents, 0);
  const totalSaved = openingBalances + movements.reduce((total, movement) => total + savingsMovementCents(movement), 0);
  const monthNet = movements.reduce((total, movement) => {
    const inMonth = movement.movement_date >= month && movement.movement_date < nextMonth;
    return inMonth ? total + savingsMovementCents(movement) : total;
  }, 0);
  return { totalSaved, monthNet };
}

export function buildSavingsChart(movements: FinanceSavingsMovement[], selectedMonth: string, boxes: FinanceSavingsBox[] = []) {
  const firstMonth = shiftMonth(selectedMonth, -5);
  let accumulated = boxes.reduce((total, box) => box.created_at.slice(0, 10) < firstMonth ? total + box.opening_balance_cents : total, 0);
  accumulated += movements.reduce((total, movement) => movement.movement_date < firstMonth ? total + savingsMovementCents(movement) : total, 0);
  return Array.from({ length: 6 }, (_, index) => {
    const month = shiftMonth(firstMonth, index);
    const nextMonth = shiftMonth(month, 1);
    accumulated += boxes.reduce((total, box) => {
      const createdDate = box.created_at.slice(0, 10);
      return createdDate >= month && createdDate < nextMonth ? total + box.opening_balance_cents : total;
    }, 0);
    accumulated += movements.reduce((total, movement) => {
      const inMonth = movement.movement_date >= month && movement.movement_date < nextMonth;
      return inMonth ? total + savingsMovementCents(movement) : total;
    }, 0);
    return {
      month,
      label: new Date(`${month}T12:00:00Z`).toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" }).replace(".", ""),
      Total: accumulated / 100,
    };
  });
}
