import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { X as XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  HelpCircle,
  Dumbbell,
  Play,
  Weight,
  Timer,
  Trophy,
  Utensils,
  ArrowLeftRight,
  ShoppingCart,
  Download,
  Brain,
  Sun,
  Moon,
  CheckCircle,
  MessageCircle,
  Bot,
  Clock,
  Camera,
  ImageIcon,
  Sparkles,
  Calendar,
  BedDouble,
  Smartphone,
  Upload,
  BarChart3,
  Heart,
  type LucideIcon,
} from "lucide-react";

interface TutorialStep {
  title: string;
  description: string;
  icon: LucideIcon;
}

const TUTORIALS: Record<string, { title: string; steps: TutorialStep[] }> = {
  treino: {
    title: "Como usar o Treino",
    steps: [
      {
        title: "Veja seus treinos do dia",
        description: "Na tela principal você encontra todos os treinos da semana. Cada card mostra o foco muscular, número de exercícios e duração estimada.",
        icon: Dumbbell,
      },
      {
        title: "Inicie uma sessão de treino",
        description: "Clique no card do treino e toque em \"Iniciar Treino\". O cronômetro começa automaticamente e você pode acompanhar o tempo total.",
        icon: Play,
      },
      {
        title: "Registre a carga em cada exercício",
        description: "Durante o treino, toque no exercício para abrir o registro. Informe o peso (kg) e as repetições realizadas em cada série. O app salva o histórico para você progredir.",
        icon: Weight,
      },
      {
        title: "Intervalo de descanso",
        description: "Após completar uma série, o temporizador de descanso aparece automaticamente. Aguarde o tempo recomendado antes da próxima série para melhor resultado.",
        icon: Timer,
      },
      {
        title: "Finalize e veja o resumo",
        description: "Ao concluir todos os exercícios, toque em \"Finalizar Treino\". Você verá um resumo com duração total, exercícios completados e calorias estimadas.",
        icon: Trophy,
      },
    ],
  },
  nutricao: {
    title: "Como usar a Nutrição",
    steps: [
      {
        title: "Alterne entre dia de treino e descanso",
        description: "Use as abas no topo para ver o cardápio específico do dia de treino ou do dia de descanso. As calorias e macros são ajustados automaticamente.",
        icon: ArrowLeftRight,
      },
      {
        title: "Veja macros e calorias",
        description: "Cada refeição mostra os macronutrientes (proteínas, carboidratos, gorduras) e calorias. No topo da página você encontra o resumo diário completo.",
        icon: Utensils,
      },
      {
        title: "Lista de compras semanal",
        description: "Abra a seção \"Lista de Compras\" para ver todos os ingredientes organizados por categoria. Facilita suas idas ao mercado.",
        icon: ShoppingCart,
      },
      {
        title: "Baixe o PDF do plano",
        description: "Toque no botão \"Baixar PDF\" no topo da página para ter seu plano nutricional offline. Perfeito para consultar na cozinha.",
        icon: Download,
      },
    ],
  },
  mindset: {
    title: "Como usar o Mindset",
    steps: [
      {
        title: "Rotinas de manhã e noite",
        description: "Seu protocolo inclui práticas para manhã (energizar o dia) e noite (desacelerar). Siga a ordem sugerida para melhores resultados.",
        icon: Sun,
      },
      {
        title: "Marque práticas concluídas",
        description: "Toque no checkbox de cada prática ao completá-la. O progresso é salvo automaticamente e você pode acompanhar sua consistência.",
        icon: CheckCircle,
      },
      {
        title: "Acompanhe seu progresso",
        description: "A barra de progresso no topo mostra quantas práticas você completou no dia. Busque 100% todos os dias para construir disciplina mental.",
        icon: Brain,
      },
    ],
  },
  suporte: {
    title: "Como usar o Acompanhamento",
    steps: [
      {
        title: "Envie a sua mensagem",
        description: "Use o acompanhamento interno da Equipe GB para dúvidas sobre treino, nutrição ou mindset. As respostas são automáticas, com base no seu perfil e histórico. Conta, acesso e pagamento: suporte@gabrielbau.com.br.",
        icon: MessageCircle,
      },
      {
        title: "Chat da Equipe GB",
        description: "Pergunte sobre execução de exercícios, substituições de alimentos ou motivação. O atendimento pessoal segue as condições do seu plano.",
        icon: Bot,
      },
      {
        title: "Tempo de resposta",
        description: "Respondemos o mais breve possível, conforme o seu plano. Não é um canal de emergência.",
        icon: Clock,
      },
    ],
  },
  evolucao: {
    title: "Como usar a Evolução",
    steps: [
      {
        title: "Envie fotos de progresso",
        description: "A cada 30 dias você pode enviar novas fotos. Tire fotos de frente, lado e costas para uma análise completa da sua transformação.",
        icon: Camera,
      },
      {
        title: "Padrão correto das fotos",
        description: "Use roupas justas ou mínimas, mesmo fundo e iluminação. Posicione a câmera na altura da cintura. Frente: braços relaxados. Lado: perfil natural. Costas: mesma posição.",
        icon: ImageIcon,
      },
      {
        title: "Análise Equipe GB",
        description: "Após enviar as fotos, o sistema compara automaticamente com suas fotos anteriores e gera uma análise detalhada das mudanças visíveis no seu corpo.",
        icon: Sparkles,
      },
      {
        title: "Acompanhe a timeline",
        description: "Role para baixo para ver todos os seus check-ins anteriores organizados por data, com peso e fotos de cada período.",
        icon: Calendar,
      },
    ],
  },
  renascer: {
    title: "Como usar o Hoje",
    steps: [
      {
        title: "Registre dados do dia",
        description: "Informe horas de sono, nível de estresse (1-10) e nível de energia/foco (1-10). Esses dados alimentam seu Score Gabriel Baú diário.",
        icon: Heart,
      },
      {
        title: "Importe dados do celular",
        description: "Se usar Apple Saúde ou Google Fit, tire um print da tela de resumo diário e anexe na seção de screenshots. O app extrai os dados automaticamente.",
        icon: Smartphone,
      },
      {
        title: "Anexe até 3 screenshots",
        description: "Você pode enviar até 3 prints de apps de saúde. Dados como passos, calorias ativas e minutos de exercício são extraídos e salvos.",
        icon: Upload,
      },
      {
        title: "Histórico dos últimos 7 dias",
        description: "Role para baixo para ver o gráfico e o histórico dos seus registros recentes. Acompanhe a evolução dia a dia.",
        icon: BarChart3,
      },
      {
        title: "O que é o Score Gabriel Baú",
        description: "É uma pontuação de 0-100 calculada com base em sono, estresse, energia, treino e atividade física. Quanto mais consistente, maior o score. Acima de 70 é ótimo!",
        icon: Trophy,
      },
    ],
  },
};

const STORAGE_KEY = "renascer_tutorials_seen";

function getSeenTutorials(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function markTutorialSeen(pageId: string) {
  const seen = getSeenTutorials();
  if (!seen.includes(pageId)) {
    seen.push(pageId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seen));
  }
}

interface PageTutorialProps {
  pageId: string;
}

export function PageTutorialBanner({ pageId }: PageTutorialProps) {
  const [dismissed, setDismissed] = useState(() => getSeenTutorials().includes(pageId));
  const [open, setOpen] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  const tutorial = TUTORIALS[pageId];
  if (!tutorial || dismissed) return null;

  const handleDismiss = () => {
    setFadeOut(true);
    setTimeout(() => {
      markTutorialSeen(pageId);
      setDismissed(true);
    }, 300);
  };

  const handleOpenTutorial = () => {
    setOpen(true);
    markTutorialSeen(pageId);
  };

  const handleCloseDialog = (value: boolean) => {
    setOpen(value);
    if (!value) {
      setFadeOut(true);
      setTimeout(() => setDismissed(true), 300);
    }
  };

  return (
    <>
      <div
        className={cn(
          "rounded-xl border border-foreground/30 bg-foreground/5 p-4 transition-all duration-300",
          fadeOut && "opacity-0 scale-95"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center shrink-0 mt-0.5">
              <HelpCircle className="w-4 h-4 text-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Primeira vez aqui?</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Veja como usar esta página em poucos passos
              </p>
              <Button
                size="sm"
                className="mt-3"
                onClick={handleOpenTutorial}
              >
                Ver Tutorial
              </Button>
            </div>
          </div>
          <Button variant="ghost" size="icon" aria-label="Dispensar aviso" className="h-7 w-7 shrink-0" onClick={handleDismiss}>
            <XIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <HelpCircle className="w-5 h-5 text-foreground" />
              {tutorial.title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {tutorial.steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-foreground" />
                    </div>
                    {index < tutorial.steps.length - 1 && (
                      <div className="w-px h-full bg-border/50 mt-1" />
                    )}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-medium text-foreground">
                      {index + 1}. {step.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function PageTutorial({ pageId }: PageTutorialProps) {
  const [open, setOpen] = useState(false);
  const [isNew, setIsNew] = useState(false);

  const tutorial = TUTORIALS[pageId];

  useEffect(() => {
    const seen = getSeenTutorials();
    setIsNew(!seen.includes(pageId));
  }, [pageId]);

  if (!tutorial) return null;

  const handleOpen = () => {
    setOpen(true);
    markTutorialSeen(pageId);
    setIsNew(false);
  };

  return (
    <>
      <Button variant="ghost" size="sm" onClick={handleOpen} className="relative gap-1.5 text-muted-foreground hover:text-foreground">
        <HelpCircle className="w-4 h-4" />
        <span className="hidden sm:inline text-xs">Como usar</span>
        {isNew && (
          <Badge variant="default" className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[9px]">
            !
          </Badge>
        )}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <HelpCircle className="w-5 h-5 text-foreground" />
              {tutorial.title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {tutorial.steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-foreground" />
                    </div>
                    {index < tutorial.steps.length - 1 && (
                      <div className="w-px h-full bg-border/50 mt-1" />
                    )}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-medium text-foreground">
                      {index + 1}. {step.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
