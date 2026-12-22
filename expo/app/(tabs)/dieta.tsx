import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";

import { SegmentedControl } from "@/components/native";
import { NO_ACCESS, Notice, remoteState, RowLine, ScreenTitle, SectionTitle, SignInNotice, useTabInsets } from "@/components/screen";
import { getNutrition, type GetNutritionOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Plan = NonNullable<GetNutritionOutput["plan"]>;
type Meal = Plan["days"][number]["meals"][number];

const grams = (value: number | null) => (value === null ? "—" : String(Math.round(value)));

export default function Dieta() {
  const tabInsets = useTabInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { session, loading } = useSession();
  const nutrition = useRemote(getNutrition, Boolean(session));
  const [picked, setPicked] = useState<string | null>(null);

  const data = nutrition.data;
  const plan = data?.plan ?? null;
  const day = plan?.days.find((d) => d.key === picked) ?? plan?.days[0] ?? null;
  const pending = session ? remoteState(nutrition, "Sua dieta") : undefined;
  const kcal = day?.kcal ?? plan?.daily.kcal ?? null;

  const header = (
    <View>
      <ScreenTitle title="Dieta" detail={plan?.title} />
      {loading ? undefined : !session ? (
        <SignInNotice what="Sua dieta" />
      ) : pending ? (
        pending
      ) : data && !data.hasAccess ? (
        <Notice {...NO_ACCESS} />
      ) : !plan || !day ? (
        <Notice title="Sua dieta está a caminho" body="Assim que a Equipe GB publicar o seu plano alimentar, ele aparece aqui." />
      ) : (
        <View>
          <View className="mt-group flex-row items-baseline" accessible accessibilityLabel={kcal === null ? "Calorias do dia sem definição" : `${Math.round(kcal)} quilocalorias por dia`}>
            <Text className="font-display text-[76px] leading-[90px] text-foreground" style={{ fontVariant: ["tabular-nums"], letterSpacing: -2 }}>
              {kcal === null ? "—" : String(Math.round(kcal)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
            </Text>
            <Text className="ml-stack font-body text-[17px] leading-[22px] text-muted-foreground">kcal por dia</Text>
          </View>
          <View className="mt-item flex-row">
            {(
              [
                ["Proteína", plan.daily.proteinG],
                ["Carboidrato", plan.daily.carbG],
                ["Gordura", plan.daily.fatG],
              ] as const
            ).map(([label, value]) => (
              <View key={label} className="flex-1">
                <View className="flex-row items-baseline">
                  <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                    {grams(value)}
                  </Text>
                  {value === null ? null : <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">g</Text>}
                </View>
                <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{label}</Text>
              </View>
            ))}
          </View>
          {plan.days.length > 1 ? (
            <View className="mt-group">
              <SegmentedControl options={plan.days.map((d) => ({ value: d.key, label: d.label }))} value={day.key} onChange={setPicked} />
            </View>
          ) : null}
          {day.note ? <Text className="mt-item font-body text-[15px] leading-[20px] text-muted-foreground">{day.note}</Text> : null}
          <View className="mt-item flex-row flex-wrap gap-x-group">
            {([["/diario", "Diário de hoje"], ["/compras", "Lista de compras"], ["/receitas", "Receitas"]] as const).map(([path, label]) => (
              <Pressable key={path} accessibilityRole="button" onPress={() => router.push(path)} className="min-h-[44px] justify-center active:opacity-70">
                <Text className="font-medium text-[17px] leading-[22px] text-primary">{label}</Text>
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
            <View className="flex-row items-baseline">
              <Text className="font-display text-[22px] leading-[28px] text-foreground">{String(plan.daily.waterL).replace(".", ",")}</Text>
              <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">litros por dia</Text>
            </View>
          </View>
        ) : null}
        {plan.tips.length > 0 ? (
          <View>
            <SectionTitle>Orientações</SectionTitle>
            {plan.tips.map((tip, i) => (
              <Text key={i} className="mb-stack font-body text-[15px] leading-[21px] text-foreground">
                {tip}
              </Text>
            ))}
          </View>
        ) : null}
      </View>
    ) : undefined;

  return (
    <FlatList<Meal>
      className="flex-1 bg-background"
      data={session && data?.hasAccess && day ? day.meals : []}
      keyExtractor={(_, i) => `${day?.key}-${i}`}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      refreshControl={session ? <RefreshControl refreshing={false} onRefresh={nutrition.reload} tintColor={colors.primary} /> : undefined}
      contentContainerStyle={{ ...readable, ...tabInsets, paddingHorizontal: space.margin }}
      renderItem={({ item, index }) => (
        <View className="py-item">
          {index > 0 ? <RowLine /> : null}
          <View className="flex-row items-baseline">
            <Text className="flex-1 font-medium text-[17px] leading-[22px] text-foreground">{item.name}</Text>
            {item.kcal !== null ? (
              <View className="ml-item flex-row items-baseline">
                <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {Math.round(item.kcal)}
                </Text>
                <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">kcal</Text>
              </View>
            ) : null}
          </View>
          {item.time ? <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">{item.time}</Text> : null}
          {item.foods.map((food, i) => (
            <Text key={i} className="mt-inline font-body text-[15px] leading-[21px] text-foreground">
              {food}
            </Text>
          ))}
          {item.swaps.length > 0 ? (
            <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">Pode trocar por: {item.swaps.join("; ")}</Text>
          ) : null}
        </View>
      )}
    />
  );
}
