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
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { ApiError, deleteRecipe, generateRecipe, listRecipes, type ListRecipesOutput, saveRecipe, setRecipeFavorite } from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { alreadySaved, parseRecipe, type RecipeView } from "@/lib/recipe-text";
import { symbolProps } from "@/lib/symbols";
import { space, tabular, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Recipe = ListRecipesOutput["recipes"][number];

/** What the recipe states about itself, shown only when it does. */
function RecipeFacts({ view }: { view: RecipeView }) {
  const n = view.nutrition;
  if (!view.time && !n) return null;
  return (
    <View className="flex-row flex-wrap gap-stack">
      {view.time ? <StatusBadge state="neutral" label={view.time} /> : null}
      {n?.kcal != null ? <StatusBadge state="neutral" label={`${Math.round(n.kcal)} kcal`} /> : null}
      {n?.proteinG != null ? <StatusBadge state="neutral" label={`P ${Math.round(n.proteinG)} g`} /> : null}
      {n?.carbG != null ? <StatusBadge state="neutral" label={`C ${Math.round(n.carbG)} g`} /> : null}
      {n?.fatG != null ? <StatusBadge state="neutral" label={`G ${Math.round(n.fatG)} g`} /> : null}
    </View>
  );
}

/** The recipe's text in its parts: quiet headings, ingredients as a list, steps numbered. */
function RecipeBody({ view }: { view: RecipeView }) {
  return (
    <View>
      {view.nutrition?.per ? <Text className="mb-stack font-body text-[13px] leading-[18px] text-muted-foreground">Valores {view.nutrition.per}, como a receita informa.</Text> : null}
      {view.sections.map((section, s) => (
        <View key={s} className={s > 0 ? "mt-inset" : ""}>
          {section.heading ? <Text className="mb-stack font-strong text-[15px] leading-[20px] text-foreground">{section.heading}</Text> : null}
          {section.lines.map((line, i) => {
            const step = /^(\d+)[.)]\s+(.*)$/.exec(line);
            const bullet = /^[-•]\s+(.*)$/.exec(line);
            if (step)
              return (
                <View key={i} className="flex-row gap-item py-inline">
                  <Text className="w-[20px] font-strong text-[15px] leading-[21px] text-primary" style={tabular}>
                    {step[1]}
                  </Text>
                  <Text className="flex-1 font-body text-[15px] leading-[21px] text-foreground">{step[2]}</Text>
                </View>
              );
            if (bullet)
              return (
                <View key={i} className="flex-row gap-stack py-inline">
                  <View className="mt-[8px] h-[5px] w-[5px] rounded-full bg-primary" />
                  <Text className="flex-1 font-body text-[15px] leading-[21px] text-foreground">{bullet[1]}</Text>
                </View>
              );
            return (
              <Text key={i} className="py-inline font-body text-[15px] leading-[21px] text-foreground">
                {line}
              </Text>
            );
          })}
        </View>
      ))}
    </View>
  );
}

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
  // The recipe waiting for "Excluir" to be confirmed.
  const [removing, setRemoving] = useState<string | null>(null);

  const data = remote.data;
  const pending = remoteState(remote, "Suas receitas");
  const options = [...COMMON, ...chosen.filter((item) => !COMMON.includes(item))];

  const toggle = (item: string) => {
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
    if (alreadySaved(data.recipes, draft)) {
      setDraft(null);
      toast.show({ message: "Esta receita já está salva" });
      return;
    }
    setWorking("save");
    try {
      const saved = await saveRecipe(draft);
      // The server answers with the copy already there when the same recipe was saved before.
      remote.set({ ...data, recipes: [saved, ...data.recipes.filter((r) => r.id !== saved.id)] });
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
    setRemoving(null);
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

  const draftView = draft ? parseRecipe(draft.title, draft.content) : null;

  const header = (
    <View>
      <ScreenTitle title="Receitas" detail="Com o que você tem em casa." />
      {pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <NoAccessNotice />
      ) : data ? (
        <View>
          <Card className="mt-margin p-inset">
            <Text className="mb-stack font-medium text-[13px] leading-[18px] text-muted-foreground">Ingredientes{chosen.length > 0 ? ` · ${chosen.length}` : ""}</Text>
            <View className="flex-row flex-wrap gap-stack">
              {options.map((item) => (
                <Chip key={item} role="checkbox" label={item} selected={chosen.includes(item)} onPress={() => toggle(item)} />
              ))}
            </View>
            <View className="mt-item">
              <Input accessibilityLabel="Outro ingrediente" value={typed} onChangeText={setTyped} onSubmitEditing={addTyped} onBlur={addTyped} returnKeyType="done" placeholder="Outro ingrediente" placeholderTextColor={colors.mutedForeground} />
            </View>
            {problem ? (
              <View accessibilityLiveRegion="polite" className="mt-item flex-row items-start gap-stack">
                <SymbolView {...symbolProps("exclamationmark.triangle")} size={16} tintColor={colors.destructive} />
                <Text className="flex-1 font-body text-[15px] leading-[20px] text-destructive">{problem}</Text>
              </View>
            ) : null}
            {data.canGenerate ? (
              <Button size="large" className="mt-inset" icon="sparkles" loading={working === "generate"} onPress={() => void generate()}>
                {working === "generate" ? "Montando a receita…" : "Montar receita"}
              </Button>
            ) : (
              <Text className="mt-inset font-body text-[15px] leading-[20px] text-muted-foreground">Você já usou a receita do período de teste. Com o plano ativo, não há limite.</Text>
            )}
          </Card>

          {working === "generate" ? (
            <View accessibilityLabel="Montando a receita" className="mt-item h-[148px] rounded-card bg-card" />
          ) : null}
          {draft && draftView ? (
            <Card className="mt-item border-primary/40 p-inset">
              <View className="flex-row items-start justify-between gap-item">
                <Text accessibilityRole="header" className="flex-1 font-strong text-[17px] leading-[22px] text-foreground">{draftView.title}</Text>
                <StatusBadge state="active" label="Nova" />
              </View>
              <View className="mt-stack">
                <RecipeFacts view={draftView} />
              </View>
              <View className="mt-item">
                <RecipeBody view={draftView} />
              </View>
              <Button className="mt-inset" icon="bookmark" loading={working === "save"} onPress={() => void keep()}>
                {working === "save" ? "Salvando…" : "Salvar receita"}
              </Button>
              <Pressable accessibilityRole="button" onPress={() => setDraft(null)} className="min-h-[44px] items-center justify-center active:opacity-70">
                <Text className="font-medium text-[15px] leading-[20px] text-secondary-foreground">Descartar</Text>
              </Pressable>
            </Card>
          ) : null}
          <SectionTitle>Salvas</SectionTitle>
          {data.recipes.length === 0 ? (
            <Card className="min-h-[64px] justify-center px-inset py-item">
              <Text className="font-body text-[15px] leading-[21px] text-muted-foreground">Nenhuma receita salva. Escolha os ingredientes e monte a primeira.</Text>
            </Card>
          ) : null}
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
        extraData={`${open}|${removing}`}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View className="h-stack" />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderItem={({ item }) => {
          const view = parseRecipe(item.title, item.content);
          const expanded = open === item.id;
          return (
            <Card>
              <View className="flex-row items-center">
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  accessibilityLabel={view.title}
                  onPress={() => {
                    tick();
                    setRemoving(null);
                    setOpen(expanded ? null : item.id);
                  }}
                  className="min-h-[68px] flex-1 justify-center gap-stack py-item pl-inset active:opacity-70"
                >
                  <Text className="font-strong text-[17px] leading-[22px] text-foreground">{view.title}</Text>
                  <RecipeFacts view={view} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: item.favorite }}
                  accessibilityLabel={item.favorite ? `Tirar ${view.title} das favoritas` : `Favoritar ${view.title}`}
                  onPress={() => favorite(item)}
                  className="min-h-[48px] min-w-[48px] items-center justify-center active:opacity-70"
                >
                  <SymbolView {...symbolProps(item.favorite ? "heart.fill" : "heart")} size={20} tintColor={item.favorite ? colors.primary : colors.mutedForeground} />
                </Pressable>
                <View className="pr-item">
                  <SymbolView {...symbolProps(expanded ? "chevron.up" : "chevron.down")} size={15} tintColor={colors.mutedForeground} />
                </View>
              </View>
              {expanded ? (
                <View className="px-inset pb-inset">
                  <View className="mb-item h-hairline bg-foreground/10" />
                  <RecipeBody view={view} />
                  <View className="mt-inset h-hairline bg-foreground/10" />
                  {removing === item.id ? (
                    <View className="mt-item">
                      <Text className="font-body text-[15px] leading-[20px] text-foreground">Excluir esta receita?</Text>
                      <View className="mt-stack flex-row gap-stack">
                        <Button variant="secondary" className="flex-1" onPress={() => setRemoving(null)}>
                          Cancelar
                        </Button>
                        <Pressable accessibilityRole="button" onPress={() => remove(item)} className="min-h-[46px] flex-1 items-center justify-center rounded-control border-hairline border-destructive/50 bg-destructive/15 px-inset active:opacity-70">
                          <Text className="font-strong text-[15px] leading-[20px] text-destructive">Excluir</Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : (
                    <Pressable accessibilityRole="button" accessibilityLabel={`Excluir ${view.title}`} onPress={() => setRemoving(item.id)} className="mt-stack min-h-[44px] flex-row items-center gap-stack self-start active:opacity-70">
                      <SymbolView {...symbolProps("trash")} size={16} tintColor={colors.mutedForeground} />
                      <Text className="font-medium text-[15px] leading-[20px] text-secondary-foreground">Excluir receita</Text>
                    </Pressable>
                  )}
                </View>
              ) : null}
            </Card>
          );
        }}
      />
    </KeyboardAvoidingView>
  );
}
