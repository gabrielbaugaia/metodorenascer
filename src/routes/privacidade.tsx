import { createFileRoute, Link } from "@tanstack/react-router";

import { LegalPage, Pending, legalHead } from "@/components/legal/LegalPage";

const MAIL = (
  <a href="mailto:suporte@gabrielbau.com.br">suporte@gabrielbau.com.br</a>
);

export const Route = createFileRoute("/privacidade")({
  head: () =>
    legalHead(
      "/privacidade",
      "Política de Privacidade — Gabriel Baú Consultoria",
      "Quais dados o site e o aplicativo Gabriel Baú tratam, para que são usados, com quem são compartilhados e quais são as suas escolhas.",
    ),
  component: Privacidade,
});

function Privacidade() {
  return (
    <LegalPage
      title="Política de Privacidade"
      updated={<Pending>data da publicação</Pending>}
    >
      <section>
        <p>
          Esta política vale para a página de vendas em app.gabrielbau.com.br,
          para a área exclusiva do aluno em app.gabrielbau.com.br/auth e para o
          aplicativo Gabriel Baú para iPhone e Android, operados por GABRIEL BAU
          DE SOUZA, CNPJ 46.348.763/0001-29, Rua Bonnard 132, CEP 06465-134,
          Barueri/SP, aqui chamado de Gabriel Baú Consultoria. Ela explica quais
          dados tratamos, por que, com quem compartilhamos e quais são as suas
          escolhas, nos termos da Lei Geral de Proteção de Dados, Lei
          13.709/2018.
        </p>
      </section>

      <section>
        <h2>1. Dados que você nos informa</h2>
        <ul>
          <li>
            Cadastro: nome, e-mail, telefone ou WhatsApp e senha, guardada de
            forma protegida e nunca em texto legível.
          </li>
          <li>
            Anamnese e acompanhamento: idade, sexo, peso, altura, objetivos,
            rotina, histórico de treino, lesões, condições de saúde,
            medicamentos, uso hormonal informado por você, sono, alimentação e
            observações que você escrever.
          </li>
          <li>
            Registros de treino e cardio, check-ins, peso, medidas, fotos de
            evolução de frente, lado e costas, fotos de refeição e mensagens ao
            suporte.
          </li>
          <li>
            Avaliações físicas e de movimento, exames, ECG e documentos que você
            ou a equipe anexarem ao seu acompanhamento.
          </li>
          <li>
            Dados de pagamento necessários para identificar a cobrança. Os dados
            completos do cartão são informados diretamente ao processador de
            pagamento e não ficam conosco.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Dados de saúde do relógio e do celular</h2>
        <p>
          Se você conectar o aplicativo ao app Saúde da Apple, HealthKit, ou ao
          Health Connect do Android, o aplicativo lê, somente com a sua
          permissão: passos, distância, sono, frequência cardíaca em repouso,
          variabilidade da frequência cardíaca, calorias ativas, minutos de
          exercício e treinos registrados. A leitura é apenas de consulta: o
          aplicativo não grava nem altera nada nos seus dados de saúde. Esses
          dados servem só para acompanhar a sua recuperação e orientar treino e
          dieta. Não são usados para publicidade, não são vendidos e não são
          repassados a corretores de dados. Você pode desligar a leitura a
          qualquer momento no aplicativo ou nos ajustes do celular; desligar não
          apaga automaticamente o que já foi sincronizado, e você pode pedir a
          exclusão pelo canal da seção 11.
        </p>
      </section>

      <section>
        <h2>3. Para que usamos os dados</h2>
        <ul>
          <li>
            Prestar a consultoria: montar, ajustar e acompanhar treino, dieta,
            avaliações e evolução.
          </li>
          <li>
            Dar acesso à conta, enviar avisos do acompanhamento, lembretes e
            notificações que você ativar e responder ao suporte.
          </li>
          <li>
            Processar pagamentos, prevenir fraude e cumprir obrigações legais,
            fiscais e contratuais.
          </li>
          <li>
            Entender o uso do site e do aplicativo para corrigir erros, proteger
            contas e melhorar o serviço.
          </li>
        </ul>
        <p>
          Dados de saúde são dados pessoais sensíveis. O tratamento ocorre para
          executar o serviço contratado e, quando a lei exigir, com o seu
          consentimento específico. As bases legais por finalidade estão
          resumidas na matriz interna de tratamento e devem ser validadas antes
          da publicação.{" "}
          <Pending>CONFIRMAR COM JURÍDICO: bases legais por finalidade</Pending>
        </p>
      </section>

      <section>
        <h2>4. Leitura automática e inteligência artificial</h2>
        <p>
          As leituras automáticas com inteligência artificial ficam ativas para
          todos os alunos, como parte do serviço contratado, para automatizar
          processos e personalizar o acompanhamento dia a dia a partir dos dados
          registrados. Podem ser processados, conforme o recurso usado: imagens
          e documentos enviados, capturas do relógio, fotos de refeição, vídeos
          ou imagens de movimento, exames, avaliações e dados de treino, dieta,
          check-in e saúde sincronizados. O arquivo ou trecho necessário pode
          ser enviado a serviços da OpenAI e do Google (Gemini) para leitura e
          organização dessas informações.
        </p>
        <p>
          Informações lidas de exames, avaliações e movimento só orientam
          prescrições depois de revisadas pela equipe, quando aplicável. Nenhuma
          leitura automática substitui avaliação profissional nem gera
          diagnóstico. Ao contratar e ao enviar dados, você é informado desta
          finalidade nesta política e no cadastro.{" "}
          <Pending>
            JURÍDICO VALIDAR: base legal e consentimento para dados sensíveis de
            saúde tratados por IA sem opção de desligar
          </Pending>
        </p>
      </section>

      <section>
        <h2>5. Com quem compartilhamos</h2>
        <ul>
          <li>
            Lovable: hospedagem e publicação do site e estatísticas de visita.
          </li>
          <li>
            Supabase: banco de dados, autenticação de contas e armazenamento de
            arquivos, incluindo fotos e documentos em áreas privadas.
          </li>
          <li>
            Asaas: único processador ativo das compras feitas fora do
            aplicativo, na página web de vendas.
          </li>
          <li>
            Apple e Google: distribuem o aplicativo, processam compras e
            assinaturas feitas dentro dele, entregam notificações e permitem a
            leitura autorizada de dados de saúde.
          </li>
          <li>
            Resend: envio de e-mails da conta, como acesso e redefinição de
            senha.
          </li>
          <li>
            OpenAI: leitura automatizada de documentos anexados e de imagens de
            movimento, na situação da seção 4.
          </li>
          <li>
            Google (Gemini): leitura automatizada de capturas do relógio, fotos
            de refeição, fotos de evolução e de composição corporal, e apoio à
            organização de treino, dieta, receitas e do acompanhamento interno,
            na situação da seção 4.
          </li>
          <li>
            WhatsApp, da Meta: apenas se você usar esse canal por iniciativa
            própria no acompanhamento. WhatsApp não é canal oficial de suporte;
            o suporte é somente por e-mail.
          </li>
        </ul>
        <p>
          Não vendemos dados pessoais. Autoridades podem receber dados quando a
          lei exigir. Cada fornecedor trata os dados apenas para prestar o
          serviço contratado e segundo as suas próprias políticas.{" "}
          <Pending>
            CONFIRMAR COM JURÍDICO: lista final de operadores ativa em produção
          </Pending>
        </p>
      </section>

      <section>
        <h2>6. Transferência internacional</h2>
        <p>
          Alguns fornecedores acima podem processar ou armazenar dados fora do
          Brasil. Nesses casos, buscamos fornecedores com compromissos
          contratuais de proteção de dados e limitamos o envio ao necessário
          para a finalidade.{" "}
          <Pending>
            CONFIRMAR COM JURÍDICO: países, garantias e redação final
          </Pending>
        </p>
      </section>

      <section>
        <h2>7. O que fica guardado no seu aparelho</h2>
        <ul>
          <li>
            A sessão da sua conta, para você não precisar entrar a cada visita.
            No aplicativo, ela fica no armazenamento protegido do celular.
          </li>
          <li>
            Um identificador aleatório de visita e a origem da visita, por
            exemplo a campanha de onde você veio, usados nas estatísticas do
            site.
          </li>
          <li>
            Preferências do aplicativo, como a conexão com o relógio, o lembrete
            de treino e o registro de notificações.
          </li>
        </ul>
        <p>
          Nosso provedor de hospedagem define um cookie estritamente necessário
          para que as páginas carregadas venham da mesma versão do site. Ele não
          contém informações sobre você e expira em até 7 dias.
        </p>
      </section>

      <section>
        <h2>8. Estatísticas de visita e uso</h2>
        <p>
          Usamos as estatísticas de visita da Lovable no site. Elas não usam
          cookies, não guardam nada no seu aparelho, não mantêm endereços IP e
          não identificam visitantes. São registrados páginas visitadas, origem
          da visita, país, navegador, sistema operacional, tipo de aparelho,
          tempo de permanência, velocidade de carregamento, erros e cliques em
          botões e links. Os dados detalhados ficam guardados por 90 dias e os
          resumos diários por um ano, conforme o provedor. Registramos cliques e
          outras ações de todos os visitantes, a menos que o navegador envie um
          sinal de Global Privacy Control; estatísticas básicas de visita são
          contadas para todos.
        </p>
        <p>
          Além disso, o próprio site registra em nosso banco de dados as páginas
          abertas e ações dentro da área do aluno, ligadas à sua conta quando
          você está conectado, para acompanhar o uso do serviço, corrigir erros
          e proteger a conta. Esses registros não são usados para publicidade de
          terceiros.{" "}
          <Pending>
            CONFIRMAR: prazo de retenção dos registros internos de uso
          </Pending>
        </p>
      </section>

      <section>
        <h2>9. Por quanto tempo guardamos</h2>
        <ul>
          <li>
            Conta e acompanhamento: enquanto a sua conta existir. Ao excluir a
            conta, apagamos cadastro, anamnese, treinos, dietas, avaliações,
            fotos, documentos e dados de saúde sincronizados, conforme a página{" "}
            <Link to="/excluir-conta">Excluir conta</Link>.
          </li>
          <li>
            Pagamento e documentos fiscais: pelo prazo exigido por lei, mesmo
            após a exclusão da conta.{" "}
            <Pending>CONFIRMAR COM CONTÁBIL: prazos por documento</Pending>
          </li>
          <li>
            Registro do pedido de exclusão: mantemos a data e a conclusão do
            pedido como prova do atendimento.
          </li>
          <li>Estatísticas e registros de uso: pelos prazos da seção 8.</li>
          <li>
            Cópias de segurança: dados excluídos podem permanecer em backups por
            período limitado até a rotação das cópias, sem uso para outra
            finalidade.{" "}
            <Pending>CONFIRMAR: prazo real de rotação de backups</Pending>
          </li>
        </ul>
      </section>

      <section>
        <h2>10. Segurança</h2>
        <p>
          Adotamos medidas técnicas e administrativas para proteger os dados,
          como acesso autenticado, permissões por usuário, áreas privadas para
          fotos e documentos e senhas guardadas de forma protegida. Nenhum
          sistema é absolutamente seguro. Se identificarmos um incidente
          relevante, adotaremos as medidas cabíveis e comunicaremos os afetados
          e a Autoridade Nacional de Proteção de Dados quando a lei exigir.
        </p>
      </section>

      <section>
        <h2>11. Seus direitos</h2>
        <p>
          Você pode pedir confirmação do tratamento, acesso, correção,
          portabilidade, anonimização ou exclusão dos seus dados, informações
          sobre compartilhamento e retirada do consentimento, quando ele for a
          base do tratamento. Para excluir a conta, veja a página{" "}
          <Link to="/excluir-conta">Excluir conta</Link>. Para os demais
          pedidos, escreva para {MAIL}, único canal oficial de suporte e
          privacidade. Podemos pedir confirmação de identidade antes de atender,
          para proteger a sua conta. Respondemos em{" "}
          <Pending>CONFIRMAR COM JURÍDICO: prazo de resposta</Pending>. Você
          também pode reclamar à Autoridade Nacional de Proteção de Dados, ANPD.
        </p>
        <p>
          Encarregado pelo tratamento de dados pessoais:{" "}
          <Pending>
            CONFIRMAR COM JURÍDICO: nome do encarregado ou indicação formal
          </Pending>
          , pelo e-mail {MAIL}.
        </p>
      </section>

      <section>
        <h2>12. Crianças e adolescentes</h2>
        <p>
          O serviço é destinado a maiores de 18 anos. Se identificarmos conta de
          menor sem a autorização exigida, poderemos suspender o acesso e
          excluir os dados.{" "}
          <Pending>
            CONFIRMAR COM JURÍDICO: regra para adolescentes, se houver
            atendimento
          </Pending>
        </p>
      </section>

      <section>
        <h2>13. Notificações e mensagens</h2>
        <p>
          Lembretes de treino e notificações do aplicativo dependem da sua
          permissão no aparelho e podem ser desligados nos ajustes do celular ou
          no Perfil. E-mails do acompanhamento são usados para a prestação do
          serviço. O suporte oficial é somente pelo e-mail {MAIL}, caixa ativa.
          Mensagens promocionais, se existirem, terão forma de cancelamento.{" "}
          <Pending>
            CONFIRMAR: haverá mensagens promocionais e por qual canal
          </Pending>
        </p>
      </section>

      <section>
        <h2>14. Alterações desta política</h2>
        <p>
          Quando esta política mudar, a nova versão será publicada nesta página
          com a data de atualização. Mudanças relevantes serão comunicadas pelo
          aplicativo, pelo site ou por e-mail, com antecedência razoável quando
          a lei exigir. O uso continuado após a vigência da nova versão
          significa ciência das alterações, sem prejuízo dos direitos previstos
          em lei.
        </p>
      </section>

      <section>
        <h2>15. Contato</h2>
        <p>Dúvidas sobre privacidade: {MAIL}.</p>
      </section>
    </LegalPage>
  );
}
