import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, RefreshControl, SectionList, Text, View } from "react-native";

import { Notice, remoteState, RowLine, ScreenTitle, SignInNotice, useTabInsets } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { getEvolution, type GetEvolutionOutput } from "@/lib/api.gen";
import { longDate, one } from "@/lib/format";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Assessment = GetEvolutionOutput["assessments"][number];
type Weight = GetEvolutionOutput["weights"][number];
type Row = { kind: "assessment"; item: Assessment } | { kind: "weight"; item: Weight };

export default function Evolucao() {
  const tabInsets = useTabInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { session, loading } = useSession();
  const evolution = useRemote(getEvolution, Boolean(session));

  const data = evolution.data;
  const pending = session ? remoteState(evolution, "Sua evolução") : undefined;
  const empty = data && data.weights.length === 0 && data.assessments.length === 0 && data.currentWeightKg === null;
  const first = data?.weights[data.weights.length - 1];
  const change = data && data.currentWeightKg !== null && first && data.weights.length > 1 ? data.currentWeightKg - first.weightKg : null;

  const sections: { title: string; data: Row[] }[] =
    session && data
      ? [
          { title: "Avaliações físicas", data: data.assessments.map((item) => ({ kind: "assessment" as const, item })) },
          { title: "Peso nos check-ins", data: data.weights.map((item) => ({ kind: "weight" as const, item })) },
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
        <Notice title="Sua evolução começa aqui" body="O peso dos seus check-ins e as avaliações físicas publicadas pela Equipe GB aparecem nesta tela." />
      ) : data && data.currentWeightKg !== null ? (
        <View>
          <View className="mt-group flex-row items-baseline" accessible accessibilityLabel={`Peso atual ${one(data.currentWeightKg)} quilos`}>
            <Text className="font-display text-[76px] leading-[90px] text-foreground" style={{ fontVariant: ["tabular-nums"], letterSpacing: -2 }}>
              {one(data.currentWeightKg)}
            </Text>
            <Text className="ml-stack font-body text-[17px] leading-[22px] text-muted-foreground">kg</Text>
          </View>
          {change !== null && first ? (
            <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">
              {Math.abs(change) < 0.05 ? "Mesmo peso" : `${change > 0 ? "+" : "−"}${one(Math.abs(change))} kg`} desde {longDate(first.date)}
            </Text>
          ) : null}
        </View>
      ) : undefined}
      {session && data && evolution.status === "ready" ? (
        <View className="mt-group">
          <GlassButton
            label="Novo check-in com fotos"
            prominent
            fullWidth
            tint={accentDeep}
            onPress={() => router.push({ pathname: "/checkin", params: data.currentWeightKg !== null ? { peso: one(data.currentWeightKg) } : {} })}
          />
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
      refreshControl={session ? <RefreshControl refreshing={false} onRefresh={evolution.reload} tintColor={colors.primary} /> : undefined}
      contentContainerStyle={{ ...readable, ...tabInsets, paddingHorizontal: space.margin }}
      renderSectionHeader={({ section }) => (
        <Text className="mb-item mt-group font-strong text-[13px] leading-[18px] text-muted-foreground">{section.title}</Text>
      )}
      renderItem={({ item: row, index }) =>
        row.kind === "assessment" ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Avaliação de ${longDate(row.item.date)}`}
            onPress={() => {
              tick();
              router.push({ pathname: "/avaliacao/[id]", params: { id: row.item.id } });
            }}
            className="min-h-[64px] flex-row items-center active:opacity-70"
          >
            {index > 0 ? <RowLine /> : null}
            <View className="flex-1">
              <Text className="font-medium text-[17px] leading-[22px] text-foreground">{longDate(row.item.date)}</Text>
              {row.item.weightKg !== null ? (
                <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{one(row.item.weightKg)} kg</Text>
              ) : null}
            </View>
            {row.item.bodyFatPct !== null ? (
              <View className="mr-stack flex-row items-baseline">
                <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {one(row.item.bodyFatPct)}
                </Text>
                <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">% gordura</Text>
              </View>
            ) : null}
            <SymbolView {...symbolProps("chevron.right")} size={15} tintColor={colors.mutedForeground} />
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Check-in de ${longDate(row.item.date)}`}
            onPress={() => {
              tick();
              router.push({ pathname: "/analise/[id]", params: { id: row.item.id } });
            }}
            className="min-h-[52px] flex-row items-center active:opacity-70"
          >
            {index > 0 ? <RowLine /> : null}
            <Text className="flex-1 font-body text-[17px] leading-[22px] text-foreground">{longDate(row.item.date)}</Text>
            <View className="flex-row items-baseline">
              <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {one(row.item.weightKg)}
              </Text>
              <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">kg</Text>
            </View>
          </Pressable>
        )
      }
    />
  );
}
