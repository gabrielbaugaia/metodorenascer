import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  billingStatuses: [] as string[],
  failStorage: false,
  admin: false,
  updates: [] as Record<string, unknown>[],
  folders: [] as string[],
  removed: [] as string[],
  steps: [] as string[],
  deleteUser: vi.fn(),
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => {
      const result = () => ({ data: table === "asaas_subscriptions"
        ? state.billingStatuses.map((status) => ({ status }))
        : table === "account_deletion_requests" ? { id: "request-id" } : null, error: null });
      const chain = {
        select: () => chain, eq: () => chain, order: () => chain, limit: () => chain,
        insert: () => chain,
        delete: () => { state.steps.push(`rows:${table}`); return chain; },
        or: () => chain,
        update: (value: Record<string, unknown>) => { state.updates.push(value); return chain; },
        maybeSingle: async () => result(), single: async () => result(),
        then: (resolve: (value: ReturnType<typeof result>) => unknown) => Promise.resolve(result()).then(resolve),
      };
      return chain;
    },
    storage: { from: (bucket: string) => ({
      list: async (folder: string, options: { offset: number }) => {
        state.folders.push(`${bucket}/${folder}`);
        return { data: options.offset === 0 && folder.startsWith("hyrox/") ? [{ name: "report.pdf", id: "file-id" }] : [],
          error: state.failStorage ? new Error("storage unavailable") : null };
      },
      remove: async (paths: string[]) => { state.steps.push(`files:${bucket}`); state.removed.push(...paths); return { error: null }; },
    }) },
    auth: { admin: { deleteUser: state.deleteUser } },
  },
}));

import { deleteStudentAccount } from "./account.server";
import { RETAINED_TABLES, UNLINKED_USER_TABLES, USER_BUCKETS } from "./deletion";

const caller = { from: () => {
  const chain = { select: () => chain, eq: () => chain,
    maybeSingle: async () => ({ data: state.admin ? { role: "admin" } : null, error: null }) };
  return chain;
} } as unknown as Parameters<typeof deleteStudentAccount>[0];

beforeEach(() => {
  state.billingStatuses = [];
  state.failStorage = false;
  state.admin = false;
  state.updates = [];
  state.folders = [];
  state.removed = [];
  state.steps = [];
  state.deleteUser.mockReset().mockImplementation(async () => { state.steps.push("auth"); return { error: null }; });
});

describe("exclusão do próprio aluno", () => {
  it("com cobrança ativa mantém conta, arquivos e pedido pendente para o administrador", async () => {
    state.billingStatuses = ["active"];
    expect(await deleteStudentAccount(caller, "student-id")).toBe("pending");
    expect(state.deleteUser).not.toHaveBeenCalled();
    expect(state.folders).toEqual([]);
    expect(state.updates).not.toContainEqual(expect.objectContaining({ status: "completed" }));
    expect(state.updates).toContainEqual(expect.objectContaining({ note: expect.stringContaining("cobrança recorrente") }));
  });
  it("sem cobrança remove também HYROX antes de concluir a exclusão", async () => {
    expect(await deleteStudentAccount(caller, "student-id")).toBe("completed");
    expect(state.removed).toContain("hyrox/student-id/report.pdf");
    expect(state.deleteUser).toHaveBeenCalledWith("student-id");
    expect(state.updates).toContainEqual(expect.objectContaining({ status: "completed" }));
  });
  it("falha de armazenamento nunca informa exclusão concluída", async () => {
    state.failStorage = true;
    expect(await deleteStudentAccount(caller, "student-id")).toBe("pending");
    expect(state.deleteUser).not.toHaveBeenCalled();
    expect(state.updates).not.toContainEqual(expect.objectContaining({ status: "completed" }));
  });
  it("não permite excluir administrador pelo aplicativo", async () => {
    state.admin = true;
    expect(await deleteStudentAccount(caller, "student-id")).toBe("forbidden");
    expect(state.deleteUser).not.toHaveBeenCalled();
  });

  it("apaga os registros sem vínculo e os arquivos antes da conta, e nunca os registros de pagamento", async () => {
    state.billingStatuses = ["canceled"];
    await expect(deleteStudentAccount(caller, "user-1")).resolves.toBe("completed");
    const rows = state.steps.filter((step) => step.startsWith("rows:")).map((step) => step.slice(5));
    expect(rows).toEqual([...UNLINKED_USER_TABLES, "referrals"]);
    for (const kept of RETAINED_TABLES) expect(rows).not.toContain(kept);
    expect(state.folders.map((folder) => folder.split("/")[0])).toEqual(expect.arrayContaining([...USER_BUCKETS]));
    const auth = state.steps.indexOf("auth");
    expect(auth).toBe(state.steps.length - 1);
    expect(state.steps.lastIndexOf("rows:referrals")).toBeLessThan(state.steps.findIndex((step) => step.startsWith("files:")));
    expect(state.updates.at(-1)).toMatchObject({ status: "completed" });
  });

  it("com cobrança ativa nada é apagado: nem registros, nem arquivos, nem a conta", async () => {
    state.billingStatuses = ["active"];
    await expect(deleteStudentAccount(caller, "user-1")).resolves.toBe("pending");
    expect(state.steps).toEqual([]);
    expect(state.folders).toEqual([]);
  });
});
