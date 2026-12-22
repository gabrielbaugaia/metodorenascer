import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";

import { NoAccessNotice, Notice, remoteState, ScreenTitle, SectionTitle, SignInNotice, useTabInsets } from "@/components/screen";
import { IconTile, LetterTile, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, FeatureCard } from "@/components/ui/Card";
import { Segments } from "@/components/ui/Progress";
import { getTraining, type GetTrainingOutput } from "@/lib/api.gen";
import { saoPauloDay } from "@/lib/day";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { space, tabular, useThemeColors } from "@/lib/theme";
import { rememberTraining } from "@/lib/training-store";
import { useRemote } from "@/lib/use-remote";
import { doneThisWeek, exerciseCount, nextWorkoutKey, workoutLetter } from "@/lib/workout-progress";
import { useDoneWorkouts } from "@/lib/workout-progress-store";
import { useActiveWorkout } from "@/lib/workout-session";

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
  const live = useActiveWorkout();
  const records = useDoneWorkouts();

  const data = training.data;
  const plan = data?.plan ?? null;
  const pending = session ? remoteState(training, "Seu treino") : undefined;
  const workouts = session && data?.hasAccess && plan ? plan.workouts : [];
  const done = doneThisWeek(records, saoPauloDay());
  const nextKey = nextWorkoutKey(workouts.map((w) => w.key), records, data?.completedThisWeek ?? 0, live?.key ?? null);
  const nextIndex = workouts.findIndex((w) => w.key === nextKey);
  const next = workouts[nextIndex];
  const completed = data?.completedThisWeek ?? 0;
  const target = plan?.weeklyTarget ?? null;

  const open = (key: string) => {
    tick();
    router.push({ pathname: "/treino/[key]", params: { key } });
  };

  const header = (
    <View>
      <ScreenTitle title="Treino" detail={plan?.title} />
      {loading ? undefined : !session ? (
        <SignInNotice what="Seu treino" />
      ) : pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <NoAccessNotice />
      ) : !plan || plan.workouts.length === 0 ? (
        <Notice title="Seu treino está a caminho" body="Assim que a Equipe GB publicar o seu treino, ele aparece aqui." />
      ) : (
        <View>
          <Card className="mt-margin p-inset" accessible accessibilityLabel={target ? `${completed} de ${target} treinos nesta semana` : `${completed} treinos nesta semana`}>
            <View className="flex-row items-center justify-between">
              <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">Esta semana</Text>
              {data?.doneToday ? <StatusBadge state="done" label="Hoje concluído" /> : null}
            </View>
            <View className="mt-inline flex-row items-baseline">
              <Text className="font-strong text-[28px] leading-[34px] text-foreground" style={tabular}>
                {completed}
              </Text>
              <Text className="ml-stack flex-1 font-body text-[15px] leading-[20px] text-muted-foreground">{target ? `de ${target} treinos` : completed === 1 ? "treino" : "treinos"}</Text>
            </View>
            {target ? (
              <View className="mt-item">
                <Segments total={target} done={completed} label="Treinos da semana" />
              </View>
            ) : null}
          </Card>

          {next ? (
            <FeatureCard className="mt-item">
              <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">{live?.key === next.key ? "Em andamento" : "Próximo treino"}</Text>
              <View className="mt-item flex-row items-center gap-item">
                <LetterTile letter={workoutLetter(next.label, nextIndex)} size={52} />
                <View className="flex-1">
                  <Text className="font-strong text-[22px] leading-[28px] text-foreground">{next.label}</Text>
                  {next.focus ? <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{next.focus}</Text> : null}
                </View>
              </View>
              <Button size="large" className="mt-inset" icon="play.fill" android="play_arrow" onPress={() => open(next.key)}>
                {live?.key === next.key ? "Continuar treino" : "Começar treino"}
              </Button>
            </FeatureCard>
          ) : null}
          <SectionTitle>Seus treinos</SectionTitle>
        </View>
      )}
    </View>
  );

  return (
    <FlatList<Workout>
      className="flex-1 bg-background"
      data={workouts}
      keyExtractor={(w) => w.key}
      ListHeaderComponent={header}
      ItemSeparatorComponent={() => <View className="h-stack" />}
      ListFooterComponent={
        session && data?.hasAccess ? (
          <View>
            <SectionTitle>Cardio</SectionTitle>
            <Pressable accessibilityRole="button" accessibilityLabel="Registrar cardio" onPress={() => router.push("/cardio")} className="active:opacity-80">
              <Card className="min-h-[72px] flex-row items-center gap-item px-inset py-item">
                <IconTile sf="figure.run" android="directions_run" size={44} />
                <View className="flex-1">
                  <Text className="font-strong text-[17px] leading-[22px] text-foreground">Registrar cardio</Text>
                  <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">À parte do treino de força</Text>
                </View>
                <SymbolView {...symbolProps("chevron.right")} size={15} tintColor={colors.mutedForeground} />
              </Card>
            </Pressable>
          </View>
        ) : undefined
      }
      refreshControl={session ? <RefreshControl refreshing={false} onRefresh={training.reload} tintColor={colors.primary} /> : undefined}
      contentContainerStyle={{ ...readable, ...tabInsets, paddingHorizontal: space.margin }}
      renderItem={({ item, index }) => {
        const active = live?.key === item.key;
        const finished = done.has(item.key);
        const state = active ? "em andamento" : finished ? "feito nesta semana" : "pendente";
        return (
          <Pressable accessibilityRole="button" accessibilityLabel={`${item.label}${item.focus ? `, ${item.focus}` : ""}, ${exerciseCount(item.exercises.length)}, ${state}`} onPress={() => open(item.key)} className="active:opacity-80">
            <Card className={finished && !active ? "min-h-[76px] flex-row items-center gap-item border-sage-foreground/30 p-inset" : "min-h-[76px] flex-row items-center gap-item p-inset"}>
              <LetterTile letter={workoutLetter(item.label, index)} done={finished && !active} />
              <View className="flex-1">
                <Text className="font-strong text-[17px] leading-[22px] text-foreground">{item.label}</Text>
                {item.focus ? <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{item.focus}</Text> : null}
                <View className="mt-stack flex-row flex-wrap items-center gap-stack">
                  <StatusBadge state={active ? "active" : finished ? "done" : "pending"} label={active ? "Em andamento" : finished ? "Feito" : "Pendente"} />
                  <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{exerciseCount(item.exercises.length)}</Text>
                </View>
              </View>
              <SymbolView {...symbolProps("chevron.right")} size={15} tintColor={colors.mutedForeground} />
            </Card>
          </Pressable>
        );
      }}
    />
  );
}
