import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";

import { Stepper, Toggle } from "@/components/native";
import { RowLine, ScreenTitle, SectionTitle, useTabInsets } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { getLinks, getMe } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { appVersion } from "@/lib/lovable-api";
import { askNotificationPermission, useNotificationPermission } from "@/lib/os/notifications";
import { setReminder, useReminder } from "@/lib/reminders";
import { signOut, useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
import { useHealth } from "@/lib/use-health";
import { useRemote } from "@/lib/use-remote";

function LinkRow({ label, detail, onPress, first, destructive }: { label: string; detail?: string; onPress: () => void; first?: boolean; destructive?: boolean }) {
  const colors = useThemeColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[52px] flex-row items-center active:opacity-70">
      {first ? null : <RowLine />}
      <Text className={destructive ? "flex-1 font-body text-[17px] leading-[22px] text-destructive" : "flex-1 font-body text-[17px] leading-[22px] text-foreground"}>{label}</Text>
      {detail ? <Text className="mr-stack font-body text-[15px] leading-[20px] text-muted-foreground">{detail}</Text> : null}
      {destructive ? null : <SymbolView {...symbolProps("chevron.right")} size={15} tintColor={colors.mutedForeground} />}
    </Pressable>
  );
}

export default function Perfil() {
  const tabInsets = useTabInsets();
  const router = useRouter();
  const { session, loading } = useSession();
  const me = useRemote(getMe, Boolean(session));
  const health = useHealth();
  const reminder = useReminder();
  const permission = useNotificationPermission();
  const [blocked, setBlocked] = useState(false);
  const [linkFailed, setLinkFailed] = useState(false);

  // Termos e Suporte são páginas públicas do site: abrem sem conta e sem plano ativo.
  const openSitePage = async (page: "termsUrl" | "supportUrl") => {
    setLinkFailed(false);
    try {
      const links = await getLinks();
      // Até o site ser publicado com os novos endereços, a resposta traz só a política: o caminho sai dela.
      const fallback = links.privacyUrl.replace(/\/privacidade$/, page === "termsUrl" ? "/termos" : "/suporte");
      await Linking.openURL(links[page] || fallback);
    } catch {
      setLinkFailed(true);
    }
  };

  const connected = health.status === "connected" || health.status === "reading" || health.status === "failed";
  const watchAvailable = health.availability.kind !== "unavailable";

  const toggleReminder = async (on: boolean) => {
    setBlocked(false);
    if (!on) return setReminder({ ...reminder, enabled: false });
    // The switch is the person asking for reminders, so the system prompt follows it directly.
    const allowed = permission.allowed || (await askNotificationPermission());
    if (!allowed) return setBlocked(true);
    setReminder({ ...reminder, enabled: true });
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ ...readable, ...tabInsets, paddingHorizontal: space.margin }}>
      <ScreenTitle title="Perfil" />

      {loading ? null : session ? (
        <View className="mt-group">
          <Text className="font-display text-[22px] leading-[28px] text-foreground">{me.data?.name || "Aluno"}</Text>
          <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{me.data?.email ?? session.user.email ?? ""}</Text>
          {me.data ? (
            <Text className="mt-stack font-medium text-[15px] leading-[20px] text-primary">
              {me.data.hasAccess ? (me.data.planName ? `Plano ${me.data.planName} ativo` : "Acompanhamento ativo") : "Plano sem acesso ativo"}
            </Text>
          ) : null}
        </View>
      ) : (
        <View className="mt-group">
          <Text className="font-body text-[17px] leading-[24px] text-muted-foreground">
            Entre com a sua conta de aluno para ver treino, dieta e avaliações.
          </Text>
          <View className="mt-inset">
            <GlassButton label="Entrar" prominent fullWidth tint={accentDeep} onPress={() => router.push("/entrar")} />
          </View>
        </View>
      )}

      {session ? (
        <View>
          <SectionTitle>Acompanhamento</SectionTitle>
          <LinkRow first label="Plano" detail={me.data ? (me.data.hasAccess ? "Ativo" : "Sem acesso") : undefined} onPress={() => router.push("/plano")} />
          <LinkRow label="Anamnese" onPress={() => router.push("/anamnese")} />
          <LinkRow label="Conquistas" onPress={() => router.push("/conquistas")} />
          {me.data?.isAdmin ? <LinkRow label="Alunos" detail="Administrador" onPress={() => router.push("/alunos")} /> : null}
        </View>
      ) : null}

      <SectionTitle>Relógio</SectionTitle>
      {watchAvailable ? (
        connected ? (
          <LinkRow first label="Desconectar o relógio" detail="Conectado" onPress={() => void health.disconnect()} />
        ) : (
          <LinkRow first label="Conectar meu relógio" onPress={() => router.push("/conectar")} />
        )
      ) : (
        <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{health.availability.kind === "unavailable" ? health.availability.reason : ""}</Text>
      )}

      <SectionTitle>Lembrete</SectionTitle>
      <Toggle label="Lembrete de treino" detail="Um aviso por dia, no horário escolhido" value={reminder.enabled} onChange={(on) => void toggleReminder(on)} />
      {reminder.enabled ? (
        <View className="mt-item">
          <Stepper label={`Horário: ${String(reminder.hour).padStart(2, "0")}:00`} value={reminder.hour} min={5} max={22} onChange={(hour) => setReminder({ ...reminder, hour })} />
        </View>
      ) : null}
      {blocked ? (
        <Pressable accessibilityRole="button" onPress={permission.openSettings} className="min-h-[44px] justify-center active:opacity-70">
          <Text className="font-body text-[15px] leading-[20px] text-destructive">
            As notificações estão desligadas para o app. Toque para abrir os ajustes do celular.
          </Text>
        </Pressable>
      ) : null}

      <SectionTitle>Conta e privacidade</SectionTitle>
      <LinkRow first label="Privacidade" onPress={() => router.push("/privacidade")} />
      <LinkRow label="Termos de Uso" onPress={() => void openSitePage("termsUrl")} />
      <LinkRow label="Suporte" detail="Por e-mail" onPress={() => void openSitePage("supportUrl")} />
      {session ? <LinkRow label="Sair" onPress={() => void signOut()} /> : null}
      {session ? <LinkRow label="Excluir conta" destructive onPress={() => router.push("/excluir-conta")} /> : null}
      {linkFailed ? (
        <Text className="mt-stack font-body text-[15px] leading-[20px] text-destructive">
          Não foi possível abrir a página agora. Confira a conexão e tente de novo, ou escreva para suporte@gabrielbau.com.br.
        </Text>
      ) : null}

      <Text className="mt-pause font-display text-[22px] leading-[28px] text-foreground" style={{ letterSpacing: -0.4 }}>
        Gabriel Baú
      </Text>
      <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">Consultoria · versão {appVersion()}</Text>
    </ScrollView>
  );
}
