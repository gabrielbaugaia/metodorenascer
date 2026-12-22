import { Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { remoteState, ScreenTitle, SectionTitle } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { analyzeCheckin, ApiError, getCheckinAnalysis } from "@/lib/api.gen";
import { longDate, one } from "@/lib/format";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

export default function Analise() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const load = useCallback(() => getCheckinAnalysis({ id }), [id]);
  const remote = useRemote(load, Boolean(id));
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const data = remote.data;
  const pending = remoteState(remote, "O check-in");

  const analyze = async () => {
    if (working) return;
    setWorking(true);
    setProblem(null);
    try {
      remote.set(await analyzeCheckin({ id }));
      success();
    } catch (error) {
      setProblem(error instanceof ApiError && error.status === 403 ? "A análise das fotos faz parte do acompanhamento completo." : "Não foi possível analisar agora. Tente de novo em alguns minutos.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={stackHeader("Evolução", colors)} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}>
        <ScreenTitle title="Check-in" detail={data ? `${longDate(data.date)}${data.weightKg !== null ? `, ${one(data.weightKg)} kg` : ""}` : null} />
        {pending ? (
          pending
        ) : data && data.sections.length > 0 ? (
          <View>
            {data.sections.map((section) => (
              <View key={section.title}>
                <SectionTitle>{section.title}</SectionTitle>
                {section.lines.map((line) => (
                  <Text key={line} className="mb-stack font-body text-[17px] leading-[24px] text-foreground">{line}</Text>
                ))}
              </View>
            ))}
            <Text className="mt-group font-body text-[13px] leading-[18px] text-muted-foreground">
              Leitura automática das suas fotos, preparada pela Equipe GB. Não substitui avaliação profissional.
            </Text>
          </View>
        ) : working ? (
          <View accessibilityLiveRegion="polite">
            <Text className="mt-group font-display text-[22px] leading-[28px] text-foreground">Comparando as suas fotos</Text>
            <Text className="mt-stack font-body text-[17px] leading-[24px] text-muted-foreground">Leva cerca de um minuto. O resultado fica salvo neste check-in.</Text>
            <View className="mt-group h-[20px] w-[80%] rounded-control bg-muted" />
            <View className="mt-inset h-[20px] w-[60%] rounded-control bg-muted" />
            <View className="mt-inset h-[20px] w-[70%] rounded-control bg-muted" />
          </View>
        ) : (
          <View>
            <Text className="mt-group font-body text-[17px] leading-[24px] text-muted-foreground">
              {data?.hasPhotos ? "Compare as fotos deste check-in com as suas primeiras fotos e veja o que mudou." : "Este check-in não tem fotos para comparar."}
            </Text>
            {problem ? <Text accessibilityLiveRegion="polite" className="mt-inset font-body text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
            {data?.hasPhotos ? (
              <View className="mt-group">
                <GlassButton label="Analisar as fotos" prominent fullWidth tint={accentDeep} onPress={() => void analyze()} />
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
