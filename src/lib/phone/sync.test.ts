import { describe, expect, it } from "vitest";

import { lastLoads, performedDay, setLogRows, weekStartOf } from "./sync";

describe("dia de um registro enviado depois", () => {
  it("aceita o dia informado na última semana", () => {
    expect(performedDay("2026-12-20", "2026-12-22")).toBe("2026-12-20");
    expect(performedDay("2026-12-15", "2026-12-22")).toBe("2026-12-15");
    expect(performedDay("2026-12-22", "2026-12-22")).toBe("2026-12-22");
  });
  it("dia futuro, antigo demais ou inválido vira hoje", () => {
    expect(performedDay("2026-12-23", "2026-12-22")).toBe("2026-12-22");
    expect(performedDay("2026-12-14", "2026-12-22")).toBe("2026-12-22");
    expect(performedDay("2026-02-31", "2026-12-22")).toBe("2026-12-22");
    expect(performedDay("ontem", "2026-12-22")).toBe("2026-12-22");
    expect(performedDay(undefined, "2026-12-22")).toBe("2026-12-22");
  });
  it("a semana começa na segunda", () => {
    expect(weekStartOf("2026-12-22")).toBe("2026-12-21");
    expect(weekStartOf("2026-12-27")).toBe("2026-12-21");
    expect(weekStartOf("2026-12-21")).toBe("2026-12-21");
  });
});

describe("séries com carga", () => {
  it("uma série repetida no envio fica com o último valor, sem duplicar", () => {
    const rows = setLogRows("aluno-a", "sessao-1", [
      { exerciseName: "Supino reto", setNumber: 1, weightKg: 40, reps: 10 },
      { exerciseName: " supino reto ", setNumber: 1, weightKg: 42.5, reps: 9 },
      { exerciseName: "Supino reto", setNumber: 2, weightKg: 42.5, reps: 8 },
    ]);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ user_id: "aluno-a", session_id: "sessao-1", set_number: 1, weight_kg: 42.5, reps_done: 9 });
  });

  it("a carga anterior é a série mais pesada do último dia registrado", () => {
    const loads = lastLoads([
      { exercise_name: "Agachamento", weight_kg: "80", reps_done: 8, created_at: "2026-12-10T10:00:00Z" },
      { exercise_name: "Agachamento", weight_kg: "70", reps_done: 10, created_at: "2026-12-18T10:00:00Z" },
      { exercise_name: "agachamento ", weight_kg: 75, reps_done: 8, created_at: "2026-12-18T10:05:00Z" },
    ]);
    expect(loads.get("agachamento")).toEqual({ weightKg: 75, reps: 8, date: "2026-12-18" });
    expect(loads.get("supino")).toBeUndefined();
  });
});
