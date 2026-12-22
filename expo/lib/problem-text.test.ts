import { describe, expect, test } from "bun:test";

import { checkinSendProblem, mealScanProblem, passwordResetProblem, PASSWORD_RESET_SENT, PHOTO_PROBLEM, remoteStatus, signInProblem } from "./problem-text";

describe("mensagens de foto e de sessão", () => {
  test("foto grande demais tem mensagem própria na escolha e no envio", () => {
    expect(PHOTO_PROBLEM["too-large"]).toContain("grande demais");
    expect(checkinSendProblem(413)).toContain("grande demais");
    expect(mealScanProblem(413)).toBe(PHOTO_PROBLEM["too-large"]);
  });

  test("sessão vencida manda entrar de novo e avisa que as fotos do check-in continuam na tela", () => {
    expect(checkinSendProblem(401)).toContain("Sua sessão terminou");
    expect(checkinSendProblem(401)).toContain("as fotos continuam aqui");
    expect(mealScanProblem(401)).toContain("Sua sessão terminou");
  });

  test("sem plano, foto ilegível e falha de conexão não se confundem", () => {
    expect(checkinSendProblem(403)).toContain("plano não está ativo");
    expect(mealScanProblem(403)).toContain("plano não está ativo");
    expect(checkinSendProblem(400)).toContain("não pôde ser lida");
    expect(checkinSendProblem(null)).toContain("confira a conexão");
    expect(checkinSendProblem(500)).toContain("Suas fotos continuam aqui");
    expect(checkinSendProblem("unavailable")).toContain("app instalado");
  });

  test("câmera negada oferece a galeria e não trava", () => {
    expect(PHOTO_PROBLEM.denied).toContain("galeria");
  });
});

describe("entrar e recuperar senha", () => {
  test("senha errada", () => {
    expect(signInProblem({ status: 400, message: "Invalid login credentials", code: "invalid_credentials" })).toContain("não conferem");
  });

  test("sem internet não é tratado como senha errada", () => {
    for (const error of [{ name: "AuthRetryableFetchError", status: 0, message: "Network request failed" }, new TypeError("Failed to fetch")]) {
      expect(signInProblem(error)).toContain("Sem conexão");
      expect(passwordResetProblem(error)).toContain("Sem conexão");
    }
  });

  test("muitas tentativas, e-mail não confirmado e erro desconhecido", () => {
    expect(signInProblem({ status: 429 })).toContain("Aguarde");
    expect(signInProblem({ status: 400, code: "email_not_confirmed", message: "Email not confirmed" })).toContain("suporte@gabrielbau.com.br");
    expect(signInProblem(undefined)).toContain("Não foi possível entrar agora");
    expect(passwordResetProblem({ status: 429 })).toContain("Aguarde");
  });

  test("o pedido de nova senha nunca diz se o e-mail tem conta", () => {
    expect(PASSWORD_RESET_SENT).toContain("Se este e-mail tiver uma conta");
    expect(passwordResetProblem({ status: 400, message: "User not found" })).not.toMatch(/não (existe|encontrad)/i);
  });
});

describe("estado das telas", () => {
  test("cada resposta do servidor leva ao estado certo", () => {
    expect(remoteStatus(401)).toBe("signed-out");
    expect(remoteStatus(404)).toBe("not-found");
    expect(remoteStatus("unavailable")).toBe("unavailable");
    expect(remoteStatus(500)).toBe("failed");
    expect(remoteStatus(403)).toBe("failed");
    expect(remoteStatus(null)).toBe("failed");
  });
});
