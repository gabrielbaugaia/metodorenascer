import { Stack } from "expo-router";
import * as Crypto from "expo-crypto";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Toggle } from "@/components/native";
import { NO_ACCESS, Notice, remoteState, RowLine, ScreenTitle, SectionTitle } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { ApiError, listCardio, logCardio, type ListCardioOutput, type LogCardioInput } from "@/lib/api.gen";
import { saoPauloDay } from "@/lib/day";
import { longDate, one } from "@/lib/format";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { typedNumber } from "@/lib/number-input";
import { keepForLater } from "@/lib/outbox-store";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Session = ListCardioOutput["sessions"][number];
type Kind = LogCardioInput["kind"];

const KINDS: { value: Kind; label: string }[] = [
  { value: "esteira", label: "Esteira" },
  { value: "rua", label: "Corrida" },
  { value: "caminhada", label: "Caminhada" },
  { value: "bike", label: "Bike" },
  { value: "eliptico", label: "Elíptico" },
  { value: "natacao", label: "Natação" },
  { value: "outro", label: "Outro" },
];
const kindLabel = (value: string) => KINDS.find((k) => k.value === value)?.label ?? "Cardio";

export default function Cardio() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const cardio = useRemote(listCardio, true);
  const [kind, setKind] = useState<Kind>("esteira");
  const [minutes, setMinutes] = useState("");
  const [distance, setDistance] = useState("");
  const [fasting, setFasting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const data = cardio.data;
  const pending = remoteState(cardio, "Seu cardio");

  const save = async () => {
    if (saving) return;
    const durationMin = typedNumber(minutes);
    const distanceKm = typedNumber(distance);
    if (durationMin === null && distanceKm === null) return setProblem("Informe a duração ou a distância.");
    if (durationMin !== null && (durationMin < 1 || durationMin > 600)) return setProblem("A duração fica entre 1 e 600 minutos.");
    if (distanceKm !== null && (distanceKm < 0.1 || distanceKm > 300)) return setProblem("A distância fica entre 0,1 e 300 km.");
    setSaving(true);
    setProblem(null);
    // The same identifier goes with every attempt, so the session is stored once.
    const clientId = Crypto.randomUUID();
    const record: LogCardioInput = {
      kind,
      fasting,
      clientId,
      performedOn: saoPauloDay(),
      ...(durationMin !== null ? { durationMin: Math.round(durationMin) } : {}),
      ...(distanceKm !== null ? { distanceKm } : {}),
    };
    const clear = (message: string) => {
      setMinutes("");
      setDistance("");
      setFasting(false);
      success();
      toast.show({ message });
    };
    try {
      const session = await logCardio(record);
      if (data) cardio.set({ ...data, sessions: [session, ...data.sessions] });
      clear("Cardio registrado");
    } catch (error) {
      if (error instanceof ApiError) {
        setProblem(error.status === 403 ? "Seu plano não está ativo para registrar cardio." : "Não foi possível registrar agora. Tente de novo em instantes.");
      } else if (error instanceof BackendUnavailableError) {
        setProblem("O registro funciona no app instalado no celular.");
      } else {
        // No answer from the server: the session stays on the phone and is sent when the connection returns.
        await keepForLater("cardio", clientId, record);
        if (data)
          cardio.set({
            ...data,
            sessions: [
              { id: clientId, date: record.performedOn ?? "", kind, durationMin: record.durationMin ?? null, distanceKm: record.distanceKm ?? null, kcal: null, avgHr: null, fasting },
              ...data.sessions,
            ],
          });
        clear("Sem conexão: o cardio ficou guardado e será enviado sozinho");
      }
    } finally {
      setSaving(false);
    }
  };

  const header = (
    <View>
      <ScreenTitle title="Cardio" detail="Registro à parte do treino de força" />
      {pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <Notice {...NO_ACCESS} />
      ) : (
        <View>
          <SectionTitle>Sessão de hoje</SectionTitle>
          <View className="flex-row flex-wrap gap-stack">
            {KINDS.map((option) => {
              const on = option.value === kind;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    tick();
                    setKind(option.value);
                  }}
                  className={on ? "min-h-[44px] justify-center rounded-control bg-primary px-inset active:opacity-80" : "min-h-[44px] justify-center rounded-control bg-secondary px-inset active:opacity-80"}
                >
                  <Text className={on ? "font-medium text-[15px] leading-[20px] text-primary-foreground" : "font-medium text-[15px] leading-[20px] text-foreground"}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <View className="mt-inset flex-row gap-item">
            <View className="flex-1">
              <Text className="mb-stack font-medium text-[15px] leading-[20px] text-foreground">Minutos</Text>
              <Input accessibilityLabel="Duração em minutos" value={minutes} onChangeText={setMinutes} keyboardType="number-pad" placeholder="30" placeholderTextColor={colors.mutedForeground} className="font-body text-[17px]" />
            </View>
            <View className="flex-1">
              <Text className="mb-stack font-medium text-[15px] leading-[20px] text-foreground">Distância (km)</Text>
              <Input accessibilityLabel="Distância em quilômetros" value={distance} onChangeText={setDistance} keyboardType="decimal-pad" placeholder="5,0" placeholderTextColor={colors.mutedForeground} className="font-body text-[17px]" />
            </View>
          </View>
          <View className="mt-item">
            <Toggle label="Em jejum" value={fasting} onChange={setFasting} />
          </View>
          {problem ? <Text className="mt-item font-body text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
          <View className="mt-inset">
            <GlassButton label={saving ? "Registrando…" : "Registrar cardio"} prominent fullWidth tint={accentDeep} onPress={save} />
          </View>
          {data && data.sessions.length > 0 ? <SectionTitle>Últimas sessões</SectionTitle> : null}
        </View>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={{ headerShown: true, title: "", headerBackTitle: "Treino", headerShadowVisible: false, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.primary }} />
      <FlatList<Session>
        data={data?.hasAccess ? data.sessions : []}
        keyExtractor={(session) => session.id}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderItem={({ item, index }) => (
          <View className="min-h-[64px] flex-row items-center">
            {index > 0 ? <RowLine /> : null}
            <View className="flex-1 py-stack">
              <Text className="font-medium text-[17px] leading-[22px] text-foreground">{kindLabel(item.kind)}</Text>
              <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">
                {longDate(item.date)}
                {item.fasting ? ", em jejum" : ""}
              </Text>
            </View>
            {item.durationMin !== null ? (
              <View className="flex-row items-baseline">
                <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{item.durationMin}</Text>
                <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">min</Text>
              </View>
            ) : item.distanceKm !== null ? (
              <View className="flex-row items-baseline">
                <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{one(item.distanceKm)}</Text>
                <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">km</Text>
              </View>
            ) : null}
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}
