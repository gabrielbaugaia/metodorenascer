import { useNavigate } from "@/lib/router-compat";
import { useProtocol } from "@/hooks/useProtocol";
import { useNutritionTracking } from "@/hooks/useNutritionTracking";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useEntitlements } from "@/hooks/useEntitlements";
import { ClientLayout } from "@/components/layout/ClientLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/ui/page-header";
import { PageTutorial, PageTutorialBanner } from "@/components/onboarding/PageTutorial";
import { EmptyState } from "@/components/ui/empty-state";
import { PageLoadingState, PageErrorState } from "@/components/ui/page-states";
import { 
  Utensils, Loader2, Apple, Download, Lock, Droplets, 
  ShoppingCart, ArrowLeftRight, Moon, ChevronDown, ChevronUp,
  Dumbbell, BedDouble, Check, PlusCircle, NotebookPen, AlertTriangle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TrialBanner } from "@/components/access/TrialBadge";
import { UpgradeModal } from "@/components/access/UpgradeModal";
import { generateProtocolPdf } from "@/lib/generateProtocolPdf";
import { toast } from "sonner";
import { useState, useEffect } from "react";

interface MacrosRefeicao {
  proteinas_g?: number | undefined;
  carboidratos_g?: number | undefined;
  gorduras_g?: number | undefined;
  calorias?: number | undefined;
  proteinas?: string | undefined;
  carboidratos?: string | undefined;
  gorduras?: string | undefined;
}

interface Refeicao {
  nome: string;
  horario?: string | undefined;
  tipo?: string | undefined;
  alimentos?: (string | { item: string; calorias?: number | undefined })[] | undefined;
  macros_refeicao?: MacrosRefeicao | undefined;
  calorias_aproximadas?: number | undefined;
  calorias_total?: number | undefined;
  substituicoes?: string[] | undefined;
}

interface OpcaoPreSono {
  descricao: string;
  alimentos: string[];
  macros: MacrosRefeicao;
}

interface ItemCompras {
  nome: string;
  quantidade_semanal: string;
}

interface SubstituicaoCategoria {
  categoria: string;
  equivalencias: Array<{
    original: string;
    substituicoes: string[];
  }>;
}

interface NutritionContent {
  refeicoes?: Refeicao[];
  macros?: { proteinas_g?: number; carboidratos_g?: number; gorduras_g?: number; lipidios_g?: number; calorias_diarias?: number };
  macros_diarios?: { calorias?: number; proteina_g?: number; carboidrato_g?: number; gordura_g?: number; agua_litros?: number };
  calorias_diarias?: number;
  dicas?: string[];
  dicas_praticas?: string[];
  plano_dia_treino?: { calorias_totais?: number; refeicoes: Refeicao[] };
  plano_dia_descanso?: { calorias_totais?: number; nota_ajuste?: string; refeicoes: Refeicao[] };
  refeicao_pre_sono?: { explicacao?: string; opcoes: OpcaoPreSono[] };
  estrategia_anti_compulsao?: { titulo?: string; orientacoes?: string[] };
  hidratacao?: { litros_dia?: number; calculo?: string; distribuicao?: string[]; quantidade?: string; dicas?: string[] };
  lista_compras_semanal?: { proteinas?: ItemCompras[]; carboidratos?: ItemCompras[]; gorduras?: ItemCompras[]; frutas?: ItemCompras[]; vegetais?: ItemCompras[]; outros?: ItemCompras[] } | string[];
  substituicoes?: SubstituicaoCategoria[];
}

function isExpandedFormat(conteudo: NutritionContent): boolean {
  return !!(conteudo.plano_dia_treino || conteudo.macros_diarios);
}

/* MacroCard — neutro, sem cores vividas */
function MacroCard({ label, value, unit }: { label: string; value: number | string; unit?: string; color?: string }) {
  return (
    <div className="min-w-0 border-b border-r border-border/70 p-4 text-center md:p-5">
      <p className="text-xl md:text-2xl font-bold text-foreground tabular-nums">{value}{unit || ''}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

/* MealMacrosBar — badges neutros */
function MealMacrosBar({ macros }: { macros?: MacrosRefeicao | undefined }) {
  if (!macros) return null;
  const p = macros.proteinas_g || (macros.proteinas ? parseInt(macros.proteinas as string) : 0);
  const c = macros.carboidratos_g || (macros.carboidratos ? parseInt(macros.carboidratos as string) : 0);
  const g = macros.gorduras_g || (macros.gorduras ? parseInt(macros.gorduras as string) : 0);
  const cal = macros.calorias || 0;
  if (!p && !c && !g) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-2 pt-2 border-t border-border/40">
      {p > 0 && <Badge variant="outline" className="text-xs border-border/50">P: {p}g</Badge>}
      {c > 0 && <Badge variant="outline" className="text-xs border-border/50">C: {c}g</Badge>}
      {g > 0 && <Badge variant="outline" className="text-xs border-border/50">G: {g}g</Badge>}
      {cal > 0 && <Badge variant="outline" className="text-xs">{cal} kcal</Badge>}
    </div>
  );
}

function MealCard({
  refeicao,
  index,
  onRegister,
  registeredAt,
  registering,
}: {
  refeicao: Refeicao;
  index: number;
  onRegister?: ((refeicao: Refeicao) => void) | undefined;
  registeredAt?: string | null | undefined;
  registering?: boolean | undefined;
}) {
  return (
    <Card key={index} className="border border-border/80">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3 text-sm sm:text-base">
             <Apple className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" strokeWidth={1.5} />
            <span>{refeicao.nome}</span>
          </CardTitle>
          <div className="flex items-center gap-2">
            {refeicao.tipo === "pre_treino" && <Badge variant="secondary" className="text-xs"><Dumbbell className="w-3 h-3 mr-1" />Pré</Badge>}
            {refeicao.tipo === "pos_treino" && <Badge variant="secondary" className="text-xs"><Dumbbell className="w-3 h-3 mr-1" />Pós</Badge>}
            {refeicao.tipo === "pre_sono" && <Badge variant="secondary" className="text-xs"><BedDouble className="w-3 h-3 mr-1" />Pré-Sono</Badge>}
            {refeicao.horario && <Badge variant="outline">{refeicao.horario}</Badge>}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-1">
          {refeicao.alimentos?.map((alimento, aIndex) => (
            <li key={aIndex} className="text-sm text-muted-foreground flex justify-between">
              <span>{typeof alimento === "string" ? alimento : alimento.item}</span>
              {typeof alimento !== "string" && alimento.calorias && (<span>{alimento.calorias} kcal</span>)}
            </li>
          ))}
        </ul>
        <MealMacrosBar macros={refeicao.macros_refeicao} />
        {refeicao.substituicoes && refeicao.substituicoes.length > 0 && (
          <div className="mt-2 pt-2 border-t border-border/30">
            <p className="text-xs font-medium text-muted-foreground mb-1">Substituições:</p>
            {refeicao.substituicoes.map((sub, si) => (
              <p key={si} className="text-xs text-muted-foreground">• {sub}</p>
            ))}
          </div>
        )}
        {onRegister && (
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border/30 pt-3">
            {registeredAt ? (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Check className="h-3.5 w-3.5 text-primary" strokeWidth={1.8} />
                Registrado hoje às {registeredAt}
              </p>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="min-h-11"
                disabled={registering}
                onClick={() => onRegister(refeicao)}
              >
                {registering ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <PlusCircle className="mr-2 h-4 w-4" strokeWidth={1.6} />
                )}
                Registrar refeição
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}


function CollapsibleSection({ title, icon: Icon, children, defaultOpen = false }: { title: string; icon: any; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="border border-border/50">
      <button onClick={() => setOpen(!open)} className="flex items-center justify-between w-full p-4 text-left">
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5 text-foreground" strokeWidth={1.5} />
          <span className="text-sm sm:text-base font-semibold">{title}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {open && <CardContent className="pt-0">{children}</CardContent>}
    </Card>
  );
}

/** Mapeia o nome/horário da refeição para o tipo usado no diário. */
function inferMealType(refeicao: Refeicao): string {
  const nome = (refeicao.nome || "").toLowerCase();
  if (refeicao.tipo === "pre_sono") return "snack";
  if (/café|cafe|manhã|manha|desjejum/.test(nome)) return "breakfast";
  if (/almoço|almoco/.test(nome)) return "lunch";
  if (/jantar|ceia|noite/.test(nome)) return "dinner";
  if (/lanche|colação|colacao|pré|pre|pós|pos/.test(nome)) return "snack";
  const hour = Number((refeicao.horario || "").split(":")[0]);
  if (!Number.isNaN(hour)) {
    if (hour < 10) return "breakfast";
    if (hour < 15) return "lunch";
    if (hour < 19) return "snack";
    return "dinner";
  }
  return "snack";
}

export default function Nutricao() {
  const navigate = useNavigate();
  const { protocol, loading, error, refetch } = useProtocol("nutricao");
  const { isFull, isTrialing, isBlocked, trialUsage, markUsed, loading: entLoading } = useEntitlements();
  const { addMultipleFoods } = useNutritionTracking();
  const { trackMealRegistrationStarted, trackMealRegistered, trackMealPlanViewed } = useAnalytics();
  const [downloading, setDownloading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [registeringMeal, setRegisteringMeal] = useState<string | null>(null);
  const [registeredMeals, setRegisteredMeals] = useState<Record<string, string>>({});


  const conteudo = (protocol?.conteudo as NutritionContent) || {};
  const expanded = isExpandedFormat(conteudo);
  const legacyRefeicoes = conteudo.refeicoes || [];
  const macros = conteudo.macros;
  const dicas = conteudo.dicas || conteudo.dicas_praticas || [];
  const macrosDiarios = conteudo.macros_diarios;
  const planoDiaTreino = conteudo.plano_dia_treino;
  const planoDiaDescanso = conteudo.plano_dia_descanso;
  const preSono = conteudo.refeicao_pre_sono;
  const antiCompulsao = conteudo.estrategia_anti_compulsao;
  const hidratacao = conteudo.hidratacao;
  const listaCompras = conteudo.lista_compras_semanal;
  const substituicoes = conteudo.substituicoes;

  const hasContent = expanded ? !!(planoDiaTreino?.refeicoes?.length) : legacyRefeicoes.length > 0;
  const maxMealsVisible = isTrialing ? 2 : Infinity;

  useEffect(() => {
    if (hasContent) trackMealPlanViewed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasContent]);

  useEffect(() => {
    if (isTrialing && !trialUsage.used_diet && hasContent) {
      markUsed('used_diet');
    }
  }, [isTrialing, trialUsage.used_diet, hasContent]);

  const handleDownloadPdf = () => {
    if (!protocol) return;
    setDownloading(true);
    try {
      generateProtocolPdf({ id: protocol.id, tipo: "nutricao", titulo: protocol.titulo, conteudo: protocol.conteudo, data_geracao: protocol.data_geracao || new Date().toISOString() });
      toast.success("PDF baixado com sucesso!");
    } catch (error) {
      toast.error("Erro ao gerar PDF");
    } finally {
      setDownloading(false);
    }
  };

  const handleRegisterMeal = async (refeicao: Refeicao) => {
    const key = `${refeicao.nome}-${refeicao.horario ?? ""}`;
    const alimentos = refeicao.alimentos ?? [];
    if (alimentos.length === 0) {
      toast.error("Esta refeição não tem alimentos listados.");
      return;
    }

    trackMealRegistrationStarted("plano");
    setRegisteringMeal(key);

    const mealType = inferMealType(refeicao);
    const m = refeicao.macros_refeicao;
    const totalCalories =
      m?.calorias || refeicao.calorias_aproximadas || refeicao.calorias_total || 0;
    const perItem = alimentos.length > 0 ? Math.round(totalCalories / alimentos.length) : 0;

    const foods = alimentos.map((alimento, i) => {
      const isString = typeof alimento === "string";
      const nome = isString ? alimento : alimento.item;
      const cal = !isString && alimento.calorias ? alimento.calorias : perItem;
      const first = i === 0;
      return {
        food_name: nome,
        calories: cal,
        protein_g: first ? Number(m?.proteinas_g ?? 0) : 0,
        carbs_g: first ? Number(m?.carboidratos_g ?? 0) : 0,
        fat_g: first ? Number(m?.gorduras_g ?? 0) : 0,
        portion_size: refeicao.nome,
        meal_type: mealType,
      };
    });

    try {
      await addMultipleFoods(foods);
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      setRegisteredMeals((prev) => ({ ...prev, [key]: hhmm }));
      trackMealRegistered("plano", foods.length);
    } catch {
      toast.error("Não foi possível registrar. Tente novamente.");
    } finally {
      setRegisteringMeal(null);
    }
  };

  const mealCardProps = (refeicao: Refeicao) => {
    const key = `${refeicao.nome}-${refeicao.horario ?? ""}`;
    return {
      onRegister: isFull ? handleRegisterMeal : undefined,
      registeredAt: registeredMeals[key] ?? null,
      registering: registeringMeal === key,
    };
  };

  if (loading) {
    return (
      <ClientLayout>
        <PageLoadingState message="Carregando seu plano nutricional..." />
      </ClientLayout>
    );
  }

  if (error) {
    return (
      <ClientLayout>
        <div className="py-10">
          <PageErrorState
            title="Não foi possível carregar seu plano"
            description="Verifique sua conexão e tente novamente. Se persistir, escreva para suporte@gabrielbau.com.br."
            onRetry={() => refetch()}
            secondaryLabel="Abrir acompanhamento"
            secondaryAction={() => navigate("/atendimento")}
          />
        </div>
      </ClientLayout>
    );
  }


  return (
    <ClientLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header — flat */}
        <PageHeader
          eyebrow="Consultoria nutricional"
          title="Plano Nutricional"
          subtitle={hasContent ? "Seu cardápio, metas e orientações organizados para a rotina." : "Seu protocolo será gerado em breve"}
          actions={
            <div className="flex items-center gap-1">
              <PageTutorial pageId="nutricao" />
              {protocol && isFull && (
                <Button variant="outline" size="sm" onClick={handleDownloadPdf} disabled={downloading}>
                  <Download className="w-4 h-4 mr-2" />
                  {downloading ? "Baixando..." : "Baixar PDF"}
                </Button>
              )}
            </div>
          }
        />

        <PageTutorialBanner pageId="nutricao" />

        {!entLoading && isBlocked && (
          <UpgradeModal open={true} onClose={() => setShowUpgradeModal(false)} />
        )}

        {isTrialing && (
          <TrialBanner isTrialing={isTrialing} onUpgradeClick={() => setShowUpgradeModal(true)} />
        )}

        {!hasContent && !isBlocked ? (
          <EmptyState
            icon={Utensils}
            title="Nenhum plano nutricional disponível"
            description="Seu protocolo nutricional será gerado em breve."
            ctaLabel="Abrir acompanhamento"
            ctaAction={() => navigate("/atendimento")}
          />
        ) : !isBlocked ? (
          <>
            {/* Macros Overview — cores neutras */}
            {isFull && (
              <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[var(--shadow-soft)] sm:grid-cols-3 xl:grid-cols-5">
                <MacroCard label="kcal/dia" value={macrosDiarios?.calorias || conteudo.calorias_diarias || macros?.calorias_diarias || "--"} />
                <MacroCard label="Proteínas" value={macrosDiarios?.proteina_g || macros?.proteinas_g || "--"} unit="g" />
                <MacroCard label="Carboidratos" value={macrosDiarios?.carboidrato_g || macros?.carboidratos_g || "--"} unit="g" />
                <MacroCard label="Gorduras" value={macrosDiarios?.gordura_g || macros?.gorduras_g || "--"} unit="g" />
                <MacroCard label="Água" value={macrosDiarios?.agua_litros || (hidratacao as any)?.litros_dia || "--"} unit="L" />
              </div>
            )}

            {/* Hydration — neutro */}
            {isFull && hidratacao && (hidratacao.distribuicao || hidratacao.dicas) && (
              <Card className="p-5 md:p-6 border-border/80">
                <div className="flex items-center gap-2 mb-3">
                  <Droplets className="w-5 h-5 text-primary" strokeWidth={1.5} />
                  <span className="font-semibold text-sm">Hidratação</span>
                  {hidratacao.calculo && <Badge variant="outline" className="text-xs">{hidratacao.calculo}</Badge>}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(hidratacao.distribuicao || hidratacao.dicas || []).map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Droplets className="w-3 h-3 text-muted-foreground shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Continuação: diário nutricional */}
            {isFull && (
              <Card className="flex flex-col gap-3 border-border/80 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
                <div>
                  <p className="text-sm font-semibold text-foreground">Diário de hoje</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Cada refeição registrada aqui entra direto no seu diário e nos totais do dia.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-11 shrink-0"
                  onClick={() => navigate("/nutricao-diario")}
                >
                  <NotebookPen className="mr-2 h-4 w-4" strokeWidth={1.6} />
                  Abrir diário
                </Button>
              </Card>
            )}


            {/* Meal Plans */}
            {expanded && planoDiaTreino && planoDiaDescanso ? (
              <Tabs defaultValue="treino" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="treino" className="text-xs sm:text-sm">
                    <Dumbbell className="w-4 h-4 mr-1.5" />Dia de Treino
                  </TabsTrigger>
                  <TabsTrigger value="descanso" className="text-xs sm:text-sm">
                    <Moon className="w-4 h-4 mr-1.5" />Dia de Descanso
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="treino" className="space-y-4 mt-4">
                  {planoDiaTreino.calorias_totais && (
                    <Badge variant="outline" className="text-xs">Total: {planoDiaTreino.calorias_totais} kcal</Badge>
                  )}
                  {planoDiaTreino.refeicoes.slice(0, maxMealsVisible).map((ref, i) => (
                    <MealCard key={i} refeicao={ref} index={i} {...mealCardProps(ref)} />
                  ))}
                  {isTrialing && planoDiaTreino.refeicoes.length > maxMealsVisible && (
                    <div className="text-center py-2">
                      <Button variant="outline" size="sm" onClick={() => setShowUpgradeModal(true)}>
                        <Lock className="w-4 h-4 mr-2" />Desbloquear plano completo
                      </Button>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="descanso" className="space-y-4 mt-4">
                  {planoDiaDescanso.nota_ajuste && (
                    <Card className="p-3 border-border/50">
                      <p className="text-sm text-muted-foreground">{planoDiaDescanso.nota_ajuste}</p>
                    </Card>
                  )}
                  {planoDiaDescanso.calorias_totais && (
                    <Badge variant="outline" className="text-xs">Total: {planoDiaDescanso.calorias_totais} kcal</Badge>
                  )}
                  {planoDiaDescanso.refeicoes.slice(0, maxMealsVisible).map((ref, i) => (
                    <MealCard key={i} refeicao={ref} index={i} {...mealCardProps(ref)} />
                  ))}
                </TabsContent>
              </Tabs>
            ) : (
              <div className="space-y-4">
                {legacyRefeicoes.slice(0, maxMealsVisible).map((refeicao, index) => (
                  <MealCard key={index} refeicao={refeicao} index={index} {...mealCardProps(refeicao)} />
                ))}
                {isTrialing && legacyRefeicoes.length > maxMealsVisible && (
                  <div className="text-center py-2">
                    <Button variant="outline" size="sm" onClick={() => setShowUpgradeModal(true)}>
                      <Lock className="w-4 h-4 mr-2" />Desbloquear plano completo
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Pre-sleep — neutro */}
            {isFull && preSono && preSono.opcoes?.length > 0 && (
              <CollapsibleSection title="Refeição Pré-Sono" icon={BedDouble} defaultOpen>
                {preSono.explicacao && (
                  <p className="text-sm text-muted-foreground mb-3">{preSono.explicacao}</p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {preSono.opcoes.map((opcao, i) => (
                    <Card key={i} className="p-3 border-border/50">
                      <p className="font-semibold text-sm mb-2">Opção {i + 1}: {opcao.descricao}</p>
                      <ul className="space-y-1 mb-2">
                        {opcao.alimentos.map((a, ai) => (
                          <li key={ai} className="text-xs text-muted-foreground">• {a}</li>
                        ))}
                      </ul>
                      <MealMacrosBar macros={opcao.macros} />
                    </Card>
                  ))}
                </div>
              </CollapsibleSection>
            )}

            {/* Anti-compulsion — neutro */}
            {isFull && antiCompulsao && antiCompulsao.orientacoes?.length! > 0 && (
              <Card className="p-4 border-border/50">
                <div className="flex items-center gap-2 mb-2">
                  <Moon className="w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
                  <span className="font-semibold text-sm">{antiCompulsao.titulo || "Controle da Fome Noturna"}</span>
                </div>
                <ul className="space-y-1">
                  {antiCompulsao.orientacoes!.map((o, i) => (
                    <li key={i} className="text-sm text-muted-foreground">• {o}</li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Shopping List */}
            {isFull && listaCompras && !Array.isArray(listaCompras) ? (
              <CollapsibleSection title="Lista de Compras Semanal" icon={ShoppingCart}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(listaCompras).map(([cat, items]) => {
                    if (!items || !Array.isArray(items) || items.length === 0) return null;
                    return (
                      <div key={cat}>
                        <p className="font-semibold text-sm capitalize mb-2">{cat}</p>
                        <ul className="space-y-1">
                          {items.map((item, i) => (
                            <li key={i} className="text-sm text-muted-foreground flex justify-between">
                              <span>{item.nome}</span>
                              <span className="text-xs font-medium">{item.quantidade_semanal}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </CollapsibleSection>
            ) : isFull && hasContent ? (
              <CollapsibleSection title="Lista de Compras Semanal" icon={ShoppingCart}>
                <p className="text-sm text-muted-foreground text-center py-4">
                  Sua lista de compras será incluída na próxima atualização do protocolo.
                </p>
              </CollapsibleSection>
            ) : null}

            {/* Substitutions */}
            {isFull && substituicoes && substituicoes.length > 0 ? (
              <CollapsibleSection title="Substituições Equivalentes" icon={ArrowLeftRight}>
                <div className="space-y-4">
                  {substituicoes.map((cat, ci) => (
                    <div key={ci}>
                      <p className="font-semibold text-sm mb-2">{cat.categoria}</p>
                      {cat.equivalencias?.map((eq, ei) => (
                        <div key={ei} className="mb-2 pl-3 border-l-2 border-foreground/30">
                          <p className="text-sm font-medium">{eq.original} =</p>
                          <ul className="pl-3">
                            {eq.substituicoes?.map((sub, si) => (
                              <li key={si} className="text-xs text-muted-foreground">• {sub}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </CollapsibleSection>
            ) : isFull && hasContent ? (
              <CollapsibleSection title="Substituições Equivalentes" icon={ArrowLeftRight}>
                <p className="text-sm text-muted-foreground text-center py-4">
                  A tabela de substituições será incluída na próxima atualização do protocolo.
                </p>
              </CollapsibleSection>
            ) : null}

            {/* Tips */}
            {Array.isArray(dicas) && dicas.length > 0 && isFull && (
              <Card className="p-4 border-border/50">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Dica do dia:</strong> {dicas[0]}
                </p>
              </Card>
            )}
          </>
        ) : null}
      </div>
      <UpgradeModal open={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />
    </ClientLayout>
  );
}
