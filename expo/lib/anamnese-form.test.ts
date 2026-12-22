import { expect, test } from "bun:test";

import { shownBirthDate, typedBirthDate, typedTime } from "./anamnese-form";

test("reads a birth date the way it is typed", () => {
  expect(typedBirthDate("21/12/1990")).toBe("1990-12-21");
  expect(typedBirthDate("1-2-1985")).toBe("1985-02-01");
  expect(typedBirthDate("31/02/1990")).toBeNull();
  expect(typedBirthDate("21/12/2990")).toBeNull();
  expect(shownBirthDate("1990-12-21")).toBe("21/12/1990");
});

test("reads a time of day the way it is typed", () => {
  expect(typedTime("6")).toBe("06:00");
  expect(typedTime("6h30")).toBe("06:30");
  expect(typedTime("18:45")).toBe("18:45");
  expect(typedTime("0630")).toBe("06:30");
  expect(typedTime("25:00")).toBeNull();
});

import { anamnesePending, pendingSummary } from "./anamnese-form";

const complete = {
  birth: "21/12/1990", weightKg: 80, heightCm: 175, sex: "masculino", goal: "hipertrofia", level: "intermediario", place: "academia",
  days: "4", meals: "4", sleep: "boa", stress: "moderado", wake: "06:00", bed: "22:00", trainingTime: "18:00", takesMedication: false, medication: "",
};

test("anamnese completa não tem pendência", () => {
  expect(anamnesePending(complete)).toEqual([]);
  expect(pendingSummary([])).toBeNull();
});

test("objetivo, dias por semana e refeições sem seleção ficam pendentes pelo nome", () => {
  const pending = anamnesePending({ ...complete, goal: null, days: null, meals: null });
  expect(pending.map((p) => p.field)).toEqual(["goal", "days", "meals"]);
  expect(pendingSummary(pending)).toBe("Faltam responder: Objetivo, Dias por semana, Refeições por dia.");
});

test("medicamento ligado exige dizer qual; desligado não exige", () => {
  expect(anamnesePending({ ...complete, takesMedication: true, medication: "  " }).map((p) => p.field)).toEqual(["medication"]);
  expect(anamnesePending({ ...complete, takesMedication: true, medication: "Losartana" })).toEqual([]);
  expect(pendingSummary(anamnesePending({ ...complete, takesMedication: true }))).toBe("Falta responder: Medicamentos.");
});

test("a pendência nunca repete a data de nascimento digitada", () => {
  const pending = anamnesePending({ ...complete, birth: "31/02/1990" });
  expect(JSON.stringify(pending)).not.toContain("1990");
});
