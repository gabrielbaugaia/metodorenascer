import { createFileRoute, Link } from "@tanstack/react-router";

import { LegalPage, legalHead } from "@/components/legal/LegalPage";

export const Route = createFileRoute("/suporte")({
  head: () =>
    legalHead(
      "/suporte",
      "Suporte — Gabriel Baú Consultoria",
      "Canal oficial de suporte da Gabriel Baú Consultoria: ajuda com a conta, o aplicativo e o acompanhamento, sem precisar entrar.",
    ),
  component: SuportePublico,
});

function SuportePublico() {
  return (
    <LegalPage title="Suporte">
      <section>
        <p>
          Precisa de ajuda com a sua conta, o aplicativo ou o seu
          acompanhamento? O suporte oficial é somente por e-mail:
        </p>
        <ul>
          <li>
            E-mail:{" "}
            <a href="mailto:suporte@gabrielbau.com.br">
              suporte@gabrielbau.com.br
            </a>
          </li>
        </ul>
        <p>
          A página <Link to="/">app.gabrielbau.com.br</Link> é a página de
          vendas. A área exclusiva do aluno na web é{" "}
          <Link to="/auth">app.gabrielbau.com.br/auth</Link>, com o e-mail e a
          senha do seu cadastro ativo.
        </p>
      </section>

      <section>
        <h2>Para resolver mais rápido, envie</h2>
        <ul>
          <li>Seu nome e o e-mail da conta.</li>
          <li>
            O que você tentou fazer e o que aconteceu, com a tela ou a mensagem
            de erro.
          </li>
          <li>
            Modelo do celular e se o problema foi no aplicativo ou no site.
          </li>
          <li>
            Em dúvida de cobrança, a data e o valor que aparecem para você, sem
            os dados do cartão.
          </li>
        </ul>
      </section>

      <section>
        <h2>Segurança</h2>
        <p>
          Nunca envie sua senha, código de verificação ou dados completos do
          cartão. A Equipe GB não pede essas informações por e-mail ou telefone.
          Se alguém pedir em nosso nome, não envie e avise pelo e-mail acima.
        </p>
      </section>

      <section>
        <h2>Privacidade e exclusão</h2>
        <p>
          Pedidos sobre seus dados pessoais podem ser feitos pelo e-mail acima.
          Para apagar conta e dados, veja a página{" "}
          <Link to="/excluir-conta">Excluir conta</Link>. Para entender quais
          dados tratamos, veja a{" "}
          <Link to="/privacidade">Política de Privacidade</Link> e os{" "}
          <Link to="/termos">Termos de Uso</Link>.
        </p>
        <p>
          Respondemos pelo mesmo e-mail. Não prometemos prazo de resposta nesta
          página. Em emergência de saúde, procure atendimento médico ou o
          serviço de emergência local: o suporte da consultoria não é canal de
          urgência.
        </p>
      </section>
    </LegalPage>
  );
}
