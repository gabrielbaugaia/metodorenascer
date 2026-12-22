import { useRouter } from "expo-router";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { useState } from "react";
import { FlatList, Linking, Pressable, RefreshControl, Text, View } from "react-native";

import { SectionTitle, useTabInsets } from "@/components/screen";
import { IconTile, LetterTile, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, FeatureCard } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { Row } from "@/components/ui/Row";
import { getEvolution, getFoodDay, getTraining, listCardio } from "@/lib/api.gen";
import { saoPauloDay } from "@/lib/day";
import { type DayFacts, dayReading, daysBetween, nextStep, type ReadingKey, type ReadingRow } from "@/lib/day-reading";
import { one } from "@/lib/format";
import { tick } from "@/lib/haptics";
import { type DaySummary, formatSleep, noReadings, type Workout } from "@/lib/health-days";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { space, tabular, useThemeColors } from "@/lib/theme";
import { rememberTraining } from "@/lib/training-store";
import { useHealth } from "@/lib/use-health";
import { useRemote } from "@/lib/use-remote";
import { exerciseCount, nextWorkoutKey, workoutLetter } from "@/lib/workout-progress";
import { useDoneWorkouts } from "@/lib/workout-progress-store";
import { useActiveWorkout } from "@/lib/workout-session";

const WEEKDAY = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const SHORT_DAY = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const LETTER = ["D", "S", "T", "Q", "Q", "S", "S"];
const MONTH = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const BAR_HEIGHT = 56;

const parseDay = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
};
const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const clock = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const greeting = (hour: number) => (hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite");

type Reading = { sf: SFSymbol; android: AndroidSymbol; label: string; value: string | null; unit: string };

function readings(day: DaySummary): Reading[] {
  const sleep = day.sleepMinutes === null ? null : formatSleep(day.sleepMinutes);
  return [
    { sf: "bed.double.fill", android: "bed", label: "Sono", value: sleep ? `${sleep.hours}h${String(sleep.minutes).padStart(2, "0")}` : null, unit: "" },
    { sf: "heart.fill", android: "favorite", label: "Repouso", value: day.restingHr === null ? null : String(day.restingHr), unit: "bpm" },
    { sf: "waveform.path.ecg", android: "monitor_heart", label: "VFC", value: day.hrvMs === null ? null : String(day.hrvMs), unit: "ms" },
    { sf: "flame.fill", android: "local_fire_department", label: "Calorias ativas", value: day.activeKcal === null ? null : thousands(day.activeKcal), unit: "kcal" },
    { sf: "timer", android: "timer", label: "Exercício", value: day.exerciseMinutes === null ? null : String(day.exerciseMinutes), unit: "min" },
    { sf: "figure.walk", android: "directions_walk", label: "Distância", value: day.distanceKm === null ? null : day.distanceKm.toFixed(1).replace(".", ","), unit: "km" },
  ];
}

const ROW_SYMBOL: Record<ReadingKey, { sf: SFSymbol; android: AndroidSymbol }> = {
  treino: { sf: "dumbbell.fill", android: "fitness_center" },
  dieta: { sf: "fork.knife", android: "restaurant" },
  recuperacao: { sf: "bed.double.fill", android: "bed" },
  cardio: { sf: "figure.run", android: "directions_run" },
  checkin: { sf: "camera.fill", android: "photo_camera" },
};

export default function Hoje() {
  const tabInsets = useTabInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { session, loading } = useSession();
  const signedIn = Boolean(session);
  const training = useRemote(async () => {
    const data = await getTraining();
    rememberTraining(data);
    return data;
  }, signedIn);
  const food = useRemote(getFoodDay, signedIn);
  const cardio = useRemote(listCardio, signedIn);
  const evolution = useRemote(getEvolution, signedIn);
  const live = useActiveWorkout();
  const done = useDoneWorkouts();
  const health = useHealth();
  const [picked, setPicked] = useState<string | null>(null);

  const today = saoPauloDay();
  const now = new Date();
  const data = training.data;
  const access = Boolean(data?.hasAccess);
  const workouts = data?.plan?.workouts ?? [];
  const key = data && workouts.length > 0 ? nextWorkoutKey(workouts.map((w) => w.key), done, data.completedThisWeek, live?.key ?? null) : null;
  const workoutIndex = Math.max(0, workouts.findIndex((w) => w.key === key));
  const workout = workouts[workoutIndex];
  const inProgress = Boolean(workout && live?.key === workout.key);

  // The watch, in one of its real states. Nothing is shown that the watch did not record.
  const snapshot = health.snapshot;
  const watchDays = snapshot?.days ?? [];
  const lastDay = watchDays.length - 1;
  const dayIndex = Math.max(0, picked ? watchDays.findIndex((d) => d.date === picked) : lastDay);
  const day = watchDays[dayIndex] ?? watchDays[lastDay];
  const todayReading = watchDays[lastDay];
  const hasReadings = snapshot !== null && !noReadings(watchDays);
  const recovery: DayFacts["recovery"] =
    health.availability.kind === "unavailable"
      ? { kind: "unavailable" }
      : health.status === "disconnected"
        ? { kind: "disconnected" }
        : !snapshot && health.status === "reading"
          ? { kind: "reading" }
          : hasReadings && todayReading
            ? { kind: "ok", sleepMinutes: todayReading.sleepMinutes, restingHr: todayReading.restingHr, hrvMs: todayReading.hrvMs }
            : { kind: "no-data" };

  const cardioSessions = cardio.data?.hasAccess ? cardio.data.sessions : null;
  const lastCheckin = evolution.data?.weights[0];
  const facts: DayFacts = {
    training: data && access ? { hasPlan: workouts.length > 0, doneToday: data.doneToday, inProgress, nextLabel: workout?.label ?? null } : null,
    food: food.data?.hasAccess ? { kcal: food.data.totals.calories, targetKcal: food.data.targets?.calories ?? null, entries: food.data.entries.length } : null,
    recovery,
    cardio: cardioSessions
      ? {
          minutesToday: cardioSessions.filter((s) => s.date.slice(0, 10) === today).reduce((sum, s) => sum + (s.durationMin ?? 0), 0),
          daysSinceLast: cardioSessions[0] ? daysBetween(cardioSessions[0].date, today) : null,
        }
      : null,
    checkin: evolution.data && access ? { daysSinceLast: lastCheckin ? daysBetween(saoPauloDay(new Date(lastCheckin.date)), today) : null } : null,
  };
  const rows = access ? dayReading(facts) : [];
  const step = nextStep(rows);

  const openWorkout = () => {
    if (!workout) return router.push("/(tabs)/treino");
    router.push({ pathname: "/treino/[key]", params: { key: workout.key } });
  };
  const openCheckin = () => {
    const weight = evolution.data?.currentWeightKg;
    router.push({ pathname: "/checkin", params: weight != null ? { peso: one(weight) } : {} });
  };
  const open = (target: ReadingKey, row?: ReadingRow) => {
    if (target === "treino") return openWorkout();
    if (target === "dieta") return router.push("/diario");
    if (target === "cardio") return router.push("/cardio");
    if (target === "recuperacao") return router.push("/conectar");
    if (row?.state === "done") return router.push("/(tabs)/evolucao");
    openCheckin();
  };

  const plain = (title: string, body: string, action?: { label: string; onPress: () => void }) => (
    <FeatureCard>
      <Text className="font-strong text-[17px] leading-[22px] text-foreground">{title}</Text>
      <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground">{body}</Text>
      {action ? (
        <Button size="large" className="mt-inset" onPress={action.onPress}>
          {action.label}
        </Button>
      ) : null}
    </FeatureCard>
  );
  const skeleton = <View accessibilityLabel="Carregando" className="h-[268px] rounded-hero bg-card" />;

  // What leads the reading: the workout when it is the next step, another missing record, or nothing pending.
  const lead =
    step?.key === "treino" && workout ? (
      <View>
        <View className="flex-row items-center gap-item">
          <LetterTile letter={workoutLetter(workout.label, workoutIndex)} size={52} />
          <View className="flex-1">
            <Text className="font-strong text-[22px] leading-[28px] text-foreground">{workout.label}</Text>
            {workout.focus ? <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{workout.focus}</Text> : null}
          </View>
        </View>
        <View className="mt-item flex-row flex-wrap gap-stack">
          {inProgress ? <StatusBadge state="active" label="Em andamento" /> : null}
          <StatusBadge state="neutral" label={exerciseCount(workout.exercises.length)} />
          {workout.durationMin ? <StatusBadge state="neutral" label={`${Math.round(workout.durationMin)} min`} /> : null}
        </View>
        <Button size="large" className="mt-inset" icon="play.fill" android="play_arrow" onPress={() => { tick(); openWorkout(); }}>
          {step.cta}
        </Button>
      </View>
    ) : step ? (
      <View>
        <View className="flex-row items-center gap-item">
          <IconTile {...ROW_SYMBOL[step.key]} size={52} />
          <Text className="flex-1 font-strong text-[20px] leading-[26px] text-foreground">{step.title}</Text>
        </View>
        <Button size="large" className="mt-inset" onPress={() => { tick(); open(step.key); }}>
          {step.cta}
        </Button>
      </View>
    ) : (
      <View>
        <View className="flex-row items-center gap-item">
          <IconTile sf="checkmark" done size={52} />
          <View className="flex-1">
            <Text className="font-strong text-[20px] leading-[26px] text-foreground">{workouts.length === 0 ? "Seu treino está a caminho" : "Nada pendente agora"}</Text>
            <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{workouts.length === 0 ? "Ele aparece aqui assim que for publicado." : "Os registros de hoje estão em dia."}</Text>
          </View>
        </View>
        <Button size="large" variant="secondary" className="mt-inset" icon="figure.run" android="directions_run" onPress={() => router.push("/cardio")}>
          Registrar cardio
        </Button>
      </View>
    );

  const reading = loading ? (
    skeleton
  ) : !signedIn || training.status === "signed-out" ? (
    plain("Sua leitura do dia começa aqui", "Entre com a sua conta para ver treino, alimentação e recuperação.", { label: "Entrar", onPress: () => router.push("/entrar") })
  ) : !data ? (
    training.status === "loading" ? (
      skeleton
    ) : training.status === "unavailable" ? (
      plain("Leitura indisponível aqui", "Os dados da sua conta aparecem no app instalado no celular.")
    ) : (
      plain("Não foi possível carregar a leitura", "Confira a sua conexão.", { label: "Tentar de novo", onPress: () => { training.reload(); food.reload(); cardio.reload(); evolution.reload(); } })
    )
  ) : !access ? (
    plain("Seu plano não está ativo", "A leitura do dia aparece aqui com o plano ativo.", { label: "Ver meu plano", onPress: () => router.push("/plano") })
  ) : (
    <FeatureCard>
      {lead}
      {rows.filter((row) => row.key !== step?.key).length > 0 ? (
        <View className="-mx-inset mt-inset">
          {rows
            .filter((row) => row.key !== step?.key)
            .map((row) => (
              <Row key={row.key} {...ROW_SYMBOL[row.key]} label={row.label} detail={row.value} action={row.action} done={row.state === "done"} onPress={() => open(row.key, row)} />
            ))}
        </View>
      ) : null}
    </FeatureCard>
  );

  const storeName = health.availability.kind === "health-connect" ? "Health Connect" : "app Saúde";
  const date = day ? parseDay(day.date) : now;
  const isToday = dayIndex === lastDay;
  const peak = Math.max(1, ...watchDays.map((d) => d.steps ?? 0));
  const dayName = isToday ? "Hoje" : (SHORT_DAY[date.getDay()] ?? "");
  const watchCard = (sf: SFSymbol, android: AndroidSymbol, title: string, body: string, action?: { label: string; onPress: () => void }) => (
    <Card className="p-inset">
      <View className="flex-row items-center gap-item">
        <IconTile sf={sf} android={android} />
        <View className="flex-1">
          <Text className="font-medium text-[17px] leading-[22px] text-foreground">{title}</Text>
          <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{body}</Text>
        </View>
      </View>
      {action ? (
        <Button variant="secondary" className="mt-item" onPress={action.onPress}>
          {action.label}
        </Button>
      ) : null}
    </Card>
  );

  // One state at a time: unavailable here, not connected, reading, connected without readings, or the real figures.
  const watch =
    health.availability.kind === "unavailable" ? (
      watchCard("applewatch", "watch", "Indisponível aqui", health.availability.reason)
    ) : health.status === "disconnected" ? (
      watchCard("applewatch", "watch", "Relógio não conectado", "Passos, sono e frequência aparecem aqui.", { label: "Conectar relógio", onPress: () => router.push("/conectar") })
    ) : !snapshot ? (
      health.status === "failed" ? (
        watchCard("exclamationmark.triangle", "warning", `Não foi possível ler o ${storeName}`, "Tente de novo em instantes.", { label: "Tentar de novo", onPress: () => void health.refresh() })
      ) : (
        <View accessibilityLabel="Lendo o relógio" className="gap-item">
          <View className="h-[150px] rounded-card bg-card" />
          <View className="h-[88px] rounded-card bg-card" />
        </View>
      )
    ) : !hasReadings || !day ? (
      watchCard("lock", "lock", "Sem leituras nesta semana", `O relógio está conectado, mas o ${storeName} não entregou dados. Confira a permissão de leitura.`, {
        label: "Abrir ajustes",
        onPress: () => void Linking.openSettings().catch(() => {}),
      })
    ) : (
      <View>
        <Card className="p-inset">
          <View className="flex-row items-center gap-item" accessible accessibilityLabel={day.steps === null ? `${dayName}, passos sem leitura` : `${dayName}, ${day.steps} passos`}>
            <IconTile sf="figure.walk" android="directions_walk" />
            <View className="flex-1">
              <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">{isToday ? "Passos hoje" : `Passos, ${WEEKDAY[date.getDay()]} ${date.getDate()} de ${MONTH[date.getMonth()]}`}</Text>
              <Text className={day.steps === null ? "font-strong text-[28px] leading-[34px] text-muted-foreground" : "font-strong text-[28px] leading-[34px] text-foreground"} style={tabular}>
                {day.steps === null ? "—" : thousands(day.steps)}
              </Text>
            </View>
          </View>
          {/* The week: seven days, the chosen one at full strength and named in bold. */}
          <View className="mt-item flex-row" accessibilityRole="tablist">
            {watchDays.map((d, i) => {
              const selected = i === dayIndex;
              const height = Math.max(4, Math.round(((d.steps ?? 0) / peak) * BAR_HEIGHT));
              const weekday = parseDay(d.date).getDay();
              return (
                <Pressable
                  key={d.date}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  aria-selected={selected}
                  accessibilityLabel={`${WEEKDAY[weekday]}, ${d.steps === null ? "sem leitura" : `${d.steps} passos`}`}
                  onPress={() => {
                    tick();
                    setPicked(i === lastDay ? null : d.date);
                  }}
                  className="min-h-[44px] flex-1 items-center justify-end active:opacity-70"
                >
                  <View style={{ height: BAR_HEIGHT, justifyContent: "flex-end" }}>
                    <View className={selected ? "w-[18px] rounded-[5px] bg-primary" : "w-[18px] rounded-[5px] bg-foreground/15"} style={{ height }} />
                  </View>
                  <View className={selected ? "mt-stack min-w-[26px] items-center rounded-full bg-foreground px-[6px]" : "mt-stack min-w-[26px] items-center px-[6px]"}>
                    <Text className={selected ? "font-strong text-[13px] leading-[20px] text-background" : "font-body text-[13px] leading-[20px] text-muted-foreground"}>{LETTER[weekday]}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Card>
        <View className="mt-item gap-item">
          {[0, 2, 4].map((start) => (
            <View key={start} className="flex-row gap-item">
              {readings(day)
                .slice(start, start + 2)
                .map((tile) => (
                  <MetricTile key={tile.label} {...tile} />
                ))}
            </View>
          ))}
        </View>
        <SectionTitle>Treinos do relógio</SectionTitle>
      </View>
    );

  const showWorkouts = snapshot !== null && hasReadings;
  const header = (
    <View>
      <Text className="font-medium text-[15px] leading-[20px] text-muted-foreground">{greeting(now.getHours())}</Text>
      <Text accessibilityRole="header" className="font-display text-[28px] leading-[34px] text-foreground" style={{ letterSpacing: -0.4 }}>
        {SHORT_DAY[now.getDay()]}, {now.getDate()} de {MONTH[now.getMonth()]}
      </Text>
      <Text accessibilityRole="header" className="mb-item mt-margin font-strong text-[17px] leading-[22px] text-foreground">
        Leitura do dia
      </Text>
      {reading}
      <SectionTitle>Relógio</SectionTitle>
      {watch}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList<Workout>
        data={showWorkouts && snapshot ? snapshot.workouts : []}
        keyExtractor={(w) => w.id}
        ListHeaderComponent={header}
        ListFooterComponent={
          showWorkouts && snapshot ? (
            <Text className="mt-inset font-body text-[13px] leading-[18px] text-muted-foreground">
              {health.status === "failed" ? `Não foi possível atualizar. Puxe para tentar de novo.` : `Atualizado às ${clock(snapshot.readAt)}.`}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          showWorkouts ? (
            <Card className="min-h-[64px] justify-center px-inset">
              <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">Nenhum treino nos últimos sete dias.</Text>
            </Card>
          ) : undefined
        }
        ItemSeparatorComponent={() => <View className="h-stack" />}
        refreshControl={
          signedIn || snapshot ? (
            <RefreshControl
              refreshing={health.status === "reading" && snapshot !== null}
              onRefresh={() => {
                void health.refresh();
                training.reload();
                food.reload();
                cardio.reload();
                evolution.reload();
              }}
              tintColor={colors.primary}
            />
          ) : undefined
        }
        contentContainerStyle={{ ...readable, ...tabInsets, paddingHorizontal: space.margin }}
        renderItem={({ item }) => {
          const start = new Date(item.start);
          const minutes = Math.max(1, Math.round((new Date(item.end).getTime() - start.getTime()) / 60000));
          return (
            <Card className="min-h-[68px] flex-row items-center gap-item px-inset py-item">
              <IconTile sf="figure.run" android="directions_run" />
              <View className="flex-1">
                <Text className="font-medium text-[17px] leading-[22px] text-foreground">{item.kind}</Text>
                <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">
                  {SHORT_DAY[start.getDay()]}, {clock(item.start)}
                </Text>
              </View>
              <View className="flex-row items-baseline">
                <Text className="font-strong text-[22px] leading-[28px] text-foreground" style={tabular}>
                  {minutes}
                </Text>
                <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">min</Text>
              </View>
            </Card>
          );
        }}
      />
    </View>
  );
}
