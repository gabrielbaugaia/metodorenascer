/**
 * Compra externa (fora do aplicativo): somente Asaas.
 * Dentro do aplicativo de celular a venda é pelo sistema de compra da Apple ou do Google.
 */

/** Planos na página pública de vendas, para quem ainda não entrou. */
export const PUBLIC_PLANS_PATH = "/#preco";

/** Checkout Asaas para quem já está conectado (a página de vendas redireciona quem tem sessão). */
export const STUDENT_CHECKOUT_PATH = "/checkout?plano=start";

export const SUPPORT_EMAIL = "suporte@gabrielbau.com.br";

export function goToPublicPlans() {
  window.location.assign(PUBLIC_PLANS_PATH);
}
