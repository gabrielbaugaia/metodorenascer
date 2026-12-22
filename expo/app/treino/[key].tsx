import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import * as Crypto from "expo-crypto";
import { FlatList, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Countdown, LiveTime } from "@/components/native";
import { remoteState, RowLine } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { ApiError, completeWorkout, type CompleteWorkoutInput, getTraining, type GetTrainingOutput } from "@/lib/api.gen";
import { saoPauloDay } from "@/lib/day";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { typedNumber } from "@/lib/number-input";
import { useNotificationPermission } from "@/lib/os/notifications";
import { keepForLater } from "@/lib/outbox-store";
import { notifications } from "@/lib/reminders";
import { symbolProps } from "@/lib/symbols";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
import { lastTraining, rememberTraining } from "@/lib/training-store";
import { useRemote } from "@/lib/use-remote";
import { parseRestSeconds, parseSetCount, sessionMinutes } from "@/lib/workout-math";
import { addRest, clearWorkoutSession, completeSet, endRest, undoSet, useWorkoutSession } from "@/lib/workout-session";
import { setsToSend } from "@/lib/workout-state";

type Exercise = NonNullable<GetTrainingOutput["plan"]>["workouts"][number]["exercises"][number];
type Effort = NonNullable<CompleteWorkoutInput["effort"]>;

const EFFORTS: { value: Effort; label: string; detail: string }[] = [
  { value: "leve", label: "Leve", detail: "Sobrou bastante" },
  { value: "moderado", label: "Moderado", detail: "Deu para fazer mais algumas repetições" },
  { value: "intenso", label: "Intenso", detail: "Perto do limite" },
  { value: "maximo", label: "Máximo", detail: "Não sobrou nada" },
];
const ACTION_HEIGHT = 50;
const REST_HEIGHT = 64;

export default function TreinoDoDia() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // What the student typed for the next set of each exercise; it rides along when the set is marked.
  const [typed, setTyped] = useState<Record<number, { kg: string; reps: string }>>({});
  const cached = lastTraining();
  const training = useRemote(async () => {
    const data = cached ?? (await getTraining());
    rememberTraining(data);
    return data;
  }, true);

  const data = training.data ?? cached;
  const workout = data?.plan?.workouts.find((w) => w.key === key) ?? null;
  const pending = data ? undefined : remoteState(training, "Seu treino");
  const live = useWorkoutSession(key);
  const resting = live?.restEndsAt != null;
  const setsOf = (exercise: Exercise) => parseSetCount(exercise.sets);
  const finished = workout ? workout.exercises.filter((exercise, i) => (live?.done[i] ?? 0) >= setsOf(exercise)).length : 0;

  // The rest also rings as a notification, for when the phone is locked or another app is in front.
  // Only where notifications were already allowed: nothing is asked here.
  const permission = useNotificationPermission();
  notifications.useSchedule(
    live?.restEndsAt != null && permission.allowed
      ? [{ id: "descanso", kind: "descanso", title: "Descanso terminado", body: "Hora da próxima série.", at: new Date(live.restEndsAt) }]
      : [],
    { scope: "descanso" },
  );

  const markSet = (exercise: Exercise, index: number) => {
    tick();
    const entry = typed[index];
    completeSet(key, index, parseRestSeconds(exercise.rest), !data?.doneToday, {
      weightKg: entry ? typedNumber(entry.kg) : null,
      reps: entry ? typedNumber(entry.reps) : null,
    });
    toast.show({ message: "Série registrada", action: { label: "Desfazer", onPress: () => undoSet(key, index) } });
  };

  const finish = async (effort: Effort) => {
    if (!workout || saving) return;
    setSaving(true);
    setProblem(null);
    const sets = live ? setsToSend(live, workout.exercises) : [];
    const record: CompleteWorkoutInput = {
      workoutLabel: workout.focus ? `${workout.label} — ${workout.focus}` : workout.label,
      // With sets marked, the record carries what was really done; without them, the plan as written.
      exercisesCompleted: live ? finished : workout.exercises.length,
      durationMinutes: live ? Math.max(1, Math.min(600, sessionMinutes(live.startedAt, Date.now()))) : Math.max(1, Math.round(workout.durationMin ?? 45)),
      effort,
      // The same identifier goes with every attempt, so the workout is stored once.
      sessionId: live?.sessionId ?? Crypto.randomUUID(),
      performedOn: live?.day ?? saoPauloDay(),
      ...(sets.length > 0 ? { sets } : {}),
    };
    const done = (message: string, completedThisWeek?: number) => {
      if (data) rememberTraining({ ...data, doneToday: true, completedThisWeek: completedThisWeek ?? data.completedThisWeek + (data.doneToday ? 0 : 1) });
      success();
      clearWorkoutSession();
      setAsking(false);
      toast.show({ message });
      router.back();
    };
    try {
      const result = await completeWorkout(record);
      done("Treino registrado", result.completedThisWeek);
    } catch (error) {
      if (error instanceof ApiError) {
        setProblem(
          error.status === 409
            ? "O treino de hoje já estava registrado."
            : error.status === 403
              ? "Seu plano não está ativo para registrar o treino."
              : "Não foi possível registrar agora. Tente de novo em instantes.",
        );
      } else if (error instanceof BackendUnavailableError) {
        setProblem("O registro funciona no app instalado no celular.");
      } else {
        // No answer from the server: the workout stays on the phone and is sent when the connection returns.
        await keepForLater("workout", record.sessionId ?? "", record);
        done("Sem conexão: o treino ficou guardado e será enviado sozinho");
      }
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
          {live ? (
            <View className="mt-inset flex-row items-baseline" accessible accessibilityLabel="Tempo de treino">
              <LiveTime date={new Date(live.startedAt)} format="timer" size={28} weight="medium" />
              <Text className="ml-stack flex-1 font-body text-[15px] leading-[20px] text-muted-foreground">
                de treino · {finished} de {workout.exercises.length} exercícios
              </Text>
            </View>
          ) : (
            <Text className="mt-inset font-body text-[15px] leading-[20px] text-muted-foreground">
              Marque cada série ao terminar. O tempo de treino e o intervalo começam sozinhos.
            </Text>
          )}
          <View className="h-[32px]" />
        </View>
      ) : (
        (pending ?? <Text className="font-body text-[17px] leading-[22px] text-muted-foreground">Este treino não está mais no seu plano.</Text>)
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={{ headerShown: true, title: "", headerBackTitle: "Treino", headerShadowVisible: false, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.primary }} />
      <FlatList<Exercise>
        data={workout?.exercises ?? []}
        keyExtractor={(_, i) => String(i)}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + ACTION_HEIGHT + (resting ? REST_HEIGHT : 0) + space.pause }}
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
            {item.lastLoad ? (
              <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                Última vez: {String(item.lastLoad.weightKg).replace(".", ",")} kg × {item.lastLoad.reps}
              </Text>
            ) : null}
            {(live?.done[index] ?? 0) < setsOf(item) ? (
              <View className="mt-stack flex-row items-center gap-stack">
                <Input
                  accessibilityLabel={`Carga de ${item.name} em quilos`}
                  value={typed[index]?.kg ?? ""}
                  onChangeText={(kg) => setTyped((current) => ({ ...current, [index]: { kg, reps: current[index]?.reps ?? "" } }))}
                  keyboardType="decimal-pad"
                  placeholder="Carga (kg)"
                  placeholderTextColor={colors.mutedForeground}
                  className="w-[128px] font-body text-[17px]"
                />
                <Input
                  accessibilityLabel={`Repetições de ${item.name}`}
                  value={typed[index]?.reps ?? ""}
                  onChangeText={(reps) => setTyped((current) => ({ ...current, [index]: { kg: current[index]?.kg ?? "", reps } }))}
                  keyboardType="number-pad"
                  placeholder="Reps"
                  placeholderTextColor={colors.mutedForeground}
                  className="w-[96px] font-body text-[17px]"
                />
              </View>
            ) : null}
            <View className="mt-stack flex-row items-center">
              {(live?.done[index] ?? 0) >= setsOf(item) ? (
                <View accessible accessibilityLabel="Todas as séries feitas" className="min-h-[44px] flex-1 flex-row items-center">
                  <SymbolView {...symbolProps("checkmark.circle")} size={18} tintColor={colors.primary} />
                  <Text className="ml-stack font-body text-[15px] leading-[20px] text-muted-foreground">{setsOf(item)} séries feitas</Text>
                </View>
              ) : (
                <View className="flex-1 flex-row">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Registrar série ${(live?.done[index] ?? 0) + 1} de ${setsOf(item)} de ${item.name}`}
                    onPress={() => markSet(item, index)}
                    className="min-h-[44px] justify-center rounded-control bg-secondary px-inset active:opacity-70"
                  >
                    <Text className="font-medium text-[15px] leading-[20px] text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                      Série {(live?.done[index] ?? 0) + 1} de {setsOf(item)} feita
                    </Text>
                  </Pressable>
                </View>
              )}
              {item.videoUrl ? (
                <Pressable
                  accessibilityRole="link"
                  onPress={() => item.videoUrl && Linking.openURL(item.videoUrl)}
                  className="ml-item min-h-[44px] justify-center active:opacity-70"
                >
                  <Text className="font-medium text-[15px] leading-[20px] text-primary">Ver execução</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        )}
      />

      {workout ? (
        <View className="absolute bottom-0 left-0 right-0 bg-background" style={{ paddingHorizontal: space.margin, paddingTop: space.item, paddingBottom: insets.bottom + space.item }}>
          <View style={readable}>
            {live?.restEndsAt != null ? (
              <View className="mb-item min-h-[52px] flex-row items-center rounded-control bg-card px-inset">
                <View className="flex-1 flex-row items-baseline" accessible accessibilityLabel="Intervalo de descanso">
                  <Countdown
                    to={new Date(live.restEndsAt)}
                    size={28}
                    weight="medium"
                    color={colors.primary}
                    onEnd={() => {
                      success();
                      endRest();
                    }}
                  />
                  <Text className="ml-stack font-body text-[15px] leading-[20px] text-muted-foreground">de descanso</Text>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Mais 15 segundos de descanso" onPress={() => { tick(); addRest(15); }} className="min-h-[44px] min-w-[56px] items-center justify-center active:opacity-70">
                  <Text className="font-medium text-[15px] leading-[20px] text-foreground">+15 s</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="Pular o descanso" onPress={() => { tick(); endRest(); }} className="ml-stack min-h-[44px] min-w-[56px] items-center justify-center active:opacity-70">
                  <Text className="font-medium text-[15px] leading-[20px] text-primary">Pular</Text>
                </Pressable>
              </View>
            ) : null}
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
    </KeyboardAvoidingView>
  );
}
