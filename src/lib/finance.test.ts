/// <reference types="node" />
import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import {
  buildSavingsChart,
  calculateFinanceSummary,
  calculateSavingsSummary,
  dueDateForMonth,
  financeStatus,
  getSavingsBoxBalance,
  parseCurrencyToCents,
  projectFinance,
  shiftMonth,
  type FinanceSavingsBox,
  type FinanceSavingsMovement,
  type FinanceTransaction,
} from "./finance";

const tx = (override: Partial<FinanceTransaction>): FinanceTransaction => ({
  id: crypto.randomUUID(),
  owner_id: "owner",
  client_id: null,
  series_id: null,
  kind: "income",
  description: "Teste",
  category: "personal",
  expected_cents: 0,
  actual_cents: null,
  actual_date: null,
  due_date: "2026-12-10",
  competence_month: "2026-12-01",
  notes: null,
  ...override,
});

const decemberIncomes = [
  tx({ description: "Salário Ironberg", category: "salario", expected_cents: 391315, due_date: "2026-12-05", series_id: "salario" }),
  tx({ description: "Pedrita", expected_cents: 320000, due_date: "2026-12-05", series_id: "pedrita" }),
  tx({ description: "Major", expected_cents: 200000, due_date: "2026-12-10", series_id: "major" }),
  tx({ description: "Luiz", expected_cents: 320000, due_date: "2026-12-13", series_id: "luiz" }),
  tx({ description: "Gabriela", expected_cents: 300000, due_date: "2026-12-20", series_id: "gabriela" }),
  tx({ description: "Vivi / Mãe Gabriela", expected_cents: 300000, due_date: "2026-12-20", series_id: "vivi" }),
  tx({ description: "2ª parcela 13º", category: "decimo_terceiro", expected_cents: 104602, due_date: "2026-12-20" }),
];

const decemberExpenses = [
  ["Aluguel", 550000], ["Condomínio", 60000], ["Energia", 20000], ["Água", 20000],
  ["Internet", 35000], ["Venvanse", 50000], ["Mercado", 150000],
].map(([description, cents]) => tx({ kind: "expense", category: "moradia", description: String(description), expected_cents: Number(cents), series_id: String(description) }));

describe("BAÚ Finance — valores de dezembro de 2026", () => {
  test("soma os sete recebimentos previstos sem marcá-los como recebidos", () => {
    const summary = calculateFinanceSummary([...decemberIncomes, ...decemberExpenses], "2026-12-01", null, "2026-11-29");
    assert.equal(summary.incomeExpected, 1935917);
    assert.equal(summary.incomeReceived, 0);
    assert.equal(summary.incomeOutstanding, 1935917);
  });

  test("soma as sete despesas fixas previstas", () => {
    const summary = calculateFinanceSummary(decemberExpenses, "2026-12-01", null, "2026-11-29");
    assert.equal(summary.expenseExpected, 885000);
    assert.equal(summary.expensePaid, 0);
  });

  test("13º extraordinário não entra no potencial recorrente", () => {
    const summary = calculateFinanceSummary([...decemberIncomes, ...decemberExpenses], "2026-12-01", null, "2026-11-29");
    assert.equal(summary.recurringIncome, 1831315);
    assert.equal(summary.savingsPotential, 946315);
  });

  test("saldo previsto e disponível usam saldos iniciais separados", () => {
    const summary = calculateFinanceSummary([...decemberIncomes, ...decemberExpenses], "2026-12-01", {
      owner_id: "owner", month: "2026-12-01", opening_expected_cents: 100000, opening_actual_cents: 50000, savings_goal_cents: null,
    }, "2026-11-29");
    assert.equal(summary.forecastBalance, 1150917);
    assert.equal(summary.availableBalance, 50000);
  });
});

describe("BAÚ Finance — competência, caixa e vencimentos", () => {
  test("receita realizada usa a data efetiva, não a competência", () => {
    const november = tx({ competence_month: "2026-11-01", expected_cents: 10000, actual_cents: 10000, actual_date: "2026-12-03", due_date: "2026-11-30" });
    const summary = calculateFinanceSummary([november], "2026-12-01", null, "2026-12-04");
    assert.equal(summary.incomeExpected, 0);
    assert.equal(summary.incomeReceived, 10000);
  });

  test("lançamento parcial mantém apenas a diferença como faltante", () => {
    const partial = tx({ expected_cents: 320000, actual_cents: 200000, actual_date: "2026-12-05" });
    const summary = calculateFinanceSummary([partial], "2026-12-01", null, "2026-12-06");
    assert.equal(summary.incomeReceived, 200000);
    assert.equal(summary.incomeOutstanding, 120000);
    assert.equal(financeStatus(partial, "2026-12-06"), "partial");
  });

  test("atraso é derivado do vencimento e do valor restante", () => {
    const overdue = tx({ expected_cents: 200000, due_date: "2026-12-10" });
    assert.equal(financeStatus(overdue, "2026-12-11"), "overdue");
    assert.equal(financeStatus(tx({ ...overdue, actual_cents: 200000, actual_date: "2026-12-11" }), "2026-12-11"), "settled");
  });

  test("projeção de 30 dias não soma novamente valores já quitados", () => {
    const rows = [
      tx({ expected_cents: 10000, due_date: "2026-12-05" }),
      tx({ expected_cents: 20000, due_date: "2026-12-06", actual_cents: 20000, actual_date: "2026-12-06" }),
      tx({ kind: "expense", category: "moradia", expected_cents: 5000, due_date: "2026-12-10" }),
    ];
    assert.deepEqual(projectFinance(rows, "2026-12-01", 30, 1000), { days: 30, income: 10000, expenses: 5000, balance: 6000 });
  });
});

describe("BAÚ Finance — moeda e recorrência", () => {
  test("converte valores pt-BR para centavos exatos", () => {
    assert.equal(parseCurrencyToCents("3.913,15"), 391315);
    assert.equal(parseCurrencyToCents("1046,02"), 104602);
    assert.equal(parseCurrencyToCents("5.500"), 550000);
    assert.equal(parseCurrencyToCents("0,01"), 1);
  });

  test("recorrência ajusta dia 31 para o último dia de fevereiro", () => {
    assert.equal(dueDateForMonth("2027-02-01", 31), "2027-02-28");
  });

  test("mudança de mês preserva dezembro e janeiro corretamente", () => {
    assert.equal(shiftMonth("2026-12-01", 1), "2027-01-01");
    assert.equal(shiftMonth("2027-01-01", -1), "2026-12-01");
  });
});

const saving = (override: Partial<FinanceSavingsMovement>): FinanceSavingsMovement => ({
  id: crypto.randomUUID(),
  owner_id: "owner",
  box_id: "reserva",
  kind: "deposit",
  amount_cents: 10000,
  movement_date: "2026-11-10",
  notes: null,
  created_at: "2026-11-10T12:00:00Z",
  updated_at: "2026-11-10T12:00:00Z",
  ...override,
});

describe("BAÚ Finance — caixinhas de economia", () => {
  test("saldo inicial de R$ 9.000 entra no total sem virar depósito do mês", () => {
    const carro: FinanceSavingsBox = {
      id: "carro",
      owner_id: "owner",
      name: "Carro — Itaú",
      target_cents: null,
      opening_balance_cents: 900000,
      active: true,
      created_at: "2026-11-29T20:00:00Z",
      updated_at: "2026-11-29T20:00:00Z",
    };
    assert.equal(getSavingsBoxBalance([], "carro", carro.opening_balance_cents), 900000);
    assert.deepEqual(calculateSavingsSummary([], "2026-11-01", [carro]), { totalSaved: 900000, monthNet: 0 });
    assert.equal(buildSavingsChart([], "2026-11-01", [carro])[5]!.Total, 9000);
  });

  test("depósitos somam centavos exatos ao saldo da caixinha", () => {
    const rows = [saving({ amount_cents: 10001 }), saving({ amount_cents: 25049 })];
    assert.equal(getSavingsBoxBalance(rows, "reserva"), 35050);
  });

  test("retirada reduz o saldo sem misturar caixinhas diferentes", () => {
    const rows = [
      saving({ amount_cents: 50000 }),
      saving({ kind: "withdrawal", amount_cents: 12500 }),
      saving({ box_id: "viagem", amount_cents: 9000 }),
    ];
    assert.equal(getSavingsBoxBalance(rows, "reserva"), 37500);
    assert.equal(getSavingsBoxBalance(rows, "viagem"), 9000);
  });

  test("resumo mensal usa depósitos menos retiradas e preserva o acumulado", () => {
    const rows = [
      saving({ amount_cents: 20000, movement_date: "2026-11-10" }),
      saving({ amount_cents: 30000, movement_date: "2026-12-05" }),
      saving({ kind: "withdrawal", amount_cents: 5000, movement_date: "2026-12-20" }),
    ];
    assert.deepEqual(calculateSavingsSummary(rows, "2026-12-01"), { totalSaved: 45000, monthNet: 25000 });
  });

  test("gráfico começa com economias anteriores e acumula cada mês", () => {
    const rows = [
      saving({ amount_cents: 10000, movement_date: "2026-06-15" }),
      saving({ amount_cents: 20000, movement_date: "2026-11-05" }),
      saving({ amount_cents: 30000, movement_date: "2026-12-05" }),
    ];
    const chart = buildSavingsChart(rows, "2026-12-01");
    assert.equal(chart[0]!.Total, 100);
    assert.equal(chart[4]!.Total, 300);
    assert.equal(chart[5]!.Total, 600);
  });
});
