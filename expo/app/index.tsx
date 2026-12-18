import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassButton } from "@/components/ui/GlassButton";
import { tick } from "@/lib/haptics";
import { type DaySummary, formatSleep, type Workout } from "@/lib/health-days";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
import { useHealth } from "@/lib/use-health";

const WEEKDAY = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const LETTER = ["D", "S", "T", "Q", "Q", "S", "S"];
const MONTH = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const RULE_HEIGHT = 72;
const ACTION_HEIGHT = 52;

const parseDay = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
};
const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const clock = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

type Reading = { symbol: Parameters<typeof symbolProps>[0]; android: NonNullable<Parameters<typeof symbolProps>[1]>["android"]; label: string; value: string | null; unit: string };

function readings(day: DaySummary): Reading[] {
  const sleep = day.sleepMinutes === null ? null : formatSleep(day.sleepMinutes);
  return [
    { symbol: "bed.double.fill", android: "bed", label: "Sono", value: sleep ? `${sleep.hours} h ${String(sleep.minutes).padStart(2, "0")}` : null, unit: "min" },
    { symbol: "heart.fill", android: "favorite", label: "Frequência em repouso", value: day.restingHr === null ? null : String(day.restingHr), unit: "bpm" },
    { symbol: "waveform.path.ecg", android: "monitor_heart", label: "Variabilidade (VFC)", value: day.hrvMs === null ? null : String(day.hrvMs), unit: "ms" },
    { symbol: "flame.fill", android: "local_fire_department", label: "Calorias ativas", value: day.activeKcal === null ? null : thousands(day.activeKcal), unit: "kcal" },
    { symbol: "timer", android: "timer", label: "Exercício", value: day.exerciseMinutes === null ? null : String(day.exerciseMinutes), unit: "min" },
    { symbol: "figure.walk", android: "directions_walk", label: "Distância", value: day.distanceKm === null ? null : day.distanceKm.toFixed(1).replace(".", ","), unit: "km" },
  ];
}

export default function Hoje() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { snapshot, status, availability, refresh } = useHealth();
  const last = snapshot.days.length - 1;
  const [picked, setPicked] = useState<string | null>(null);
  const index = Math.max(0, picked ? snapshot.days.findIndex((d) => d.date === picked) : last);
  const day = snapshot.days[index] ?? snapshot.days[last];
  const example = snapshot.source === "exemplo";
  const canConnect = availability.kind !== "unavailable";
  const showAction = example;

  if (!day) return <View className="flex-1 bg-background" />;

  const date = parseDay(day.date);
  const isToday = index === last;
  const peak = Math.max(1, ...snapshot.days.map((d) => d.steps ?? 0));
  const storeName = availability.kind === "health-connect" ? "Health Connect" : "app Saúde";

  const header = (
    <View>
      <Text className="font-medium text-[15px] leading-[20px] text-muted-foreground">
        {isToday ? "Hoje" : WEEKDAY[date.getDay()]}, {date.getDate()} de {MONTH[date.getMonth()]}
      </Text>

      <View className="mt-stack flex-row items-baseline" accessible accessibilityLabel={day.steps === null ? "Passos sem leitura" : `${day.steps} passos`}>
        <Text className="font-display text-[76px] leading-[90px] text-foreground" style={{ fontVariant: ["tabular-nums"], letterSpacing: -2 }}>
          {day.steps === null ? "—" : thousands(day.steps)}
        </Text>
        <Text className="ml-stack font-body text-[17px] leading-[22px] text-muted-foreground">passos</Text>
      </View>

      {/* The week as a bronze rule: seven days, the chosen one at full strength. */}
      <View className="mt-inset flex-row" accessibilityRole="tablist">
        {snapshot.days.map((d, i) => {
          const selected = i === index;
          const height = Math.max(4, Math.round(((d.steps ?? 0) / peak) * RULE_HEIGHT));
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
              <View style={{ height: RULE_HEIGHT, justifyContent: "flex-end" }}>
                <View className={selected ? "w-[22px] rounded-[6px] bg-primary" : "w-[22px] rounded-[6px] bg-primary/30"} style={{ height }} />
              </View>
              <Text className={selected ? "mt-stack font-strong text-[13px] leading-[18px] text-foreground" : "mt-stack font-body text-[13px] leading-[18px] text-muted-foreground"}>
                {LETTER[weekday]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View className="mt-group">
        {readings(day).map((row, i) => (
          <View key={row.label} className="min-h-[56px] flex-row items-center">
            <SymbolView {...symbolProps(row.symbol, { android: row.android })} size={22} tintColor={colors.primary} />
            <View className="ml-inset min-h-[56px] flex-1 flex-row items-center">
              {i > 0 ? <View className="absolute left-0 right-0 top-0 h-hairline bg-border" /> : null}
              <Text className="flex-1 font-body text-[17px] leading-[22px] text-foreground">{row.label}</Text>
              <View className="flex-row items-baseline">
                <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {row.value ?? "—"}
                </Text>
                {row.value === null ? null : <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">{row.unit}</Text>}
              </View>
            </View>
          </View>
        ))}
      </View>

      <Text className="mb-item mt-group font-strong text-[13px] leading-[18px] text-muted-foreground">Treinos registrados pelo relógio</Text>
    </View>
  );

  const footer = (
    <View className="mt-pause">
      <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">
        {example
          ? "Exemplo. Estes números dão lugar aos seus quando o relógio for conectado."
          : status === "failed"
            ? `Não foi possível ler o ${storeName} agora. Puxe para tentar de novo.`
            : `Lido do ${storeName} às ${clock(snapshot.readAt)}.`}
      </Text>
      <Text className="mt-group font-display text-[22px] leading-[28px] text-foreground" style={{ letterSpacing: -0.4 }}>
        Gabriel Baú
      </Text>
      <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">Consultoria</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList<Workout>
        data={snapshot.workouts}
        keyExtractor={(w) => w.id}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        ListEmptyComponent={
          <Text className="font-body text-[17px] leading-[22px] text-muted-foreground">Nenhum treino registrado nos últimos sete dias.</Text>
        }
        refreshControl={example ? undefined : <RefreshControl refreshing={status === "reading"} onRefresh={refresh} tintColor={colors.primary} />}
        contentContainerStyle={{
          ...readable,
          paddingTop: insets.top + space.inset,
          paddingHorizontal: space.margin,
          paddingBottom: insets.bottom + space.group + (showAction ? ACTION_HEIGHT + space.group : 0),
        }}
        renderItem={({ item, index: i }) => {
          const start = new Date(item.start);
          const minutes = Math.max(1, Math.round((new Date(item.end).getTime() - start.getTime()) / 60000));
          return (
            <View className="min-h-[56px] flex-row items-center">
              {i > 0 ? <View className="absolute left-0 right-0 top-0 h-hairline bg-border" /> : null}
              <View className="flex-1">
                <Text className="font-medium text-[17px] leading-[22px] text-foreground">{item.kind}</Text>
                <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">
                  {WEEKDAY[start.getDay()]}, {clock(item.start)}
                </Text>
              </View>
              <View className="flex-row items-baseline">
                <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {minutes}
                </Text>
                <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">min</Text>
              </View>
            </View>
          );
        }}
      />

      {showAction ? (
        <View className="absolute bottom-0 left-0 right-0" pointerEvents="box-none">
          <LinearGradient colors={[`${colors.background}00`, colors.background]} style={{ height: space.group }} pointerEvents="none" />
          <View className="bg-background" style={{ paddingHorizontal: space.margin, paddingBottom: insets.bottom + space.item }}>
            <View style={readable}>
              {canConnect ? (
                <GlassButton label="Conectar meu relógio" prominent fullWidth tint={accentDeep} onPress={() => router.push("/conectar")} />
              ) : (
                <View accessibilityRole="text" className="min-h-[52px] items-center justify-center rounded-control bg-secondary px-inset py-stack">
                  <Text className="text-center font-body text-[15px] leading-[20px] text-muted-foreground">{availability.reason}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}
