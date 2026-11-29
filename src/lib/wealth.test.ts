/// <reference types="node" />
import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import type { FinanceTransaction } from "./finance";
import {
  allocateExact,
  calculateWealthMonth,
  defaultWealthPlan,
  parsePercentageToBps,
  resolveWealthPlan,
  type WealthCategorySettings,
  type WealthMovement,
} from "./wealth";

const tx = (override: Partial<FinanceTransaction>): FinanceTransaction => ({
  id: crypto.randomUUID(),
  owner_id: "owner",
  client_id: null,
  series_id: "monthly",
  kind: "income",
  description: "Teste",
  category: "personal",
  expected_cents: 100000,
  actual_cents: 100000,
  actual_date: "2026-11-05",
  due_date: "2026-11-05",
  competence_month: "2026-11-01",
  notes: null,
  ...override,
});

const movement = (override: Partial<WealthMovement>): WealthMovement => ({
  id: crypto.randomUUID(),
  owner_id: "owner",
  category: "travel",
  kind: "deposit",
  amount_cents: 50000,
  movement_date: "2026-11-10",
  notes: null,
  created_at: "2026-11-10T12:00:00Z",
  updated_at: "2026-11-10T12:00:00Z",
  ...override,
});

const category = (override: Partial<WealthCategorySettings>): WealthCategorySettings => ({
  id: crypto.randomUUID(),
  owner_id: "owner",
  category: "travel",
  opening_balance_cents: 0,
  opening_balance_date: null,
  target_cents: null,
  created_at: "2026-11-01T12:00:00Z",
  updated_at: "2026-11-01T12:00:00Z",
  ...override,
});

describe("Gestão Patrimonial — distribuição exata", () => {
  test("R$ 18.313,15 é distribuído em 50/20/15/10/5 sem perder centavos", () => {
    const result = allocateExact(1831315, [5000, 2000, 1500, 1000, 500]);
    assert.deepEqual(result, [915658, 366263, 274697, 183131, 91566]);
    assert.equal(result.reduce((total, value) => total + value, 0), 1831315);
  });

  test("percentuais precisam fechar 100%", () => {
    assert.throws(() => allocateExact(10000, [5000, 2000, 1500, 1000, 400]));
    assert.equal(parsePercentageToBps("12,5"), 1250);
  });
});

describe("Gestão Patrimonial — recebimentos e caixa", () => {
  test("13º e extras ficam fora da alocação até inclusão opcional", () => {
    const rows = [
      tx({ actual_cents: 100000 }),
      tx({ series_id: null, actual_cents: 50000 }),
      tx({ category: "decimo_terceiro", actual_cents: 100000 }),
    ];
    const base = { transactions: rows, movements: [], categorySettings: [], month: "2026-11-01", availableBalance: 250000 };
    const withoutExtras = calculateWealthMonth({ ...base, plan: defaultWealthPlan("2026-11-01") });
    assert.equal(withoutExtras.regularReceived, 100000);
    assert.equal(withoutExtras.extraReceived, 150000);
    assert.equal(withoutExtras.eligibleReceived, 100000);
    const withExtras = calculateWealthMonth({ ...base, plan: { ...defaultWealthPlan("2026-11-01"), include_extra_income: true } });
    assert.equal(withExtras.eligibleReceived, 250000);
  });

  test("desmarcar um recebimento zera a alocação sugerida sem apagar a referência", () => {
    const confirmed = tx({ actual_cents: 100000 });
    const base = { movements: [], categorySettings: [], plan: defaultWealthPlan("2026-11-01"), month: "2026-11-01", availableBalance: 0 };
    const received = calculateWealthMonth({ ...base, transactions: [confirmed] });
    assert.equal(received.suggestedAllocations.fixed_costs, 50000);
    const unchecked = calculateWealthMonth({ ...base, transactions: [{ ...confirmed, actual_cents: null, actual_date: null }] });
    assert.equal(unchecked.eligibleReceived, 0);
    assert.equal(unchecked.suggestedAllocations.fixed_costs, 0);
    assert.equal(unchecked.referenceTargets.fixed_costs, 915658);
  });

  test("aporte interno reduz caixa livre e despesa vinculada consome a categoria uma única vez", () => {
    const rows = [tx({ kind: "expense", wealth_category: "travel", actual_cents: 20000, actual_date: "2026-11-20" })];
    const result = calculateWealthMonth({
      transactions: rows,
      movements: [movement({})],
      categorySettings: [category({})],
      plan: defaultWealthPlan("2026-11-01"),
      month: "2026-11-01",
      availableBalance: 80000,
    });
    assert.equal(result.categories.travel.deposits, 50000);
    assert.equal(result.categories.travel.spent, 20000);
    assert.equal(result.categories.travel.balance, 30000);
    assert.equal(result.freeCash, 30000);
  });

  test("alerta aportes acima do caixa e gastos acima da meta de referência", () => {
    const result = calculateWealthMonth({
      transactions: [tx({ kind: "expense", wealth_category: "travel", actual_cents: 100000, actual_date: "2026-11-20" })],
      movements: [movement({ amount_cents: 50000 })],
      categorySettings: [category({})],
      plan: defaultWealthPlan("2026-11-01"),
      month: "2026-11-01",
      availableBalance: 20000,
    });
    assert.equal(result.freeCash, -30000);
    assert.ok(result.alerts.some((alert) => alert.includes("Aportes líquidos superam")));
    assert.ok(result.alerts.some((alert) => alert.includes("Viagens: despesas pagas acima")));
  });

  test("saldo inicial entra apenas a partir da data informada e meta da reserva é sugerida", () => {
    const result = calculateWealthMonth({
      transactions: [],
      movements: [],
      categorySettings: [category({ category: "emergency", opening_balance_cents: 900000, opening_balance_date: "2026-11-29" })],
      plan: defaultWealthPlan("2026-11-01"),
      month: "2026-11-01",
      availableBalance: 0,
    });
    assert.equal(result.categories.emergency.balance, 900000);
    assert.equal(result.categories.emergency.target, 10620000);
    assert.equal(result.monthDeposits, 0);
  });
});

describe("Gestão Patrimonial — vigências", () => {
  test("mudança futura não reescreve o plano dos meses anteriores", () => {
    const october = { ...defaultWealthPlan("2026-10-01"), id: "oct", effective_month: "2026-10-01" };
    const december = { ...october, id: "dec", effective_month: "2026-12-01", fixed_costs_bps: 6000, emergency_bps: 1000 };
    assert.equal(resolveWealthPlan([october, december], "2026-11-01").id, "oct");
    assert.equal(resolveWealthPlan([october, december], "2026-12-01").id, "dec");
  });
});
