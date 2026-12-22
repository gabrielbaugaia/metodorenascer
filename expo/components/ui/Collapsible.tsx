import { SymbolView } from "expo-symbols";
import { type ReactNode, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** Detail that waits a tap away: a labelled row that opens what it names. */
export function Collapsible({ label, children, defaultOpen = false }: { label: string; children: ReactNode; defaultOpen?: boolean }) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        onPress={() => {
          tick();
          setOpen((v) => !v);
        }}
        className="min-h-[44px] flex-row items-center active:opacity-70"
      >
        <Text className="flex-1 font-medium text-[15px] leading-[20px] text-secondary-foreground">{label}</Text>
        <SymbolView {...symbolProps(open ? "chevron.up" : "chevron.down")} size={15} tintColor={colors.mutedForeground} />
      </Pressable>
      {open ? <View className="pb-stack">{children}</View> : null}
    </View>
  );
}
