import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, SectionList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { NoAccessNotice, Notice, remoteState, ScreenTitle } from "@/components/screen";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/Progress";
import { useToast } from "@/components/ui/Toast";
import { getNutrition } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { itemId, shoppingGroups } from "@/lib/shopping";
import { setChecked, toggleChecked, useChecked } from "@/lib/shopping-store";
import { symbolProps } from "@/lib/symbols";
import { space, tabular, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Item = { id: string; name: string; amount: string | null };
type Section = { title: string; total: number; done: number; data: Item[] };

export default function Compras() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const nutrition = useRemote(getNutrition, true);
  const checked = useChecked();
  // Categories the student folded away; the marks themselves live in the shopping store.
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());

  const plan = nutrition.data?.plan ?? null;
  const pending = remoteState(nutrition, "Sua lista de compras");
  const groups = plan
    ? shoppingGroups(plan.shopping, plan.days).map((group) => ({
        title: group.category,
        items: group.items.map((item) => ({ id: itemId(group.category, item.name), ...item })),
      }))
    : [];
  const all = groups.flatMap((group) => group.items);
  const inCart = all.filter((item) => checked.has(item.id)).length;
  const sections: Section[] = groups.map((group) => ({
    title: group.title,
    total: group.items.length,
    done: group.items.filter((item) => checked.has(item.id)).length,
    data: folded.has(group.title) ? [] : group.items,
  }));

  const clear = () => {
    const before = checked;
    setChecked(new Set());
    toast.show({ message: "Lista desmarcada", action: { label: "Desfazer", onPress: () => setChecked(before) } });
  };
  const fold = (title: string) => {
    tick();
    setFolded((current) => {
      const next = new Set(current);
      if (!next.delete(title)) next.add(title);
      return next;
    });
  };

  const header = (
    <View>
      <ScreenTitle title="Lista de compras" detail={plan?.title} />
      {pending ? (
        pending
      ) : nutrition.data && !nutrition.data.hasAccess ? (
        <NoAccessNotice />
      ) : all.length === 0 ? (
        <Notice title="Sem itens por enquanto" body="A lista aparece aqui assim que a Equipe GB publicar o seu plano alimentar." />
      ) : (
        <Card className="mt-margin p-inset" accessible accessibilityLabel={`${inCart} de ${all.length} itens no carrinho`}>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-baseline">
              <Text className="font-strong text-[28px] leading-[34px] text-foreground" style={tabular}>
                {inCart}
              </Text>
              <Text className="ml-stack font-body text-[15px] leading-[20px] text-muted-foreground">de {all.length} no carrinho</Text>
            </View>
            {inCart === all.length ? <StatusBadge state="done" label="Completa" /> : null}
          </View>
          <View className="mt-item">
            <ProgressBar value={inCart / all.length} label="Itens no carrinho" />
          </View>
        </Card>
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={stackHeader("Dieta", colors)} />
      <SectionList<Item, Section>
        sections={sections}
        keyExtractor={(item) => item.id}
        extraData={checked}
        ListHeaderComponent={header}
        ListFooterComponent={
          inCart > 0 ? (
            <Button variant="secondary" className="mt-group" icon="arrow.uturn.backward" onPress={clear}>
              Desmarcar tudo
            </Button>
          ) : undefined
        }
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderSectionHeader={({ section }) => {
          const open = !folded.has(section.title);
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              accessibilityLabel={`${section.title}, ${section.done} de ${section.total}`}
              onPress={() => fold(section.title)}
              className="mt-inset min-h-[48px] flex-row items-center gap-stack active:opacity-70"
            >
              <Text className="flex-1 font-strong text-[17px] leading-[22px] text-foreground">{section.title}</Text>
              <View className="justify-center">
                <StatusBadge state={section.done === section.total ? "done" : "neutral"} label={`${section.done}/${section.total}`} />
              </View>
              <SymbolView {...symbolProps(open ? "chevron.up" : "chevron.down")} size={15} tintColor={colors.mutedForeground} />
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => <View className="h-stack" />}
        renderItem={({ item }) => {
          const done = checked.has(item.id);
          return (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              aria-checked={done}
              accessibilityLabel={item.amount ? `${item.name}, ${item.amount}` : item.name}
              onPress={() => {
                tick();
                toggleChecked(item.id);
              }}
              className="active:opacity-80"
            >
              <Card className={done ? "min-h-[60px] flex-row items-center gap-item border-sage-foreground/30 px-inset py-stack" : "min-h-[60px] flex-row items-center gap-item px-inset py-stack"}>
                <View className={done ? "h-[26px] w-[26px] items-center justify-center rounded-full bg-sage" : "h-[26px] w-[26px] rounded-full border-2 border-foreground/30"}>
                  {done ? <SymbolView {...symbolProps("checkmark")} size={14} tintColor={colors.sageForeground} /> : null}
                </View>
                <View className="flex-1">
                  <Text className={done ? "font-medium text-[17px] leading-[22px] text-muted-foreground" : "font-medium text-[17px] leading-[22px] text-foreground"} style={{ textDecorationLine: done ? "line-through" : "none" }}>
                    {item.name}
                  </Text>
                  {item.amount ? <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{item.amount}</Text> : null}
                </View>
              </Card>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
