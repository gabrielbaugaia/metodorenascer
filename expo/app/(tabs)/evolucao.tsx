import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, RefreshControl, SectionList, Text, View } from "react-native";

import { Notice, remoteState, ScreenTitle, SignInNotice, useTabInsets } from "@/components/screen";
import { IconTile, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TrendLine } from "@/components/ui/TrendLine";
import { getEvolution, type GetEvolutionOutput } from "@/lib/api.gen";
import { longDate, one } from "@/lib/format";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { space, tabular, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";
import { changeText, weightChange, weightSeries } from "@/lib/weight-trend";

type Assessment = GetEvolutionOutput["assessments"][number];
type Weight = GetEvolutionOutput["weights"][number];
type Row = { kind: "assessment"; item: Assessment } | { kind: "weight"; item: Weight; previous: Weight | undefined };

const shortDate = (iso: string) => longDate(iso).replace(/ de \d{4}$/, "");

function Figure({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <View className="flex-1">
      <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">{label}</Text>
      <View className="flex-row items-baseline">
        <Text className="font-strong text-[17px] leading-[22px] text-foreground" style={tabular}>
          {value}
        </Text>
        <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">{unit}</Text>
      </View>
    </View>
  );
}

export default function Evolucao() {
  const tabInsets = useTabInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { session, loading } = useSession();
  const evolution = useRemote(getEvolution, Boolean(session));

  const data = evolution.data;
  const pending = session ? remoteState(evolution, "Sua evolução") : undefined;
  const empty = data && data.weights.length === 0 && data.assessments.length === 0 && data.currentWeightKg === null;
  const series = data ? weightSeries(data.weights) : [];
  const change = weightChange(series);
  const firstPoint = series[0];
  const lastPoint = series[series.length - 1];
  const newCheckin = () => router.push({ pathname: "/checkin", params: data && data.currentWeightKg !== null ? { peso: one(data.currentWeightKg) } : {} });

  const sections: { title: string; data: Row[] }[] =
    session && data
      ? [
          { title: "Check-ins", data: data.weights.map((item, i) => ({ kind: "weight" as const, item, previous: data.weights[i + 1] })) },
          { title: "Avaliações físicas", data: data.assessments.map((item) => ({ kind: "assessment" as const, item })) },
        ].filter((section) => section.data.length > 0)
      : [];

  const header = (
    <View>
      <ScreenTitle title="Evolução" />
      {loading ? undefined : !session ? (
        <SignInNotice what="Sua evolução" />
      ) : pending ? (
        pending
      ) : empty ? (
        <Notice title="Sua evolução começa no primeiro check-in" body="Peso e fotos de hoje viram o ponto de partida." action={{ label: "Fazer check-in", onPress: newCheckin }} />
      ) : data ? (
        <View>
          {data.currentWeightKg !== null ? (
            <Card className="mt-margin p-inset">
              <View className="flex-row items-end justify-between">
                <View accessible accessibilityLabel={`Peso atual ${one(data.currentWeightKg)} quilos`}>
                  <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">Peso atual</Text>
                  <View className="flex-row items-baseline">
                    <Text className="font-strong text-[34px] leading-[40px] text-foreground" style={{ ...tabular, letterSpacing: -0.6 }}>
                      {one(data.currentWeightKg)}
                    </Text>
                    <Text className="ml-stack font-body text-[17px] leading-[22px] text-muted-foreground">kg</Text>
                  </View>
                </View>
                {change ? <StatusBadge state="neutral" label={changeText(change.deltaKg)} /> : null}
              </View>
              {series.length > 1 && firstPoint && lastPoint ? (
                <View className="mt-item">
                  <TrendLine series={series} label={`Peso em ${series.length} check-ins, de ${one(firstPoint.weightKg)} a ${one(lastPoint.weightKg)} quilos`} />
                  <View className="flex-row justify-between">
                    <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{shortDate(firstPoint.date)}</Text>
                    <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{shortDate(lastPoint.date)}</Text>
                  </View>
                </View>
              ) : (
                <Text className="mt-item font-body text-[15px] leading-[20px] text-muted-foreground">A tendência aparece a partir do segundo check-in.</Text>
              )}
            </Card>
          ) : null}
          {evolution.status === "ready" ? (
            <Button size="large" className="mt-item" icon="camera.fill" android="photo_camera" onPress={newCheckin}>
              Novo check-in
            </Button>
          ) : null}
        </View>
      ) : undefined}
    </View>
  );

  return (
    <SectionList<Row, { title: string; data: Row[] }>
      className="flex-1 bg-background"
      sections={sections}
      keyExtractor={(row) => `${row.kind}-${row.item.id}`}
      ListHeaderComponent={header}
      stickySectionHeadersEnabled={false}
      ItemSeparatorComponent={() => <View className="h-stack" />}
      refreshControl={session ? <RefreshControl refreshing={false} onRefresh={evolution.reload} tintColor={colors.primary} /> : undefined}
      contentContainerStyle={{ ...readable, ...tabInsets, paddingHorizontal: space.margin }}
      renderSectionHeader={({ section }) => (
        <Text accessibilityRole="header" className="mb-item mt-group font-strong text-[17px] leading-[22px] text-foreground">
          {section.title}
        </Text>
      )}
      renderItem={({ item: row }) => {
        if (row.kind === "assessment") {
          const { item } = row;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Avaliação física de ${longDate(item.date)}`}
              onPress={() => {
                tick();
                router.push({ pathname: "/avaliacao/[id]", params: { id: item.id } });
              }}
              className="active:opacity-80"
            >
              <Card className="p-inset">
                <View className="flex-row items-center gap-item">
                  <IconTile sf="ruler" android="straighten" />
                  <Text className="flex-1 font-medium text-[17px] leading-[22px] text-foreground">{longDate(item.date)}</Text>
                  <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={colors.mutedForeground} />
                </View>
                {item.bodyFatPct !== null || item.weightKg !== null || item.leanMassKg !== null ? (
                  <View className="mt-item flex-row gap-item">
                    {item.bodyFatPct !== null ? <Figure label="Gordura" value={one(item.bodyFatPct)} unit="%" /> : null}
                    {item.weightKg !== null ? <Figure label="Peso" value={one(item.weightKg)} unit="kg" /> : null}
                    {item.leanMassKg !== null ? <Figure label="Massa magra" value={one(item.leanMassKg)} unit="kg" /> : null}
                  </View>
                ) : null}
              </Card>
            </Pressable>
          );
        }
        const { item, previous } = row;
        const delta = previous ? Math.round((item.weightKg - previous.weightKg) * 10) / 10 : null;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Check-in de ${longDate(item.date)}, ${one(item.weightKg)} quilos`}
            onPress={() => {
              tick();
              router.push({ pathname: "/analise/[id]", params: { id: item.id } });
            }}
            className="active:opacity-80"
          >
            <Card className="min-h-[68px] flex-row items-center gap-item px-inset py-item">
              <IconTile sf="camera.fill" android="photo_camera" />
              <View className="flex-1">
                <Text className="font-medium text-[17px] leading-[22px] text-foreground">{longDate(item.date)}</Text>
                <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{delta === null ? "Ponto de partida" : `${changeText(delta)} desde o anterior`}</Text>
              </View>
              <View className="flex-row items-baseline">
                <Text className="font-strong text-[20px] leading-[26px] text-foreground" style={tabular}>
                  {one(item.weightKg)}
                </Text>
                <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">kg</Text>
              </View>
              <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={colors.mutedForeground} />
            </Card>
          </Pressable>
        );
      }}
    />
  );
}
