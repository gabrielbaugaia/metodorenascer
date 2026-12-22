import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const faqs = [
  {
    question: "Como funciona o Consultoria Gabriel Baú?",
    answer: "A Consultoria Gabriel Baú é uma consultoria online completa que combina treino personalizado, nutrição estratégica e acompanhamento comportamental. Após a inscrição, você preenche uma anamnese detalhada e recebe seu plano personalizado em até 48 horas. Todo o suporte é feito via app, com resposta rápida do seu mentor.",
  },
  {
    question: "Os planos substituem um profissional?",
    answer: "Não. A Consultoria Gabriel Baú já é uma consultoria especializada conduzida pelo Personal Trainer Gabriel Baú, profissional de educação física, mestre em exercício físico, e por uma equipe multidisciplinar formada por nutricionistas e consultores médicos, todos registrados em seus conselhos. Você terá acompanhamento real de especialistas, e não fichas prontas ou planilhas genéricas como se vê por aí.",
  },
  {
    question: "Como funciona o pagamento?",
    answer: "O pagamento é processado pelo Asaas, nos meios exibidos no checkout. Após a confirmação, você recebe acesso imediato à plataforma e inicia o processo de anamnese para criar seu plano personalizado, que ficará pronto em até 48 horas.",
  },
  {
    question: "Posso cancelar a qualquer momento?",
    answer: "Sim. Ao adquirir qualquer plano, você declara estar ciente e de acordo com os termos de cancelamento estabelecidos entre empresa e cliente. Você pode cancelar sua assinatura a qualquer momento após o período de teste, solicitando com pelo menos 30 dias de antecedência da próxima fatura para evitar cobranças do ciclo seguinte. Garantia de 7 dias de arrependimento conforme o Código de Defesa do Consumidor (Art. 49).",
  },
  {
    question: "Preciso de equipamentos especiais?",
    answer: "Não necessariamente. Adaptamos seu treino de acordo com os equipamentos que você tem disponível, seja em casa ou na academia. Muitos dos nossos alunos treinam apenas com o peso do corpo.",
  },
  {
    question: "Como recebo meu plano personalizado?",
    answer: "Após preencher a anamnese completa com seus dados, objetivos e limitações, seu plano é elaborado em até 48 horas com o apoio do nosso sistema de alta tecnologia desenvolvido exclusivamente para o Consultoria Gabriel Baú. Ele é disponibilizado diretamente na plataforma, com vídeos explicativos de cada exercício.",
  },
  {
    question: "Terei suporte para tirar dúvidas?",
    answer: "Sim. Você tem acesso ao suporte no app 24 horas por dia com nosso mentor de plantão. Todas as dúvidas, inclusive as mais específicas, são respondidas em até 24 horas.",
  },
  {
    question: "O método serve para iniciantes, pessoas com limitações ou atletas avançados?",
    answer: "Sim, para todos. O plano é 100% personalizado para seu nível atual, objetivos e possíveis limitações físicas. Seja iniciante completo ou atleta experiente, o método se adapta a você.",
  },
  {
    question: "O que acontece após o término do plano? Posso renovar?",
    answer: "A renovação é automática para sua conveniência, mas você pode cancelar a qualquer momento. Recomendamos continuar para manter a periodização dos seus protocolos e buscar resultados cada vez maiores. O foco é evolução constante.",
  },
  {
    question: "Posso refazer a anamnese?",
    answer: "Sim. A cada mês você deve atualizar suas fotos para continuarmos os ajustes necessários tanto de treino quanto de nutrição. É importante atualizar sua anamnese com novos dados de peso, medidas e objetivos. Isso garante que seu plano evolua junto com você e permaneça 100% personalizado.",
  },
  {
    question: "Em quanto tempo começo a ver resultados reais?",
    answer: "Os primeiros resultados costumam aparecer nas primeiras semanas, dependendo do seu ponto de partida e do seu nível de comprometimento. Em 90 dias, a maioria dos alunos nota mudanças claras em medidas, composição corporal, energia e confiança.",
  },
  {
    question: "E se eu tiver lesões ou restrições de saúde?",
    answer: "Nesse caso, seu plano é montado respeitando suas limitações e histórico. Sempre recomendamos que você tenha liberação do seu médico e siga orientações profissionais específicas para o seu caso. A Consultoria Gabriel Baú adapta treinos e estratégias dentro do que é seguro para você.",
  },
  {
    question: "Tenho pouco tempo por dia. Ainda assim funciona?",
    answer: "Sim. Os protocolos podem ser ajustados para rotinas curtas e eficientes, com treinos a partir de 30–40 minutos, algumas vezes por semana. O plano é pensado para caber na sua rotina real, não em uma rotina ideal que você não consegue manter.",
  },
  {
    question: "O método inclui medicamentos ou hormônios?",
    answer: "Não. A Consultoria Gabriel Baú não prescreve medicamentos nem hormônios. Qualquer uso desse tipo de recurso deve ser decidido e acompanhado exclusivamente pelo seu médico. Nosso foco está em treino, nutrição estratégica e mentalidade para resultados sustentáveis.",
  },
];

export const FAQSection = () => {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section 
      ref={ref} 
      className={`py-16 md:py-24 bg-background transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
    >
      <div className="container mx-auto px-4">
        {/* Section Header - No subtitle */}
        <h2 className="font-display font-black text-foreground text-[2.5rem] sm:text-4xl md:text-5xl lg:text-6xl leading-[1.1] tracking-[-0.02em] text-center mb-12 md:mb-16">
          Perguntas <span className="text-foreground">Frequentes</span>
        </h2>

        <div className="max-w-3xl mx-auto">
          {/* Editorial accordion - no visible borders */}
          <Accordion type="single" collapsible className="space-y-0">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border-b border-border/20 last:border-b-0"
              >
                <AccordionTrigger className="text-left text-foreground font-medium text-base md:text-lg hover:text-foreground hover:no-underline py-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm md:text-base pb-5 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
