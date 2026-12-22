import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { ScreenTitle, SectionTitle } from "@/components/screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { ApiError, createCheckin, type CreateCheckinInput, uploadCheckinPhoto } from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { typedNumber } from "@/lib/number-input";
import { cameraNeedsPrimer, type PickedPhoto, photoPickerAvailable, pickPhoto, PHOTO_PROBLEM } from "@/lib/photo-picker";
import { checkinSendProblem } from "@/lib/problem-text";
import { symbolProps } from "@/lib/symbols";
import { space, tabular, useThemeColors } from "@/lib/theme";

type View3 = keyof CreateCheckinInput["photos"];
const VIEWS: { key: View3; label: string; hint: string }[] = [
  { key: "frente", label: "Frente", hint: "De pé, braços soltos ao lado do corpo." },
  { key: "lado", label: "Lado", hint: "De perfil, olhando para a frente." },
  { key: "costas", label: "Costas", hint: "De costas, na mesma distância das outras." },
];

export default function Checkin() {
  const { peso } = useLocalSearchParams<{ peso?: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const toast = useToast();
  const [weight, setWeight] = useState(peso ?? "");
  const [note, setNote] = useState("");
  const [photos, setPhotos] = useState<Partial<Record<View3, PickedPhoto>>>({});
  const [active, setActive] = useState<View3>("frente");
  // Shown once before the system asks about the camera.
  const [primer, setPrimer] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const current = VIEWS.find((view) => view.key === active) ?? VIEWS[0]!;
  const chosen = VIEWS.filter((view) => photos[view.key]);

  const pick = async (from: "camera" | "library", explained = false) => {
    tick();
    setProblem(null);
    if (from === "camera" && !explained && (await cameraNeedsPrimer())) return setPrimer(true);
    setPrimer(false);
    const view = active;
    const result = await pickPhoto(from).catch(() => ({ kind: "unavailable" as const }));
    // A cancelled or refused pick changes nothing: weight, note and the photos already chosen stay.
    if (result.kind === "denied" || result.kind === "unavailable" || result.kind === "too-large") return setProblem(PHOTO_PROBLEM[result.kind]);
    if (result.kind !== "picked") return;
    const next = { ...photos, [view]: result.photo };
    setPhotos(next);
    const empty = VIEWS.find((v) => !next[v.key]);
    if (empty) setActive(empty.key);
  };

  const send = async () => {
    if (progress) return;
    const weightKg = typedNumber(weight);
    if (weightKg === null || weightKg < 25 || weightKg > 350) return setProblem("Informe o seu peso de hoje, em kg.");
    if (chosen.length === 0) return setProblem("Adicione pelo menos uma foto.");
    setProblem(null);
    try {
      const paths: CreateCheckinInput["photos"] = {};
      for (const [i, view] of chosen.entries()) {
        setProgress(`Enviando foto ${i + 1} de ${chosen.length}`);
        const photo = photos[view.key];
        if (photo) paths[view.key] = (await uploadCheckinPhoto({ view: view.key, jpegBase64: photo.base64 })).path;
      }
      setProgress("Registrando o check-in");
      const created = await createCheckin({ weightKg, photos: paths, ...(note.trim() ? { note: note.trim() } : {}) });
      success();
      toast.show({ message: "Check-in registrado" });
      // The check-in opens next, where the photos can be compared.
      router.replace({ pathname: "/analise/[id]", params: { id: created.id } });
    } catch (error) {
      setProblem(checkinSendProblem(error instanceof BackendUnavailableError ? "unavailable" : error instanceof ApiError ? error.status : null));
    } finally {
      setProgress(null);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={stackHeader("Evolução", colors)} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}>
        <ScreenTitle title="Check-in" />

        <Card className="mt-margin items-center px-inset py-margin">
          <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">Peso de hoje</Text>
          <View className="mt-inline flex-row items-baseline justify-center gap-stack">
            <View className="w-[28px]" />
            <TextInput
              accessibilityLabel="Peso de hoje em quilos"
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              placeholder="0,0"
              placeholderTextColor={colors.mutedForeground}
              maxLength={6}
              className="min-h-[56px] w-[150px] text-center font-strong text-[40px] text-foreground"
              style={tabular}
            />
            <Text className="w-[28px] font-body text-[17px] leading-[22px] text-muted-foreground">kg</Text>
          </View>
        </Card>

        <View className="mb-item mt-group flex-row items-baseline justify-between">
          <Text accessibilityRole="header" className="font-strong text-[17px] leading-[22px] text-foreground">
            Fotos
          </Text>
          <Text className="font-medium text-[15px] leading-[20px] text-muted-foreground">
            {chosen.length} de {VIEWS.length}
          </Text>
        </View>
        <View accessibilityRole="radiogroup" accessibilityLabel="Qual foto adicionar" className="flex-row gap-stack">
          {VIEWS.map((view) => {
            const photo = photos[view.key];
            const selected = view.key === active;
            return (
              <Pressable
                key={view.key}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                aria-checked={selected}
                accessibilityLabel={`${view.label}, ${photo ? "foto escolhida" : "sem foto"}`}
                onPress={() => {
                  tick();
                  setActive(view.key);
                }}
                className="flex-1 active:opacity-80"
              >
                <View className={selected ? "overflow-hidden rounded-card border-[2px] border-foreground bg-card" : "overflow-hidden rounded-card border-[2px] border-foreground/10 bg-card"} style={{ aspectRatio: 3 / 4 }}>
                  {photo ? (
                    <Image source={{ uri: photo.uri }} contentFit="cover" style={{ flex: 1 }} />
                  ) : (
                    <View className="flex-1 items-center justify-center">
                      <SymbolView {...symbolProps("figure.stand", { android: "accessibility_new" })} size={44} tintColor={colors.border} />
                    </View>
                  )}
                  {photo ? (
                    <View className="absolute right-[6px] top-[6px] h-[24px] w-[24px] items-center justify-center rounded-full bg-sage">
                      <SymbolView {...symbolProps("checkmark")} size={13} tintColor={colors.sageForeground} />
                    </View>
                  ) : null}
                </View>
                <Text className={selected ? "mt-inline text-center font-strong text-[15px] leading-[20px] text-foreground" : "mt-inline text-center font-medium text-[15px] leading-[20px] text-muted-foreground"}>{view.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text className="mt-item font-body text-[15px] leading-[20px] text-muted-foreground">{current.hint}</Text>
        <View className="mt-item flex-row gap-stack">
          <Button variant="secondary" className="flex-1" icon="camera.fill" android="photo_camera" disabled={!photoPickerAvailable} accessibilityLabel={`Tirar foto de ${current.label.toLowerCase()}`} onPress={() => void pick("camera")}>
            Câmera
          </Button>
          <Button variant="secondary" className="flex-1" icon="photo" android="image" disabled={!photoPickerAvailable} accessibilityLabel={`Escolher foto de ${current.label.toLowerCase()} da galeria`} onPress={() => void pick("library")}>
            Galeria
          </Button>
        </View>
        {photoPickerAvailable ? null : <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">A câmera e a galeria chegam na próxima atualização do app instalado.</Text>}
        {primer ? (
          <View className="mt-item rounded-control border-hairline border-primary/40 bg-primary/15 p-inset">
            <Text className="font-body text-[15px] leading-[21px] text-foreground">A câmera é usada só para as fotos do check-in, vistas por você e pela Equipe GB.</Text>
            <Button className="mt-item" onPress={() => void pick("camera", true)}>
              Continuar
            </Button>
          </View>
        ) : null}

        <SectionTitle>Observação</SectionTitle>
        <Input accessibilityLabel="Observação, opcional" value={note} onChangeText={setNote} multiline maxLength={1000} placeholder="Como foi a semana (opcional)" placeholderTextColor={colors.mutedForeground} className="min-h-[72px]" style={{ textAlignVertical: "top" }} />

        {problem ? (
          <Text accessibilityLiveRegion="polite" className="mt-item font-body text-[15px] leading-[20px] text-destructive">
            {problem}
          </Text>
        ) : null}
        <Button size="large" className="mt-group" loading={progress !== null} onPress={() => void send()}>
          {progress ?? "Enviar check-in"}
        </Button>
        <View className="mt-item flex-row items-center gap-stack">
          <SymbolView {...symbolProps("lock.fill", { android: "lock" })} size={13} tintColor={colors.mutedForeground} />
          <Text className="flex-1 font-body text-[13px] leading-[18px] text-muted-foreground">Fotos privadas: só você e a Equipe GB veem.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
