import { createFileRoute, Link } from "@tanstack/react-router";

import { LegalPage, Pending, legalHead } from "@/components/legal/LegalPage";

const MAIL = (
  <a href="mailto:suporte@gabrielbau.com.br">suporte@gabrielbau.com.br</a>
);

export const Route = createFileRoute("/termos")({
  head: () =>
    legalHead(
      "/termos",
      "Termos de Uso — Gabriel Baú Consultoria",
      "Regras de uso do site, da área do aluno e do aplicativo Gabriel Baú: planos, pagamento, cancelamento, reembolso e responsabilidades.",
    ),
  component: Termos,
});

function Termos() {
  return (
    <LegalPage
      title="Termos de Uso"
      updatedLabel="Atualizados em"
      updated={<Pending>data da publicação</Pending>}
    >
      <section>
        <p>
          Estes Termos regulam a página de vendas em app.gabrielbau.com.br, a
          área exclusiva do aluno em app.gabrielbau.com.br/auth, o aplicativo
          Gabriel Baú para iPhone e Android e os serviços de consultoria neles
          oferecidos, operados por GABRIEL BAU DE SOUZA, CNPJ
          46.348.763/0001-29, Rua Bonnard 132, CEP 06465-134, Barueri/SP, aqui
          chamado de Gabriel Baú Consultoria. Ao criar conta, contratar plano ou
          usar o serviço, você declara que leu e aceita estes Termos e a{" "}
          <Link to="/privacidade">Política de Privacidade</Link>.
        </p>
      </section>

      <section>
        <h2>1. O serviço</h2>
        <p>
          A consultoria oferece acompanhamento de treino, dieta, avaliações e
          evolução, com registros pelo site e pelo aplicativo, conforme o plano
          contratado. Os entregáveis de cada plano são os descritos na oferta
          vigente no momento da contratação.{" "}
          <Pending>CONFIRMAR: planos, entregáveis e limites de cada um</Pending>{" "}
          Recursos em teste ou em desenvolvimento podem mudar ou ser
          descontinuados.
        </p>
      </section>

      <section>
        <h2>2. Quem pode usar</h2>
        <p>
          O serviço é destinado a maiores de 18 anos com capacidade civil.{" "}
          <Pending>CONFIRMAR COM JURÍDICO: regra para adolescentes</Pending>{" "}
          Você se compromete a fornecer informações verdadeiras, completas e
          atualizadas, especialmente sobre saúde, lesões, medicamentos e
          restrições. Informação falsa ou omitida pode comprometer a segurança
          do acompanhamento e é de sua responsabilidade.
        </p>
      </section>

      <section>
        <h2>3. Conta e segurança</h2>
        <p>
          A conta é pessoal e intransferível. Você é responsável por guardar a
          senha, não compartilhá-la e avisar imediatamente qualquer uso não
          autorizado pelo suporte. Atividades realizadas com as suas credenciais
          são presumidas suas, salvo prova em contrário. Nunca pedimos sua
          senha, código de verificação ou dados completos de cartão por e-mail
          ou telefone.
        </p>
      </section>

      <section>
        <h2>4. Planos, pagamento e renovação</h2>
        <p>
          Preços, periodicidade e condições de cada plano são os informados na
          oferta vigente no momento da contratação. A contratação pode ocorrer
          por dois canais, com regras de pagamento próprias:
        </p>
        <ul>
          <li>
            Compra externa, na página web: o pagamento é processado pelo Asaas,
            único meio externo ativo, nos meios exibidos no checkout. Concluída
            a compra e ativo o cadastro, o acesso é liberado no aplicativo e na
            área do aluno em /auth com o mesmo e-mail da contratação.
          </li>
          <li>
            Compra dentro do aplicativo: assinaturas e conteúdos digitais
            comprados no app são processados pela Apple, no iPhone, ou pelo
            Google, no Android, pelo sistema de compra da loja. Preço,
            renovação, cancelamento e reembolso dessa compra seguem as regras da
            loja, que pode reter comissão sobre o valor. O Asaas não processa
            compras feitas dentro do aplicativo.
          </li>
        </ul>
        <p>
          Planos recorrentes renovam automaticamente ao fim de cada ciclo, salvo
          cancelamento antes da renovação no canal da compra.{" "}
          <Pending>
            CONFIRMAR: regra real de renovação de cada plano web
          </Pending>{" "}
          A falta de pagamento ou o fim da assinatura pode suspender o acesso
          após aviso ou ao término do período pago.{" "}
          <Pending>CONFIRMAR: prazo e forma do aviso na compra web</Pending> Se
          você já comprou e o acesso não abriu, use a restauração de compra no
          aplicativo, quando disponível, ou escreva para {MAIL} com o e-mail da
          contratação. Não é necessário comprar de novo para recuperar acesso
          ativo.
        </p>
      </section>

      <section>
        <h2>5. Cancelamento e reembolso</h2>
        <p>
          Você pode cancelar a renovação a qualquer tempo pelo canal onde
          comprou: na compra web, pelo suporte por e-mail ou pela área do aluno,
          quando disponível; na compra dentro do aplicativo, nos ajustes de
          assinaturas da Apple ou do Google. Cancelado o plano, não há renovação
          nem nova cobrança após o cancelamento, e o acesso continua até o fim
          do período já pago.
        </p>
        <p>
          Na primeira compra feita online, você pode exercer o direito de
          arrependimento em até 7 dias corridos da contratação, quando aplicável
          conforme o Código de Defesa do Consumidor, com reembolso pelo meio de
          pagamento original. Após esse prazo, não há reembolso proporcional do
          período em curso, salvo falha do serviço ou determinação legal.
          Compras dentro do aplicativo seguem as regras de cancelamento e
          reembolso da Apple ou do Google, e o pedido deve ser feito à loja.
        </p>
        <p>
          Cancelar o plano e excluir a conta são pedidos diferentes: o
          cancelamento encerra a cobrança futura; a exclusão apaga conta e
          dados, conforme a página{" "}
          <Link to="/excluir-conta">Excluir conta</Link>. Ao pedir a exclusão
          havendo cobrança recorrente ativa, a equipe encerra a cobrança como
          parte do processo, nos termos daquela página. Em assinatura da loja,
          cancelar na Apple ou no Google continua necessário.
        </p>
      </section>

      <section>
        <h2>6. Saúde, treino e nutrição</h2>
        <p>
          O acompanhamento orienta exercício, hábitos e alimentação com base nas
          informações que você fornece e nas avaliações realizadas. Ele não
          substitui consulta, diagnóstico, tratamento ou prescrição médica,
          nutricional ou de outro profissional de saúde, e não promete resultado
          específico de peso, composição corporal, desempenho ou saúde.
          Resultados variam conforme adesão, rotina, condições individuais e
          outros fatores.
        </p>
        <p>
          Antes de iniciar ou intensificar treinos e mudanças alimentares,
          especialmente se você tem doença, lesão, dor, usa medicamentos ou
          hormônios, está grávida ou amamentando, busque avaliação do seu médico
          e informe a equipe. Interrompa o exercício e procure atendimento se
          sentir dor no peito, falta de ar intensa, tontura, desmaio ou dor
          aguda. Exames e documentos enviados são usados para orientar o
          acompanhamento e não geram diagnóstico pela consultoria.{" "}
          <Pending>
            CONFIRMAR COM JURÍDICO: limites de atuação profissional e registro
            profissional a exibir
          </Pending>
        </p>
      </section>

      <section>
        <h2>7. Uso aceitável</h2>
        <p>
          Você não pode usar o serviço para fins ilícitos, tentar acessar contas
          ou dados de terceiros, burlar limites técnicos ou de pagamento, copiar
          ou redistribuir conteúdo restrito a alunos, enviar código malicioso,
          assediar a equipe ou outros alunos, nem se passar por outra pessoa. O
          descumprimento pode gerar suspensão ou encerramento da conta, sem
          prejuízo das medidas legais cabíveis.
        </p>
      </section>

      <section>
        <h2>8. Conteúdo que você envia</h2>
        <p>
          Fotos, vídeos, exames, documentos e textos que você envia continuam
          seus. Você autoriza a Gabriel Baú Consultoria a usá-los apenas para
          prestar o acompanhamento, operar o serviço e cumprir obrigações
          legais, conforme a Política de Privacidade. Uso de imagem ou
          depoimento em divulgação pública depende de autorização específica
          sua, separada destes Termos.
        </p>
      </section>

      <section>
        <h2>9. Propriedade intelectual</h2>
        <p>
          Marca, nome, logotipo, textos, treinos, dietas modelo, vídeos,
          imagens, layout e software do site e do aplicativo pertencem à Gabriel
          Baú Consultoria ou aos seus licenciantes. O plano concede a você
          licença pessoal, limitada e não transferível de uso durante a vigência
          da contratação. É proibido reproduzir, vender, compartilhar ou
          publicar esse conteúdo fora do seu acompanhamento sem autorização
          escrita.
        </p>
      </section>

      <section>
        <h2>10. Aplicativo, lojas e acesso do aluno</h2>
        <p>
          O aplicativo é distribuído pela App Store da Apple e pelo Google Play
          e vende planos dentro do aplicativo pelo sistema de compra da loja
          correspondente. A página app.gabrielbau.com.br é a página pública de
          vendas; a área exclusiva do aluno na web é app.gabrielbau.com.br/auth.
          Quem compra na página web acessa o aplicativo com o cadastro ativo,
          sem nova compra; quem compra no aplicativo acessa a área do aluno com
          a mesma conta, enquanto a assinatura estiver ativa. A restauração de
          compra no aplicativo, quando disponível, reativa o acesso de
          assinatura válida da loja.
        </p>
        <p>
          Pagamento, renovação, cancelamento e reembolso de compra feita dentro
          do aplicativo seguem as regras da Apple ou do Google. A Apple e o
          Google não são responsáveis pela consultoria prestada.
        </p>
      </section>

      <section>
        <h2>11. Disponibilidade e alterações do serviço</h2>
        <p>
          Buscamos manter site e aplicativo disponíveis e seguros, mas podem
          ocorrer manutenções, falhas de fornecedores, indisponibilidade de rede
          e interrupções fora do nosso controle. Não garantimos funcionamento
          ininterrupto nem compatibilidade com todos os aparelhos e versões de
          sistema. Podemos atualizar, suspender ou descontinuar recursos,
          avisando quando a mudança afetar de forma relevante o plano
          contratado.{" "}
          <Pending>
            CONFIRMAR COM JURÍDICO: compensação ou crédito em indisponibilidade
            prolongada, se houver
          </Pending>
        </p>
      </section>

      <section>
        <h2>12. Suspensão e encerramento</h2>
        <p>
          Podemos suspender ou encerrar o acesso em caso de falta de pagamento,
          descumprimento destes Termos, risco à segurança, fraude ou exigência
          legal, com aviso quando cabível. Você pode encerrar a relação
          cancelando o plano e, se quiser, excluindo a conta. Obrigações já
          vencidas e registros que a lei manda guardar permanecem após o
          encerramento.
        </p>
      </section>

      <section>
        <h2>13. Responsabilidade</h2>
        <p>
          Cada parte responde pelos danos que causar por descumprimento destes
          Termos ou da lei. A consultoria não responde por uso do serviço em
          desacordo com as orientações, por informações falsas ou omitidas pelo
          aluno, nem por serviços de terceiros fora do seu controle, sem
          prejuízo dos direitos do consumidor previstos em lei.{" "}
          <Pending>CONFIRMAR COM JURÍDICO: limites de responsabilidade</Pending>
        </p>
      </section>

      <section>
        <h2>14. Privacidade</h2>
        <p>
          O tratamento de dados pessoais segue a{" "}
          <Link to="/privacidade">Política de Privacidade</Link>, que faz parte
          destes Termos. Em caso de conflito sobre dados pessoais, prevalece a
          Política de Privacidade.
        </p>
      </section>

      <section>
        <h2>15. Alterações destes Termos</h2>
        <p>
          Podemos atualizar estes Termos para refletir mudanças do serviço, da
          lei ou das lojas. A nova versão será publicada nesta página com a data
          de atualização e comunicada pelo aplicativo, pelo site ou por e-mail
          quando a mudança for relevante. Se você não concordar, pode cancelar o
          plano antes da vigência da nova versão, observadas as regras de
          cancelamento.{" "}
          <Pending>CONFIRMAR COM JURÍDICO: antecedência do aviso</Pending>
        </p>
      </section>

      <section>
        <h2>16. Lei aplicável e foro</h2>
        <p>
          Estes Termos são regidos pelas leis brasileiras. Fica eleito o foro da
          comarca de Barueri, São Paulo <Pending>JURÍDICO VALIDAR</Pending> para
          resolver disputas, sem prejuízo do direito do consumidor de propor
          ação no foro do seu domicílio quando a lei assim permitir.
        </p>
      </section>

      <section>
        <h2>17. Contato</h2>
        <p>
          Dúvidas sobre estes Termos: {MAIL} ou pela página de{" "}
          <Link to="/suporte">Suporte</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
