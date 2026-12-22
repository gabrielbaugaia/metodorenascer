import { describe, expect, test } from "bun:test";

import { drain, enqueue, OUTBOX_MAX_AGE_MS, type OutboxItem, outcomeOf } from "./outbox";

const NOW = 1_800_000_000_000;
const item = (id: string, createdAt = NOW): OutboxItem<{ n: number }> => ({ id, kind: "workout", payload: { n: 1 }, createdAt, attempts: 0 });

describe("registros feitos sem conexão", () => {
  test("o mesmo registro não entra duas vezes na fila", () => {
    const queue = enqueue(enqueue([], item("a")), item("a"));
    expect(queue).toHaveLength(1);
  });

  test("sem resposta do servidor o registro fica guardado e os seguintes nem são tentados", async () => {
    const tried: string[] = [];
    const result = await drain([item("a"), item("b")], async (i) => { tried.push(i.id); return null; }, NOW);
    expect(tried).toEqual(["a"]);
    expect(result.remaining.map((i) => i.id)).toEqual(["a", "b"]);
    expect(result.remaining[0]?.attempts).toBe(1);
    expect(result.sent).toBe(0);
  });

  test("enviado sai da fila; já registrado no servidor (409) também sai, sem duplicar", async () => {
    const result = await drain([item("a"), item("b")], async (i) => (i.id === "a" ? 200 : 409), NOW);
    expect(result.remaining).toEqual([]);
    expect(result.sent).toBe(2);
  });

  test("reenviar depois de uma resposta perdida não duplica: a segunda tentativa leva o mesmo identificador", async () => {
    const received: string[] = [];
    const server = async (i: OutboxItem<{ n: number }>) => {
      const known = received.includes(i.id);
      if (!known) received.push(i.id);
      return known ? 200 : null; // stored, but the answer never reached the phone
    };
    const first = await drain([item("a")], server, NOW);
    expect(first.remaining).toHaveLength(1);
    const second = await drain(first.remaining, server, NOW);
    expect(second.remaining).toEqual([]);
    expect(received).toEqual(["a"]);
  });

  test("sessão vencida, plano pausado ou falha do servidor: o registro espera", async () => {
    for (const status of [401, 403, 426, 500, 503]) expect(outcomeOf(status)).toBe("retry");
    const result = await drain([item("a"), item("b")], async () => 401, NOW);
    expect(result.remaining.map((i) => i.id)).toEqual(["a", "b"]);
  });

  test("registro recusado pelo servidor é descartado em vez de travar a fila", async () => {
    expect(outcomeOf(400)).toBe("rejected");
    const result = await drain([item("a"), item("b")], async (i) => (i.id === "a" ? 400 : 200), NOW);
    expect(result).toMatchObject({ remaining: [], sent: 1, dropped: 1 });
  });

  test("registro com mais de sete dias é descartado sem ser enviado", async () => {
    let calls = 0;
    const result = await drain([item("velho", NOW - OUTBOX_MAX_AGE_MS - 1)], async () => { calls += 1; return 200; }, NOW);
    expect(calls).toBe(0);
    expect(result.dropped).toBe(1);
  });
});
