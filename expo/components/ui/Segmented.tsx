import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type Option<T extends string> = { value: T; label: string; sf?: SFSymbol; android?: AndroidSymbol };

/** Two or three views of one thing, side by side. The open one is filled with the ink and set in bold. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly Option<T>[]; value: T; onChange: (value: T) => void; label: string }) {
  const colors = useThemeColors();
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} className="flex-row gap-inline rounded-[18px] border-hairline border-foreground/10 bg-card p-inline">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            aria-selected={selected}
            onPress={() => {
              tick();
              onChange(option.value);
            }}
            className={selected ? "min-h-[46px] flex-1 flex-row items-center justify-center gap-stack rounded-control bg-foreground px-stack" : "min-h-[46px] flex-1 flex-row items-center justify-center gap-stack rounded-control px-stack active:bg-foreground/10"}
          >
            {option.sf ? <SymbolView {...symbolProps(option.sf, { android: option.android })} size={16} tintColor={selected ? colors.background : colors.mutedForeground} /> : null}
            <Text className={selected ? "font-strong text-[15px] leading-[20px] text-background" : "font-medium text-[15px] leading-[20px] text-muted-foreground"}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
