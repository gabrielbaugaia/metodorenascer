import { expect, test } from "bun:test";

import { type Medal, medalKind, medalRule, nextMedal, orderMedals, remainingText, streakText } from "./achievements";

const medal = (id: string, requirement: number, current: number): Medal => ({ id, name: id, description: "", requirement, current: Math.min(current, requirement), unlocked: current >= requirement });

// Os números reais conferidos: 23 treinos, 3 check-ins, melhor sequência 3, mais de 30 dias de acompanhamento.
const real: Medal[] = [
  medal("checkin_1", 1, 3), medal("checkin_3", 3, 3), medal("checkin_6", 6, 3),
  medal("first_workout", 1, 23), medal("first_week", 7, 300), medal("first_month", 30, 300),
  medal("streak_3", 3, 3), medal("streak_7", 7, 3), medal("streak_14", 14, 3), medal("streak_30", 30, 3),
  medal("workout_10", 10, 23), medal("workout_25", 25, 23), medal("workout_50", 50, 23), medal("workout_100", 100, 23),
];

test("os contadores reais dão 7 de 14 e a próxima conquista é a dos 25 treinos", () => {
  expect(real.filter((m) => m.unlocked).length).toBe(7);
  const next = nextMedal(real);
  expect(next?.id).toBe("workout_25");
  expect(next ? remainingText(next) : "").toBe("Faltam 2 treinos");
  expect(orderMedals(real).slice(0, 7).every((m) => m.unlocked)).toBe(true);
  expect(orderMedals(real)[7]?.id).toBe("workout_25");
});

test("cada conquista diz a regra em poucas palavras", () => {
  expect(medalKind("streak_7")).toBe("sequencia");
  expect(medalRule({ id: "streak_7", requirement: 7 })).toBe("7 treinos em sequência");
  expect(medalRule({ id: "first_workout", requirement: 1 })).toBe("Primeiro treino");
  expect(medalRule({ id: "checkin_3", requirement: 3 })).toBe("3 check-ins");
  expect(medalRule({ id: "first_month", requirement: 30 })).toBe("30 dias de acompanhamento");
  expect(remainingText(medal("checkin_6", 6, 5))).toBe("Falta 1 check-in");
});

test("sequência zerada vira convite, nunca um zero em destaque", () => {
  expect(streakText(0)).not.toMatch(/\d/);
  expect(streakText(1)).toBe("1 treino em sequência");
  expect(streakText(4)).toBe("4 treinos em sequência");
  expect(nextMedal(real.filter((m) => m.unlocked))).toBeNull();
});
