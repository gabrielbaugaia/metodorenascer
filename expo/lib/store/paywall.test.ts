import { describe, expect, test } from "bun:test";

import { type StoreAdapter, unavailableStore } from "./adapter";
import { buy, manageUrl, planCards, restore } from "./paywall";

const PLANS = [
  { slug: "start", name: "Start", intro: "", features: [], productId: "start_mensal" },
  { slug: "mensal", name: "Evolution", intro: "", features: [], productId: null },
];
const mockStore = (over: Partial<StoreAdapter> = {}): StoreAdapter => ({
  availability: () => ({ kind: "ready" }),
  products: async () => [{ productId: "start_mensal", priceLabel: "R$ 0,00" }],
  purchase: async (productId) => ({ kind: "bought", productId, proof: "comprovante-da-loja" }),
  restore: async () => [{ productId: "start_mensal", proof: "comprovante-da-loja" }],
  ...over,
});

describe("compra pela loja", () => {
  test("o app em uso hoje não tem loja ligada e nunca relata uma compra", async () => {
    expect(unavailableStore.availability().kind).toBe("unavailable");
    expect(await unavailableStore.purchase("start_mensal")).toEqual({ kind: "failed" });
    expect(await unavailableStore.restore()).toEqual([]);
    let asked = false;
    expect(await buy(unavailableStore, "start_mensal", async () => { asked = true; return true; })).toBe("unavailable");
    expect(await restore(unavailableStore, async () => true)).toBe("unavailable");
    expect(asked).toBe(false);
  });

  test("compra relatada pela loja sem confirmação do servidor não libera acesso", async () => {
    expect(await buy(mockStore(), "start_mensal", async () => false)).toBe("not-confirmed");
    expect(await buy(mockStore(), "start_mensal", async () => { throw new Error("503"); })).toBe("not-confirmed");
  });

  test("só fica ativo quando o servidor confirma, e o comprovante enviado é o da loja", async () => {
    const sent: unknown[] = [];
    expect(await buy(mockStore(), "start_mensal", async (proof) => { sent.push(proof); return true; })).toBe("active");
    expect(sent).toEqual([{ productId: "start_mensal", proof: "comprovante-da-loja" }]);
  });

  test("compra cancelada, pendente de aprovação ou com erro não chama o servidor", async () => {
    let calls = 0;
    const validate = async () => { calls += 1; return true; };
    expect(await buy(mockStore({ purchase: async () => ({ kind: "cancelled" }) }), "start_mensal", validate)).toBe("cancelled");
    expect(await buy(mockStore({ purchase: async () => ({ kind: "pending" }) }), "start_mensal", validate)).toBe("pending");
    expect(await buy(mockStore({ purchase: async () => { throw new Error("x"); } }), "start_mensal", validate)).toBe("failed");
    expect(calls).toBe(0);
  });

  test("a loja devolver outro produto não libera o plano pedido", async () => {
    const store = mockStore({ purchase: async () => ({ kind: "bought", productId: "outro", proof: "p" }) });
    expect(await buy(store, "start_mensal", async () => true)).toBe("not-confirmed");
  });

  test("restaurar: nada comprado, comprado e confirmado, comprado e recusado", async () => {
    expect(await restore(mockStore({ restore: async () => [] }), async () => true)).toBe("nothing");
    expect(await restore(mockStore(), async () => true)).toBe("active");
    expect(await restore(mockStore(), async () => false)).toBe("not-confirmed");
  });

  test("um plano só pode ser comprado com servidor pronto, loja pronta e produto com preço da loja", () => {
    const products = [{ productId: "start_mensal", priceLabel: "R$ 0,00" }];
    const ready = planCards(PLANS, true, { kind: "ready" }, products);
    expect(ready.map((p) => p.canBuy)).toEqual([true, false]);
    expect(ready[0]?.priceLabel).toBe("R$ 0,00");
    expect(planCards(PLANS, false, { kind: "ready" }, products).some((p) => p.canBuy)).toBe(false);
    expect(planCards(PLANS, true, { kind: "unavailable", reason: "" }, products).some((p) => p.canBuy)).toBe(false);
    expect(planCards(PLANS, true, { kind: "ready" }, []).some((p) => p.canBuy)).toBe(false);
  });

  test("gerenciar assinatura abre a página de assinaturas da loja", () => {
    expect(manageUrl("ios", "br.com.gabrielbau.app")).toBe("https://apps.apple.com/account/subscriptions");
    expect(manageUrl("android", "br.com.gabrielbau.app")).toBe("https://play.google.com/store/account/subscriptions?package=br.com.gabrielbau.app");
    expect(manageUrl("web", "br.com.gabrielbau.app")).toBeNull();
  });
});
