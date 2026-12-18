import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Linking, Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { remoteState, RowLine } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { useToast } from "@/components/ui/Toast";
import { ApiError, completeWorkout, type CompleteWorkoutInput, getTraining, type GetTrainingOutput } from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
import { lastTraining, rememberTraining } from "@/lib/training-store";
import { useRemote } from "@/lib/use-remote";

type Exercise = NonNullable<GetTrainingOutput["plan"]>["workouts"][number]["exercises"][number];
type Effort = NonNullable<CompleteWorkoutInput["effort"]>;

const EFFORTS: { value: Effort; label: string; detail: string }[] = [
  { value: "leve", label: "Leve", detail: "Sobrou bastante" },
  { value: "moderado", label: "Moderado", detail: "Deu para fazer mais algumas repetições" },
  { value: "intenso", label: "Intenso", detail: "Perto do limite" },
  { value: "maximo", label: "Máximo", detail: "Não sobrou nada" },
];
const ACTION_HEIGHT = 50;

export default function TreinoDoDia() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const cached = lastTraining();
  const training = useRemote(async () => {
    const data = cached ?? (await getTraining());
    rememberTraining(data);
    return data;
  }, true);

  const data = training.data ?? cached;
  const workout = data?.plan?.workouts.find((w) => w.key === key) ?? null;
  const pending = data ? undefined : remoteState(training, "Seu treino");

  const finish = async (effort: Effort) => {
    if (!workout || saving) return;
    setSaving(true);
    setProblem(null);
    try {
      const result = await completeWorkout({
        workoutLabel: workout.focus ? `${workout.label} — ${workout.focus}` : workout.label,
        exercisesCompleted: workout.exercises.length,
        durationMinutes: Math.max(1, Math.round(workout.durationMin ?? 45)),
        effort,
      });
      if (data) rememberTraining({ ...data, doneToday: true, completedThisWeek: result.completedThisWeek });
      success();
      setAsking(false);
      toast.show({ message: "Treino registrado" });
      router.back();
    } catch (error) {
      setProblem(
        error instanceof ApiError && error.status === 409
          ? "O treino de hoje já estava registrado."
          : "Não foi possível registrar agora. Confira a conexão e tente de novo.",
      );
    } finally {
      setSaving(false);
    }
  };

  const header = (
    <View>
      {workout ? (
        <View>
          <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px] text-foreground" style={{ letterSpacing: -0.8 }}>
            {workout.label}
          </Text>
          {workout.focus ? <Text className="mt-inline font-body text-[17px] leading-[22px] text-muted-foreground">{workout.focus}</Text> : null}
          <View className="h-[32px]" />
        </View>
      ) : (
        (pending ?? <Text className="font-body text-[17px] leading-[22px] text-muted-foreground">Este treino não está mais no seu plano.</Text>)
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true, title: "", headerBackTitle: "Treino", headerShadowVisible: false, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.primary }} />
      <FlatList<Exercise>
        data={workout?.exercises ?? []}
        keyExtractor={(_, i) => String(i)}
        ListHeaderComponent={header}
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + ACTION_HEIGHT + space.pause }}
        renderItem={({ item, index }) => (
          <View className="min-h-[64px] py-item">
            {index > 0 ? <RowLine /> : null}
            <View className="flex-row items-baseline">
              <Text className="flex-1 font-medium text-[17px] leading-[22px] text-foreground">{item.name}</Text>
              <Text className="ml-item font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {[item.sets, item.reps].filter(Boolean).join(" × ") || "—"}
              </Text>
            </View>
            {item.rest ? <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground">Descanso {item.rest}</Text> : null}
            {item.tips ? <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground">{item.tips}</Text> : null}
            {item.videoUrl ? (
              <Pressable
                accessibilityRole="link"
                onPress={() => item.videoUrl && Linking.openURL(item.videoUrl)}
                className="min-h-[44px] justify-center self-start active:opacity-70"
              >
                <Text className="font-medium text-[15px] leading-[20px] text-primary">Ver execução</Text>
              </Pressable>
            ) : null}
          </View>
        )}
      />

      {workout ? (
        <View className="absolute bottom-0 left-0 right-0 bg-background" style={{ paddingHorizontal: space.margin, paddingTop: space.item, paddingBottom: insets.bottom + space.item }}>
          <View style={readable}>
            {data?.doneToday ? (
              <View accessibilityRole="text" className="min-h-[50px] items-center justify-center rounded-control bg-secondary px-inset">
                <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">Treino de hoje registrado</Text>
              </View>
            ) : (
              <GlassButton label="Concluir treino" prominent fullWidth tint={accentDeep} onPress={() => { tick(); setAsking(true); }} />
            )}
          </View>
        </View>
      ) : null}

      <Modal visible={asking} transparent animationType="slide" onRequestClose={() => setAsking(false)}>
        <Pressable className="flex-1" accessibilityLabel="Fechar" onPress={() => setAsking(false)} />
        <View className="rounded-t-[28px] bg-card" style={{ paddingHorizontal: space.margin, paddingTop: space.group, paddingBottom: insets.bottom + space.group }}>
          <View style={readable}>
            <Text accessibilityRole="header" className="font-display text-[22px] leading-[28px] text-foreground">Como foi o esforço?</Text>
            <View className="mt-inset">
              {EFFORTS.map((effort, i) => (
                <Pressable
                  key={effort.value}
                  accessibilityRole="button"
                  disabled={saving}
                  onPress={() => finish(effort.value)}
                  className="min-h-[56px] justify-center active:opacity-70"
                >
                  {i > 0 ? <RowLine /> : null}
                  <Text className="font-medium text-[17px] leading-[22px] text-foreground">{effort.label}</Text>
                  <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{effort.detail}</Text>
                </Pressable>
              ))}
            </View>
            {problem ? <Text className="mt-item font-body text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}
