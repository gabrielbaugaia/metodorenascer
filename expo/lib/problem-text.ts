// What the app says when something does not work, in the student's words. Pure text, so every case is tested.

export const SUPPORT_EMAIL = "suporte@gabrielbau.com.br";

export const PHOTO_PROBLEM: Record<"denied" | "unavailable" | "too-large", string> = {
  denied: "O acesso à câmera está desligado. Ligue em Ajustes ou escolha uma foto da galeria.",
  unavailable: "A câmera chega na próxima atualização do app instalado.",
  "too-large": "Esta foto é grande demais para enviar. Escolha outra ou tire uma nova pelo app.",
};

/** How a request to the server ended: its HTTP status, "unavailable" where this copy of the app has no server, or null with no answer at all. */
export type Failure = number | "unavailable" | null;

/** Sending the check-in with its photos. The photos stay on screen in every case. */
export function checkinSendProblem(failure: Failure): string {
  if (failure === "unavailable") return "O envio funciona no app instalado no celular.";
  if (failure === 403) return "Seu plano não está ativo para enviar check-in.";
  if (failure === 413) return "Uma das fotos é grande demais para enviar. Escolha essa foto de novo.";
  if (failure === 401) return "Sua sessão terminou. Entre de novo em Perfil; as fotos continuam aqui enquanto esta tela estiver aberta.";
  if (failure === 400) return "Uma das fotos não pôde ser lida. Escolha a foto de novo.";
  return "Não foi possível enviar agora. Suas fotos continuam aqui: confira a conexão e tente de novo.";
}

/** Reading the photo of a meal in the diary. */
export function mealScanProblem(failure: Failure): string {
  if (failure === "unavailable") return "A leitura da foto funciona no app instalado no celular.";
  if (failure === 413) return PHOTO_PROBLEM["too-large"];
  if (failure === 400) return "A foto não pôde ser lida. Escolha outra.";
  if (failure === 401) return "Sua sessão terminou. Entre de novo em Perfil.";
  if (failure === 403) return "Seu plano não está ativo para ler a foto do prato.";
  return "Não foi possível ler a foto agora. Tente de novo em instantes.";
}

type AuthFailure = { message?: unknown; status?: unknown; name?: unknown; code?: unknown };
const offline = (failure: AuthFailure) =>
  failure.name === "AuthRetryableFetchError" || failure.status === 0 || /network request failed|failed to fetch|network error/i.test(String(failure.message ?? ""));

/** Why signing in did not work. A wrong password is never blamed on the connection, nor the connection on the password. */
export function signInProblem(error: unknown): string {
  const failure = (error ?? {}) as AuthFailure;
  if (offline(failure)) return "Sem conexão com o servidor. Confira a internet e tente de novo.";
  if (failure.status === 429) return "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.";
  if (failure.code === "email_not_confirmed" || /email not confirmed/i.test(String(failure.message ?? "")))
    return "Este e-mail ainda não foi confirmado. Abra o link enviado no cadastro ou escreva para " + SUPPORT_EMAIL + ".";
  if (failure.status === 400 || failure.code === "invalid_credentials") return "E-mail ou senha não conferem. Confira os dados e tente de novo.";
  return "Não foi possível entrar agora. Tente de novo em instantes.";
}

/** Why the new-password link was not sent. Whether the e-mail has an account is never revealed. */
export function passwordResetProblem(error: unknown): string {
  const failure = (error ?? {}) as AuthFailure;
  if (offline(failure)) return "Sem conexão com o servidor. Confira a internet e tente de novo.";
  if (failure.status === 429) return "Um link já foi pedido há pouco. Aguarde alguns minutos antes de pedir outro.";
  return "Não foi possível enviar o link agora. Tente de novo em alguns minutos.";
}
export const PASSWORD_RESET_SENT = "Se este e-mail tiver uma conta, o link para criar uma nova senha chega em instantes.";

export type RemoteStatus = "failed" | "unavailable" | "signed-out" | "not-found";

/** What a screen shows when its data did not load. */
export function remoteStatus(failure: Failure): RemoteStatus {
  if (failure === "unavailable") return "unavailable";
  if (failure === 401) return "signed-out";
  if (failure === 404) return "not-found";
  return "failed";
}
