import { Stack } from "expo-router";
import * as Crypto from "expo-crypto";
import { useState } from "react";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { FlatList, KeyboardAvoidingView, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Toggle } from "@/components/native";
import { stackHeader } from "@/components/choice";
import { NoAccessNotice, remoteState, ScreenTitle, SectionTitle } from "@/components/screen";
import { IconTile, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { ApiError, listCardio, logCardio, type ListCardioOutput, type LogCardioInput } from "@/lib/api.gen";
import { saoPauloDay } from "@/lib/day";
import { longDate, one } from "@/lib/format";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { typedNumber } from "@/lib/number-input";
import { keepForLater } from "@/lib/outbox-store";
import { space, tabular, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Session = ListCardioOutput["sessions"][number];
type Kind = LogCardioInput["kind"];

const KINDS: { value: Kind; label: string; sf: SFSymbol; android: AndroidSymbol }[] = [
  { value: "esteira", label: "Esteira", sf: "figure.run", android: "directions_run" },
  { value: "rua", label: "Corrida", sf: "figure.run", android: "directions_run" },
  { value: "caminhada", label: "Caminhada", sf: "figure.walk", android: "directions_walk" },
  { value: "bike", label: "Bike", sf: "bicycle", android: "pedal_bike" },
  { value: "eliptico", label: "Elíptico", sf: "figure.elliptical", android: "fitness_center" },
  { value: "natacao", label: "Natação", sf: "figure.pool.swim", android: "pool" },
  { value: "outro", label: "Outro", sf: "heart", android: "favorite" },
];
const kindOf = (value: string) => KINDS.find((k) => k.value === value);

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
      <ScreenTitle title="Cardio" />
      {pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <NoAccessNotice />
      ) : (
        <View>
          <Card className="mt-margin p-inset">
            <Text className="mb-stack font-medium text-[13px] leading-[18px] text-muted-foreground">Tipo</Text>
            <View accessibilityRole="radiogroup" accessibilityLabel="Tipo de cardio" className="flex-row flex-wrap gap-stack">
              {KINDS.map((option) => (
                <Chip key={option.value} label={option.label} selected={option.value === kind} onPress={() => setKind(option.value)} />
              ))}
            </View>
            <View className="mt-inset flex-row gap-item">
              <Field className="flex-1" label="Duração" unit="min" accessibilityLabel="Duração em minutos" value={minutes} onChangeText={setMinutes} keyboardType="number-pad" placeholder="30" />
              <Field className="flex-1" label="Distância" unit="km" accessibilityLabel="Distância em quilômetros" value={distance} onChangeText={setDistance} keyboardType="decimal-pad" placeholder="5,0" />
            </View>
            <View className="mt-inset h-hairline bg-foreground/10" />
            <View className="mt-stack">
              <Toggle label="Em jejum" value={fasting} onChange={setFasting} />
            </View>
            {problem ? <Text className="mt-stack font-body text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
            <Button size="large" className="mt-inset" loading={saving} onPress={save}>
              {saving ? "Registrando…" : "Registrar cardio"}
            </Button>
          </Card>
          {data && data.sessions.length > 0 ? <SectionTitle>Últimas sessões</SectionTitle> : null}
        </View>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={stackHeader("Treino", colors)} />
      <FlatList<Session>
        data={data?.hasAccess ? data.sessions : []}
        keyExtractor={(session) => session.id}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View className="h-stack" />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderItem={({ item }) => {
          const known = kindOf(item.kind);
          return (
            <Card className="min-h-[68px] flex-row items-center gap-item px-inset py-item">
              <IconTile sf={known?.sf ?? "heart"} android={known?.android ?? "favorite"} />
              <View className="flex-1">
                <Text className="font-medium text-[17px] leading-[22px] text-foreground">{known?.label ?? "Cardio"}</Text>
                <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{longDate(item.date)}</Text>
              </View>
              {item.fasting ? <StatusBadge state="neutral" label="Jejum" /> : null}
              <View className="items-end">
                {item.durationMin !== null ? (
                  <View className="flex-row items-baseline">
                    <Text className="font-strong text-[17px] leading-[22px] text-foreground" style={tabular}>{item.durationMin}</Text>
                    <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">min</Text>
                  </View>
                ) : null}
                {item.distanceKm !== null ? (
                  <View className="flex-row items-baseline">
                    <Text className={item.durationMin !== null ? "font-medium text-[13px] leading-[18px] text-secondary-foreground" : "font-strong text-[17px] leading-[22px] text-foreground"} style={tabular}>{one(item.distanceKm)}</Text>
                    <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">km</Text>
                  </View>
                ) : null}
              </View>
            </Card>
          );
        }}
      />
    </KeyboardAvoidingView>
  );
}
