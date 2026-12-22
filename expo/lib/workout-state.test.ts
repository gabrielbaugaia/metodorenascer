import { describe, expect, test } from "bun:test";

import { ABANDON_AFTER_MS, restLeft, restoreSession, setsToSend, startSession, withMoreRest, withSetDone, withSetUndone } from "./workout-state";

const T0 = 1_800_000_000_000;
const fresh = () => startSession("A", "sessao-1", "2026-12-22", T0);

describe("treino em andamento", () => {
  test("marcar uma série conta a série, guarda a carga e começa o descanso", () => {
    const s = withSetDone(fresh(), 0, 60, true, { weightKg: 40, reps: 10 }, T0 + 1000);
    expect(s.done[0]).toBe(1);
    expect(s.sets[0]).toEqual([{ weightKg: 40, reps: 10 }]);
    expect(s.restEndsAt).toBe(T0 + 61_000);
  });

  test("desfazer tira a série, a carga dela e o descanso", () => {
    const s = withSetUndone(withSetDone(fresh(), 0, 60, true, { weightKg: 40, reps: 10 }, T0), 0);
    expect(s.done[0]).toBe(0);
    expect(s.sets[0]).toEqual([]);
    expect(s.restEndsAt).toBeNull();
  });

  test("o descanso é medido pelo relógio, não por contagem: tela bloqueada não atrasa", () => {
    const s = withSetDone(fresh(), 0, 90, true, { weightKg: null, reps: null }, T0);
    expect(restLeft(s, T0 + 30_000)).toBe(60);
    // The phone was locked for five minutes: the rest is simply over.
    expect(restLeft(s, T0 + 300_000)).toBe(0);
    expect(restLeft(withMoreRest(s, 15), T0 + 30_000)).toBe(75);
  });

  test("o treino sobrevive ao fechamento do app, com o tempo total preservado", () => {
    const saved = JSON.stringify(withSetDone(fresh(), 2, 60, true, { weightKg: 22.5, reps: 12 }, T0 + 5 * 60_000));
    const back = restoreSession(saved, T0 + 20 * 60_000);
    expect(back?.startedAt).toBe(T0);
    expect(back?.sessionId).toBe("sessao-1");
    expect(back?.done[2]).toBe(1);
    // The rest ended while the app was closed.
    expect(back?.restEndsAt).toBeNull();
  });

  test("treino abandonado há mais de 4 horas ou dado ilegível não é restaurado", () => {
    expect(restoreSession(JSON.stringify(fresh()), T0 + ABANDON_AFTER_MS + 1)).toBeNull();
    expect(restoreSession("{nao é json", T0)).toBeNull();
    expect(restoreSession(JSON.stringify({ key: "A" }), T0)).toBeNull();
    expect(restoreSession(null, T0)).toBeNull();
  });

  test("só séries com carga são enviadas; repetições em branco usam a prescrição", () => {
    let s = withSetDone(fresh(), 0, 60, true, { weightKg: 40, reps: null }, T0);
    s = withSetDone(s, 0, 60, true, { weightKg: null, reps: null }, T0);
    s = withSetDone(s, 1, 60, true, { weightKg: 0, reps: 15 }, T0);
    expect(setsToSend(s, [{ name: "Supino", reps: "8-10" }, { name: "Flexão", reps: "até a falha" }])).toEqual([
      { exerciseName: "Supino", setNumber: 1, weightKg: 40, reps: 8 },
      { exerciseName: "Flexão", setNumber: 1, weightKg: 0, reps: 15 },
    ]);
  });
});
