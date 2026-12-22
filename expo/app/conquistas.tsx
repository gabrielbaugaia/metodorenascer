import { Stack } from "expo-router";
import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { NO_ACCESS, Notice, remoteState, RowLine, ScreenTitle, SectionTitle } from "@/components/screen";
import { getAchievements, type GetAchievementsOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Achievement = GetAchievementsOutput["achievements"][number];

export default function Conquistas() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const remote = useRemote(getAchievements, true);
  const data = remote.data;
  const pending = remoteState(remote, "Suas conquistas");
  // Reached first, then the nearest ones.
  const ordered = data ? [...data.achievements].sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || b.current / b.requirement - a.current / a.requirement) : [];

  const header = (
    <View>
      <ScreenTitle title="Conquistas" />
      {pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <Notice {...NO_ACCESS} />
      ) : data ? (
        <View>
          <View className="mt-group flex-row items-baseline">
            <Text className="font-display text-[68px] leading-[80px] text-primary" style={{ fontVariant: ["tabular-nums"], letterSpacing: -1.5 }}>{data.currentStreak}</Text>
            <Text className="ml-stack font-body text-[17px] leading-[22px] text-muted-foreground">{data.currentStreak === 1 ? "dia seguido de treino" : "dias seguidos de treino"}</Text>
          </View>
          <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">
            {data.workouts} {data.workouts === 1 ? "treino registrado" : "treinos registrados"}, melhor sequência de {data.longestStreak} {data.longestStreak === 1 ? "dia" : "dias"}
          </Text>
          <SectionTitle>{`${ordered.filter((a) => a.unlocked).length} de ${ordered.length} alcançadas`}</SectionTitle>
        </View>
      ) : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={stackHeader("Evolução", colors)} />
      <FlatList<Achievement>
        data={data?.hasAccess ? ordered : []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderItem={({ item, index }) => (
          <View accessible accessibilityLabel={`${item.name}, ${item.unlocked ? "alcançada" : `${item.current} de ${item.requirement}`}`} className="min-h-[72px] justify-center py-item">
            {index > 0 ? <RowLine /> : null}
            <View className="flex-row items-center">
              <View className="flex-1">
                <Text className={item.unlocked ? "font-medium text-[17px] leading-[22px] text-foreground" : "font-medium text-[17px] leading-[22px] text-muted-foreground"}>{item.name}</Text>
                <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{item.description}</Text>
              </View>
              <Text className={item.unlocked ? "ml-item font-medium text-[15px] leading-[20px] text-primary" : "ml-item font-body text-[15px] leading-[20px] text-muted-foreground"} style={{ fontVariant: ["tabular-nums"] }}>
                {item.unlocked ? "Alcançada" : `${item.current}/${item.requirement}`}
              </Text>
            </View>
            {item.unlocked ? null : (
              <View className="mt-stack h-[4px] overflow-hidden rounded-full bg-muted">
                <View className="h-[4px] rounded-full bg-primary" style={{ width: `${Math.round((item.current / item.requirement) * 100)}%` }} />
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
}
