import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RowLine, ScreenTitle, SectionTitle } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { ApiError, createCheckin, type CreateCheckinInput, uploadCheckinPhoto } from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { typedNumber } from "@/lib/number-input";
import { type PickedPhoto, photoPickerAvailable, pickPhoto, PHOTO_PROBLEM } from "@/lib/photo-picker";
import { accentDeep, space, useThemeColors } from "@/lib/theme";

type View3 = keyof CreateCheckinInput["photos"];
const VIEWS: { key: View3; label: string; hint: string }[] = [
  { key: "frente", label: "Frente", hint: "De pé, braços soltos ao lado do corpo" },
  { key: "lado", label: "Lado", hint: "De perfil, olhando para a frente" },
  { key: "costas", label: "Costas", hint: "De costas, mesma distância das outras" },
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
  const [progress, setProgress] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const pick = async (view: View3, from: "camera" | "library") => {
    tick();
    setProblem(null);
    const result = await pickPhoto(from).catch(() => ({ kind: "unavailable" as const }));
    if (result.kind === "picked") setPhotos((current) => ({ ...current, [view]: result.photo }));
    if (result.kind === "denied" || result.kind === "unavailable" || result.kind === "too-large") setProblem(PHOTO_PROBLEM[result.kind]);
  };

  const send = async () => {
    if (progress) return;
    const weightKg = typedNumber(weight);
    const chosen = VIEWS.filter((view) => photos[view.key]);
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
      toast.show({ message: "Check-in enviado para a Equipe GB" });
      // The check-in opens next, where the photos can be compared.
      router.replace({ pathname: "/analise/[id]", params: { id: created.id } });
    } catch (error) {
      setProblem(
        error instanceof BackendUnavailableError
          ? "O envio funciona no app instalado no celular."
          : error instanceof ApiError && error.status === 403
            ? "Seu plano não está ativo para enviar check-in."
            : error instanceof ApiError && error.status === 413
              ? "Uma das fotos é grande demais para enviar. Escolha essa foto de novo."
              : error instanceof ApiError && error.status === 401
                ? "Sua sessão terminou. Entre de novo em Perfil; as fotos continuam aqui enquanto esta tela estiver aberta."
                : error instanceof ApiError && error.status === 400
                  ? "Uma das fotos não pôde ser lida. Escolha a foto de novo."
              : "Não foi possível enviar agora. Suas fotos continuam aqui: confira a conexão e tente de novo.",
      );
    } finally {
      setProgress(null);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={{ headerShown: true, title: "", headerBackTitle: "Evolução", headerShadowVisible: false, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.primary }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}>
        <ScreenTitle title="Check-in" detail="Peso de hoje e fotos de frente, lado e costas" />

        <SectionTitle>Peso de hoje (kg)</SectionTitle>
        <Input accessibilityLabel="Peso de hoje em quilos" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="82,5" placeholderTextColor={colors.mutedForeground} className="font-body text-[17px]" />

        <SectionTitle>Fotos</SectionTitle>
        {VIEWS.map((view, i) => {
          const photo = photos[view.key];
          return (
            <View key={view.key} className="min-h-[96px] flex-row items-center py-item">
              {i > 0 ? <RowLine /> : null}
              {photo ? (
                <Image source={{ uri: photo.uri }} accessibilityLabel={`Foto de ${view.label.toLowerCase()} escolhida`} contentFit="cover" style={{ width: 60, height: 80, borderRadius: 8 }} />
              ) : (
                <View className="h-[80px] w-[60px] rounded-[8px] bg-muted" />
              )}
              <View className="ml-item flex-1">
                <Text className="font-medium text-[17px] leading-[22px] text-foreground">{view.label}</Text>
                <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{view.hint}</Text>
                <View className="mt-inline flex-row">
                  <Pressable accessibilityRole="button" accessibilityLabel={`Tirar foto de ${view.label.toLowerCase()}`} disabled={!photoPickerAvailable} onPress={() => pick(view.key, "camera")} className="mr-inset min-h-[44px] justify-center active:opacity-70">
                    <Text className="font-medium text-[15px] leading-[20px] text-primary">Câmera</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Escolher foto de ${view.label.toLowerCase()} da galeria`} disabled={!photoPickerAvailable} onPress={() => pick(view.key, "library")} className="min-h-[44px] justify-center active:opacity-70">
                    <Text className="font-medium text-[15px] leading-[20px] text-primary">Galeria</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })}
        {photoPickerAvailable ? null : (
          <Text className="mt-stack font-body text-[15px] leading-[20px] text-muted-foreground">A câmera e a galeria chegam na próxima atualização do app instalado.</Text>
        )}

        <SectionTitle>Observação (opcional)</SectionTitle>
        <Input accessibilityLabel="Observação" value={note} onChangeText={setNote} multiline maxLength={1000} placeholder="Como foi a semana" placeholderTextColor={colors.mutedForeground} className="min-h-[88px] font-body text-[17px]" style={{ textAlignVertical: "top" }} />

        {problem ? <Text className="mt-item font-body text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
        <View className="mt-group">
          <GlassButton label={progress ?? "Enviar check-in"} prominent fullWidth tint={accentDeep} onPress={send} />
        </View>
        <Text className="mt-item font-body text-[13px] leading-[18px] text-muted-foreground">As fotos ficam guardadas na sua área privada e são vistas apenas por você e pela Equipe GB.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
