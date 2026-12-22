import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { remoteState, ScreenTitle, SectionTitle } from "@/components/screen";
import { IconTile } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Collapsible } from "@/components/ui/Collapsible";
import { ProgressBar } from "@/components/ui/Progress";
import { analysisView } from "@/lib/analysis-view";
import { analyzeCheckin, ApiError, getCheckinAnalysis } from "@/lib/api.gen";
import { longDate, one } from "@/lib/format";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

/** Which steps of this check-in's 30-day list the person ticked, kept on this phone. */
function useTicked(id: string | undefined) {
  const key = `analise.checklist.v1.${id ?? ""}`;
  const [ticked, setTicked] = useState<string[]>([]);
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(key).then(
      (raw) => {
        if (!alive || !raw) return;
        try {
          const saved: unknown = JSON.parse(raw);
          if (Array.isArray(saved)) setTicked(saved.filter((v): v is string => typeof v === "string"));
        } catch {
          // An unreadable value starts the list unticked.
        }
      },
      () => {},
    );
    return () => {
      alive = false;
    };
  }, [key]);
  const toggle = (line: string) =>
    setTicked((current) => {
      const next = current.includes(line) ? current.filter((v) => v !== line) : [...current, line];
      void AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
      return next;
    });
  return { ticked, toggle };
}

export default function Analise() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const load = useCallback(() => getCheckinAnalysis({ id }), [id]);
  const remote = useRemote(load, Boolean(id));
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const { ticked, toggle } = useTicked(id);
  const data = remote.data;
  const pending = remoteState(remote, "O check-in");
  const view = data ? analysisView(data.sections) : null;
  const doneCount = view ? view.checklist.filter((line) => ticked.includes(line)).length : 0;

  const analyze = async () => {
    if (working) return;
    setWorking(true);
    setProblem(null);
    try {
      remote.set(await analyzeCheckin({ id }));
      success();
    } catch (error) {
      setProblem(error instanceof ApiError && error.status === 403 ? "A leitura das fotos faz parte do acompanhamento completo." : "Não foi possível ler as fotos agora. Tente de novo em alguns minutos.");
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
        ) : view && data && data.sections.length > 0 ? (
          <View>
            <SectionTitle>Leitura das fotos</SectionTitle>
            <View className="gap-stack">
              {view.findings.map((finding) => (
                <Card key={finding.title} className="p-inset">
                  <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">{finding.title}</Text>
                  <Text className="mt-inline font-body text-[17px] leading-[24px] text-foreground">{finding.text}</Text>
                </Card>
              ))}
            </View>

            {view.checklist.length > 0 ? (
              <View>
                <SectionTitle>Próximos 30 dias</SectionTitle>
                <Card className="overflow-hidden">
                  <View className="px-inset pb-stack pt-inset">
                    <View className="mb-stack flex-row items-baseline justify-between">
                      <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">Feitos</Text>
                      <Text className="font-strong text-[15px] leading-[20px] text-foreground">
                        {doneCount} de {view.checklist.length}
                      </Text>
                    </View>
                    <ProgressBar value={doneCount / view.checklist.length} label={`${doneCount} de ${view.checklist.length} passos feitos`} />
                  </View>
                  {view.checklist.map((line) => {
                    const checked = ticked.includes(line);
                    return (
                      <Pressable
                        key={line}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked }}
                        aria-checked={checked}
                        accessibilityLabel={line}
                        onPress={() => {
                          tick();
                          toggle(line);
                        }}
                        className="min-h-[56px] flex-row items-center gap-item px-inset py-stack active:bg-foreground/10"
                      >
                        <View className={checked ? "h-[26px] w-[26px] items-center justify-center rounded-full bg-sage" : "h-[26px] w-[26px] rounded-full border-[1.5px] border-foreground/30"}>
                          {checked ? <SymbolView {...symbolProps("checkmark")} size={14} tintColor={colors.sageForeground} /> : null}
                        </View>
                        <Text className={checked ? "flex-1 font-body text-[15px] leading-[21px] text-muted-foreground" : "flex-1 font-body text-[15px] leading-[21px] text-foreground"} style={checked ? { textDecorationLine: "line-through" } : undefined}>
                          {line}
                        </Text>
                      </Pressable>
                    );
                  })}
                </Card>
              </View>
            ) : null}

            <SectionTitle>Leitura completa</SectionTitle>
            <Card className="px-inset py-inline">
              {view.detail.map((section, i) => (
                <View key={section.title}>
                  {i > 0 ? <View className="h-hairline bg-foreground/10" /> : null}
                  <Collapsible label={section.title}>
                    {section.lines.map((line) => (
                      <Text key={line} className="mb-stack font-body text-[15px] leading-[22px] text-foreground">
                        {line}
                      </Text>
                    ))}
                  </Collapsible>
                </View>
              ))}
            </Card>
            <Text className="mt-inset font-body text-[13px] leading-[18px] text-muted-foreground">Leitura automática das fotos. Não substitui avaliação profissional.</Text>
          </View>
        ) : working ? (
          <View accessibilityLiveRegion="polite">
            <SectionTitle>Lendo as suas fotos</SectionTitle>
            <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">Cerca de um minuto. O resultado fica salvo neste check-in.</Text>
            <View className="mt-inset gap-stack">
              <View className="h-[84px] rounded-card bg-card" />
              <View className="h-[84px] rounded-card bg-card" />
              <View className="h-[84px] rounded-card bg-card" />
            </View>
          </View>
        ) : (
          <Card className="mt-group p-margin">
            <View className="flex-row items-center gap-item">
              <IconTile sf="camera.fill" android="photo_camera" />
              <View className="flex-1">
                <Text className="font-strong text-[17px] leading-[22px] text-foreground">{data?.hasPhotos ? "Leitura das fotos" : "Check-in sem fotos"}</Text>
                <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{data?.hasPhotos ? "Compara este check-in com as suas primeiras fotos." : "Sem fotos, não há o que comparar."}</Text>
              </View>
            </View>
            {problem ? (
              <Text accessibilityLiveRegion="polite" className="mt-item font-body text-[15px] leading-[20px] text-destructive">
                {problem}
              </Text>
            ) : null}
            {data?.hasPhotos ? (
              <Button size="large" className="mt-inset" onPress={() => void analyze()}>
                {problem ? "Tentar de novo" : "Ler as fotos"}
              </Button>
            ) : null}
          </Card>
        )}
      </ScrollView>
    </View>
  );
}
