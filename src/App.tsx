// Force deploy v3 - Error Boundary + Diet Fix
import { lazy, Suspense, useEffect } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { toast } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { AnalyticsProvider } from "@/components/analytics/AnalyticsProvider";
import { SubscriptionGuard } from "@/components/auth/SubscriptionGuard";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AdminGuard } from "@/components/auth/AdminGuard";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ErrorBoundary } from "@/components/ErrorBoundary";

// Critical routes loaded immediately
import LandingPremium from "./pages/LandingPremium";
import LandingGB from "./pages/LandingGB";
import Index from "./pages/Index";
import LandingApp from "./pages/LandingApp";
const Quiz = lazy(() => import("./pages/Quiz"));

// Lazy-loaded routes for better code splitting
const Auth = lazy(() => import("./pages/Auth"));
const Convite = lazy(() => import("./pages/Convite"));
const ConviteLink = lazy(() => import("./pages/ConviteLink"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Anamnese = lazy(() => import("./pages/Anamnese"));
const CheckoutSuccess = lazy(() => import("./pages/CheckoutSuccess"));
const Treino = lazy(() => import("./pages/Treino"));
const Nutricao = lazy(() => import("./pages/Nutricao"));
const Mindset = lazy(() => import("./pages/Mindset"));
const Receitas = lazy(() => import("./pages/Receitas"));
const Evolucao = lazy(() => import("./pages/Evolucao"));
const NotFound = lazy(() => import("./pages/NotFound"));

const Protocolos = lazy(() => import("./pages/Protocolos"));
const Suporte = lazy(() => import("./pages/Suporte"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminClientes = lazy(() => import("./pages/admin/AdminClientes"));
const AdminClienteDetalhes = lazy(() => import("./pages/admin/AdminClienteDetalhes"));
const AdminCriarCliente = lazy(() => import("./pages/admin/AdminCriarCliente"));
const AdminPlanos = lazy(() => import("./pages/admin/AdminPlanos"));
const AdminMotor = lazy(() => import("./pages/admin/AdminMotor"));
const AdminPagamentos = lazy(() => import("./pages/admin/AdminPagamentos"));
const AdminFinanceiro = lazy(() => import("./pages/admin/AdminFinanceiro"));
const CheckoutAsaas = lazy(() => import("./pages/CheckoutAsaas"));
const AdminSuporteChats = lazy(() => import("./pages/admin/AdminSuporteChats"));
const AdminMensagens = lazy(() => import("./pages/admin/AdminMensagens"));
const AdminVideos = lazy(() => import("./pages/admin/AdminVideos"));
const AdminExerciseGifs = lazy(() => import("./pages/admin/AdminExerciseGifs"));
const AdminWhatsApp = lazy(() => import("./pages/admin/AdminWhatsApp"));
const MeuPerfil = lazy(() => import("./pages/MeuPerfil"));
const Indicacoes = lazy(() => import("./pages/Indicacoes"));
const RedefinirSenha = lazy(() => import("./pages/RedefinirSenha"));
const Assinatura = lazy(() => import("./pages/Assinatura"));
const Configuracoes = lazy(() => import("./pages/Configuracoes"));
const AdminPlanosVenda = lazy(() => import("./pages/admin/AdminPlanosVenda"));
const AdminMetricas = lazy(() => import("./pages/admin/AdminMetricas"));
const AdminConvites = lazy(() => import("./pages/admin/AdminConvites"));
const AdminLeads = lazy(() => import("./pages/admin/AdminLeads"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const AdminBlog = lazy(() => import("./pages/admin/AdminBlog"));
const AdminBlogEditor = lazy(() => import("./pages/admin/AdminBlogEditor"));
const AcessoBloqueado = lazy(() => import("./pages/AcessoBloqueado"));
const Oferta = lazy(() => import("./pages/Oferta"));
const AdminCommercialPlans = lazy(() => import("./pages/admin/AdminCommercialPlans"));
const AdminTrialCampaigns = lazy(() => import("./pages/admin/AdminTrialCampaigns"));
const Mqo = lazy(() => import("./pages/Mqo"));
const DadosCorpo = lazy(() => import("./pages/DadosCorpo"));
const AdminConectorMobileDocs = lazy(() => import("./pages/admin/AdminConectorMobileDocs"));
const ConnectLogin = lazy(() => import("./pages/connect/ConnectLogin"));
const ConnectDashboard = lazy(() => import("./pages/connect/ConnectDashboard"));
const ConnectSync = lazy(() => import("./pages/connect/ConnectSync"));
const GabrielBauPage = lazy(() => import("./pages/GabrielBau"));
const NutricaoTracking = lazy(() => import("./pages/NutricaoTracking"));
const Cardio = lazy(() => import("./pages/Cardio"));
const Vo2Max = lazy(() => import("./pages/Vo2Max"));
const AnamneseExterna = lazy(() => import("./pages/AnamneseExterna"));
const LandingV2 = lazy(() => import("./pages/LandingV2"));
const AdminLeadsQuiz = lazy(() => import("./pages/admin/AdminLeadsQuiz"));
const AdminReels = lazy(() => import("./pages/admin/AdminReels"));
const ReelsPage = lazy(() => import("./pages/Reels"));
const MinhasAvaliacoes = lazy(() => import("./pages/MinhasAvaliacoes"));
const AdminAvaliacoes = lazy(() => import("./pages/admin/AdminAvaliacoes"));
const AdminEvolucaoFisica = lazy(() => import("./pages/admin/AdminEvolucaoFisica"));
const AdminAvaliacoesMovimento = lazy(() => import("./pages/admin/AdminAvaliacoesMovimento"));
const AdminAcompanhamentoHormonal = lazy(() => import("./pages/admin/AdminAcompanhamentoHormonal"));
const MinhasAvaliacoesMovimento = lazy(() => import("./pages/MinhasAvaliacoesMovimento"));
const MeuProtocolo90 = lazy(() => import("./pages/MeuProtocolo90"));
const AdminHyrox90 = lazy(() => import("./pages/admin/AdminHyrox90"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <LoadingSpinner size="lg" />
  </div>
);

const App = () => {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const handler = (event: MessageEvent) => {
      if (event?.data?.type === 'SW_UPDATED') {
        toast("Atualização disponível", {
          description: "Uma nova versão do app está pronta.",
          duration: Infinity,
          action: {
            label: "Atualizar agora",
            onClick: () => window.location.reload(),
          },
        });
      }
    };
    navigator.serviceWorker.addEventListener('message', handler);
    return () => navigator.serviceWorker.removeEventListener('message', handler);
  }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
    <AuthProvider>
      <TooltipProvider>
        <ErrorBoundary>
          <Sonner />
          <BrowserRouter>
            <AnalyticsProvider>
            <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* ROTAS PÚBLICAS */}
            <Route path="/" element={<LandingGB />} />
            <Route path="/landing-app" element={<Auth />} />
            <Route path="/quiz" element={<Auth />} />
            <Route path="/landing-classica" element={<Auth />} />
            <Route path="/v2" element={<Auth />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/entrar" element={<Auth />} />
            <Route path="/redefinir-senha" element={<RedefinirSenha />} />
            <Route path="/convite" element={<Convite />} />
            <Route path="/convite/:slug" element={<ConviteLink />} />
            <Route path="/checkout-success" element={<CheckoutSuccess />} />
            <Route path="/checkout" element={<CheckoutAsaas />} />
            <Route path="/acesso-bloqueado" element={<AcessoBloqueado />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/oferta" element={<Oferta />} />
            <Route path="/anamnese-externa/:token" element={<AnamneseExterna />} />

            {/* ROTAS QUE REQUEREM APENAS AUTENTICAÇÃO (mostram planos se sem assinatura) */}
            <Route path="/dashboard" element={<AuthGuard><Dashboard /></AuthGuard>} />
            <Route path="/anamnese" element={<AuthGuard><Anamnese /></AuthGuard>} />
            <Route path="/minhas-avaliacoes" element={<AuthGuard><MinhasAvaliacoes /></AuthGuard>} />
            <Route path="/minhas-avaliacoes-movimento" element={<AuthGuard><MinhasAvaliacoesMovimento /></AuthGuard>} />
            <Route path="/meu-protocolo" element={<AuthGuard><MeuProtocolo90 /></AuthGuard>} />

            {/* ROTAS QUE REQUEREM ASSINATURA ATIVA */}
            <Route path="/treino" element={<SubscriptionGuard><Treino /></SubscriptionGuard>} />
            <Route path="/nutricao" element={<SubscriptionGuard><Nutricao /></SubscriptionGuard>} />
            <Route path="/mindset" element={<SubscriptionGuard><Mindset /></SubscriptionGuard>} />
            <Route path="/evolucao" element={<SubscriptionGuard><Evolucao /></SubscriptionGuard>} />
            <Route path="/receitas" element={<SubscriptionGuard><Receitas /></SubscriptionGuard>} />
            
            <Route path="/protocolos" element={<SubscriptionGuard><Protocolos /></SubscriptionGuard>} />
            <Route path="/suporte" element={<SubscriptionGuard><Suporte /></SubscriptionGuard>} />
            <Route path="/meu-perfil" element={<SubscriptionGuard><MeuPerfil /></SubscriptionGuard>} />
            <Route path="/indicacoes" element={<SubscriptionGuard><Indicacoes /></SubscriptionGuard>} />
            <Route path="/assinatura" element={<SubscriptionGuard><Assinatura /></SubscriptionGuard>} />
            <Route path="/configuracoes" element={<SubscriptionGuard><Configuracoes /></SubscriptionGuard>} />
            <Route path="/dados-corpo" element={<SubscriptionGuard><DadosCorpo /></SubscriptionGuard>} />
            <Route path="/renascer" element={<SubscriptionGuard><GabrielBauPage /></SubscriptionGuard>} />
            <Route path="/nutricao-diario" element={<SubscriptionGuard><NutricaoTracking /></SubscriptionGuard>} />
            <Route path="/cardio" element={<SubscriptionGuard><Cardio /></SubscriptionGuard>} />
            <Route path="/vo2max" element={<SubscriptionGuard><Vo2Max /></SubscriptionGuard>} />
            <Route path="/videos" element={<SubscriptionGuard><ReelsPage /></SubscriptionGuard>} />

            {/* ROTAS ADMIN (protegidas por AdminGuard) */}
            <Route path="/admin" element={<AdminGuard><AdminDashboard /></AdminGuard>} />
            <Route path="/admin/clientes" element={<AdminGuard><AdminClientes /></AdminGuard>} />
            <Route path="/admin/avaliacoes" element={<AdminGuard><AdminAvaliacoes /></AdminGuard>} />
            <Route path="/admin/protocolos-90" element={<AdminGuard><AdminHyrox90 /></AdminGuard>} />
            <Route path="/admin/evolucao-fisica" element={<AdminGuard><AdminEvolucaoFisica /></AdminGuard>} />
            <Route path="/admin/avaliacoes-movimento" element={<AdminGuard><AdminAvaliacoesMovimento /></AdminGuard>} />
            <Route path="/admin/acompanhamento-hormonal" element={<AdminGuard><AdminAcompanhamentoHormonal /></AdminGuard>} />
            <Route path="/admin/clientes/:id" element={<AdminGuard><AdminClienteDetalhes /></AdminGuard>} />
            <Route path="/admin/criar-cliente" element={<AdminGuard><AdminCriarCliente /></AdminGuard>} />
            <Route path="/admin/planos" element={<AdminGuard><AdminPlanos /></AdminGuard>} />
            <Route path="/admin/motor" element={<AdminGuard><AdminMotor /></AdminGuard>} />
            <Route path="/admin/pagamentos" element={<AdminGuard><AdminPagamentos /></AdminGuard>} />
            <Route path="/admin/financeiro" element={<AdminGuard><AdminFinanceiro /></AdminGuard>} />
            <Route path="/admin/suporte" element={<AdminGuard><AdminSuporteChats /></AdminGuard>} />
            <Route path="/admin/suporte-chats" element={<AdminGuard><AdminSuporteChats /></AdminGuard>} />
            <Route path="/admin/mensagens" element={<AdminGuard><AdminMensagens /></AdminGuard>} />
            <Route path="/admin/whatsapp" element={<AdminGuard><AdminWhatsApp /></AdminGuard>} />
            <Route path="/admin/videos" element={<AdminGuard><AdminVideos /></AdminGuard>} />
            <Route path="/admin/gifs" element={<AdminGuard><AdminExerciseGifs /></AdminGuard>} />
            <Route path="/admin/reels" element={<AdminGuard><AdminReels /></AdminGuard>} />
            <Route path="/admin/planos-venda" element={<AdminGuard><AdminPlanosVenda /></AdminGuard>} />
            <Route path="/admin/metricas" element={<AdminGuard><AdminMetricas /></AdminGuard>} />
            <Route path="/admin/convites" element={<AdminGuard><AdminConvites /></AdminGuard>} />
            <Route path="/admin/leads" element={<AdminGuard><AdminLeads /></AdminGuard>} />
            <Route path="/admin/leads-quiz" element={<AdminGuard><AdminLeadsQuiz /></AdminGuard>} />
            <Route path="/admin/blog" element={<AdminGuard><AdminBlog /></AdminGuard>} />
              <Route path="/admin/blog/:id" element={<AdminGuard><AdminBlogEditor /></AdminGuard>} />
              <Route path="/admin/commercial-plans" element={<AdminGuard><AdminCommercialPlans /></AdminGuard>} />
              <Route path="/admin/trial-campaigns" element={<AdminGuard><AdminTrialCampaigns /></AdminGuard>} />
              <Route path="/mqo" element={<AdminGuard><Mqo /></AdminGuard>} />
              <Route path="/admin/docs/conector-mobile" element={<AdminGuard><AdminConectorMobileDocs /></AdminGuard>} />

              {/* ROTAS GABRIEL BAÚ CONNECT (mobile) */}
              <Route path="/connect/login" element={<ConnectLogin />} />
              <Route path="/connect/dashboard" element={<ConnectDashboard />} />
              <Route path="/connect/sync" element={<ConnectSync />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
            </AnalyticsProvider>
          </BrowserRouter>
        </ErrorBoundary>
      </TooltipProvider>
    </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
  );
};

export default App;
