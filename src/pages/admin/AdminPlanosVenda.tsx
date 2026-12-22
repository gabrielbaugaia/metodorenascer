// Histórico dos planos vendidos pelo Stripe antes de 2026. Somente leitura: nada aqui cria, ativa, edita ou cobra um plano.
// Os planos vigentes ficam em src/lib/consultoriaPlans.ts e a cobrança externa é feita pelo Asaas.
import { useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/hooks/useAuth";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { ClientLayout } from "@/components/layout/ClientLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, Users } from "lucide-react";

interface Plan {
  id: string;
  name: string;
  price: number;
  priceId: string;
  period: string;
  periodMonths: number;
  features: string[];
  popular: boolean;
  active: boolean;
  maxMembers?: number | undefined;
  description: string;
}

export const LEGACY_STRIPE_PLANS: readonly Plan[] = [
  {
    id: "embaixador",
    name: "ELITE Fundador",
    price: 49.90,
    priceId: "price_1ScZqTCuFZvf5xFdZuOBMzpt",
    period: "/mês",
    periodMonths: 1,
    features: [
      "Treino personalizado",
      "Nutrição personalizada", 
      "Mindset",
      "Suporte 24h",
      "Acesso vitalício ao preço"
    ],
    popular: false,
    active: true,
    maxMembers: 25,
    description: "Plano exclusivo para os 25 primeiros clientes fundadores"
  },
  {
    id: "mensal",
    name: "Mensal",
    price: 197.00,
    priceId: "price_1ScZrECuFZvf5xFdfS9W8kvY",
    period: "/mês",
    periodMonths: 1,
    features: [
      "Treino personalizado",
      "Nutrição personalizada",
      "Mindset",
      "Suporte 24h"
    ],
    popular: false,
    active: true,
    description: "Plano mensal com renovação automática"
  },
  {
    id: "trimestral",
    name: "Trimestral",
    price: 497.00,
    priceId: "price_1ScZsTCuFZvf5xFdbW8kJeQF",
    period: "/3 meses",
    periodMonths: 3,
    features: [
      "Treino personalizado",
      "Nutrição personalizada",
      "Mindset",
      "Suporte 24h",
      "Economia de 16%"
    ],
    popular: true,
    active: true,
    description: "Plano trimestral com desconto de 16%"
  },
  {
    id: "semestral",
    name: "Semestral",
    price: 697.00,
    priceId: "price_1ScZtrCuFZvf5xFd8iXDfbEp",
    period: "/6 meses",
    periodMonths: 6,
    features: [
      "Treino personalizado",
      "Nutrição personalizada",
      "Mindset",
      "Suporte 24h",
      "Economia de 41%"
    ],
    popular: false,
    active: true,
    description: "Plano semestral com desconto de 41%"
  },
  {
    id: "anual",
    name: "Anual",
    price: 997.00,
    priceId: "price_1ScZvCCuFZvf5xFdjrs51JQB",
    period: "/ano",
    periodMonths: 12,
    features: [
      "Treino personalizado",
      "Nutrição personalizada",
      "Mindset",
      "Suporte 24h",
      "Economia de 58%"
    ],
    popular: false,
    active: true,
    description: "Plano anual com maior economia"
  },
];

export default function AdminPlanosVenda() {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useAdminCheck();
  const navigate = useNavigate();

  if (authLoading || adminLoading) {
    return (
      <ClientLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-foreground" />
        </div>
      </ClientLayout>
    );
  }

  if (!isAdmin) {
    navigate("/dashboard");
    return null;
  }

  return (
    <ClientLayout>
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Planos antigos (histórico)</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            Planos vendidos pelo Stripe antes dos planos atuais. Esta tela é somente leitura: não ativa, não edita e não cobra nenhum plano, e estes valores não aparecem para o aluno. Os planos vigentes são Start, Evolution e Premium, cobrados pelo Asaas no site e pelas lojas no app.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LEGACY_STRIPE_PLANS.map((plan) => (
            <Card key={plan.id} data-testid="legacy-plan">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex flex-wrap items-center gap-2">
                    {plan.name}
                    {plan.maxMembers && (
                      <Badge variant="outline" className="text-xs">
                        <Users className="h-3 w-3 mr-1" />
                        Max {plan.maxMembers}
                      </Badge>
                    )}
                  </CardTitle>
                  <Badge variant="secondary">Encerrado</Badge>
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <span className="text-3xl font-bold">R$ {plan.price.toFixed(2).replace(".", ",")}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <ul className="space-y-1">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </ClientLayout>
  );
}
