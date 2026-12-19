import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, SectionList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { NO_ACCESS, Notice, remoteState, RowLine, ScreenTitle } from "@/components/screen";
import { useToast } from "@/components/ui/Toast";
import { getNutrition } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { itemId, shoppingGroups } from "@/lib/shopping";
import { setChecked, toggleChecked, useChecked } from "@/lib/shopping-store";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Item = { id: string; name: string; amount: string | null };

export default function Compras() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const nutrition = useRemote(getNutrition, true);
  const checked = useChecked();

  const plan = nutrition.data?.plan ?? null;
  const pending = remoteState(nutrition, "Sua lista de compras");
  const sections = plan
    ? shoppingGroups(plan.shopping, plan.days).map((group) => ({
        title: group.category,
        data: group.items.map((item) => ({ id: itemId(group.category, item.name), ...item })),
      }))
    : [];
  const all = sections.flatMap((section) => section.data);
  const inCart = all.filter((item) => checked.has(item.id)).length;

  const clear = () => {
    const before = checked;
    setChecked(new Set());
    toast.show({ message: "Lista desmarcada", action: { label: "Desfazer", onPress: () => setChecked(before) } });
  };

  const header = (
    <View>
      <ScreenTitle title="Lista de compras" detail={plan?.title} />
      {pending ? (
        pending
      ) : nutrition.data && !nutrition.data.hasAccess ? (
        <Notice {...NO_ACCESS} />
      ) : all.length === 0 ? (
        <Notice title="Sem itens por enquanto" body="A lista aparece aqui assim que a Equipe GB publicar o seu plano alimentar." />
      ) : (
        <View className="mt-group flex-row items-baseline" accessible accessibilityLabel={`${inCart} de ${all.length} itens no carrinho`}>
          <Text className="font-display text-[76px] leading-[90px] text-foreground" style={{ fontVariant: ["tabular-nums"], letterSpacing: -2 }}>
            {inCart}
          </Text>
          <Text className="ml-stack flex-1 font-body text-[17px] leading-[22px] text-muted-foreground">de {all.length} itens no carrinho</Text>
        </View>
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true, title: "", headerBackTitle: "Dieta", headerShadowVisible: false, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.primary }} />
      <SectionList<Item, { title: string; data: Item[] }>
        sections={sections}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        ListFooterComponent={
          inCart > 0 ? (
            <Pressable accessibilityRole="button" onPress={clear} className="mt-group min-h-[44px] justify-center self-start active:opacity-70">
              <Text className="font-medium text-[17px] leading-[22px] text-primary">Desmarcar tudo</Text>
            </Pressable>
          ) : undefined
        }
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderSectionHeader={({ section }) => (
          <Text className="mb-item mt-group font-strong text-[13px] leading-[18px] text-muted-foreground">{section.title}</Text>
        )}
        renderItem={({ item, index }) => {
          const done = checked.has(item.id);
          return (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={item.amount ? `${item.name}, ${item.amount}` : item.name}
              onPress={() => {
                tick();
                toggleChecked(item.id);
              }}
              className="min-h-[52px] flex-row items-center active:opacity-70"
            >
              {index > 0 ? <RowLine /> : null}
              <SymbolView {...symbolProps(done ? "checkmark.circle" : "circle")} size={22} tintColor={done ? colors.primary : colors.mutedForeground} />
              <Text
                className={done ? "ml-item flex-1 py-stack font-body text-[17px] leading-[22px] text-muted-foreground" : "ml-item flex-1 py-stack font-body text-[17px] leading-[22px] text-foreground"}
                style={{ textDecorationLine: done ? "line-through" : "none" }}
              >
                {item.name}
              </Text>
              {item.amount ? <Text className="ml-item max-w-[45%] text-right font-body text-[15px] leading-[20px] text-muted-foreground">{item.amount}</Text> : null}
            </Pressable>
          );
        }}
      />
    </View>
  );
}
