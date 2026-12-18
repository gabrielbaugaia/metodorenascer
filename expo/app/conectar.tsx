import { Stack, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassButton } from "@/components/ui/GlassButton";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
import { useHealth } from "@/lib/use-health";

const READS = ["Passos e distância", "Sono", "Frequência cardíaca em repouso e variabilidade", "Calorias ativas e treinos"];

export default function Conectar() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { availability, connect } = useHealth();
  const [state, setState] = useState<"idle" | "asking" | "refused">("idle");
  const storeName = availability.kind === "health-connect" ? "Health Connect" : "app Saúde";

  const go = async () => {
    if (state === "asking") return;
    setState("asking");
    const ok = await connect();
    if (ok) {
      success();
      router.back();
    } else {
      setState("refused");
    }
  };

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true, title: "", headerBackTitle: "Voltar", headerShadowVisible: false, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.primary }} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.group, paddingBottom: space.group }}>
        <SymbolView {...symbolProps("applewatch", { android: "watch" })} size={56} tintColor={colors.primary} />
        <Text className="mt-group font-display text-[34px] leading-[40px] text-foreground" style={{ letterSpacing: -0.8 }}>
          Seu relógio, no seu acompanhamento
        </Text>
        <Text className="mt-item font-body text-[17px] leading-[24px] text-muted-foreground">
          O app lê do {storeName} o que o seu relógio já registra. Só leitura: nada nos seus dados de saúde é alterado.
        </Text>
        <View className="mt-group">
          {READS.map((line, i) => (
            <View key={line} className="min-h-[44px] flex-row items-center">
              {i > 0 ? <View className="absolute left-0 right-0 top-0 h-hairline bg-border" /> : null}
              <Text className="flex-1 font-body text-[17px] leading-[22px] text-foreground">{line}</Text>
            </View>
          ))}
        </View>
        {state === "refused" ? (
          <Text className="mt-group font-body text-[15px] leading-[20px] text-destructive">
            A leitura não foi liberada. Abra o {storeName}, permita o acesso para Gabriel Baú e toque em Continuar de novo.
          </Text>
        ) : null}
      </ScrollView>
      <View style={{ paddingHorizontal: space.margin, paddingBottom: insets.bottom + space.item }}>
        <View style={readable}>
          {availability.kind === "unavailable" ? (
            <View accessibilityRole="text" className="min-h-[52px] items-center justify-center rounded-control bg-secondary px-inset py-stack">
              <Text className="text-center font-body text-[15px] leading-[20px] text-muted-foreground">{availability.reason}</Text>
            </View>
          ) : (
            <GlassButton label={state === "asking" ? "Abrindo…" : "Continuar"} prominent fullWidth tint={accentDeep} onPress={go} />
          )}
        </View>
      </View>
    </View>
  );
}
