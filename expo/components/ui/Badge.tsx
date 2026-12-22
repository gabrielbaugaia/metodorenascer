import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export type BadgeState = "done" | "active" | "pending" | "neutral";

const frame = {
  done: "bg-sage",
  active: "border-hairline border-primary/40 bg-primary/15",
  pending: "border-hairline border-foreground/15",
  neutral: "bg-foreground/10",
};
const ink = { done: "text-sage-foreground", active: "text-primary", pending: "text-muted-foreground", neutral: "text-secondary-foreground" };
const symbol: Record<BadgeState, { sf: SFSymbol; android: AndroidSymbol } | null> = {
  done: { sf: "checkmark.circle.fill", android: "check_circle" },
  active: { sf: "timer", android: "timer" },
  pending: { sf: "circle", android: "circle" },
  neutral: null,
};

/** A state in a few words, with its own mark: done, in progress, still to do. */
export function StatusBadge({ state, label }: { state: BadgeState; label: string }) {
  const colors = useThemeColors();
  const tint = state === "done" ? colors.sageForeground : state === "active" ? colors.primary : colors.mutedForeground;
  const mark = symbol[state];
  return (
    <View className={`min-h-[26px] flex-row items-center gap-inline self-start rounded-full px-[10px] ${frame[state]}`}>
      {mark ? <SymbolView {...symbolProps(mark.sf, { android: mark.android })} size={13} tintColor={tint} /> : null}
      <Text className={`font-medium text-[13px] leading-[18px] ${ink[state]}`}>{label}</Text>
    </View>
  );
}

/** A symbol on a small quiet tile, the same size wherever a row or card starts with one. */
export function IconTile({ sf, android, done, size = 40 }: { sf: SFSymbol; android?: AndroidSymbol; done?: boolean; size?: number }) {
  const colors = useThemeColors();
  return (
    <View className={done ? "items-center justify-center rounded-control bg-sage" : "items-center justify-center rounded-control bg-foreground/[0.07]"} style={{ width: size, height: size }}>
      <SymbolView {...symbolProps(done ? "checkmark" : sf, done ? {} : { android })} size={Math.round(size * 0.48)} tintColor={done ? colors.sageForeground : colors.primary} />
    </View>
  );
}

/** A workout's letter on the same tile. */
export function LetterTile({ letter, done, size = 44 }: { letter: string; done?: boolean; size?: number }) {
  return (
    <View className={done ? "items-center justify-center rounded-control bg-sage" : "items-center justify-center rounded-control bg-foreground/[0.07]"} style={{ width: size, height: size }}>
      <Text className={done ? "font-strong text-[17px] leading-[22px] text-sage-foreground" : "font-strong text-[17px] leading-[22px] text-foreground"}>{letter}</Text>
    </View>
  );
}
