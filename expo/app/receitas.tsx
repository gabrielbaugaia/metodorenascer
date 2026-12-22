import { Stack } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { NO_ACCESS, Notice, remoteState, RowLine, ScreenTitle, SectionTitle } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { ApiError, deleteRecipe, generateRecipe, listRecipes, type ListRecipesOutput, saveRecipe, setRecipeFavorite } from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Recipe = ListRecipesOutput["recipes"][number];
const COMMON = ["Frango", "Ovo", "Batata doce", "Arroz integral", "Brócolis", "Aveia", "Banana", "Whey protein", "Abacate", "Iogurte", "Tomate", "Carne moída"];

export default function Receitas() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const remote = useRemote(listRecipes, true);
  const [chosen, setChosen] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [draft, setDraft] = useState<{ title: string; content: string; ingredients: string[] } | null>(null);
  const [working, setWorking] = useState<"generate" | "save" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const data = remote.data;
  const pending = remoteState(remote, "Suas receitas");
  const options = [...COMMON, ...chosen.filter((item) => !COMMON.includes(item))];

  const toggle = (item: string) => {
    tick();
    setChosen((current) => (current.includes(item) ? current.filter((i) => i !== item) : current.length < 20 ? [...current, item] : current));
  };
  const addTyped = () => {
    const item = typed.trim().slice(0, 60);
    if (item && !chosen.some((i) => i.toLowerCase() === item.toLowerCase())) setChosen((current) => (current.length < 20 ? [...current, item] : current));
    setTyped("");
  };
  const generate = async () => {
    if (working) return;
    if (chosen.length === 0) return setProblem("Escolha pelo menos um ingrediente.");
    setWorking("generate");
    setProblem(null);
    setDraft(null);
    try {
      const recipe = await generateRecipe({ ingredients: chosen });
      setDraft({ ...recipe, ingredients: chosen });
      success();
    } catch (error) {
      setProblem(error instanceof ApiError && error.status === 403 ? "Você já usou a receita do período de teste." : "Não foi possível montar a receita agora. Tente de novo em instantes.");
    } finally {
      setWorking(null);
    }
  };
  const keep = async () => {
    if (!draft || working || !data) return;
    setWorking("save");
    try {
      const saved = await saveRecipe(draft);
      remote.set({ ...data, recipes: [saved, ...data.recipes] });
      setDraft(null);
      setChosen([]);
      toast.show({ message: "Receita salva" });
    } catch {
      setProblem("Não foi possível salvar agora. A receita continua aqui: tente de novo.");
    } finally {
      setWorking(null);
    }
  };
  const favorite = (recipe: Recipe) => {
    if (!data) return;
    tick();
    const next = !recipe.favorite;
    // Shown at once; put back if the server refuses.
    remote.set({ ...data, recipes: data.recipes.map((r) => (r.id === recipe.id ? { ...r, favorite: next } : r)) });
    setRecipeFavorite({ id: recipe.id, favorite: next }).catch(() => {
      remote.reload();
      toast.show({ message: "Não foi possível atualizar a receita" });
    });
  };
  const remove = (recipe: Recipe) => {
    if (!data) return;
    remote.set({ ...data, recipes: data.recipes.filter((r) => r.id !== recipe.id) });
    setOpen(null);
    deleteRecipe({ id: recipe.id }).then(
      () =>
        toast.show({
          message: "Receita excluída",
          action: {
            label: "Desfazer",
            onPress: () => {
              saveRecipe({ title: recipe.title, ingredients: recipe.ingredients.length > 0 ? recipe.ingredients : ["Receita"], content: recipe.content, favorite: recipe.favorite }).then(remote.reload, remote.reload);
            },
          },
        }),
      () => {
        remote.reload();
        toast.show({ message: "Não foi possível excluir a receita" });
      },
    );
  };

  const header = (
    <View>
      <ScreenTitle title="Receitas" detail="Com o que você tem em casa" />
      {pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <Notice {...NO_ACCESS} />
      ) : data ? (
        <View>
          <SectionTitle>Ingredientes</SectionTitle>
          <View className="flex-row flex-wrap gap-stack">
            {options.map((item) => {
              const on = chosen.includes(item);
              return (
                <Pressable key={item} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggle(item)} className={on ? "min-h-[44px] justify-center rounded-control bg-primary px-inset active:opacity-80" : "min-h-[44px] justify-center rounded-control bg-secondary px-inset active:opacity-80"}>
                  <Text className={on ? "font-medium text-[15px] leading-[20px] text-primary-foreground" : "font-medium text-[15px] leading-[20px] text-foreground"}>{item}</Text>
                </Pressable>
              );
            })}
          </View>
          <View className="mt-item">
            <Input accessibilityLabel="Outro ingrediente" value={typed} onChangeText={setTyped} onSubmitEditing={addTyped} onBlur={addTyped} returnKeyType="done" placeholder="Outro ingrediente" placeholderTextColor={colors.mutedForeground} className="font-body text-[17px]" />
          </View>
          {problem ? <Text accessibilityLiveRegion="polite" className="mt-item font-body text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
          {data.canGenerate ? (
            <View className="mt-inset">
              <GlassButton label={working === "generate" ? "Montando a receita…" : "Montar receita"} prominent fullWidth tint={accentDeep} onPress={() => void generate()} />
            </View>
          ) : (
            <Text className="mt-inset font-body text-[15px] leading-[20px] text-muted-foreground">Você já usou a receita do período de teste. Com o plano ativo, não há limite.</Text>
          )}
          {working === "generate" ? (
            <View accessibilityLabel="Montando a receita" className="mt-group">
              <View className="h-[28px] w-[60%] rounded-control bg-muted" />
              <View className="mt-inset h-[20px] w-[90%] rounded-control bg-muted" />
              <View className="mt-inset h-[20px] w-[75%] rounded-control bg-muted" />
            </View>
          ) : null}
          {draft ? (
            <View className="mt-group">
              <Text className="font-display text-[22px] leading-[28px] text-foreground">{draft.title}</Text>
              <Text className="mt-item font-body text-[17px] leading-[24px] text-foreground">{draft.content}</Text>
              <View className="mt-inset">
                <GlassButton label={working === "save" ? "Salvando…" : "Salvar receita"} fullWidth onPress={() => void keep()} />
              </View>
            </View>
          ) : null}
          {data.recipes.length > 0 ? <SectionTitle>Salvas</SectionTitle> : null}
        </View>
      ) : null}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={stackHeader("Dieta", colors)} />
      <FlatList<Recipe>
        data={data?.hasAccess ? data.recipes : []}
        keyExtractor={(recipe) => recipe.id}
        extraData={open}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderItem={({ item, index }) => (
          <View>
            {index > 0 ? <RowLine /> : null}
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === item.id }} onPress={() => setOpen(open === item.id ? null : item.id)} className="min-h-[64px] justify-center py-stack active:opacity-70">
              <Text className="font-medium text-[17px] leading-[22px] text-foreground">{item.title}</Text>
              <Text numberOfLines={1} className="font-body text-[15px] leading-[20px] text-muted-foreground">
                {item.favorite ? "Favorita" : item.ingredients.join(", ")}
              </Text>
            </Pressable>
            {open === item.id ? (
              <View className="pb-inset">
                <Text className="font-body text-[17px] leading-[24px] text-foreground">{item.content}</Text>
                <View className="mt-item flex-row">
                  <Pressable accessibilityRole="button" onPress={() => favorite(item)} className="mr-group min-h-[44px] justify-center active:opacity-70">
                    <Text className="font-medium text-[17px] leading-[22px] text-primary">{item.favorite ? "Tirar das favoritas" : "Favoritar"}</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={() => remove(item)} className="min-h-[44px] justify-center active:opacity-70">
                    <Text className="font-medium text-[17px] leading-[22px] text-destructive">Excluir</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}
