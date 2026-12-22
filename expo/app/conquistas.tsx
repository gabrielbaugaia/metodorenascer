import { Stack } from "expo-router";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { NoAccessNotice, remoteState, ScreenTitle, SectionTitle } from "@/components/screen";
import { IconTile, StatusBadge } from "@/components/ui/Badge";
import { Card, FeatureCard } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/Progress";
import { type MedalKind, medalKind, medalRule, nextMedal, orderMedals, remainingText, streakText } from "@/lib/achievements";
import { getAchievements, type GetAchievementsOutput } from "@/lib/api.gen";
import { readable, useColumns } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, tabular, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Achievement = GetAchievementsOutput["achievements"][number];

const SYMBOL: Record<MedalKind, { sf: SFSymbol; android: AndroidSymbol }> = {
  treino: { sf: "dumbbell.fill", android: "fitness_center" },
  sequencia: { sf: "flame.fill", android: "local_fire_department" },
  checkin: { sf: "camera.fill", android: "photo_camera" },
  tempo: { sf: "calendar", android: "calendar_today" },
};

// A medal whose name already states the rule ("25 Treinos") does not repeat it underneath.
const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

function Total({ label, value }: { label: string; value: number }) {
  return (
    <Card accessible accessibilityLabel={`${label}: ${value}`} className="min-h-[76px] flex-1 justify-between p-item">
      <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">{label}</Text>
      <Text className="font-strong text-[22px] leading-[28px] text-foreground" style={tabular}>
        {value}
      </Text>
    </Card>
  );
}

export default function Conquistas() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { columns, width } = useColumns(150);
  const remote = useRemote(getAchievements, true);
  const data = remote.data;
  const pending = remoteState(remote, "Suas conquistas");
  const ordered = data ? orderMedals(data.achievements) : [];
  const next = data ? nextMedal(data.achievements) : null;
  const reached = ordered.filter((a) => a.unlocked).length;

  const header = (
    <View>
      <ScreenTitle title="Conquistas" />
      {pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <NoAccessNotice />
      ) : data ? (
        <View>
          <FeatureCard className="mt-margin">
            {next ? (
              <View accessible accessibilityLabel={`Próxima conquista: ${next.name}, ${next.current} de ${next.requirement}`}>
                <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">Próxima conquista</Text>
                <View className="mt-stack flex-row items-center gap-item">
                  <IconTile {...SYMBOL[medalKind(next.id)]} size={52} />
                  <View className="flex-1">
                    <Text className="font-strong text-[20px] leading-[26px] text-foreground">{next.name}</Text>
                    {sameText(next.name, medalRule(next)) ? null : <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{medalRule(next)}</Text>}
                  </View>
                </View>
                <View className="mb-stack mt-inset flex-row items-baseline justify-between">
                  <Text className="font-medium text-[15px] leading-[20px] text-secondary-foreground">{remainingText(next)}</Text>
                  <Text className="font-strong text-[15px] leading-[20px] text-foreground" style={tabular}>
                    {next.current} de {next.requirement}
                  </Text>
                </View>
                <ProgressBar value={next.current / next.requirement} label={`${next.current} de ${next.requirement}`} />
              </View>
            ) : (
              <View className="flex-row items-center gap-item">
                <IconTile sf="trophy.fill" android="emoji_events" done size={52} />
                <Text className="flex-1 font-strong text-[20px] leading-[26px] text-foreground">Todas as conquistas alcançadas</Text>
              </View>
            )}
          </FeatureCard>

          <View className="mt-item flex-row gap-stack">
            <Total label="Treinos" value={data.workouts} />
            <Total label="Check-ins" value={data.checkins} />
            <Total label="Melhor sequência" value={data.longestStreak} />
          </View>
          <Card className="mt-stack flex-row items-center gap-item p-inset">
            <IconTile sf="flame.fill" android="local_fire_department" />
            <View className="flex-1">
              <Text className="font-medium text-[17px] leading-[22px] text-foreground">{streakText(data.currentStreak)}</Text>
              <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">O descanso do seu plano não quebra a sequência.</Text>
            </View>
          </Card>

          <View className="mb-item mt-group flex-row items-baseline justify-between">
            <Text accessibilityRole="header" className="font-strong text-[17px] leading-[22px] text-foreground">
              Medalhas
            </Text>
            <Text className="font-medium text-[15px] leading-[20px] text-muted-foreground">
              {reached} de {ordered.length}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={stackHeader("Perfil", colors)} />
      <FlatList<Achievement>
        key={columns}
        numColumns={columns}
        data={data?.hasAccess ? ordered : []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        columnWrapperStyle={columns > 1 ? { gap: space.item } : undefined}
        ItemSeparatorComponent={() => <View className="h-item" />}
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderItem={({ item }) => (
          <Card
            accessible
            accessibilityLabel={`${item.name}, ${medalRule(item)}, ${item.unlocked ? "conquistada" : `${item.current} de ${item.requirement}`}`}
            className={item.unlocked ? "min-h-[150px] justify-between p-inset" : "min-h-[150px] justify-between border-foreground/[0.06] p-inset"}
            style={{ width }}
          >
            <View>
              {item.unlocked ? (
                <IconTile {...SYMBOL[medalKind(item.id)]} />
              ) : (
                <View className="h-[40px] w-[40px] items-center justify-center rounded-control bg-foreground/[0.07]">
                  <SymbolView {...symbolProps("lock.fill", { android: "lock" })} size={18} tintColor={colors.mutedForeground} />
                </View>
              )}
              <Text className={item.unlocked ? "mt-item font-strong text-[15px] leading-[20px] text-foreground" : "mt-item font-strong text-[15px] leading-[20px] text-secondary-foreground"}>{item.name}</Text>
              {sameText(item.name, medalRule(item)) ? null : <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{medalRule(item)}</Text>}
            </View>
            <View className="mt-item">
              {item.unlocked ? (
                <StatusBadge state="done" label="Conquistada" />
              ) : (
                <View>
                  <Text className="mb-inline font-medium text-[13px] leading-[18px] text-muted-foreground" style={tabular}>
                    {item.current} de {item.requirement}
                  </Text>
                  <ProgressBar value={item.current / item.requirement} label={`${item.current} de ${item.requirement}`} />
                </View>
              )}
            </View>
          </Card>
        )}
      />
    </View>
  );
}
