import { createFileRoute, Link } from "@tanstack/react-router";

import { LegalPage } from "@/components/legal/LegalPage";

const TITLE = "Política de Privacidade — Gabriel Baú Consultoria";
const DESCRIPTION =
  "Quais dados o site e o aplicativo Gabriel Baú coletam, para que são usados, com quem são compartilhados e como pedir a exclusão.";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://app.gabrielbau.com.br/privacidade" }],
  }),
  component: Privacidade,
});

function Privacidade() {
  return (
    <LegalPage title="Política de Privacidade" updated="18 de dezembro de 2026">
      <section>
        <p>
          Esta política vale para o site app.gabrielbau.com.br e para o aplicativo Gabriel Baú para iPhone e Android,
          operados pela Gabriel Baú Consultoria. Ela explica quais dados tratamos, por que e quais são as suas escolhas.
        </p>
      </section>

      <section>
        <h2>Dados que você nos informa</h2>
        <ul>
          <li>Cadastro: nome, e-mail, telefone ou WhatsApp e senha (guardada de forma protegida, nunca em texto legível).</li>
          <li>
            Anamnese e acompanhamento: idade, sexo, peso, altura, objetivos, rotina, histórico de treino, lesões,
            condições de saúde, medicamentos, sono, alimentação e observações que você escrever.
          </li>
          <li>Registros de treino, check-ins, peso, medidas, fotos de evolução e mensagens enviadas ao suporte.</li>
          <li>Avaliações físicas e de movimento, exames e documentos que você ou a equipe anexarem ao seu acompanhamento.</li>
        </ul>
      </section>

      <section>
        <h2>Dados de saúde do relógio e do celular</h2>
        <p>
          Se você conectar o aplicativo ao app Saúde da Apple (HealthKit) ou ao Health Connect do Android, o aplicativo
          lê, somente com a sua permissão: passos, distância, sono, frequência cardíaca em repouso, variabilidade da
          frequência cardíaca, calorias ativas, minutos de exercício e treinos registrados.
        </p>
        <ul>
          <li>A leitura é apenas de consulta: o aplicativo não grava nem altera nada nos seus dados de saúde.</li>
          <li>Esses dados são usados só para acompanhar a sua recuperação e orientar o seu treino e a sua dieta.</li>
          <li>Não são usados para publicidade, não são vendidos e não são repassados a corretores de dados.</li>
          <li>Você pode desligar a leitura a qualquer momento no aplicativo ou nos ajustes do celular.</li>
        </ul>
      </section>

      <section>
        <h2>Para que usamos os dados</h2>
        <ul>
          <li>Prestar a consultoria: montar, ajustar e acompanhar treino, dieta e avaliações.</li>
          <li>Dar acesso à sua conta, enviar avisos do acompanhamento e responder ao suporte.</li>
          <li>Processar pagamentos e cumprir obrigações legais e fiscais.</li>
          <li>Entender o uso do site e do aplicativo para corrigi-los e melhorá-los.</li>
        </ul>
        <p>
          Dados de saúde são tratados com o seu consentimento e para a execução do serviço que você contratou, nos
          termos da Lei Geral de Proteção de Dados (Lei 13.709/2018).
        </p>
      </section>

      <section>
        <h2>Leitura automática de arquivos</h2>
        <p>
          Imagens e documentos que você envia, como capturas de tela do relógio, fotos de refeição e exames, podem
          passar por ferramentas automatizadas de leitura, para transformar o conteúdo em dados do seu acompanhamento.
          Para isso, o arquivo é enviado a um serviço de processamento contratado. Informações lidas de exames e
          avaliações só orientam prescrições depois de revisadas pela equipe.
        </p>
      </section>

      <section>
        <h2>Com quem compartilhamos</h2>
        <ul>
          <li>Lovable: hospedagem do site, do banco de dados e dos arquivos.</li>
          <li>Asaas: processamento dos pagamentos. Os dados do cartão são informados diretamente ao Asaas e não ficam conosco.</li>
          <li>Resend: envio de e-mails da conta, como acesso e redefinição de senha.</li>
          <li>WhatsApp (Meta): quando você conversa conosco ou recebe mensagens do acompanhamento por lá.</li>
          <li>Apple e Google: entrega de notificações e distribuição do aplicativo.</li>
          <li>Serviço de processamento automatizado de imagens e textos, na situação descrita acima.</li>
        </ul>
        <p>Não vendemos dados pessoais. Autoridades podem receber dados quando a lei exigir.</p>
      </section>

      <section>
        <h2>O que fica guardado no seu aparelho</h2>
        <ul>
          <li>A sessão da sua conta, para você não precisar entrar a cada visita. No aplicativo, ela fica no armazenamento protegido do celular.</li>
          <li>Um identificador aleatório de visita e a origem da visita (por exemplo, a campanha de onde você veio), usados nas estatísticas do site.</li>
          <li>Preferências do aplicativo, como a conexão com o relógio e o lembrete de treino.</li>
        </ul>
        <p>
          Nosso provedor de hospedagem define um cookie estritamente necessário. Ele garante que todas as páginas que
          você carrega venham da mesma versão do site. Não contém informações sobre você e expira em até 7 dias.
        </p>
      </section>

      <section>
        <h2>Estatísticas de visita</h2>
        <p>
          Usamos as estatísticas de visita da Lovable no site. Elas não usam cookies, não guardam nada no seu aparelho,
          não mantêm endereços IP e não identificam visitantes. A Lovable coleta esses dados para nós. A{" "}
          <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">
            política de privacidade da Lovable
          </a>{" "}
          explica como ela os trata.
        </p>
        <p>
          São registrados: as páginas visitadas, de onde o visitante veio, país, navegador, sistema operacional e tipo
          de aparelho, tempo de permanência, velocidade de carregamento, erros e cliques em botões e links. Os dados
          detalhados ficam guardados por 90 dias e os resumos diários por um ano.
        </p>
        <p>
          Registramos cliques e outras ações de todos os visitantes, a menos que o navegador envie um sinal de Global
          Privacy Control. Contamos estatísticas básicas de visita para todos os visitantes: páginas visitadas, tempo
          na página, velocidade e erros. Isso não usa cookies e não identifica você.
        </p>
        <p>
          Além disso, o próprio site registra em nosso banco de dados as páginas abertas e ações dentro da área do
          aluno, ligadas à sua conta quando você está conectado, para acompanhar o uso do serviço.
        </p>
      </section>

      <section>
        <h2>Por quanto tempo guardamos</h2>
        <p>
          Mantemos os dados enquanto a sua conta existir. Ao excluir a conta, apagamos cadastro, anamnese, treinos,
          dietas, avaliações, fotos, documentos e dados de saúde. Registros de pagamento e documentos fiscais são
          mantidos pelo prazo exigido por lei.
        </p>
      </section>

      <section>
        <h2>Seus direitos</h2>
        <p>
          Você pode pedir confirmação do tratamento, acesso, correção, portabilidade, anonimização ou exclusão dos seus
          dados, e retirar o consentimento. Para excluir a conta, veja a página{" "}
          <Link to="/excluir-conta">Excluir conta</Link>. Para os demais pedidos, escreva para{" "}
          <a href="mailto:suporte@gabrielbau.com.br">suporte@gabrielbau.com.br</a> ou fale com a equipe pelo Suporte
          dentro da sua área de aluno. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
        </p>
      </section>

      <section>
        <h2>Crianças e adolescentes</h2>
        <p>O serviço é destinado a maiores de 18 anos.</p>
      </section>

      <section>
        <h2>Alterações</h2>
        <p>Quando esta política mudar, a nova versão será publicada nesta página com a data de atualização.</p>
      </section>
    </LegalPage>
  );
}
