import { Stack } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { SegmentedControl } from "@/components/native";
import { NO_ACCESS, Notice, remoteState, RowLine, ScreenTitle, SectionTitle } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { addFoods, type AddFoodsInput, ApiError, getFoodDay, type GetFoodDayOutput, removeFood, scanMeal, type ScanMealOutput } from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { typedNumber } from "@/lib/number-input";
import { photoPickerAvailable, pickPhoto, PHOTO_PROBLEM } from "@/lib/photo-picker";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Entry = GetFoodDayOutput["entries"][number];
type Meal = AddFoodsInput["meal"];
type Found = ScanMealOutput["foods"][number];
const MEALS: { value: Meal; label: string }[] = [
  { value: "breakfast", label: "Café" },
  { value: "lunch", label: "Almoço" },
  { value: "dinner", label: "Jantar" },
  { value: "snack", label: "Lanche" },
];
const mealLabel = (value: string) => MEALS.find((m) => m.value === value)?.label ?? "Lanche";
const sum = (entries: Entry[]) =>
  entries.reduce((acc, e) => ({ calories: acc.calories + e.calories, proteinG: acc.proteinG + e.proteinG, carbsG: acc.carbsG + e.carbsG, fatG: acc.fatG + e.fatG }), { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 });

export default function Diario() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const remote = useRemote(getFoodDay, true);
  const [meal, setMeal] = useState<Meal>("lunch");
  const [name, setName] = useState("");
  const [kcal, setKcal] = useState("");
  const [found, setFound] = useState<Found[] | null>(null);
  const [working, setWorking] = useState<"scan" | "add" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const data = remote.data;
  const pending = remoteState(remote, "Seu diário");
  const totals = data ? sum(data.entries) : null;

  const append = (entries: Entry[]) => {
    if (data) remote.set({ ...data, entries: [...data.entries, ...entries] });
  };
  const scan = async (from: "camera" | "library") => {
    if (working) return;
    tick();
    setProblem(null);
    const picked = await pickPhoto(from).catch(() => ({ kind: "unavailable" as const }));
    if (picked.kind === "denied" || picked.kind === "unavailable" || picked.kind === "too-large") return setProblem(PHOTO_PROBLEM[picked.kind]);
    if (picked.kind !== "picked") return;
    setWorking("scan");
    setFound(null);
    try {
      const result = await scanMeal({ jpegBase64: picked.photo.base64 });
      if (result.foods.length === 0) setProblem("Não encontrei alimentos nessa foto. Tente outra, com o prato inteiro e boa luz.");
      else setFound(result.foods);
    } catch (error) {
      setProblem(
        error instanceof ApiError && error.status === 413
          ? "Esta foto é grande demais para enviar. Escolha outra ou tire uma nova pelo app."
          : error instanceof ApiError && error.status === 400
            ? "A foto não pôde ser lida. Escolha outra."
            : error instanceof ApiError && error.status === 401
              ? "Sua sessão terminou. Entre de novo em Perfil."
              : "Não foi possível ler a foto agora. Tente de novo em instantes.",
      );
    } finally {
      setWorking(null);
    }
  };
  const confirmFound = async () => {
    if (!found || working) return;
    setWorking("add");
    try {
      append((await addFoods({ meal, foods: found })).entries);
      setFound(null);
      success();
      toast.show({ message: "Refeição registrada" });
    } catch {
      setProblem("Não foi possível registrar agora. A leitura continua aqui: tente de novo.");
    } finally {
      setWorking(null);
    }
  };
  const addTyped = async () => {
    if (working) return;
    const calories = typedNumber(kcal);
    if (!name.trim()) return setProblem("Informe o alimento.");
    if (calories === null || calories > 5000) return setProblem("Informe as calorias, até 5000.");
    setWorking("add");
    setProblem(null);
    try {
      append((await addFoods({ meal, foods: [{ name: name.trim(), portion: "", calories, proteinG: 0, carbsG: 0, fatG: 0 }] })).entries);
      setName("");
      setKcal("");
      success();
    } catch {
      setProblem("Não foi possível registrar agora. Confira a conexão e tente de novo.");
    } finally {
      setWorking(null);
    }
  };
  const remove = (entry: Entry) => {
    if (!data) return;
    remote.set({ ...data, entries: data.entries.filter((e) => e.id !== entry.id) });
    removeFood({ id: entry.id }).then(
      () =>
        toast.show({
          message: "Registro removido",
          action: {
            label: "Desfazer",
            onPress: () => {
              const again = MEALS.find((m) => m.value === entry.meal)?.value ?? "snack";
              addFoods({ meal: again, foods: [{ name: entry.name, portion: entry.portion, calories: entry.calories, proteinG: entry.proteinG, carbsG: entry.carbsG, fatG: entry.fatG }] }).then(remote.reload, remote.reload);
            },
          },
        }),
      () => {
        remote.reload();
        toast.show({ message: "Não foi possível remover o registro" });
      },
    );
  };

  const header = (
    <View>
      <ScreenTitle title="Diário de hoje" />
      {pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <Notice {...NO_ACCESS} />
      ) : data && totals ? (
        <View>
          <View className="mt-group flex-row items-baseline">
            <Text className="font-display text-[68px] leading-[80px] text-foreground" style={{ fontVariant: ["tabular-nums"], letterSpacing: -1.5 }}>{Math.round(totals.calories)}</Text>
            <Text className="ml-stack font-body text-[17px] leading-[22px] text-muted-foreground">{data.targets && data.targets.calories > 0 ? `de ${Math.round(data.targets.calories)} kcal` : "kcal"}</Text>
          </View>
          <Text className="font-body text-[15px] leading-[20px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            Proteína {Math.round(totals.proteinG)} g, carboidrato {Math.round(totals.carbsG)} g, gordura {Math.round(totals.fatG)} g
          </Text>

          <SectionTitle>Registrar</SectionTitle>
          <SegmentedControl options={MEALS} value={meal} onChange={setMeal} />
          <View className="mt-inset flex-row gap-item">
            <View className="flex-1"><GlassButton label="Foto do prato" prominent fullWidth tint={accentDeep} onPress={() => void scan("camera")} /></View>
            <View className="flex-1"><GlassButton label="Da galeria" fullWidth onPress={() => void scan("library")} /></View>
          </View>
          {photoPickerAvailable ? null : <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">A câmera chega na próxima atualização do app instalado.</Text>}
          {working === "scan" ? (
            <View accessibilityLiveRegion="polite" className="mt-inset">
              <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">Lendo a foto do prato…</Text>
              <View className="mt-item h-[20px] w-[80%] rounded-control bg-muted" />
              <View className="mt-item h-[20px] w-[60%] rounded-control bg-muted" />
            </View>
          ) : null}
          {found ? (
            <View className="mt-inset">
              {found.map((food, index) => (
                <View key={`${food.name}-${index}`} className="min-h-[52px] flex-row items-center">
                  {index > 0 ? <RowLine /> : null}
                  <View className="flex-1">
                    <Text className="font-medium text-[17px] leading-[22px] text-foreground">{food.name}</Text>
                    {food.portion ? <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{food.portion}</Text> : null}
                  </View>
                  <Text className="ml-item font-body text-[15px] leading-[20px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>{Math.round(food.calories)} kcal</Text>
                </View>
              ))}
              <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">Valores estimados pela foto.</Text>
              <View className="mt-item flex-row gap-item">
                <View className="flex-1"><GlassButton label={working === "add" ? "Registrando…" : `Registrar no ${mealLabel(meal).toLowerCase()}`} prominent fullWidth tint={accentDeep} onPress={() => void confirmFound()} /></View>
                <Pressable accessibilityRole="button" onPress={() => setFound(null)} className="min-h-[44px] justify-center px-stack active:opacity-70">
                  <Text className="font-medium text-[17px] leading-[22px] text-primary">Descartar</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
          <View className="mt-inset flex-row gap-item">
            <View className="flex-[2]">
              <Input accessibilityLabel="Alimento" value={name} onChangeText={setName} placeholder="Alimento" placeholderTextColor={colors.mutedForeground} className="font-body text-[17px]" />
            </View>
            <View className="flex-1">
              <Input accessibilityLabel="Calorias" value={kcal} onChangeText={setKcal} keyboardType="number-pad" placeholder="kcal" placeholderTextColor={colors.mutedForeground} onSubmitEditing={() => void addTyped()} className="font-body text-[17px]" />
            </View>
          </View>
          <Pressable accessibilityRole="button" onPress={() => void addTyped()} className="mt-stack min-h-[44px] justify-center self-start active:opacity-70">
            <Text className="font-medium text-[17px] leading-[22px] text-primary">Adicionar alimento</Text>
          </Pressable>
          {problem ? <Text accessibilityLiveRegion="polite" className="mt-stack font-body text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
          <SectionTitle>Hoje</SectionTitle>
          {data.entries.length === 0 ? <Text className="font-body text-[17px] leading-[24px] text-muted-foreground">O que você registrar aparece aqui, com o total do dia.</Text> : null}
        </View>
      ) : null}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={stackHeader("Dieta", colors)} />
      <FlatList<Entry>
        data={data?.hasAccess ? data.entries : []}
        keyExtractor={(entry) => entry.id}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderItem={({ item, index }) => (
          <View className="min-h-[64px] flex-row items-center">
            {index > 0 ? <RowLine /> : null}
            <View className="flex-1 py-stack">
              <Text className="font-medium text-[17px] leading-[22px] text-foreground">{item.name}</Text>
              <Text className="font-body text-[15px] leading-[20px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {mealLabel(item.meal)}, {Math.round(item.calories)} kcal
              </Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={`Remover ${item.name}`} onPress={() => remove(item)} className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-70">
              <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">Remover</Text>
            </Pressable>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}
