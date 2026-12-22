import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Switch, Text, View } from "react-native";

import { Stepper } from "@/components/native";
import { ScreenTitle, SectionTitle, useTabInsets } from "@/components/screen";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Row, RowGroup } from "@/components/ui/Row";
import { getMe } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { appVersion } from "@/lib/lovable-api";
import { displayName } from "@/lib/names";
import { askNotificationPermission, useNotificationPermission } from "@/lib/os/notifications";
import { setReminder, useReminder } from "@/lib/reminders";
import { openSitePage } from "@/lib/site-links";
import { planSummary } from "@/lib/store/plan-text";
import { signOut, useSession } from "@/lib/supabase-auth";
import { space, useThemeColors } from "@/lib/theme";
import { useHealth } from "@/lib/use-health";
import { useRemote } from "@/lib/use-remote";

const hourText = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
const initials = (name: string) =>
  name
    .split(" ")
    .filter((word) => word.length > 2 || /^[A-ZÀ-Ý]/.test(word))
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

export default function Perfil() {
  const tabInsets = useTabInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { session, loading } = useSession();
  const me = useRemote(getMe, Boolean(session));
  const health = useHealth();
  const reminder = useReminder();
  const permission = useNotificationPermission();
  const [blocked, setBlocked] = useState(false);
  const [linkFailed, setLinkFailed] = useState(false);

  // Termos e Suporte são páginas públicas do site: abrem sem conta e sem plano ativo.
  const openPage = async (page: "termsUrl" | "supportUrl") => {
    setLinkFailed(false);
    try {
      await openSitePage(page);
    } catch {
      setLinkFailed(true);
    }
  };

  const connected = health.status !== "disconnected";
  const watchAvailable = health.availability.kind !== "unavailable";

  const toggleReminder = async (on: boolean) => {
    setBlocked(false);
    if (!on) return setReminder({ ...reminder, enabled: false });
    // The switch is the person asking for reminders, so the system prompt follows it directly.
    const allowed = permission.allowed || (await askNotificationPermission());
    if (!allowed) return setBlocked(true);
    setReminder({ ...reminder, enabled: true });
  };

  // The name is shown with a name's capitals; what is stored is not changed.
  const name = displayName(me.data?.name) || "Aluno";
  const plan = me.data ? planSummary(me.data) : null;
  // react-native-web paints the "on" thumb teal unless told otherwise; the prop does not exist on the phones.
  const webThumb = { activeThumbColor: colors.foreground } as object;

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ ...readable, ...tabInsets, paddingHorizontal: space.margin }}>
      <ScreenTitle title="Perfil" />

      {loading ? (
        <View accessibilityLabel="Carregando" className="mt-margin h-[96px] rounded-card bg-card" />
      ) : session ? (
        <Card className="mt-margin flex-row items-center gap-item p-inset">
          <View className="h-[56px] w-[56px] items-center justify-center rounded-full bg-foreground/[0.07]">
            <Text className="font-strong text-[20px] leading-[26px] text-foreground">{initials(name) || "A"}</Text>
          </View>
          <View className="flex-1">
            <Text className="font-strong text-[20px] leading-[26px] text-foreground">{name}</Text>
            <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{me.data?.email ?? session.user.email ?? ""}</Text>
            {plan ? (
              <View className="mt-stack">
                <StatusBadge state={plan.active ? "done" : "pending"} label={plan.label} />
              </View>
            ) : null}
          </View>
        </Card>
      ) : (
        <Card className="mt-margin p-margin">
          <Text className="font-strong text-[17px] leading-[22px] text-foreground">Entre com a sua conta</Text>
          <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground">Treino, dieta e evolução aparecem depois de entrar.</Text>
          <Button size="large" className="mt-inset" onPress={() => router.push("/entrar")}>
            Entrar
          </Button>
        </Card>
      )}

      {session ? (
        <View>
          <SectionTitle>Acompanhamento</SectionTitle>
          <RowGroup>
            <Row first sf="creditcard.fill" android="credit_card" label="Plano" value={plan?.label ?? null} onPress={() => router.push("/plano")} />
            <Row sf="list.clipboard.fill" android="assignment" label="Anamnese" onPress={() => router.push("/anamnese")} />
            <Row sf="trophy.fill" android="emoji_events" label="Conquistas" onPress={() => router.push("/conquistas")} />
            {me.data?.isAdmin ? <Row sf="person.2.fill" android="group" label="Alunos" onPress={() => router.push("/alunos")} /> : null}
          </RowGroup>
        </View>
      ) : null}

      <SectionTitle>Aparelho</SectionTitle>
      <RowGroup>
        {watchAvailable ? (
          connected ? (
            <Row first sf="applewatch" android="watch" label="Relógio" detail="Conectado" done action="Desconectar" onPress={() => void health.disconnect()} />
          ) : (
            <Row first sf="applewatch" android="watch" label="Relógio" detail="Não conectado" action="Conectar" onPress={() => router.push("/conectar")} />
          )
        ) : (
          <Row first sf="applewatch" android="watch" label="Relógio" detail={health.availability.kind === "unavailable" ? health.availability.reason : null} />
        )}
        <Row
          sf="bell.fill"
          android="notifications"
          label="Lembrete de treino"
          detail={reminder.enabled ? `Todos os dias às ${hourText(reminder.hour)}` : "Um aviso por dia, no horário que você escolher"}
          trailing={
            <Switch
              accessibilityLabel="Lembrete de treino"
              value={reminder.enabled}
              onValueChange={(on) => void toggleReminder(on)}
              thumbColor={colors.foreground}
              trackColor={{ false: colors.border, true: colors.primary }}
              {...webThumb}
            />
          }
        />
        {reminder.enabled ? (
          <View className="px-inset pb-inset pt-stack">
            <Stepper label="Horário" value={reminder.hour} min={5} max={22} format={hourText} onChange={(hour) => setReminder({ ...reminder, hour })} />
          </View>
        ) : null}
        {blocked ? (
          <View className="px-inset pb-inset">
            <Text className="font-body text-[15px] leading-[20px] text-destructive">As notificações estão desligadas para o app.</Text>
            <Button variant="secondary" className="mt-stack" onPress={permission.openSettings}>
              Abrir ajustes
            </Button>
          </View>
        ) : null}
      </RowGroup>

      <SectionTitle>Conta</SectionTitle>
      <RowGroup>
        <Row first sf="hand.raised.fill" android="privacy_tip" label="Privacidade" onPress={() => router.push("/privacidade")} />
        <Row sf="doc.text.fill" android="description" label="Termos de Uso" onPress={() => void openPage("termsUrl")} />
        <Row sf="envelope.fill" android="mail" label="Suporte" value="Por e-mail" onPress={() => void openPage("supportUrl")} />
        {session ? <Row sf="rectangle.portrait.and.arrow.right" android="logout" label="Sair" onPress={() => void signOut()} /> : null}
        {session ? <Row sf="trash.fill" android="delete" label="Excluir conta" destructive onPress={() => router.push("/excluir-conta")} /> : null}
      </RowGroup>
      {linkFailed ? (
        <Text accessibilityLiveRegion="polite" className="mt-stack font-body text-[15px] leading-[20px] text-destructive">
          Não foi possível abrir a página agora. Confira a conexão ou escreva para suporte@gabrielbau.com.br.
        </Text>
      ) : null}

      <Text className="mt-pause font-display text-[20px] leading-[26px] text-foreground" style={{ letterSpacing: -0.3 }}>
        GB Engenharia do Movimento
      </Text>
      <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">Versão {appVersion()}</Text>
    </ScrollView>
  );
}
