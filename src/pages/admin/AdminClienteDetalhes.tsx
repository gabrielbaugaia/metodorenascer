import type { TablesUpdate } from "@/integrations/supabase/types";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "@/lib/router-compat";
import { useAuth } from "@/hooks/useAuth";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { supabase } from "@/integrations/supabase/client";
import { ClientLayout } from "@/components/layout/ClientLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  ArrowLeft,
  Loader2,
  Save,
  User,
  FileText,
  Camera,
  Sparkles,
  CreditCard,
  KeyRound,
  Download,
  Unlock,
  Trash2,
  AlertTriangle,
  Mail,
  RefreshCw,
  Link,
  FileDown,
} from "lucide-react";
import { generateAnamnesePdf } from "@/lib/generateAnamnesePdf";
import { generateSisReportPdf } from "@/lib/generateSisReportPdf";
import type { SisAlert } from "@/lib/sisScoreCalc";
import { generateBlankAnamnesePdf } from "@/lib/generateBlankAnamnesePdf";
import { AdminEvolutionSection } from "@/components/admin/AdminEvolutionSection";
import { AdminAccessControlSection } from "@/components/admin/AdminAccessControlSection";
import { AdminGabrielBauSection } from "@/components/admin/AdminGabrielBauSection";
import { BodyAssessmentImport } from "@/components/admin/BodyAssessmentImport";
import { ClientDocumentsSection } from "@/components/admin/ClientDocumentsSection";
import { MindsetInsightsPanel } from "@/components/mindset/MindsetInsightsPanel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { format, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { createBodyPhotosSignedUrl } from "@/lib/bodyPhotos";
import { PUBLIC_APP_URL } from "@/lib/appConfig";

interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  weight: number | null;
  height: number | null;
  age: number | null;
  sexo: string | null;
  goals: string | null;
  injuries: string | null;
  availability: string | null;
  nivel_experiencia: string | null;
  restricoes_medicas: string | null;
  objetivos_detalhados: any;
  medidas: any;
  telefone: string | null;
  whatsapp: string | null;
  objetivo_principal: string | null;
  ja_treinou_antes: boolean | null;
  local_treino: string | null;
  dias_disponiveis: string | null;
  nivel_condicionamento: string | null;
  pratica_aerobica: boolean | null;
  escada_sem_cansar: string | null;
  condicoes_saude: string | null;
  toma_medicamentos: boolean | null;
  refeicoes_por_dia: string | null;
  bebe_agua_frequente: boolean | null;
  restricoes_alimentares: string | null;
  qualidade_sono: string | null;
  nivel_estresse: string | null;
  consome_alcool: string | null;
  fuma: string | null;
  foto_frente_url: string | null;
  foto_lado_url: string | null;
  foto_costas_url: string | null;
  observacoes_adicionais: string | null;
  client_status: "active" | "paused" | "blocked" | "canceled" | null;
  created_at: string | null;
  data_nascimento: string | null;
  horario_treino: string | null;
  horario_acorda: string | null;
  horario_dorme: string | null;
}

interface Subscription {
  id: string;
  status: string;
  plan_type: string;
  current_period_start: string | null;
  current_period_end: string | null;
  access_blocked: boolean | null;
  blocked_reason: string | null;
}

const PLAN_OPTIONS = [
  { value: "gratuito", label: "Gratuito - Cortesia", days: 30 },
  { value: "elite_fundador", label: "Elite Fundador - R$49,90/mês", days: 30 },
  { value: "mensal", label: "Mensal - R$197/mês", days: 30 },
  { value: "trimestral", label: "Trimestral - R$497", days: 90 },
  { value: "semestral", label: "Semestral - R$697", days: 180 },
  { value: "anual", label: "Anual - R$997", days: 365 },
];

export default function AdminClienteDetalhes() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useAdminCheck();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingProtocol, setGeneratingProtocol] = useState<string | null>(null);
  const [assigningPlan, setAssigningPlan] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [resettingPassword, setResettingPassword] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [unblocking, setUnblocking] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [signedBodyPhotos, setSignedBodyPhotos] = useState<{ frente: string | null; lado: string | null; costas: string | null }>(
    {
      frente: null,
      lado: null,
      costas: null,
    }
  );
  const [updateEmailOpen, setUpdateEmailOpen] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [updatingEmail, setUpdatingEmail] = useState(false);
  const [syncingStripe, setSyncingStripe] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState<string | null>(null);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [backfillingSis, setBackfillingSis] = useState(false);
  const [generatingSisPdf, setGeneratingSisPdf] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    } else if (!adminLoading && !isAdmin) {
      navigate("/dashboard");
    }
  }, [user, isAdmin, authLoading, adminLoading, navigate]);

  useEffect(() => {
    if (isAdmin && id) {
      fetchProfile();
      fetchSubscription();
    }
  }, [isAdmin, id]);

  useEffect(() => {
    let cancelled = false;

    const signOrNull = async (value: string | null) => {
      if (!value) return null;
      try {
        return await createBodyPhotosSignedUrl(value);
      } catch (e) {
        console.warn("Não foi possível gerar URL assinada (admin):", e);
        return null;
      }
    };

    const run = async () => {
      if (!profile) return;
      const [frente, lado, costas] = await Promise.all([
        signOrNull(profile.foto_frente_url),
        signOrNull(profile.foto_lado_url),
        signOrNull(profile.foto_costas_url),
      ]);

      if (!cancelled) {
        setSignedBodyPhotos({ frente, lado, costas });
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [profile?.foto_frente_url, profile?.foto_lado_url, profile?.foto_costas_url]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Erro ao carregar perfil do cliente");
      navigate("/admin/clientes");
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscription = async () => {
    if (!id) return;
    try {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setSubscription(data as unknown as Subscription);
        setSelectedPlan(data.plan_type || "");
      }
    } catch (error) {
      console.error("Error fetching subscription:", error);
    }
  };

  const handleAssignPlan = async () => {
    if (!id || !selectedPlan) {
      toast.error("Selecione um plano");
      return;
    }

    setAssigningPlan(true);
    try {
      const planInfo = PLAN_OPTIONS.find(p => p.value === selectedPlan);
      const now = new Date();
      const periodEnd = addDays(now, planInfo?.days || 30);

      // Check if subscription exists
      if (subscription) {
        // Update existing subscription
        const { error } = await supabase
          .from("subscriptions")
          .update({
            status: "active",
            plan_type: selectedPlan,
            current_period_start: now.toISOString(),
            current_period_end: periodEnd.toISOString(),
          })
          .eq("id", subscription.id);

        if (error) throw error;
      } else {
        // Create new subscription
        const { error } = await supabase
          .from("subscriptions")
          .insert({
            user_id: id,
            status: "active",
            plan_type: selectedPlan,
            current_period_start: now.toISOString(),
            current_period_end: periodEnd.toISOString(),
          });

        if (error) throw error;
      }

      toast.success("Plano atribuído com sucesso!");
      fetchSubscription();
    } catch (error) {
      console.error("Error assigning plan:", error);
      toast.error("Erro ao atribuir plano");
    } finally {
      setAssigningPlan(false);
    }
  };

  const handleUnblockAccess = async () => {
    if (!id || !subscription) {
      toast.error("Nenhuma assinatura encontrada");
      return;
    }

    setUnblocking(true);
    try {
      // Update subscription to unblock
      const { error: subError } = await supabase
        .from("subscriptions")
        .update({
          access_blocked: false,
          blocked_reason: null,
          // Reset expiration to 7 more days
          invitation_expires_at: addDays(new Date(), 7).toISOString(),
        })
        .eq("id", subscription.id);

      if (subError) throw subError;

      // Update profile status to active
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ client_status: "active" })
        .eq("id", id);

      if (profileError) throw profileError;

      toast.success("Acesso desbloqueado com sucesso! O cliente tem mais 7 dias.");
      fetchSubscription();
      fetchProfile();
    } catch (error) {
      console.error("Error unblocking access:", error);
      toast.error("Erro ao desbloquear acesso");
    } finally {
      setUnblocking(false);
    }
  };

  const handleGenerateProtocol = async (tipo: "treino" | "nutricao" | "mindset") => {
    if (!id) return;

    setGeneratingProtocol(tipo);
    try {
      // Fetch profile for context
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .single();

      // Mark existing protocols of this type as inactive
      await supabase
        .from("protocolos")
        .update({ ativo: false })
        .eq("user_id", id)
        .eq("tipo", tipo);

      const { error } = await supabase.functions.invoke("generate-protocol", {
        body: {
          tipo,
          userId: id,
          userContext: profileData,
          planType: subscription?.plan_type || "mensal",
        },
      });

      if (error) throw error;

      const tipoLabel = tipo === "treino" ? "treino" : tipo === "nutricao" ? "nutrição" : "mindset";
      toast.success(`Protocolo de ${tipoLabel} gerado com sucesso!`);
    } catch (error: any) {
      console.error(`Error generating ${tipo} protocol:`, error);
      toast.error(error.message || `Erro ao gerar protocolo de ${tipo}`);
    } finally {
      setGeneratingProtocol(null);
    }
  };

  const handleGenerateAllProtocols = async () => {
    if (!id) return;

    setGeneratingProtocol("all");
    try {
      const types: Array<"treino" | "nutricao" | "mindset"> = ["treino", "nutricao", "mindset"];
      
      for (const tipo of types) {
        await handleGenerateProtocolSilent(tipo);
      }

      toast.success("Todos os protocolos gerados com sucesso!");
    } catch (error: any) {
      console.error("Error generating protocols:", error);
      toast.error(error.message || "Erro ao gerar protocolos");
    } finally {
      setGeneratingProtocol(null);
    }
  };

  const handleGenerateProtocolSilent = async (tipo: "treino" | "nutricao" | "mindset") => {
    // Fetch profile for context
    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .single();

    // Mark existing protocols of this type as inactive
    await supabase
      .from("protocolos")
      .update({ ativo: false })
      .eq("user_id", id)
      .eq("tipo", tipo);

    const { error } = await supabase.functions.invoke("generate-protocol", {
      body: {
        tipo,
        userId: id,
        userContext: profileData,
        planType: subscription?.plan_type || "mensal",
      },
    });

    if (error) throw error;
  };

  const handleResetPassword = async () => {
    if (!id || newPassword.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres");
      return;
    }

    setResettingPassword(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-reset-password", {
        body: { userId: id, newPassword },
      });

      if (error) throw error;

      toast.success("Senha redefinida com sucesso!");
      setResetPasswordOpen(false);
      setNewPassword("");
    } catch (error: any) {
      console.error("Error resetting password:", error);
      toast.error(error.message || "Erro ao redefinir senha");
    } finally {
      setResettingPassword(false);
    }
  };

  const handleUpdateEmail = async () => {
    if (!id || !newEmail) {
      toast.error("Digite o novo email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      toast.error("Formato de email inválido");
      return;
    }

    setUpdatingEmail(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-update-email", {
        body: { userId: id, newEmail },
      });

      if (error) throw error;

      toast.success("Email atualizado com sucesso!");
      setUpdateEmailOpen(false);
      setNewEmail("");
      
      if (profile) {
        setProfile({ ...profile, email: newEmail });
      }
    } catch (error: any) {
      console.error("Error updating email:", error);
      toast.error(error.message || "Erro ao atualizar email");
    } finally {
      setUpdatingEmail(false);
    }
  };

  const handleSyncStripe = async () => {
    if (!id) return;

    setSyncingStripe(true);
    try {
      const { data, error } = await supabase.functions.invoke("sync-stripe-subscription", {
        body: { user_id: id },
      });

      if (error) throw error;

      if (data?.success) {
        toast.success(data.message || "Assinatura sincronizada com sucesso!");
        fetchSubscription();
      } else {
        toast.error(data?.message || "Não foi possível sincronizar a assinatura");
      }
    } catch (error: any) {
      console.error("Error syncing Stripe:", error);
      toast.error(error.message || "Erro ao sincronizar com Stripe");
    } finally {
      setSyncingStripe(false);
    }
  };

  const handleDownloadAnamnesePdf = async () => {
    if (!profile) return;
    
    setGeneratingPdf(true);
    try {
      await generateAnamnesePdf(profile, signedBodyPhotos);
      toast.success("PDF da anamnese gerado com sucesso!");
    } catch (error) {
      console.error("Error generating anamnese PDF:", error);
      toast.error("Erro ao gerar PDF da anamnese");
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleSendAnamneseLink = async () => {
    if (!id || !profile) return;

    setGeneratingLink(true);
    try {
      // Generate random 32-char token
      const array = new Uint8Array(16);
      crypto.getRandomValues(array);
      const token = Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      const { error } = await supabase
        .from("anamnese_tokens" as any)
        .insert({
          user_id: id,
          token,
          expires_at: expiresAt.toISOString(),
          created_by: user!.id,
        } as any);

      if (error) throw error;

      const baseUrl = PUBLIC_APP_URL;
      const link = `${baseUrl}/anamnese-externa/${token}`;

      await navigator.clipboard.writeText(link);
      toast.success("Link copiado para a área de transferência!", {
        description: `Válido por 7 dias. Envie para ${profile.full_name}.`,
      });
    } catch (error: any) {
      console.error("Error generating anamnese link:", error);
      toast.error("Erro ao gerar link da anamnese");
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleDownloadBlankAnamnese = () => {
    generateBlankAnamnesePdf(profile?.full_name);
  };

  const handleSave = async () => {
    if (!profile || !id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: profile.full_name,
          weight: profile.weight,
          height: profile.height,
          age: profile.age,
          sexo: profile.sexo,
          goals: profile.goals,
          injuries: profile.injuries,
          availability: profile.availability,
          nivel_experiencia: profile.nivel_experiencia,
          restricoes_medicas: profile.restricoes_medicas,
          telefone: profile.telefone,
          whatsapp: profile.whatsapp,
          objetivo_principal: profile.objetivo_principal,
          ja_treinou_antes: profile.ja_treinou_antes,
          local_treino: profile.local_treino,
          dias_disponiveis: profile.dias_disponiveis,
          nivel_condicionamento: profile.nivel_condicionamento,
          pratica_aerobica: profile.pratica_aerobica,
          escada_sem_cansar: profile.escada_sem_cansar,
          condicoes_saude: profile.condicoes_saude,
          toma_medicamentos: profile.toma_medicamentos,
          refeicoes_por_dia: profile.refeicoes_por_dia,
          bebe_agua_frequente: profile.bebe_agua_frequente,
          restricoes_alimentares: profile.restricoes_alimentares,
          qualidade_sono: profile.qualidade_sono,
          nivel_estresse: profile.nivel_estresse,
          consome_alcool: profile.consome_alcool,
          fuma: profile.fuma,
          observacoes_adicionais: profile.observacoes_adicionais,
          client_status: profile.client_status,
          horario_treino: profile.horario_treino,
          horario_acorda: profile.horario_acorda,
          horario_dorme: profile.horario_dorme,
        })
        .eq("id", id);

      if (error) throw error;
      toast.success("Perfil atualizado com sucesso!");
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Erro ao salvar perfil");
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: keyof Profile, value: any) => {
    if (!profile) return;
    setProfile({ ...profile, [field]: value });
  };

  const handleDeleteClient = async () => {
    if (!profile?.email) {
      toast.error("Email do cliente não encontrado");
      return;
    }

    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-delete-user", {
        body: { email: profile.email },
      });

      if (error) throw error;

      toast.success(`Cliente ${profile.full_name} excluído com sucesso!`);
      setDeleteDialogOpen(false);
      navigate("/admin/clientes");
    } catch (error: any) {
      console.error("Error deleting client:", error);
      toast.error(error.message || "Erro ao excluir cliente");
    } finally {
      setDeleting(false);
    }
  };

  if (authLoading || adminLoading || loading) {
    return (
      <ClientLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-foreground" />
        </div>
      </ClientLayout>
    );
  }

  if (!isAdmin || !profile) return null;

  return (
    <ClientLayout>
      <div className="space-y-6 max-w-full overflow-hidden">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Button variant="ghost" size="icon" onClick={() => navigate("/admin/clientes")} className="shrink-0">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold truncate">{profile.full_name}</h1>
                <p className="text-muted-foreground text-sm truncate">{profile.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => navigate(`/admin/planos?userId=${id}`)}>
                <FileText className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Ver Protocolos</span>
              </Button>
              <Button variant="default" size="sm" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin sm:mr-2" /> : <Save className="h-4 w-4 sm:mr-2" />}
                <span className="hidden sm:inline">Salvar</span>
              </Button>
            </div>
          </div>

          {/* Actions Card */}
          <Card className="border-foreground/30 bg-foreground/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-foreground" />
                Ações Rápidas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Assign Plan */}
              <div className="space-y-3">
                <Label className="block">Atribuir Plano</Label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                    <SelectTrigger className="w-full sm:flex-1">
                      <SelectValue placeholder="Selecione um plano" />
                    </SelectTrigger>
                    <SelectContent>
                      {PLAN_OPTIONS.map((plan) => (
                        <SelectItem key={plan.value} value={plan.value}>
                          {plan.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button onClick={handleAssignPlan} disabled={assigningPlan || !selectedPlan} className="w-full sm:w-auto">
                    {assigningPlan ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4 mr-2" />
                    )}
                    Atribuir
                  </Button>
                </div>
                {subscription && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={subscription.status === "active" ? "default" : "secondary"}>
                      {subscription.status === "active" ? "Ativo" : subscription.status}
                    </Badge>
                    {subscription.access_blocked && (
                      <Badge variant="destructive">Bloqueado</Badge>
                    )}
                    <span className="text-sm text-muted-foreground">
                      {subscription.plan_type}
                      {subscription.current_period_end && (
                        <> - Até {format(new Date(subscription.current_period_end), "dd/MM/yyyy", { locale: ptBR })}</>
                      )}
                    </span>
                  </div>
                )}

                {/* Unblock Access Button */}
                {subscription?.access_blocked && (
                  <div className="pt-2 border-t border-destructive/20">
                    <div className="flex items-center gap-3 p-3 bg-destructive/10 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-destructive">Acesso Bloqueado</p>
                        <p className="text-xs text-muted-foreground">
                          {subscription.blocked_reason || "Acesso expirado por inatividade"}
                        </p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleUnblockAccess}
                        disabled={unblocking}
                        className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      >
                        {unblocking ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Unlock className="h-4 w-4 mr-2" />
                            Desbloquear
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {/* Sync Stripe Button */}
                <div className="pt-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleSyncStripe}
                    disabled={syncingStripe}
                    className="w-full"
                  >
                    {syncingStripe ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <RefreshCw className="h-4 w-4 mr-2" />
                    )}
                    <span className="text-xs sm:text-sm">Sincronizar Stripe</span>
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">
                    Atualiza o status da assinatura diretamente do Stripe
                  </p>
                </div>
              </div>

              {/* Generate Protocols */}
              <div className="space-y-3">
                <Label className="block">Gerar Protocolos</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => handleGenerateProtocol("treino")} 
                    disabled={generatingProtocol !== null}
                    size="sm"
                    className="w-full"
                  >
                    {generatingProtocol === "treino" ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-2" />
                    )}
                    Treino
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => handleGenerateProtocol("nutricao")} 
                    disabled={generatingProtocol !== null}
                    size="sm"
                    className="w-full"
                  >
                    {generatingProtocol === "nutricao" ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-2" />
                    )}
                    Nutrição
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => handleGenerateProtocol("mindset")} 
                    disabled={generatingProtocol !== null}
                    size="sm"
                    className="w-full"
                  >
                    {generatingProtocol === "mindset" ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-2" />
                    )}
                    Mindset
                  </Button>
                </div>
                <Button 
                  variant="default" 
                  onClick={handleGenerateAllProtocols} 
                  disabled={generatingProtocol !== null}
                  className="w-full"
                  size="sm"
                >
                  {generatingProtocol === "all" ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  <span className="text-xs sm:text-sm">Gerar Todos (Treino + Nutrição + Mindset)</span>
                </Button>
                <p className="text-xs text-muted-foreground">
                  Gera protocolos baseados na anamnese do cliente
                </p>
              </div>

              {/* SIS Actions */}
              <div className="space-y-3">
                <Label className="block">Shape Intelligence System™</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled={backfillingSis}
                    onClick={async () => {
                      if (!id) return;
                      setBackfillingSis(true);
                      try {
                        const { error } = await supabase.functions.invoke("compute-sis-score", {
                          body: { backfill: true, target_user_id: id },
                        });
                        if (error) throw error;
                        toast.success("Histórico SIS importado com sucesso!");
                      } catch (e: any) {
                        console.error("Backfill SIS error:", e);
                        toast.error("Erro ao importar histórico SIS");
                      } finally {
                        setBackfillingSis(false);
                      }
                    }}
                  >
                    {backfillingSis ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                    <span className="text-xs sm:text-sm">Importar Histórico SIS</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled={generatingSisPdf}
                    onClick={async () => {
                      if (!id || !profile) return;
                      setGeneratingSisPdf(true);
                      try {
                        const d30ago = new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0];
                        const today = new Date().toISOString().split("T")[0];
                        const { data: scores } = await supabase
                          .from("sis_scores_daily")
                          .select("date, shape_intelligence_score, mechanical_score, recovery_score, structural_score, body_comp_score, cognitive_score, consistency_score, classification, alerts")
                          .eq("user_id", id)
                          .gte("date", d30ago)
                          .lte("date", today)
                          .order("date", { ascending: true });

                        const scoresList = (scores ?? []).map(s => ({
                          date: s.date,
                          mechanical_score: s.mechanical_score ? Number(s.mechanical_score) : null,
                          recovery_score: s.recovery_score ? Number(s.recovery_score) : null,
                          structural_score: s.structural_score ? Number(s.structural_score) : null,
                          body_comp_score: s.body_comp_score ? Number(s.body_comp_score) : null,
                          cognitive_score: s.cognitive_score ? Number(s.cognitive_score) : null,
                          consistency_score: s.consistency_score ? Number(s.consistency_score) : null,
                          shape_intelligence_score: s.shape_intelligence_score ? Number(s.shape_intelligence_score) : null,
                          classification: s.classification ?? null,
                          alerts: (s.alerts as unknown as SisAlert[] | undefined) ?? [],
                        }));

                        const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
                        const vals = scoresList.filter(s => s.shape_intelligence_score != null).map(s => s.shape_intelligence_score!);
                        const avg7 = avg(vals.slice(-7));
                        const avg30 = avg(vals);
                        const avg14 = avg(vals.slice(-14));

                        const { data: streakData } = await supabase
                          .from("sis_streaks")
                          .select("current_streak, best_streak")
                          .eq("user_id", id)
                          .single();

                        generateSisReportPdf({
                          userName: profile.full_name,
                          scores30d: scoresList,
                          avg7: Math.round(avg7 * 10) / 10,
                          avg14: Math.round(avg14 * 10) / 10,
                          avg30: Math.round(avg30 * 10) / 10,
                          delta7vs30: Math.round((avg7 - avg30) * 10) / 10,
                          currentStreak: streakData?.current_streak ?? 0,
                          bestStreak: streakData?.best_streak ?? 0,
                        });
                        toast.success("PDF SIS gerado com sucesso!");
                      } catch (e: any) {
                        console.error("SIS PDF error:", e);
                        toast.error("Erro ao gerar PDF SIS");
                      } finally {
                        setGeneratingSisPdf(false);
                      }
                    }}
                  >
                    {generatingSisPdf ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <FileDown className="h-4 w-4 mr-2" />}
                    <span className="text-xs sm:text-sm">Relatório SIS (PDF)</span>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Importa dados históricos e gera relatório executivo do SIS
                </p>
              </div>

              <div>
                <Label className="mb-2 block">Redefinir Senha</Label>
                <Dialog open={resetPasswordOpen} onOpenChange={setResetPasswordOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full" size="sm">
                      <KeyRound className="h-4 w-4 mr-2" />
                      <span className="text-xs sm:text-sm">Definir Senha Provisória</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Redefinir Senha do Cliente</DialogTitle>
                      <DialogDescription>
                        Defina uma nova senha provisória para {profile.full_name}. 
                        O cliente poderá alterá-la depois no perfil.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">Nova Senha</Label>
                        <Input
                          id="newPassword"
                          type="text"
                          placeholder="Mínimo 6 caracteres"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setResetPasswordOpen(false)}>
                        Cancelar
                      </Button>
                      <Button 
                        variant="default" 
                        onClick={handleResetPassword}
                        disabled={resettingPassword || newPassword.length < 6}
                      >
                        {resettingPassword ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <KeyRound className="h-4 w-4 mr-2" />
                        )}
                        Redefinir Senha
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <p className="text-xs text-muted-foreground mt-1">
                  Cria uma senha provisória para o cliente acessar
                </p>
              </div>

              {/* Update Email */}
              <div>
                <Label className="mb-2 block">Alterar Email</Label>
                <Dialog open={updateEmailOpen} onOpenChange={setUpdateEmailOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full" size="sm">
                      <Mail className="h-4 w-4 mr-2" />
                      <span className="text-xs sm:text-sm">Alterar Email do Cliente</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Alterar Email do Cliente</DialogTitle>
                      <DialogDescription>
                        Email atual: <strong>{profile.email}</strong>
                        <br />
                        Digite o novo email para {profile.full_name}.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="newEmail">Novo Email</Label>
                        <Input
                          id="newEmail"
                          type="email"
                          placeholder="novo@email.com"
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setUpdateEmailOpen(false)}>
                        Cancelar
                      </Button>
                      <Button 
                        variant="default" 
                        onClick={handleUpdateEmail}
                        disabled={updatingEmail || !newEmail}
                      >
                        {updatingEmail ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <Mail className="h-4 w-4 mr-2" />
                        )}
                        Atualizar Email
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <p className="text-xs text-muted-foreground mt-1">
                  Altera o email de login do cliente
                </p>
              </div>

              {/* Download Anamnese PDF */}
              <div>
                <Label className="mb-2 block">Baixar Anamnese</Label>
                <Button 
                  variant="outline" 
                  onClick={handleDownloadAnamnesePdf} 
                  disabled={generatingPdf}
                  className="w-full"
                  size="sm"
                >
                  {generatingPdf ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  <span className="text-xs sm:text-sm">Baixar PDF da Anamnese</span>
                </Button>
                <p className="text-xs text-muted-foreground mt-1">
                  Gera um PDF com todas as informações e fotos do cliente
                </p>
              </div>

              {/* Anamnese Externa */}
              <div className="space-y-2">
                <Label className="mb-2 block">Anamnese Externa</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    onClick={handleSendAnamneseLink}
                    disabled={generatingLink}
                    size="sm"
                    className="w-full"
                  >
                    {generatingLink ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Link className="h-4 w-4 mr-2" />
                    )}
                    <span className="text-xs sm:text-sm">Enviar Link da Anamnese</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleDownloadBlankAnamnese}
                    size="sm"
                    className="w-full"
                  >
                    <FileDown className="h-4 w-4 mr-2" />
                    <span className="text-xs sm:text-sm">Baixar Anamnese em Branco</span>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Envie o link para o cliente preencher online ou baixe o PDF em branco para preenchimento manual
                </p>
              </div>

              {/* Access Control */}
              <AdminAccessControlSection clientId={id!} />

              {/* Delete Client */}
              <div className="pt-4 border-t border-destructive/20">
                <Label className="mb-2 block text-destructive">Zona de Perigo</Label>
                <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="destructive" className="w-full" size="sm">
                      <Trash2 className="h-4 w-4 mr-2" />
                      <span className="text-xs sm:text-sm">Excluir Cliente</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2 text-destructive">
                        <AlertTriangle className="h-5 w-5" />
                        Excluir Cliente
                      </DialogTitle>
                      <DialogDescription>
                        Você tem certeza que deseja excluir <strong>{profile.full_name}</strong>?
                        <br /><br />
                        Esta ação é <strong>irreversível</strong> e irá remover:
                        <ul className="list-disc list-inside mt-2 text-left">
                          <li>Conta de acesso</li>
                          <li>Dados do perfil</li>
                          <li>Histórico de protocolos</li>
                          <li>Registros de check-ins</li>
                          <li>Conversas de suporte</li>
                        </ul>
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                      <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button 
                        variant="destructive" 
                        onClick={handleDeleteClient}
                        disabled={deleting}
                      >
                        {deleting ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <Trash2 className="h-4 w-4 mr-2" />
                        )}
                        Sim, Excluir
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <p className="text-xs text-muted-foreground mt-1">
                  Remove permanentemente o cliente e todos os seus dados
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Fotos Corporais - Upload pelo Admin */}
        <Card className="border-foreground/30 bg-foreground/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Camera className="h-5 w-5 text-foreground" />
              Fotos Corporais
            </CardTitle>
            <CardDescription>
              Envie ou substitua as fotos corporais do cliente (Frente, Lado, Costas)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              {([
                { key: "frente" as const, label: "Frente", field: "foto_frente_url" as const },
                { key: "lado" as const, label: "Lado", field: "foto_lado_url" as const },
                { key: "costas" as const, label: "Costas", field: "foto_costas_url" as const },
              ]).map(({ key, label, field }) => (
                <div key={key} className="space-y-2">
                  <p className="text-xs sm:text-sm font-medium text-center">{label}</p>
                  {profile[field] && signedBodyPhotos[key] ? (
                    <a href={signedBodyPhotos[key]!} target="_blank" rel="noopener noreferrer">
                      <img
                        src={signedBodyPhotos[key]!}
                        alt={`Foto corporal - ${label}`}
                        className="aspect-[3/4] w-full object-cover rounded-lg border border-border hover:opacity-80 transition-opacity"
                        loading="lazy"
                      />
                    </a>
                  ) : profile[field] ? (
                    <div className="aspect-[3/4] rounded-lg border border-border bg-muted flex items-center justify-center">
                      <Loader2 className="h-4 w-4 sm:h-6 sm:w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="aspect-[3/4] rounded-lg border border-dashed border-muted-foreground/30 bg-muted/50 flex items-center justify-center">
                      <Camera className="h-6 w-6 text-muted-foreground/40" />
                    </div>
                  )}
                  <label className="block">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingPhoto !== null}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !id) return;

                        if (file.size > 5 * 1024 * 1024) {
                          toast.error("Imagem muito grande (máx 5MB)");
                          return;
                        }

                        setUploadingPhoto(key);
                        try {
                          const ext = file.name.split(".").pop() || "jpg";
                          const path = `${id}/${key}-${Date.now()}.${ext}`;

                          const { error: uploadErr } = await supabase.storage
                            .from("body-photos")
                            .upload(path, file, { upsert: true });

                          if (uploadErr) throw uploadErr;

                          const { error: updateErr } = await supabase
                            .from("profiles")
                            .update({ [field]: path } as TablesUpdate<"profiles">)
                            .eq("id", id);

                          if (updateErr) throw updateErr;

                          setProfile((prev) => prev ? { ...prev, [field]: path } : prev);

                          const signedUrl = await createBodyPhotosSignedUrl(path);
                          setSignedBodyPhotos((prev) => ({ ...prev, [key]: signedUrl }));

                          toast.success(`Foto ${label} enviada com sucesso!`);
                        } catch (err: any) {
                          console.error(`Erro upload ${key}:`, err);
                          toast.error(err.message || `Erro ao enviar foto ${label}`);
                        } finally {
                          setUploadingPhoto(null);
                          e.target.value = "";
                        }
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs"
                      disabled={uploadingPhoto !== null}
                      asChild
                    >
                      <span className="cursor-pointer">
                        {uploadingPhoto === key ? (
                          <Loader2 className="h-3 w-3 animate-spin mr-1" />
                        ) : (
                          <Camera className="h-3 w-3 mr-1" />
                        )}
                        {profile[field] ? "Substituir" : "Enviar"}
                      </span>
                    </Button>
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Avaliação Corporal Externa */}
        <BodyAssessmentImport 
          clientId={id!} 
          onAssessmentImported={() => fetchProfile()} 
        />

        {id && <ClientDocumentsSection userId={id} onProfileUpdated={fetchProfile} />}

        {/* Evolução do Cliente */}
        <AdminEvolutionSection
          clientId={id!}
          clientName={profile.full_name}
          initialWeight={profile.weight}
          planType={subscription?.plan_type || null}
          initialPhotoPaths={{
            frente: profile.foto_frente_url,
            lado: profile.foto_lado_url,
            costas: profile.foto_costas_url,
          }}
        />

        {/* Status & Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="h-5 w-5 text-foreground" />
              Informações Básicas
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <Label>Nome Completo</Label>
              <Input 
                value={profile.full_name || ""} 
                onChange={(e) => updateField("full_name", e.target.value)} 
              />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={profile.client_status || "active"} onValueChange={(v) => updateField("client_status", v as "active" | "paused" | "blocked" | "canceled")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="paused">Pausado</SelectItem>
                  <SelectItem value="blocked">Bloqueado</SelectItem>
                  <SelectItem value="canceled">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>WhatsApp</Label>
              <Input 
                value={profile.whatsapp || profile.telefone || ""} 
                onChange={(e) => updateField("whatsapp", e.target.value)} 
              />
            </div>
            <div>
              <Label>Peso (kg)</Label>
              <Input 
                type="number" 
                value={profile.weight || ""} 
                onChange={(e) => updateField("weight", parseFloat(e.target.value) || null)} 
              />
            </div>
            <div>
              <Label>Altura (cm)</Label>
              <Input 
                type="number" 
                value={profile.height || ""} 
                onChange={(e) => updateField("height", parseFloat(e.target.value) || null)} 
              />
            </div>
            <div>
              <Label>Idade</Label>
              <Input 
                type="number" 
                value={profile.age || ""} 
                onChange={(e) => updateField("age", parseInt(e.target.value) || null)} 
              />
            </div>
            <div>
              <Label>Sexo</Label>
              <Select value={profile.sexo || ""} onValueChange={(v) => updateField("sexo", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="masculino">Masculino</SelectItem>
                  <SelectItem value="feminino">Feminino</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Cadastrado em</Label>
              <Input 
                value={profile.created_at ? format(new Date(profile.created_at), "dd/MM/yyyy", { locale: ptBR }) : "—"} 
                disabled 
              />
            </div>
          </CardContent>
        </Card>

        {/* Objetivo & Treino */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Objetivo e Treino</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <Label>Objetivo Principal</Label>
              <Select value={profile.objetivo_principal || profile.goals || ""} onValueChange={(v) => updateField("objetivo_principal", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Emagrecimento">Emagrecimento</SelectItem>
                  <SelectItem value="Ganho de massa">Ganho de massa</SelectItem>
                  <SelectItem value="Definição">Definição</SelectItem>
                  <SelectItem value="Saúde geral">Saúde geral</SelectItem>
                  <SelectItem value="Condicionamento">Condicionamento</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Local de Treino</Label>
              <Select value={profile.local_treino || ""} onValueChange={(v) => updateField("local_treino", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="casa">Casa</SelectItem>
                  <SelectItem value="academia">Academia</SelectItem>
                  <SelectItem value="ar_livre">Ar livre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Dias Disponíveis</Label>
              <Input 
                value={profile.dias_disponiveis || profile.availability || ""} 
                onChange={(e) => updateField("dias_disponiveis", e.target.value)} 
              />
            </div>
            <div>
              <Label>Já treinou antes?</Label>
              <div className="flex items-center gap-2 mt-2">
                <Switch 
                  checked={profile.ja_treinou_antes || false} 
                  onCheckedChange={(v) => updateField("ja_treinou_antes", v)} 
                />
                <span className="text-sm">{profile.ja_treinou_antes ? "Sim" : "Não"}</span>
              </div>
            </div>
            <div>
              <Label>Nível de Experiência</Label>
              <Select value={profile.nivel_experiencia || profile.nivel_condicionamento || ""} onValueChange={(v) => updateField("nivel_experiencia", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="iniciante">Iniciante</SelectItem>
                  <SelectItem value="intermediario">Intermediário</SelectItem>
                  <SelectItem value="avancado">Avançado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Pratica aeróbico?</Label>
              <div className="flex items-center gap-2 mt-2">
                <Switch 
                  checked={profile.pratica_aerobica || false} 
                  onCheckedChange={(v) => updateField("pratica_aerobica", v)} 
                />
                <span className="text-sm">{profile.pratica_aerobica ? "Sim" : "Não"}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rotina */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Rotina</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <Label>Horário de Treino</Label>
              <Input 
                type="time"
                value={profile.horario_treino || ""} 
                onChange={(e) => updateField("horario_treino", e.target.value)} 
              />
            </div>
            <div>
              <Label>Horário que Acorda</Label>
              <Input 
                type="time"
                value={profile.horario_acorda || ""} 
                onChange={(e) => updateField("horario_acorda", e.target.value)} 
              />
            </div>
            <div>
              <Label>Horário que Dorme</Label>
              <Input 
                type="time"
                value={profile.horario_dorme || ""} 
                onChange={(e) => updateField("horario_dorme", e.target.value)} 
              />
            </div>
          </CardContent>
        </Card>

        {/* Saúde */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Saúde</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <Label>Condições de Saúde</Label>
              <Textarea 
                value={profile.condicoes_saude || ""} 
                onChange={(e) => updateField("condicoes_saude", e.target.value)}
                placeholder="Ex: Diabetes, hipertensão..."
              />
            </div>
            <div>
              <Label>Lesões / Restrições Médicas</Label>
              <Textarea 
                value={profile.injuries || profile.restricoes_medicas || ""} 
                onChange={(e) => updateField("injuries", e.target.value)}
                placeholder="Ex: Dor no joelho, hérnia de disco..."
              />
            </div>
            <div>
              <Label>Toma medicamentos?</Label>
              <div className="flex items-center gap-2 mt-2">
                <Switch 
                  checked={profile.toma_medicamentos || false} 
                  onCheckedChange={(v) => updateField("toma_medicamentos", v)} 
                />
                <span className="text-sm">{profile.toma_medicamentos ? "Sim" : "Não"}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alimentação */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Alimentação</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <Label>Refeições por dia</Label>
              <Select value={profile.refeicoes_por_dia || ""} onValueChange={(v) => updateField("refeicoes_por_dia", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-2">1-2</SelectItem>
                  <SelectItem value="3-4">3-4</SelectItem>
                  <SelectItem value="5-6">5-6</SelectItem>
                  <SelectItem value="mais">Mais de 6</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Bebe água frequentemente?</Label>
              <div className="flex items-center gap-2 mt-2">
                <Switch 
                  checked={profile.bebe_agua_frequente || false} 
                  onCheckedChange={(v) => updateField("bebe_agua_frequente", v)} 
                />
                <span className="text-sm">{profile.bebe_agua_frequente ? "Sim" : "Não"}</span>
              </div>
            </div>
            <div className="sm:col-span-2 lg:col-span-1">
              <Label>Restrições Alimentares</Label>
              <Textarea 
                value={profile.restricoes_alimentares || ""} 
                onChange={(e) => updateField("restricoes_alimentares", e.target.value)}
                placeholder="Ex: Vegetariano, intolerância à lactose..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Estilo de Vida */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Estilo de Vida</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <Label>Qualidade do Sono</Label>
              <Select value={profile.qualidade_sono || ""} onValueChange={(v) => updateField("qualidade_sono", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ruim">Ruim</SelectItem>
                  <SelectItem value="regular">Regular</SelectItem>
                  <SelectItem value="boa">Boa</SelectItem>
                  <SelectItem value="excelente">Excelente</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Nível de Estresse</Label>
              <Select value={profile.nivel_estresse || ""} onValueChange={(v) => updateField("nivel_estresse", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="baixo">Baixo</SelectItem>
                  <SelectItem value="moderado">Moderado</SelectItem>
                  <SelectItem value="alto">Alto</SelectItem>
                  <SelectItem value="muito_alto">Muito Alto</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Consome álcool?</Label>
              <Select value={profile.consome_alcool || ""} onValueChange={(v) => updateField("consome_alcool", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nao">Não</SelectItem>
                  <SelectItem value="socialmente">Socialmente</SelectItem>
                  <SelectItem value="frequentemente">Frequentemente</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Fuma?</Label>
              <Select value={profile.fuma || ""} onValueChange={(v) => updateField("fuma", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nao">Não</SelectItem>
                  <SelectItem value="parou">Parou</SelectItem>
                  <SelectItem value="sim">Sim</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Mental Wellness Insights (Admin view) */}
        {id && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Inteligência Mental
              </CardTitle>
              <CardDescription>Índices de saúde mental calculados automaticamente</CardDescription>
            </CardHeader>
            <CardContent>
              <MindsetInsightsPanel userId={id} />
            </CardContent>
          </Card>
        )}

        {/* Gabriel Baú */}
        {id && <AdminGabrielBauSection clientId={id} />}

        {/* Observações */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Observações Adicionais</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea 
              value={profile.observacoes_adicionais || ""} 
              onChange={(e) => updateField("observacoes_adicionais", e.target.value)}
              placeholder="Observações do admin sobre o cliente..."
              rows={4}
            />
          </CardContent>
        </Card>

      </div>
    </ClientLayout>
  );
}
