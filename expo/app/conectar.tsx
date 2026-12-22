import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Linking, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { ScreenTitle } from "@/components/screen";
import { IconTile } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Row, RowGroup } from "@/components/ui/Row";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";
import { useHealth } from "@/lib/use-health";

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
      <Stack.Screen options={stackHeader("Voltar", colors)} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: space.group }}>
        <IconTile sf="applewatch" android="watch" size={56} />
        <View className="mt-margin">
          <ScreenTitle title="Conectar relógio" detail={`O app lê do ${storeName} o que o relógio já registra. Só leitura: nada é alterado.`} />
        </View>
        <RowGroup className="mt-margin">
          <Row first sf="figure.walk" android="directions_walk" label="Passos e distância" />
          <Row sf="bed.double.fill" android="bed" label="Sono" />
          <Row sf="heart.fill" android="favorite" label="Frequência em repouso e VFC" />
          <Row sf="flame.fill" android="local_fire_department" label="Calorias ativas e treinos" />
        </RowGroup>
        {state === "refused" ? (
          <View className="mt-margin rounded-control border-hairline border-destructive/40 bg-destructive/10 p-inset">
            <Text accessibilityLiveRegion="polite" className="font-body text-[15px] leading-[21px] text-foreground">
              A leitura não foi liberada. Permita o acesso no {storeName} e toque em Continuar de novo.
            </Text>
            <Button variant="secondary" className="mt-item" onPress={() => void Linking.openSettings().catch(() => {})}>
              Abrir ajustes
            </Button>
          </View>
        ) : null}
      </ScrollView>
      <View style={{ paddingHorizontal: space.margin, paddingBottom: insets.bottom + space.item }}>
        <View style={readable}>
          {availability.kind === "unavailable" ? (
            <View accessibilityRole="text" className="min-h-[54px] items-center justify-center rounded-[16px] border-hairline border-foreground/10 bg-card px-inset py-stack">
              <Text className="text-center font-body text-[15px] leading-[20px] text-muted-foreground">{availability.reason}</Text>
            </View>
          ) : (
            <Button size="large" loading={state === "asking"} onPress={() => void go()}>
              Continuar
            </Button>
          )}
        </View>
      </View>
    </View>
  );
}
