import { expect, test } from "bun:test";

import { displayName, planLabel } from "./names";

test("nome gritado ou todo minúsculo aparece com capitalização de nome", () => {
  expect(displayName("GABRIEL BAÚ")).toBe("Gabriel Baú");
  expect(displayName("maria da silva e souza")).toBe("Maria da Silva e Souza");
  expect(displayName("  joão   pedro ")).toBe("João Pedro");
});

test("nome digitado com as próprias maiúsculas não é alterado", () => {
  expect(displayName("Ana McDonald")).toBe("Ana McDonald");
  expect(displayName(null)).toBe("");
});

test("plano gratuito aparece como cortesia e nenhum plano grita", () => {
  expect(planLabel("GRATUITO")).toBe("Cortesia");
  expect(planLabel("AUGE CLUBE")).toBe("Auge Clube");
  expect(planLabel("Start")).toBe("Start");
  expect(planLabel(null)).toBeNull();
});
