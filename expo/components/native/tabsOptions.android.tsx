import type { NativeTabsProps } from "expo-router/native-tabs";
import { useMemo } from "react";

import { useMaterial } from "@/lib/material";
import { accentTint } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

// The navigation bar otherwise takes the wallpaper's palette, not the app's: graphite bar, bronze for the open tab.
export function usePlatformTabsOptions(): Partial<NativeTabsProps> {
  const m = useMaterial();
  const c = useThemeColors();
  return useMemo(
    () => ({
      backgroundColor: c.card,
      indicatorColor: accentTint,
      rippleColor: `${c.foreground}1F`,
      iconColor: { default: c.mutedForeground, selected: c.primary },
      labelStyle: { default: { color: c.mutedForeground }, selected: { color: c.foreground } },
      ...(m ? { badgeBackgroundColor: m.error, badgeTextColor: m.onError } : {}),
    }),
    [m, c],
  );
}
