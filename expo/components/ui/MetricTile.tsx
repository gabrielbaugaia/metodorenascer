import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { tabular, useThemeColors } from "@/lib/theme";

import { Card } from "./Card";

/** One reading in a grid: what it is, the figure, its unit. A reading that did not come shows a dash. */
export function MetricTile({ sf, android, label, value, unit }: { sf: SFSymbol; android?: AndroidSymbol; label: string; value: string | null; unit: string }) {
  const colors = useThemeColors();
  return (
    <Card accessible accessibilityLabel={value === null ? `${label}, sem leitura` : `${label}, ${value} ${unit}`} className="min-h-[88px] flex-1 justify-between p-inset">
      <View className="flex-row items-center gap-stack">
        <SymbolView {...symbolProps(sf, { android })} size={16} tintColor={colors.primary} />
        <Text className="flex-1 font-medium text-[13px] leading-[18px] text-muted-foreground">{label}</Text>
      </View>
      <View className="mt-stack flex-row items-baseline">
        <Text className={value === null ? "font-strong text-[22px] leading-[28px] text-muted-foreground" : "font-strong text-[22px] leading-[28px] text-foreground"} style={tabular}>
          {value ?? "—"}
        </Text>
        {value === null ? null : <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">{unit}</Text>}
      </View>
    </Card>
  );
}
