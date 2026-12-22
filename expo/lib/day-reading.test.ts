import { describe, expect, test } from "bun:test";

import { type DayFacts, dayReading, daysBetween, nextStep } from "./day-reading";

const full: DayFacts = {
  training: { hasPlan: true, doneToday: false, inProgress: false, nextLabel: "Treino B" },
  food: { kcal: 1240, targetKcal: 2100, entries: 3 },
  recovery: { kind: "ok", sleepMinutes: 428, restingHr: 58, hrvMs: 61 },
  cardio: { minutesToday: 0, daysSinceLast: 3 },
  checkin: { daysSinceLast: 12 },
};

describe("leitura do dia", () => {
  test("cada parte diz um fato real e o treino pendente é o próximo passo", () => {
    const rows = dayReading(full);
    expect(rows.map((row) => [row.key, row.value, row.state])).toEqual([
      ["treino", "Treino B pendente", "pending"],
      ["dieta", "1.240 de 2.100 kcal", "done"],
      ["recuperacao", "Sono 7h08", "done"],
      ["cardio", "Último há 3 dias", "info"],
      ["checkin", "Feito há 12 dias", "done"],
    ]);
    expect(nextStep(rows)).toEqual({ key: "treino", title: "Treino B pendente", cta: "Começar treino" });
  });

  test("dado que falta vira um pedido específico, nunca um número inventado", () => {
    const rows = dayReading({
      training: { hasPlan: true, doneToday: true, inProgress: false, nextLabel: "Treino C" },
      food: { kcal: 0, targetKcal: 2100, entries: 0 },
      recovery: { kind: "disconnected" },
      cardio: { minutesToday: 0, daysSinceLast: null },
      checkin: { daysSinceLast: null },
    });
    expect(rows.find((row) => row.key === "dieta")).toMatchObject({ value: "Nada registrado hoje", action: "Registrar" });
    expect(rows.find((row) => row.key === "recuperacao")).toMatchObject({ value: "Relógio não conectado", action: "Conectar" });
    expect(rows.find((row) => row.key === "checkin")).toMatchObject({ value: "Nenhum ainda", action: "Fazer" });
    expect(nextStep(rows)?.cta).toBe("Registrar refeição");
    // Nenhuma linha mostra um número quando o dado não existe.
    for (const key of ["dieta", "recuperacao", "checkin"] as const) expect(rows.find((row) => row.key === key)?.value).not.toMatch(/\d/);
  });

  test("a ordem do próximo passo: treino, refeição, check-in, relógio", () => {
    const done = { ...full, training: { hasPlan: true, doneToday: true, inProgress: false, nextLabel: null } };
    expect(nextStep(dayReading(done))).toBeNull();
    expect(nextStep(dayReading({ ...done, checkin: { daysSinceLast: 31 } }))?.cta).toBe("Fazer check-in");
    expect(nextStep(dayReading({ ...done, recovery: { kind: "disconnected" } }))?.cta).toBe("Conectar relógio");
    expect(nextStep(dayReading({ ...full, training: { hasPlan: true, doneToday: false, inProgress: true, nextLabel: "Treino A" } }))?.cta).toBe("Continuar treino");
  });

  test("o que não foi carregado não ganha linha, e o relógio indisponível não pede conexão", () => {
    const rows = dayReading({ training: null, food: null, recovery: { kind: "unavailable" }, cardio: null, checkin: null });
    expect(rows).toEqual([]);
    expect(nextStep(rows)).toBeNull();
    expect(dayReading({ ...full, recovery: { kind: "no-data" } }).find((row) => row.key === "recuperacao")?.value).toBe("Sem leitura hoje");
  });

  test("dias entre duas datas", () => {
    expect(daysBetween("2026-12-10", "2026-12-22")).toBe(12);
    expect(daysBetween("2026-12-22T03:10:00.000Z", "2026-12-22")).toBe(0);
    expect(daysBetween(null, "2026-12-22")).toBeNull();
  });
});
