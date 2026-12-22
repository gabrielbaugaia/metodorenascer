import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { NoAccessNotice, remoteState, ScreenTitle, SectionTitle } from "@/components/screen";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field } from "@/components/ui/Input";
import { ProgressBar } from "@/components/ui/Progress";
import { useToast } from "@/components/ui/Toast";
import { addFoods, type AddFoodsInput, ApiError, getFoodDay, type GetFoodDayOutput, removeFood, scanMeal, type ScanMealOutput } from "@/lib/api.gen";
import { dayTotals, entryMacros, macrosNote } from "@/lib/food-day";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { typedNumber } from "@/lib/number-input";
import { mealScanProblem } from "@/lib/problem-text";
import { cameraNeedsPrimer, photoPickerAvailable, pickPhoto, PHOTO_PROBLEM } from "@/lib/photo-picker";
import { symbolProps } from "@/lib/symbols";
import { space, tabular, useThemeColors } from "@/lib/theme";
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
const grams = (n: number) => String(Math.round(n));

export default function Diario() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const remote = useRemote(getFoodDay, true);
  const [meal, setMeal] = useState<Meal>("lunch");
  const [name, setName] = useState("");
  const [kcal, setKcal] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [typing, setTyping] = useState(false);
  // Shown once before the system asks about the camera.
  const [primer, setPrimer] = useState(false);
  const [found, setFound] = useState<Found[] | null>(null);
  const [working, setWorking] = useState<"scan" | "add" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const data = remote.data;
  const pending = remoteState(remote, "Seu diário");
  const totals = data ? dayTotals(data.entries) : null;
  const note = totals ? macrosNote(totals) : null;
  const target = data?.targets && data.targets.calories > 0 ? data.targets : null;

  const append = (entries: Entry[]) => {
    if (data) remote.set({ ...data, entries: [...data.entries, ...entries] });
  };
  const scan = async (from: "camera" | "library", explained = false) => {
    if (working) return;
    tick();
    setProblem(null);
    if (from === "camera" && !explained && (await cameraNeedsPrimer())) return setPrimer(true);
    setPrimer(false);
    const picked = await pickPhoto(from).catch(() => ({ kind: "unavailable" as const }));
    if (picked.kind === "denied" || picked.kind === "unavailable" || picked.kind === "too-large") return setProblem(PHOTO_PROBLEM[picked.kind]);
    if (picked.kind !== "picked") return;
    setWorking("scan");
    try {
      const result = await scanMeal({ jpegBase64: picked.photo.base64 });
      if (result.foods.length === 0) setProblem("Não encontrei alimentos nessa foto. Tente outra, com o prato inteiro e boa luz.");
      else setFound(result.foods);
    } catch (error) {
      setProblem(mealScanProblem(error instanceof ApiError ? error.status : null));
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
    // Macros are optional; left empty they stay "not informed" instead of a typed zero.
    const macro = (text: string, max: number) => {
      const value = text.trim() ? typedNumber(text) : 0;
      return value !== null && value >= 0 && value <= max ? value : null;
    };
    const proteinG = macro(protein, 500);
    const carbsG = macro(carbs, 1000);
    const fatG = macro(fat, 500);
    if (proteinG === null || carbsG === null || fatG === null) return setProblem("Confira os macros: só números, em gramas.");
    setWorking("add");
    setProblem(null);
    try {
      append((await addFoods({ meal, foods: [{ name: name.trim(), portion: "", calories, proteinG, carbsG, fatG }] })).entries);
      setName("");
      setKcal("");
      setProtein("");
      setCarbs("");
      setFat("");
      toast.show({ message: "Alimento registrado" });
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
        <NoAccessNotice />
      ) : data && totals ? (
        <View>
          <Card className="mt-margin p-inset">
            <View className="flex-row items-baseline" accessible accessibilityLabel={target ? `${Math.round(totals.calories)} de ${Math.round(target.calories)} quilocalorias` : `${Math.round(totals.calories)} quilocalorias hoje`}>
              <Text className="font-strong text-[28px] leading-[34px] text-foreground" style={tabular}>
                {Math.round(totals.calories)}
              </Text>
              <Text className="ml-stack font-body text-[15px] leading-[20px] text-muted-foreground">{target ? `de ${Math.round(target.calories)} kcal` : "kcal hoje"}</Text>
            </View>
            {target ? (
              <View className="mt-item">
                <ProgressBar value={totals.calories / target.calories} label="Calorias do dia em relação à meta" />
              </View>
            ) : null}
            {data.entries.length === 0 ? null : totals.withMacros === 0 ? (
              <View className="mt-item">
                <StatusBadge state="pending" label="Macros não informados" />
              </View>
            ) : (
              <View>
                <View className="mt-item flex-row gap-inset">
                  {(
                    [
                      ["Proteína", totals.proteinG, target?.proteinG ?? 0],
                      ["Carboidrato", totals.carbsG, target?.carbsG ?? 0],
                      ["Gordura", totals.fatG, target?.fatG ?? 0],
                    ] as const
                  ).map(([label, value, goal]) => (
                    <View key={label} className="flex-1" accessible accessibilityLabel={`${label}, ${grams(value)} gramas`}>
                      <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">{label}</Text>
                      <View className="flex-row items-baseline">
                        <Text className="font-strong text-[17px] leading-[22px] text-foreground" style={tabular}>
                          {grams(value)}
                        </Text>
                        <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">{goal > 0 ? `/ ${grams(goal)} g` : "g"}</Text>
                      </View>
                    </View>
                  ))}
                </View>
                {note ? <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">{note}</Text> : null}
              </View>
            )}
          </Card>

          <Card className="mt-item p-inset">
            <Text className="mb-stack font-medium text-[13px] leading-[18px] text-muted-foreground">Refeição</Text>
            <View accessibilityRole="radiogroup" accessibilityLabel="Refeição" className="flex-row flex-wrap gap-stack">
              {MEALS.map((option) => (
                <Chip key={option.value} label={option.label} selected={option.value === meal} onPress={() => setMeal(option.value)} />
              ))}
            </View>

            <Button size="large" className="mt-inset" icon="camera.fill" android="photo_camera" loading={working === "scan"} onPress={() => void scan("camera")}>
              {working === "scan" ? "Lendo a foto…" : "Foto do prato"}
            </Button>
            <View className="mt-stack flex-row gap-stack">
              <Button variant="secondary" className="flex-1" icon="photo" onPress={() => void scan("library")}>
                Da galeria
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                icon="pencil"
                accessibilityState={{ expanded: typing }}
                onPress={() => {
                  tick();
                  setTyping((v) => !v);
                }}
              >
                Digitar
              </Button>
            </View>
            {photoPickerAvailable ? null : <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">A câmera chega na próxima atualização do app instalado.</Text>}

            {primer ? (
              <View className="mt-inset rounded-control border-hairline border-primary/40 bg-primary/15 p-inset">
                <Text className="font-body text-[15px] leading-[21px] text-foreground">A câmera é usada só para a foto do prato. Você confere a leitura antes de registrar.</Text>
                <Button className="mt-item" onPress={() => void scan("camera", true)}>
                  Continuar
                </Button>
              </View>
            ) : null}

            {found ? (
              <View className="mt-inset">
                <View className="mb-stack flex-row items-center justify-between">
                  <Text className="font-strong text-[15px] leading-[20px] text-foreground">Leitura da foto</Text>
                  <StatusBadge state="neutral" label="Estimativa" />
                </View>
                {found.map((food, index) => (
                  <View key={`${food.name}-${index}`} className="min-h-[56px] flex-row items-center gap-item py-stack">
                    {index > 0 ? <View className="absolute left-0 right-0 top-0 h-hairline bg-foreground/10" /> : null}
                    <View className="flex-1">
                      <Text className="font-medium text-[15px] leading-[20px] text-foreground">{food.name}</Text>
                      <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{[food.portion, entryMacros(food)].filter(Boolean).join(" · ")}</Text>
                    </View>
                    <Text className="font-strong text-[15px] leading-[20px] text-foreground" style={tabular}>
                      {Math.round(food.calories)} kcal
                    </Text>
                  </View>
                ))}
                <Button className="mt-item" loading={working === "add"} onPress={() => void confirmFound()}>
                  {working === "add" ? "Registrando…" : `Registrar no ${mealLabel(meal).toLowerCase()}`}
                </Button>
                <Pressable accessibilityRole="button" onPress={() => setFound(null)} className="min-h-[44px] items-center justify-center active:opacity-70">
                  <Text className="font-medium text-[15px] leading-[20px] text-secondary-foreground">Descartar leitura</Text>
                </Pressable>
              </View>
            ) : null}

            {typing ? (
              <View className="mt-inset">
                <View className="mb-inset h-hairline bg-foreground/10" />
                <View className="flex-row gap-item">
                  <Field className="flex-[2]" label="Alimento" value={name} onChangeText={setName} placeholder="Ex.: banana" />
                  <Field className="flex-1" label="Calorias" unit="kcal" value={kcal} onChangeText={setKcal} keyboardType="number-pad" placeholder="0" />
                </View>
                <Text className="mb-stack mt-item font-medium text-[13px] leading-[18px] text-muted-foreground">Macros em gramas (opcional)</Text>
                <View className="flex-row gap-stack">
                  <Field className="flex-1" label="Proteína" accessibilityLabel="Proteína em gramas" value={protein} onChangeText={setProtein} keyboardType="decimal-pad" placeholder="—" />
                  <Field className="flex-1" label="Carboidrato" accessibilityLabel="Carboidrato em gramas" value={carbs} onChangeText={setCarbs} keyboardType="decimal-pad" placeholder="—" />
                  <Field className="flex-1" label="Gordura" accessibilityLabel="Gordura em gramas" value={fat} onChangeText={setFat} keyboardType="decimal-pad" placeholder="—" />
                </View>
                <Button variant="tinted" className="mt-item" icon="plus" loading={working === "add" && !found} onPress={() => void addTyped()}>
                  Adicionar alimento
                </Button>
              </View>
            ) : null}

            {problem ? (
              <View accessibilityLiveRegion="polite" className="mt-item flex-row items-start gap-stack">
                <SymbolView {...symbolProps("exclamationmark.triangle")} size={16} tintColor={colors.destructive} />
                <Text className="flex-1 font-body text-[15px] leading-[20px] text-destructive">{problem}</Text>
              </View>
            ) : null}
          </Card>

          <SectionTitle>Registros</SectionTitle>
          {data.entries.length === 0 ? (
            <Card className="min-h-[64px] justify-center px-inset py-item">
              <Text className="font-body text-[15px] leading-[21px] text-muted-foreground">Nada registrado hoje. Comece pela foto do prato.</Text>
            </Card>
          ) : null}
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
        ItemSeparatorComponent={() => <View className="h-stack" />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderItem={({ item }) => (
          <Card className="min-h-[68px] flex-row items-center gap-item py-stack pl-inset">
            <View className="flex-1">
              <Text className="font-medium text-[17px] leading-[22px] text-foreground">{item.name}</Text>
              <Text className="font-body text-[13px] leading-[18px] text-muted-foreground" style={tabular}>
                {mealLabel(item.meal)} · {entryMacros(item)}
              </Text>
            </View>
            <View className="flex-row items-baseline">
              <Text className="font-strong text-[17px] leading-[22px] text-foreground" style={tabular}>
                {Math.round(item.calories)}
              </Text>
              <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">kcal</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={`Remover ${item.name}`} onPress={() => remove(item)} className="min-h-[48px] min-w-[48px] items-center justify-center active:opacity-70">
              <SymbolView {...symbolProps("trash")} size={18} tintColor={colors.mutedForeground} />
            </Pressable>
          </Card>
        )}
      />
    </KeyboardAvoidingView>
  );
}
