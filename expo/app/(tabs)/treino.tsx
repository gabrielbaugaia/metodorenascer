import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";

import { NO_ACCESS, Notice, remoteState, RowLine, ScreenTitle, SectionTitle, SignInNotice, useTabInsets } from "@/components/screen";
import { getTraining, type GetTrainingOutput } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { rememberTraining } from "@/lib/training-store";
import { useRemote } from "@/lib/use-remote";

type Workout = NonNullable<GetTrainingOutput["plan"]>["workouts"][number];

export default function Treino() {
  const tabInsets = useTabInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { session, loading } = useSession();
  const training = useRemote(async () => {
    const data = await getTraining();
    rememberTraining(data);
    return data;
  }, Boolean(session));

  const data = training.data;
  const plan = data?.plan ?? null;
  const pending = session ? remoteState(training, "Seu treino") : undefined;

  const header = (
    <View>
      <ScreenTitle title="Treino" detail={plan?.title} />
      {loading ? undefined : !session ? (
        <SignInNotice what="Seu treino" />
      ) : pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <Notice {...NO_ACCESS} />
      ) : !plan || plan.workouts.length === 0 ? (
        <Notice title="Seu treino está a caminho" body="Assim que a Equipe GB publicar o seu treino, ele aparece aqui." />
      ) : (
        <View>
          <View className="mt-group flex-row items-baseline" accessible accessibilityLabel={`${data?.completedThisWeek ?? 0} treinos feitos nesta semana`}>
            <Text className="font-display text-[76px] leading-[90px] text-foreground" style={{ fontVariant: ["tabular-nums"], letterSpacing: -2 }}>
              {data?.completedThisWeek ?? 0}
            </Text>
            <Text className="ml-stack flex-1 font-body text-[17px] leading-[22px] text-muted-foreground">
              {plan.weeklyTarget ? `de ${plan.weeklyTarget} treinos nesta semana` : "treinos nesta semana"}
            </Text>
          </View>
          {data?.doneToday ? (
            <Text className="mt-stack font-medium text-[15px] leading-[20px] text-primary">Treino de hoje registrado.</Text>
          ) : null}
          <SectionTitle>Seus treinos</SectionTitle>
        </View>
      )}
    </View>
  );

  return (
    <FlatList<Workout>
      className="flex-1 bg-background"
      data={session && data?.hasAccess && plan ? plan.workouts : []}
      keyExtractor={(w) => w.key}
      ListHeaderComponent={header}
      ListFooterComponent={
        session && data?.hasAccess ? (
          <View>
            <SectionTitle>Cardio</SectionTitle>
            <Pressable accessibilityRole="button" accessibilityLabel="Registrar cardio" onPress={() => router.push("/cardio")} className="min-h-[64px] flex-row items-center active:opacity-70">
              <View className="flex-1 py-stack">
                <Text className="font-medium text-[17px] leading-[22px] text-foreground">Registrar cardio</Text>
                <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">Esteira, corrida, bike e outros, à parte do treino de força</Text>
              </View>
              <SymbolView {...symbolProps("chevron.right")} size={15} tintColor={colors.mutedForeground} />
            </Pressable>
          </View>
        ) : undefined
      }
      refreshControl={session ? <RefreshControl refreshing={false} onRefresh={training.reload} tintColor={colors.primary} /> : undefined}
      contentContainerStyle={{ ...readable, ...tabInsets, paddingHorizontal: space.margin }}
      renderItem={({ item, index }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.label}${item.focus ? `, ${item.focus}` : ""}, ${item.exercises.length} exercícios`}
          onPress={() => {
            tick();
            router.push({ pathname: "/treino/[key]", params: { key: item.key } });
          }}
          className="min-h-[64px] flex-row items-center active:opacity-70"
        >
          {index > 0 ? <RowLine /> : null}
          <View className="flex-1 py-stack">
            <Text className="font-medium text-[17px] leading-[22px] text-foreground">{item.label}</Text>
            {item.focus ? <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{item.focus}</Text> : null}
          </View>
          <View className="flex-row items-baseline">
            <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {item.exercises.length}
            </Text>
            <Text className="ml-inline mr-stack font-body text-[13px] leading-[18px] text-muted-foreground">exercícios</Text>
          </View>
          <SymbolView {...symbolProps("chevron.right")} size={15} tintColor={colors.mutedForeground} />
        </Pressable>
      )}
    />
  );
}
