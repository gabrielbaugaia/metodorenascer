import { describe, expect, it } from "vitest";

import { resolvePhoneAccess } from "./access";
import { nextStreak, normalizeDiet, normalizeTraining, trainingForAccess } from "./protocol";
import { deletionFolders, needsBillingReview } from "./deletion";

const now = new Date("2026-12-18T12:00:00Z");
const base = { isAdmin: false, archived: false, entitlement: null, subscription: null };

describe("acesso do aluno no app do celular", () => {
  it("sem plano não libera treino nem dieta", () => {
    expect(resolvePhoneAccess(base, now)).toBe("none");
  });
  it("acesso completo libera", () => {
    expect(resolvePhoneAccess({ ...base, entitlement: { access_level: "full", override_level: null, override_expires_at: null } }, now)).toBe("full");
  });
  it("liberação temporária vencida volta ao nível original", () => {
    const entitlement = { access_level: "none", override_level: "full", override_expires_at: "2026-12-01T00:00:00Z" };
    expect(resolvePhoneAccess({ ...base, entitlement }, now)).toBe("none");
  });
  it("conta bloqueada ou arquivada fica sem acesso mesmo com plano", () => {
    const entitlement = { access_level: "full", override_level: null, override_expires_at: null };
    expect(resolvePhoneAccess({ ...base, entitlement, subscription: { status: "active", current_period_end: null, access_blocked: true } }, now)).toBe("none");
    expect(resolvePhoneAccess({ ...base, entitlement, archived: true }, now)).toBe("none");
  });
  it("assinatura ativa libera; vencida não", () => {
    expect(resolvePhoneAccess({ ...base, subscription: { status: "active", current_period_end: "2027-01-10T00:00:00Z", access_blocked: false } }, now)).toBe("full");
    expect(resolvePhoneAccess({ ...base, subscription: { status: "active", current_period_end: "2026-12-01T00:00:00Z", access_blocked: false } }, now)).toBe("none");
  });
  it("administrador sempre vê", () => {
    expect(resolvePhoneAccess({ ...base, isAdmin: true, archived: true }, now)).toBe("full");
  });
});

describe("leitura dos protocolos", () => {
  it("acesso de teste recebe só o primeiro treino e completo recebe todos", () => {
    const plan = normalizeTraining({ treinos: [{ letra: "A" }, { letra: "B" }, { letra: "C" }] });
    expect(trainingForAccess(plan, "trial").workouts.map((w) => w.label)).toEqual(["Treino A"]);
    expect(trainingForAccess(plan, "full").workouts).toEqual(plan.workouts);
    expect(trainingForAccess(plan, "none").workouts).toEqual([]);
    expect(plan.workouts).toHaveLength(3);
  });
  it("lê treinos por letra com séries e repetições", () => {
    const { weeklyTarget, workouts } = normalizeTraining({
      frequencia_semanal: 4,
      treinos: [{ letra: "A", nome: "Superiores", foco: "Peito e costas", duracao_minutos: 50, exercicios: [{ nome: "Supino", series: 4, repeticoes: "8-10", descanso: "90s" }] }],
    });
    expect(weeklyTarget).toBe(4);
    expect(workouts[0]).toMatchObject({ label: "Treino A", focus: "Peito e costas", durationMin: 50 });
    expect(workouts[0]?.exercises[0]).toEqual({ name: "Supino", sets: "4", reps: "8-10", rest: "90s", tips: null, videoUrl: null });
  });
  it("lê o formato por semanas usando a semana atual", () => {
    const { workouts } = normalizeTraining({ semana_atual: 2, semanas: [{ semana: 1, dias: [{ dia: "Seg" }] }, { semana: 2, dias: [{ dia: "Ter", foco: "Pernas", exercicios: [] }] }] });
    expect(workouts.map((w) => w.label)).toEqual(["Ter"]);
  });
  it("separa dia de treino e de descanso e limita refeições no acesso de teste", () => {
    const diet = normalizeDiet(
      {
        macros_diarios: { calorias: 2200, proteina_g: 180, carboidrato_g: 220, gordura_g: 70, agua_litros: 3 },
        plano_dia_treino: { calorias_totais: 2300, refeicoes: [{ nome: "Café", horario: "07:00", alimentos: ["Ovos", { item: "Pão" }], macros_refeicao: { calorias: 450, proteinas_g: 30 } }, { nome: "Almoço" }, { nome: "Jantar" }] },
        plano_dia_descanso: { nota_ajuste: "Menos carboidrato", refeicoes: [{ nome: "Café" }] },
      },
      2,
    );
    expect(diet.daily).toEqual({ kcal: 2200, proteinG: 180, carbG: 220, fatG: 70, waterL: 3 });
    expect(diet.days.map((d) => [d.key, d.meals.length])).toEqual([["treino", 2], ["descanso", 1]]);
    expect(diet.days[0]?.meals[0]).toMatchObject({ name: "Café", time: "07:00", kcal: 450, proteinG: 30, foods: ["Ovos", "Pão"] });
  });
  it("conteúdo vazio não quebra", () => {
    expect(normalizeTraining(null).workouts).toEqual([]);
    expect(normalizeDiet("x").days).toEqual([]);
  });
});

describe("exclusão segura da conta", () => {
  it.each(["active", "past_due", "pending", "unknown", null])("mantém pedido pendente para cobrança %s", (status) => {
    expect(needsBillingReview([status])).toBe(true);
  });
  it("sem cobrança ou somente cobrança encerrada permite exclusão automática", () => {
    expect(needsBillingReview([])).toBe(false);
    expect(needsBillingReview(["canceled", "inactive", "expired"])).toBe(false);
    expect(needsBillingReview(["canceled", "active"])).toBe(true);
  });
  it("remove os documentos na pasta do aluno e na pasta HYROX sem incluir outro aluno", () => {
    expect(deletionFolders("client-documents", "student-id")).toEqual(["student-id", "hyrox/student-id"]);
    expect(deletionFolders("assessment-photos", "student-id")).toEqual(["student-id"]);
  });
});

describe("sequência de treinos", () => {
  it("soma em dia consecutivo, mantém no mesmo dia e recomeça após falha", () => {
    expect(nextStreak(3, "2026-12-17", "2026-12-18")).toBe(4);
    expect(nextStreak(3, "2026-12-18", "2026-12-18")).toBe(3);
    expect(nextStreak(3, "2026-12-15", "2026-12-18")).toBe(1);
    expect(nextStreak(0, null, "2026-12-18")).toBe(1);
  });
});
