import { useRouter } from "expo-router";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";

import { NoAccessNotice, Notice, remoteState, ScreenTitle, SectionTitle, SignInNotice, useTabInsets } from "@/components/screen";
import { IconTile, StatusBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Collapsible } from "@/components/ui/Collapsible";
import { Segmented } from "@/components/ui/Segmented";
import { getNutrition, type GetNutritionOutput } from "@/lib/api.gen";
import { dayMacros, glasses, macroShares } from "@/lib/diet";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { space, tabular, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Plan = NonNullable<GetNutritionOutput["plan"]>;
type Meal = Plan["days"][number]["meals"][number];

const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const DAY_ICON: Record<string, { sf: SFSymbol; android: AndroidSymbol }> = {
  treino: { sf: "dumbbell.fill", android: "fitness_center" },
  descanso: { sf: "moon.fill", android: "dark_mode" },
};
const SHORTCUTS: { path: "/diario" | "/compras" | "/receitas"; label: string; sf: SFSymbol; android: AndroidSymbol }[] = [
  { path: "/diario", label: "Diário", sf: "camera.fill", android: "photo_camera" },
  { path: "/compras", label: "Lista", sf: "cart.fill", android: "shopping_cart" },
  { path: "/receitas", label: "Receitas", sf: "book.fill", android: "menu_book" },
];

function MacroBar({ label, grams, share }: { label: string; grams: number | null; share: number | null }) {
  return (
    <View accessible accessibilityLabel={grams === null ? `${label} sem definição` : `${label}, ${Math.round(grams)} gramas`} className="flex-1">
      <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">{label}</Text>
      <View className="flex-row items-baseline">
        <Text className={grams === null ? "font-strong text-[22px] leading-[28px] text-muted-foreground" : "font-strong text-[22px] leading-[28px] text-foreground"} style={tabular}>
          {grams === null ? "—" : Math.round(grams)}
        </Text>
        {grams === null ? null : <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">g</Text>}
      </View>
      <View className="mt-inline h-[6px] overflow-hidden rounded-full bg-foreground/10">
        <View className="h-[6px] rounded-full bg-primary" style={{ width: `${Math.round((share ?? 0) * 100)}%` }} />
      </View>
    </View>
  );
}

/** A tip in two lines; a tap shows the rest. */
function Tip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={() => {
        tick();
        setOpen((v) => !v);
      }}
      className="active:opacity-80"
    >
      <Card className="min-h-[56px] justify-center px-inset py-item">
        <Text numberOfLines={open ? undefined : 2} className="font-body text-[15px] leading-[21px] text-foreground">
          {text}
        </Text>
      </Card>
    </Pressable>
  );
}

export default function Dieta() {
  const tabInsets = useTabInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { session, loading } = useSession();
  const nutrition = useRemote(getNutrition, Boolean(session));
  const [picked, setPicked] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const data = nutrition.data;
  const plan = data?.plan ?? null;
  const day = plan?.days.find((d) => d.key === picked) ?? plan?.days[0] ?? null;
  const pending = session ? remoteState(nutrition, "Sua dieta") : undefined;
  const macros = plan && day ? dayMacros(plan.daily, day) : null;
  const shares = macros ? macroShares(macros) : null;

  const header = (
    <View>
      <ScreenTitle title="Dieta" detail={plan?.title} />
      {loading ? undefined : !session ? (
        <SignInNotice what="Sua dieta" />
      ) : pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <NoAccessNotice />
      ) : !plan || !day || !macros ? (
        <Notice title="Sua dieta está a caminho" body="Assim que a Equipe GB publicar o seu plano alimentar, ele aparece aqui." />
      ) : (
        <View>
          {plan.days.length > 1 ? (
            <View className="mt-margin">
              <Segmented label="Tipo de dia" options={plan.days.map((d) => ({ value: d.key, label: d.label, ...DAY_ICON[d.key] }))} value={day.key} onChange={setPicked} />
            </View>
          ) : null}

          <Card className={plan.days.length > 1 ? "mt-item p-inset" : "mt-margin p-inset"}>
            <View className="flex-row items-baseline" accessible accessibilityLabel={macros.kcal === null ? "Calorias do dia sem definição" : `${Math.round(macros.kcal)} quilocalorias no ${day.label.toLowerCase()}`}>
              <Text className={macros.kcal === null ? "font-strong text-[28px] leading-[34px] text-muted-foreground" : "font-strong text-[28px] leading-[34px] text-foreground"} style={tabular}>
                {macros.kcal === null ? "—" : thousands(macros.kcal)}
              </Text>
              <Text className="ml-stack font-body text-[15px] leading-[20px] text-muted-foreground">kcal no dia</Text>
            </View>
            {macros.source === "nao-informado" ? (
              <View className="mt-item">
                <StatusBadge state="pending" label="Macros deste dia não informados no plano" />
              </View>
            ) : (
              <View className="mt-item flex-row gap-inset">
                <MacroBar label="Proteína" grams={macros.proteinG} share={shares?.protein ?? null} />
                <MacroBar label="Carboidrato" grams={macros.carbG} share={shares?.carb ?? null} />
                <MacroBar label="Gordura" grams={macros.fatG} share={shares?.fat ?? null} />
              </View>
            )}
            {day.note ? (
              <View className="mt-stack">
                <View className="h-hairline bg-foreground/10" />
                <Collapsible label="Ajuste deste dia">
                  <Text className="font-body text-[15px] leading-[21px] text-muted-foreground">{day.note}</Text>
                </Collapsible>
              </View>
            ) : null}
          </Card>

          <View className="mt-item flex-row gap-item">
            {SHORTCUTS.map((shortcut) => (
              <Pressable key={shortcut.path} accessibilityRole="button" accessibilityLabel={shortcut.label} onPress={() => router.push(shortcut.path)} className="flex-1 active:opacity-80">
                <Card className="min-h-[88px] items-center justify-center gap-stack p-item">
                  <IconTile sf={shortcut.sf} android={shortcut.android} />
                  <Text className="font-strong text-[15px] leading-[20px] text-foreground">{shortcut.label}</Text>
                </Card>
              </Pressable>
            ))}
          </View>
          <SectionTitle>Refeições</SectionTitle>
        </View>
      )}
    </View>
  );

  const footer =
    plan && day && data?.hasAccess ? (
      <View>
        {plan.daily.waterL !== null ? (
          <View>
            <SectionTitle>Água</SectionTitle>
            <Card accessible accessibilityLabel={`Meta de ${String(plan.daily.waterL).replace(".", ",")} litros de água por dia`} className="flex-row items-center gap-item p-inset">
              <IconTile sf="drop.fill" android="water_drop" />
              <View className="flex-1">
                <View className="flex-row items-baseline">
                  <Text className="font-strong text-[22px] leading-[28px] text-foreground" style={tabular}>
                    {String(plan.daily.waterL).replace(".", ",")}
                  </Text>
                  <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">litros por dia</Text>
                </View>
                <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">Cerca de {glasses(plan.daily.waterL)} copos de 250 ml</Text>
              </View>
            </Card>
          </View>
        ) : null}
        {plan.tips.length > 0 ? (
          <View>
            <SectionTitle>Orientações</SectionTitle>
            <View className="gap-stack">
              {plan.tips.map((tip, i) => (
                <Tip key={i} text={tip} />
              ))}
            </View>
          </View>
        ) : null}
      </View>
    ) : undefined;

  return (
    <FlatList<Meal>
      className="flex-1 bg-background"
      data={session && data?.hasAccess && day ? day.meals : []}
      keyExtractor={(_, i) => `${day?.key}-${i}`}
      extraData={open}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      ItemSeparatorComponent={() => <View className="h-stack" />}
      refreshControl={session ? <RefreshControl refreshing={false} onRefresh={nutrition.reload} tintColor={colors.primary} /> : undefined}
      contentContainerStyle={{ ...readable, ...tabInsets, paddingHorizontal: space.margin }}
      renderItem={({ item, index }) => {
        const id = `${day?.key}-${index}`;
        const expanded = open === id;
        const hasMacros = item.proteinG !== null && item.carbG !== null && item.fatG !== null;
        return (
          <Card>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={`${item.name}${item.time ? `, ${item.time}` : ""}${item.kcal !== null ? `, ${Math.round(item.kcal)} quilocalorias` : ""}`}
              onPress={() => {
                tick();
                setOpen(expanded ? null : id);
              }}
              className="min-h-[68px] flex-row items-center gap-item px-inset py-item active:opacity-70"
            >
              <View className="flex-1">
                <Text className="font-strong text-[17px] leading-[22px] text-foreground">{item.name}</Text>
                {item.time ? <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{item.time}</Text> : null}
              </View>
              {item.kcal !== null ? (
                <View className="flex-row items-baseline">
                  <Text className="font-strong text-[17px] leading-[22px] text-foreground" style={tabular}>
                    {Math.round(item.kcal)}
                  </Text>
                  <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">kcal</Text>
                </View>
              ) : null}
              <SymbolView {...symbolProps(expanded ? "chevron.up" : "chevron.down")} size={15} tintColor={colors.mutedForeground} />
            </Pressable>
            {expanded ? (
              <View className="px-inset pb-inset">
                <View className="mb-item h-hairline bg-foreground/10" />
                {hasMacros ? (
                  <View className="mb-item flex-row flex-wrap gap-stack">
                    <StatusBadge state="neutral" label={`P ${Math.round(item.proteinG ?? 0)} g`} />
                    <StatusBadge state="neutral" label={`C ${Math.round(item.carbG ?? 0)} g`} />
                    <StatusBadge state="neutral" label={`G ${Math.round(item.fatG ?? 0)} g`} />
                  </View>
                ) : null}
                {item.foods.length === 0 ? <Text className="font-body text-[15px] leading-[21px] text-muted-foreground">Sem alimentos descritos nesta refeição.</Text> : null}
                {item.foods.map((food, i) => (
                  <View key={i} className="flex-row gap-stack py-inline">
                    <View className="mt-[8px] h-[5px] w-[5px] rounded-full bg-primary" />
                    <Text className="flex-1 font-body text-[15px] leading-[21px] text-foreground">{food}</Text>
                  </View>
                ))}
                {item.swaps.length > 0 ? (
                  <View className="mt-stack">
                    <Collapsible label={item.swaps.length === 1 ? "1 substituição" : `${item.swaps.length} substituições`}>
                      {item.swaps.map((swap, i) => (
                        <View key={i} className="flex-row gap-stack py-inline">
                          <SymbolView {...symbolProps("arrow.triangle.2.circlepath")} size={14} tintColor={colors.mutedForeground} />
                          <Text className="flex-1 font-body text-[15px] leading-[21px] text-muted-foreground">{swap}</Text>
                        </View>
                      ))}
                    </Collapsible>
                  </View>
                ) : null}
              </View>
            ) : null}
          </Card>
        );
      }}
    />
  );
}
