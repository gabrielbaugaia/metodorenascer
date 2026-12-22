import { Switch, Text, View } from "react-native";

import { useThemeColors } from "@/lib/theme";

import type { ToggleProps } from "./types";

export function Toggle({ label, detail, value, onChange, disabled, tint }: ToggleProps) {
  const c = useThemeColors();
  // react-native-web paints the "on" thumb teal unless told otherwise; the prop does not exist on the phones.
  const webThumb = { activeThumbColor: c.foreground } as object;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 17, lineHeight: 22, fontFamily: "InterTight_500Medium", color: c.foreground }}>{label}</Text>
        {detail ? <Text style={{ fontSize: 15, lineHeight: 20, fontFamily: "InterTight_400Regular", color: c.mutedForeground }}>{detail}</Text> : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        thumbColor={c.foreground}
        trackColor={{ false: c.border, true: tint ?? c.primary }}
        {...webThumb}
      />
    </View>
  );
}
