import { createFileRoute, Link } from "@tanstack/react-router";

import { LegalPage } from "@/components/legal/LegalPage";

const TITLE = "Excluir conta — Gabriel Baú Consultoria";
const DESCRIPTION = "Como excluir a sua conta do aplicativo Gabriel Baú e quais dados são apagados ou mantidos.";

export const Route = createFileRoute("/excluir-conta")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://app.gabrielbau.com.br/excluir-conta" }],
  }),
  component: ExcluirConta,
});

function ExcluirConta() {
  return (
    <LegalPage title="Excluir conta" updated="18 de dezembro de 2026">
      <section>
        <p>
          Você pode excluir a sua conta do aplicativo Gabriel Baú (Gabriel Baú Consultoria) a qualquer momento, sem
          precisar justificar.
        </p>
      </section>

      <section>
        <h2>Pelo aplicativo</h2>
        <ul>
          <li>Abra o aplicativo Gabriel Baú e entre com a sua conta.</li>
          <li>Toque em Perfil e depois em Excluir conta.</li>
          <li>Confirme a exclusão. Você sai do aplicativo. Sem pendências, a exclusão é imediata; quando há cobrança recorrente ou arquivos que exigem revisão, a equipe conclui o pedido em até 15 dias.</li>
        </ul>
      </section>

      <section>
        <h2>Sem o aplicativo</h2>
        <p>
          Entre na sua área de aluno pelo site e peça a exclusão pelo <Link to="/suporte">Suporte</Link>, ou escreva
          para <a href="mailto:suporte@gabrielbau.com.br">suporte@gabrielbau.com.br</a> a partir do e-mail da sua
          conta. A equipe conclui o pedido em até 15 dias e confirma por e-mail.
        </p>
      </section>

      <section>
        <h2>O que é apagado</h2>
        <ul>
          <li>Cadastro e acesso: nome, e-mail, telefone e senha.</li>
          <li>Anamnese, treinos, dietas, registros de treino e check-ins.</li>
          <li>Avaliações físicas e de movimento, fotos, exames e documentos anexados.</li>
          <li>Dados de saúde lidos do relógio e do celular.</li>
        </ul>
      </section>

      <section>
        <h2>O que é mantido</h2>
        <ul>
          <li>Registros de pagamento e documentos fiscais, pelo prazo exigido por lei.</li>
          <li>O registro de que a exclusão foi pedida e concluída, com a data.</li>
        </ul>
        <p>
          Excluir a conta não cancela automaticamente uma cobrança recorrente em andamento. Se você tem um plano com
          renovação mensal, a equipe encerra a cobrança ao receber o pedido de exclusão.
        </p>
      </section>

      <section>
        <p>
          Mais detalhes na <Link to="/privacidade">Política de Privacidade</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
