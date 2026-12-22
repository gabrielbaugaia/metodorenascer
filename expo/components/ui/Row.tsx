import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Card } from "./Card";

/** Rows that belong together, on one surface. */
export function RowGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <Card className={cn("overflow-hidden", className)}>{children}</Card>;
}

interface RowProps {
  sf: SFSymbol;
  android?: AndroidSymbol;
  label: string;
  /** A second line under the label: the state of the thing, in a few words. */
  detail?: string | null;
  /** A short value at the trailing edge, such as a time or "Ativo". */
  value?: string | null;
  /** The word for what a tap does, shown in the ink before the chevron. */
  action?: string | null;
  /** Marks the row as done: a check on the grey-green tile, never colour alone. */
  done?: boolean;
  destructive?: boolean;
  /** The first row of its group draws no line above it. */
  first?: boolean;
  onPress?: () => void;
  /** A control in place of the chevron, such as a switch. */
  trailing?: ReactNode;
  accessibilityLabel?: string;
}

/** One line of a list: a symbol, what it is, its state, and where a tap leads. The whole row is the target. */
export function Row({ sf, android, label, detail, value, action, done, destructive, first, onPress, trailing, accessibilityLabel }: RowProps) {
  const colors = useThemeColors();
  const tint = destructive ? colors.destructive : done ? colors.sageForeground : colors.primary;
  const body = (
    <>
      {first ? null : <View className="absolute left-[68px] right-0 top-0 h-hairline bg-foreground/10" />}
      <View className={cn("h-[40px] w-[40px] items-center justify-center rounded-control", done ? "bg-sage" : "bg-foreground/[0.07]")}>
        <SymbolView {...symbolProps(done ? "checkmark" : sf, done ? {} : { android })} size={19} tintColor={tint} />
      </View>
      <View className="flex-1">
        <Text className={cn("font-medium text-[17px] leading-[22px]", destructive ? "text-destructive" : "text-foreground")}>{label}</Text>
        {detail ? <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{detail}</Text> : null}
      </View>
      {value ? <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">{value}</Text> : null}
      {action ? <Text className="font-strong text-[15px] leading-[20px] text-foreground">{action}</Text> : null}
      {trailing ?? (onPress && !destructive ? <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={colors.mutedForeground} /> : null)}
    </>
  );
  if (!onPress) return <View className="min-h-[64px] flex-row items-center gap-item px-inset py-stack">{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [label, detail, value, action].filter(Boolean).join(", ")}
      onPress={() => {
        tick();
        onPress();
      }}
      className="min-h-[64px] flex-row items-center gap-item px-inset py-stack active:bg-foreground/10"
    >
      {body}
    </Pressable>
  );
}
