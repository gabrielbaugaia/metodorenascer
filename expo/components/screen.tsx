import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { GlassButton } from "@/components/ui/GlassButton";
import type { Remote } from "@/lib/use-remote";
import { accentDeep, space } from "@/lib/theme";

/** Padding for a tab screen's scroll content: the native tab bars inset content themselves, Quick view's floats. */
export function useTabInsets(): { paddingTop: number; paddingBottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") return { paddingTop: space.inset, paddingBottom: space.group };
  return { paddingTop: insets.top + space.inset, paddingBottom: space.group + (Platform.OS === "web" ? clearance : 0) };
}

export function ScreenTitle({ title, detail }: { title: string; detail?: string | null }) {
  return (
    <View>
      <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px] text-foreground" style={{ letterSpacing: -0.8 }}>
        {title}
      </Text>
      {detail ? <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground">{detail}</Text> : null}
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return <Text className="mb-item mt-group font-strong text-[13px] leading-[18px] text-muted-foreground">{children}</Text>;
}

/** A line between touching rows of one list: text edge to trailing edge, never after the last. */
export function RowLine() {
  return <View className="absolute left-0 right-0 top-0 h-hairline bg-border" />;
}

/** The shape of a list while it loads. */
export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <View accessibilityLabel="Carregando" className="mt-group">
      <View className="h-[44px] w-[55%] rounded-control bg-muted" />
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="mt-inset h-[20px] rounded-control bg-muted" style={{ width: `${88 - i * 9}%` }} />
      ))}
    </View>
  );
}

export function Notice({ title, body, action }: { title: string; body: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View className="mt-group">
      <Text className="font-display text-[22px] leading-[28px] text-foreground">{title}</Text>
      <Text className="mt-stack font-body text-[17px] leading-[24px] text-muted-foreground">{body}</Text>
      {action ? (
        <View className="mt-group">
          <GlassButton label={action.label} prominent fullWidth tint={accentDeep} onPress={action.onPress} />
        </View>
      ) : null}
    </View>
  );
}

/** What a student-only screen shows before sign-in. */
export function SignInNotice({ what }: { what: string }) {
  const router = useRouter();
  return (
    <Notice
      title="Entre com a sua conta de aluno"
      body={`${what} aparece aqui depois que você entrar com o e-mail e a senha da consultoria.`}
      action={{ label: "Entrar", onPress: () => router.push("/entrar") }}
    />
  );
}

/** The states every server-backed screen shares; returns undefined when the data is ready to draw. */
export function remoteState<T>(remote: Remote<T>, what: string): ReactNode | undefined {
  if (remote.status === "ready" && remote.data !== null) return undefined;
  if (remote.status === "loading") return <ListSkeleton />;
  if (remote.status === "signed-out") return <SignInNotice what={what} />;
  if (remote.status === "not-found") {
    return <Notice title={`Não encontramos ${what.toLowerCase()}`} body="Este registro não existe mais nesta conta ou foi substituído por uma versão mais nova. Volte e abra a lista de novo." />;
  }
  if (remote.status === "unavailable") {
    return <Notice title="Indisponível nesta visualização" body="Os dados da sua conta aparecem no app instalado no celular." />;
  }
  return (
    <Notice
      title={`Não foi possível carregar ${what.toLowerCase()}`}
      body="Confira a sua conexão e tente de novo."
      action={{ label: "Tentar de novo", onPress: remote.reload }}
    />
  );
}

export const NO_ACCESS = {
  title: "Seu plano não está ativo",
  body: "Assim que o plano estiver ativo, o conteúdo aparece aqui. Dúvidas sobre acesso ou pagamento: suporte@gabrielbau.com.br.",
};

/** What a student-only screen shows without an active plan, with the way to see the plan's situation. */
export function NoAccessNotice() {
  const router = useRouter();
  return <Notice {...NO_ACCESS} action={{ label: "Ver meu plano", onPress: () => router.push("/plano") }} />;
}
