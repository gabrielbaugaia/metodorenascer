import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import * as Crypto from "expo-crypto";
import { FlatList, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Countdown, LiveTime } from "@/components/native";
import { stackHeader } from "@/components/choice";
import { remoteState } from "@/components/screen";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Collapsible } from "@/components/ui/Collapsible";
import { Field } from "@/components/ui/Input";
import { ProgressBar, Segments } from "@/components/ui/Progress";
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
import { useToastClearance } from "@/lib/toast-clearance";
import { space, tabular, useThemeColors } from "@/lib/theme";
import { lastTraining, rememberTraining } from "@/lib/training-store";
import { useRemote } from "@/lib/use-remote";
import { exerciseCount } from "@/lib/workout-progress";
import { parseRestSeconds, parseSetCount, sessionMinutes } from "@/lib/workout-math";
import { rememberWorkoutDone } from "@/lib/workout-progress-store";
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
// The bottom bar before it is measured: the main action and its padding.
const BAR_FALLBACK = 96;

export default function TreinoDoDia() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // The bottom bar grows with the rest timer; the list keeps that much room under its last card.
  const [barHeight, setBarHeight] = useState(BAR_FALLBACK);
  // "Série registrada · Desfazer" rises above the bar instead of over the main action.
  useToastClearance(Math.max(0, barHeight - insets.bottom));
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
      rememberWorkoutDone(key, record.performedOn ?? saoPauloDay());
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
          <Text accessibilityRole="header" className="font-display text-[28px] leading-[34px] text-foreground" style={{ letterSpacing: -0.4 }}>
            {workout.label}
          </Text>
          {workout.focus ? <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground">{workout.focus}</Text> : null}
          <Card className="mb-item mt-margin p-inset">
            {live ? (
              <View>
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-baseline" accessible accessibilityLabel="Tempo de treino">
                    <LiveTime date={new Date(live.startedAt)} format="timer" size={28} weight="semibold" />
                    <Text className="ml-stack font-body text-[15px] leading-[20px] text-muted-foreground">de treino</Text>
                  </View>
                  <Text className="font-medium text-[15px] leading-[20px] text-secondary-foreground" style={tabular}>
                    {finished} de {workout.exercises.length}
                  </Text>
                </View>
                <View className="mt-item">
                  <ProgressBar value={workout.exercises.length ? finished / workout.exercises.length : 0} label={`${finished} de ${workout.exercises.length} exercícios concluídos`} />
                </View>
              </View>
            ) : (
              <View className="flex-row items-center gap-item">
                <SymbolView {...symbolProps("timer")} size={20} tintColor={colors.primary} />
                <Text className="flex-1 font-body text-[15px] leading-[20px] text-muted-foreground">
                  {exerciseCount(workout.exercises.length)}. O tempo começa na primeira série registrada.
                </Text>
              </View>
            )}
          </Card>
        </View>
      ) : (
        (pending ?? <Text className="font-body text-[17px] leading-[22px] text-muted-foreground">Este treino não está mais no seu plano.</Text>)
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={stackHeader("Treino", colors)} />
      <FlatList<Exercise>
        data={workout?.exercises ?? []}
        keyExtractor={(_, i) => String(i)}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View className="h-item" />}
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: (workout ? barHeight : insets.bottom) + space.group }}
        renderItem={({ item, index }) => {
          const total = setsOf(item);
          const made = Math.min(total, live?.done[index] ?? 0);
          const complete = made >= total;
          const prescription = [item.sets, item.reps].filter(Boolean).join(" × ");
          return (
            <Card className={complete ? "border-sage-foreground/30 p-inset" : "p-inset"}>
              <View className="flex-row items-start gap-item">
                <View className={complete ? "h-[32px] w-[32px] items-center justify-center rounded-full bg-sage" : "h-[32px] w-[32px] items-center justify-center rounded-full bg-foreground/[0.07]"}>
                  {complete ? (
                    <SymbolView {...symbolProps("checkmark")} size={15} tintColor={colors.sageForeground} />
                  ) : (
                    <Text className="font-strong text-[13px] leading-[18px] text-secondary-foreground" style={tabular}>
                      {index + 1}
                    </Text>
                  )}
                </View>
                <View className="flex-1">
                  <Text className="font-strong text-[17px] leading-[22px] text-foreground">{item.name}</Text>
                  {item.rest ? <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">Descanso {item.rest}</Text> : null}
                </View>
                {prescription ? (
                  <View className="min-h-[32px] justify-center rounded-control bg-foreground/[0.07] px-[10px]">
                    <Text className="font-strong text-[15px] leading-[20px] text-foreground" style={tabular}>
                      {prescription}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View className="mt-item flex-row items-center gap-item">
                <View className="flex-1">
                  <Segments total={total} done={made} label={`${made} de ${total} séries feitas`} />
                </View>
                {complete ? (
                  <StatusBadge state="done" label="Concluído" />
                ) : (
                  <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground" style={tabular}>
                    {made} de {total} séries
                  </Text>
                )}
              </View>

              {complete ? null : (
                <View>
                  <View className="mt-item flex-row gap-item">
                    <Field
                      className="flex-1"
                      label={item.lastLoad ? `Carga · última ${String(item.lastLoad.weightKg).replace(".", ",")}` : "Carga"}
                      unit="kg"
                      accessibilityLabel={`Carga de ${item.name} em quilos`}
                      value={typed[index]?.kg ?? ""}
                      onChangeText={(kg) => setTyped((current) => ({ ...current, [index]: { kg, reps: current[index]?.reps ?? "" } }))}
                      keyboardType="decimal-pad"
                      placeholder="0"
                    />
                    <Field
                      className="flex-1"
                      label={item.lastLoad ? `Reps · última ${item.lastLoad.reps}` : "Reps"}
                      accessibilityLabel={`Repetições de ${item.name}`}
                      value={typed[index]?.reps ?? ""}
                      onChangeText={(reps) => setTyped((current) => ({ ...current, [index]: { kg: current[index]?.kg ?? "", reps } }))}
                      keyboardType="number-pad"
                      placeholder="0"
                    />
                  </View>
                  <Button
                    variant="tinted"
                    className="mt-item"
                    icon="checkmark"
                    accessibilityLabel={`Registrar série ${made + 1} de ${total} de ${item.name}`}
                    onPress={() => markSet(item, index)}
                  >
                    {`Registrar série ${made + 1}`}
                  </Button>
                </View>
              )}

              {item.tips || item.videoUrl ? (
                <View className="mt-stack">
                  <View className="h-hairline bg-foreground/10" />
                  {item.tips ? (
                    <Collapsible label="Orientações">
                      <Text className="font-body text-[15px] leading-[21px] text-muted-foreground">{item.tips}</Text>
                    </Collapsible>
                  ) : null}
                  {item.videoUrl ? (
                    <Pressable accessibilityRole="link" onPress={() => item.videoUrl && Linking.openURL(item.videoUrl)} className="min-h-[44px] flex-row items-center gap-stack active:opacity-70">
                      <SymbolView {...symbolProps("play.circle")} size={18} tintColor={colors.primary} />
                      <Text className="flex-1 font-medium text-[15px] leading-[20px] text-secondary-foreground">Ver execução</Text>
                      <SymbolView {...symbolProps("chevron.right")} size={15} tintColor={colors.mutedForeground} />
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </Card>
          );
        }}
      />

      {workout ? (
        <View
          onLayout={(event) => setBarHeight(Math.ceil(event.nativeEvent.layout.height))}
          className="absolute bottom-0 left-0 right-0 border-t-hairline border-foreground/10 bg-background"
          style={{ paddingHorizontal: space.margin, paddingTop: space.item, paddingBottom: insets.bottom + space.item }}
        >
          <View style={readable}>
            {live?.restEndsAt != null ? (
              <View className="mb-item min-h-[60px] flex-row items-center rounded-card border-hairline border-primary/40 bg-card px-inset">
                <View className="flex-1" accessible accessibilityLabel="Intervalo de descanso">
                  <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">Descanso</Text>
                  <Countdown
                    to={new Date(live.restEndsAt)}
                    size={22}
                    weight="semibold"
                    color={colors.primary}
                    onEnd={() => {
                      success();
                      endRest();
                    }}
                  />
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Mais 15 segundos de descanso" onPress={() => { tick(); addRest(15); }} className="min-h-[44px] min-w-[64px] items-center justify-center rounded-control bg-foreground/[0.07] px-item active:opacity-70">
                  <Text className="font-strong text-[15px] leading-[20px] text-foreground">+15 s</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="Pular o descanso" onPress={() => { tick(); endRest(); }} className="ml-stack min-h-[44px] min-w-[64px] items-center justify-center rounded-control bg-foreground/[0.07] px-item active:opacity-70">
                  <Text className="font-strong text-[15px] leading-[20px] text-foreground">Pular</Text>
                </Pressable>
              </View>
            ) : null}
            {data?.doneToday ? (
              <View accessibilityRole="text" className="min-h-[54px] flex-row items-center justify-center gap-stack rounded-[16px] bg-sage px-inset">
                <SymbolView {...symbolProps("checkmark.circle.fill", { android: "check_circle" })} size={18} tintColor={colors.sageForeground} />
                <Text className="font-strong text-[15px] leading-[20px] text-sage-foreground">Treino de hoje registrado</Text>
              </View>
            ) : (
              <Button size="large" onPress={() => { tick(); setAsking(true); }}>
                Concluir treino
              </Button>
            )}
          </View>
        </View>
      ) : null}

      <Modal visible={asking} transparent animationType="slide" onRequestClose={() => setAsking(false)}>
        <Pressable className="flex-1 bg-background/60" accessibilityLabel="Fechar" onPress={() => setAsking(false)} />
        <View className="rounded-t-[24px] border-t-hairline border-foreground/15 bg-card" style={{ paddingHorizontal: space.margin, paddingTop: space.margin, paddingBottom: insets.bottom + space.margin }}>
          <View style={readable}>
            <Text accessibilityRole="header" className="font-strong text-[22px] leading-[28px] text-foreground">Como foi o esforço?</Text>
            <View className="mt-inset gap-stack">
              {EFFORTS.map((effort, i) => (
                <Pressable
                  key={effort.value}
                  accessibilityRole="button"
                  accessibilityLabel={`${effort.label}. ${effort.detail}`}
                  disabled={saving}
                  onPress={() => finish(effort.value)}
                  className={saving ? "min-h-[60px] flex-row items-center gap-item rounded-control border-hairline border-foreground/10 bg-secondary px-inset opacity-50" : "min-h-[60px] flex-row items-center gap-item rounded-control border-hairline border-foreground/10 bg-secondary px-inset active:bg-foreground/15"}
                >
                  {/* Effort as a small scale: one more mark per step. */}
                  <View className="flex-row items-end gap-[3px]" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                    {EFFORTS.map((_, step) => (
                      <View key={step} className={step <= i ? "w-[5px] rounded-full bg-primary" : "w-[5px] rounded-full bg-foreground/15"} style={{ height: 8 + step * 4 }} />
                    ))}
                  </View>
                  <View className="flex-1">
                    <Text className="font-strong text-[17px] leading-[22px] text-foreground">{effort.label}</Text>
                    <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{effort.detail}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
            {saving ? <Text className="mt-item font-body text-[15px] leading-[20px] text-muted-foreground">Registrando…</Text> : null}
            {problem ? <Text className="mt-item font-body text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}
