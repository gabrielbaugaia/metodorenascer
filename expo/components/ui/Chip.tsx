import { SymbolView } from "expo-symbols";
import { Pressable, Text } from "react-native";

import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** One option of a few. The chosen one is filled with the ink and carries a check, so it never reads by color alone. */
export function Chip({ label, selected, onPress, role = "radio" }: { label: string; selected: boolean; onPress: () => void; role?: "radio" | "checkbox" }) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={role === "checkbox" ? { checked: selected } : { selected }}
      // Quick view reads the aria form; the phones read accessibilityState.
      aria-checked={selected}
      onPress={() => {
        tick();
        onPress();
      }}
      className={
        selected
          ? "min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-inline rounded-full border-hairline border-foreground bg-foreground px-inset active:opacity-80"
          : "min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-inline rounded-full border-hairline border-foreground/15 bg-secondary px-inset active:opacity-80"
      }
    >
      {selected ? <SymbolView {...symbolProps("checkmark")} size={14} tintColor={colors.background} /> : null}
      <Text className={selected ? "font-strong text-[15px] leading-[20px] text-background" : "font-medium text-[15px] leading-[20px] text-foreground"}>{label}</Text>
    </Pressable>
  );
}
