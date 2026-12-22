import { useRouter } from "expo-router";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";

import { useTabInsets } from "@/components/screen";
import { IconTile, LetterTile, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, FeatureCard } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { getTraining } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { type DaySummary, formatSleep, noReadings, type Workout } from "@/lib/health-days";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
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

/** The day's action: the next workout with its way in, or what stands between the student and it. */
function TodayAction() {
  const router = useRouter();
  const { session, loading } = useSession();
  const training = useRemote(async () => {
    const data = await getTraining();
    rememberTraining(data);
    return data;
  }, Boolean(session));
  const live = useActiveWorkout();
  const done = useDoneWorkouts();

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

  if (loading) return <View accessibilityLabel="Carregando" className="h-[148px] rounded-hero bg-card" />;
  if (!session || training.status === "signed-out") return plain("Seu treino espera por você", "Entre com a sua conta de aluno.", { label: "Entrar", onPress: () => router.push("/entrar") });
  const data = training.data;
  if (!data) {
    if (training.status === "loading") return <View accessibilityLabel="Carregando" className="h-[148px] rounded-hero bg-card" />;
    if (training.status === "unavailable") return plain("Treino indisponível aqui", "Os dados da sua conta aparecem no app instalado no celular.");
    return plain("Não foi possível carregar o treino", "Confira a sua conexão.", { label: "Tentar de novo", onPress: training.reload });
  }
  if (!data.hasAccess) return plain("Seu plano não está ativo", "O treino aparece aqui com o plano ativo.", { label: "Ver meu plano", onPress: () => router.push("/plano") });
  const workouts = data.plan?.workouts ?? [];
  if (workouts.length === 0) return plain("Seu treino está a caminho", "Ele aparece aqui assim que a Equipe GB publicar.");

  const key = nextWorkoutKey(workouts.map((w) => w.key), done, data.completedThisWeek, live?.key ?? null);
  const index = Math.max(0, workouts.findIndex((w) => w.key === key));
  const workout = workouts[index];
  if (!workout) return null;
  const inProgress = live?.key === workout.key;
  const open = () => {
    tick();
    router.push({ pathname: "/treino/[key]", params: { key: workout.key } });
  };

  return (
    <FeatureCard>
      <View className="flex-row items-center justify-between">
        <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">{inProgress ? "Treino em andamento" : data.doneToday ? "Próximo treino" : "Treino de hoje"}</Text>
        {data.doneToday && !inProgress ? <StatusBadge state="done" label="Hoje concluído" /> : inProgress ? <StatusBadge state="active" label="Em andamento" /> : null}
      </View>
      <View className="mt-item flex-row items-center gap-item">
        <LetterTile letter={workoutLetter(workout.label, index)} size={52} />
        <View className="flex-1">
          <Text className="font-strong text-[22px] leading-[28px] text-foreground">{workout.label}</Text>
          {workout.focus ? <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{workout.focus}</Text> : null}
        </View>
      </View>
      <View className="mt-item flex-row flex-wrap gap-stack">
        <StatusBadge state="neutral" label={exerciseCount(workout.exercises.length)} />
        {workout.durationMin ? <StatusBadge state="neutral" label={`${Math.round(workout.durationMin)} min`} /> : null}
      </View>
      {data.doneToday && !inProgress ? (
        <Button size="large" variant="secondary" className="mt-inset" icon="figure.run" android="directions_run" onPress={() => router.push("/cardio")}>
          Registrar cardio
        </Button>
      ) : (
        <Button size="large" className="mt-inset" icon="play.fill" android="play_arrow" onPress={open}>
          {inProgress ? "Continuar treino" : "Começar treino"}
        </Button>
      )}
      {data.doneToday && !inProgress ? (
        <Pressable accessibilityRole="button" onPress={open} className="mt-inline min-h-[44px] items-center justify-center active:opacity-70">
          <Text className="font-medium text-[15px] leading-[20px] text-secondary-foreground">Ver treino</Text>
        </Pressable>
      ) : null}
    </FeatureCard>
  );
}

export default function Hoje() {
  const tabInsets = useTabInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { snapshot, status, availability, refresh } = useHealth();
  const last = snapshot.days.length - 1;
  const [picked, setPicked] = useState<string | null>(null);
  const index = Math.max(0, picked ? snapshot.days.findIndex((d) => d.date === picked) : last);
  const day = snapshot.days[index] ?? snapshot.days[last];
  const example = snapshot.source === "exemplo";
  const canConnect = availability.kind !== "unavailable";

  if (!day) return <View className="flex-1 bg-background" />;

  const date = parseDay(day.date);
  const isToday = index === last;
  const peak = Math.max(1, ...snapshot.days.map((d) => d.steps ?? 0));
  const storeName = availability.kind === "health-connect" ? "Health Connect" : "app Saúde";
  const tiles = readings(day);
  const dayName = isToday ? "Hoje" : (SHORT_DAY[date.getDay()] ?? "");

  const header = (
    <View>
      <Text className="font-medium text-[15px] leading-[20px] text-muted-foreground">{greeting(new Date().getHours())}</Text>
      <Text accessibilityRole="header" className="font-display text-[28px] leading-[34px] text-foreground" style={{ letterSpacing: -0.4 }}>
        {SHORT_DAY[new Date().getDay()]}, {new Date().getDate()} de {MONTH[new Date().getMonth()]}
      </Text>

      <View className="mt-margin">
        <TodayAction />
      </View>

      {example && canConnect ? (
        <Pressable accessibilityRole="button" onPress={() => router.push("/conectar")} className="mt-item active:opacity-80">
          <Card className="min-h-[64px] flex-row items-center gap-item px-inset">
            <IconTile sf="applewatch" android="watch" />
            <Text className="flex-1 font-medium text-[17px] leading-[22px] text-foreground">Conectar meu relógio</Text>
            <SymbolView {...symbolProps("chevron.right")} size={15} tintColor={colors.mutedForeground} />
          </Card>
        </Pressable>
      ) : null}

      <View className="mb-item mt-group flex-row items-center justify-between">
        <Text accessibilityRole="header" className="font-strong text-[17px] leading-[22px] text-foreground">Atividade</Text>
        {example ? <StatusBadge state="neutral" label="Exemplo" /> : null}
      </View>

      <Card className="p-inset">
        <View className="flex-row items-center gap-item" accessible accessibilityLabel={day.steps === null ? `${dayName}, passos sem leitura` : `${dayName}, ${day.steps} passos`}>
          <IconTile sf="figure.walk" android="directions_walk" />
          <View className="flex-1">
            <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">Passos · {isToday ? "hoje" : `${WEEKDAY[date.getDay()]}, ${date.getDate()} de ${MONTH[date.getMonth()]}`}</Text>
            <Text className={day.steps === null ? "font-strong text-[28px] leading-[34px] text-muted-foreground" : "font-strong text-[28px] leading-[34px] text-foreground"} style={tabular}>
              {day.steps === null ? "—" : thousands(day.steps)}
            </Text>
          </View>
        </View>
        {/* The week: seven days, the chosen one at full strength and named in bold. */}
        <View className="mt-item flex-row" accessibilityRole="tablist">
          {snapshot.days.map((d, i) => {
            const selected = i === index;
            const height = Math.max(4, Math.round(((d.steps ?? 0) / peak) * BAR_HEIGHT));
            const weekday = parseDay(d.date).getDay();
            return (
              <Pressable
                key={d.date}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                accessibilityLabel={`${WEEKDAY[weekday]}, ${d.steps === null ? "sem leitura" : `${d.steps} passos`}`}
                onPress={() => {
                  tick();
                  setPicked(i === last ? null : d.date);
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
            {tiles.slice(start, start + 2).map((tile) => (
              <MetricTile key={tile.label} {...tile} />
            ))}
          </View>
        ))}
      </View>

      <Text accessibilityRole="header" className="mb-item mt-group font-strong text-[17px] leading-[22px] text-foreground">Treinos do relógio</Text>
    </View>
  );

  const footer = (
    <Text className="mt-inset font-body text-[13px] leading-[18px] text-muted-foreground">
      {example
        ? canConnect
          ? "Números de exemplo até o relógio ser conectado."
          : `Exemplo. ${availability.reason}`
        : status === "failed"
          ? `Não foi possível ler o ${storeName}. Puxe para tentar de novo.`
          : noReadings(snapshot.days)
            ? `Nenhuma leitura do ${storeName} nesta semana. Confira a permissão nos ajustes do celular; o restante do app funciona sem o relógio.`
            : `Atualizado às ${clock(snapshot.readAt)}.`}
    </Text>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList<Workout>
        data={snapshot.workouts}
        keyExtractor={(w) => w.id}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        ListEmptyComponent={
          <Card className="min-h-[64px] justify-center px-inset">
            <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">Nenhum treino nos últimos sete dias.</Text>
          </Card>
        }
        ItemSeparatorComponent={() => <View className="h-stack" />}
        refreshControl={example ? undefined : <RefreshControl refreshing={status === "reading"} onRefresh={refresh} tintColor={colors.primary} />}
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
