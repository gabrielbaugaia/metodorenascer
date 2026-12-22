import { createFileRoute, Link } from "@tanstack/react-router";

import { LegalPage, Pending, legalHead } from "@/components/legal/LegalPage";

const MAIL = (
  <a href="mailto:suporte@gabrielbau.com.br?subject=Excluir%20minha%20conta">
    suporte@gabrielbau.com.br
  </a>
);

export const Route = createFileRoute("/excluir-conta")({
  head: () =>
    legalHead(
      "/excluir-conta",
      "Excluir conta — Gabriel Baú Consultoria",
      "Como excluir a sua conta do aplicativo Gabriel Baú, em quanto tempo e quais dados são apagados ou mantidos.",
    ),
  component: ExcluirConta,
});

function ExcluirConta() {
  return (
    <LegalPage
      title="Excluir conta"
      updated={<Pending>data da publicação</Pending>}
    >
      <section>
        <p>
          Você pode excluir a sua conta do aplicativo Gabriel Baú, da Gabriel
          Baú Consultoria, a qualquer momento, sem precisar justificar. A
          exclusão é definitiva e não pode ser desfeita.
        </p>
      </section>

      <section>
        <h2>Pelo aplicativo</h2>
        <ol>
          <li>Abra o aplicativo Gabriel Baú e entre com a sua conta.</li>
          <li>Toque em Perfil e depois em Excluir conta.</li>
          <li>
            Leia o que será apagado e confirme a exclusão. Você sai do
            aplicativo.
          </li>
        </ol>
      </section>

      <section>
        <h2>Sem o aplicativo</h2>
        <p>
          Entre na área exclusiva do aluno em{" "}
          <Link to="/auth">app.gabrielbau.com.br/auth</Link> ou escreva para{" "}
          {MAIL}, único canal oficial de suporte, a partir do e-mail da sua
          conta, com o assunto “Excluir minha conta”. Podemos confirmar a sua
          identidade antes de concluir, para proteger a conta contra pedidos de
          terceiros.
        </p>
      </section>

      <section>
        <h2>Prazo e cobrança</h2>
        <p>
          Sem pendências, a exclusão é concluída de imediato pelo aplicativo.
          Quando há plano ativo, cobrança recorrente, período de teste ou
          arquivos que exigem revisão, o pedido fica registrado, você sai do
          aplicativo e a equipe conclui a exclusão em até 15 dias, com
          confirmação por e-mail.
        </p>
        <p>
          Excluir a conta e cancelar o plano são pedidos diferentes. Se você só
          quer parar de pagar e manter o histórico, peça o cancelamento do
          plano. Se pedir a exclusão havendo cobrança recorrente da compra web,
          a equipe encerra a cobrança como parte do processo, antes de apagar os
          dados. Assinatura comprada dentro do aplicativo também precisa ser
          cancelada nos ajustes da Apple ou do Google. Valores já cobrados
          seguem as regras de cancelamento e reembolso dos{" "}
          <Link to="/termos">Termos de Uso</Link> e, na compra pela loja, as
          regras da loja.
        </p>
      </section>

      <section>
        <h2>O que é apagado</h2>
        <ul>
          <li>Cadastro e acesso: nome, e-mail, telefone e senha.</li>
          <li>
            Anamnese, treinos, dietas, registros de treino e cardio e check-ins.
          </li>
          <li>
            Avaliações físicas e de movimento, fotos, exames, ECG e documentos
            anexados.
          </li>
          <li>Dados de saúde sincronizados do relógio e do celular.</li>
        </ul>
      </section>

      <section>
        <h2>O que é mantido</h2>
        <ul>
          <li>
            Registros de pagamento e documentos fiscais, pelo prazo exigido por
            lei.
          </li>
          <li>
            O registro de que a exclusão foi pedida e concluída, com as datas.
          </li>
          <li>
            Cópias de segurança por período limitado, até a rotação dos backups,
            sem uso para outra finalidade.{" "}
            <Pending>CONFIRMAR: prazo real de rotação</Pending>
          </li>
        </ul>
        <p>
          Excluir a conta não apaga dados que estejam apenas no seu aparelho ou
          no app Saúde e Health Connect, que você controla nos ajustes do
          celular. Mais detalhes na{" "}
          <Link to="/privacidade">Política de Privacidade</Link>. Dúvidas:{" "}
          <a href="mailto:suporte@gabrielbau.com.br">
            suporte@gabrielbau.com.br
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
