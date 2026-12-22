import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Type: Inter Tight for everything read and every figure; Fraunces only for a screen's editorial title.
export const font = {
  display: "Fraunces_500Medium",
  body: "InterTight_400Regular",
  medium: "InterTight_500Medium",
  strong: "InterTight_600SemiBold",
} as const;

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Figures that change keep their width.
export const tabular = { fontVariant: ["tabular-nums" as const] };

// The idea: black ground, graphite surfaces in layers, warm white ink. Bronze marks progress and what is selected;
// grey-green marks what is done.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#0b0b0b",
    foreground: "#edebe7",
    card: "#1e1e1e",
    cardForeground: "#edebe7",
    primary: "#b08a57",
    primaryForeground: "#0b0b0b",
    secondary: "#2a2a2a",
    secondaryForeground: "#cfcfcf",
    muted: "#2a2a2a",
    mutedForeground: "#a3a39f",
    destructive: "#ff6b6b",
    destructiveForeground: "#0b0b0b",
    border: "#3a3a3a",
    input: "#2a2a2a",
    sage: "#2f3a36",
    sageForeground: "#b8c9c1",
  },
  dark: {
    background: "#0b0b0b",
    foreground: "#edebe7",
    card: "#1e1e1e",
    cardForeground: "#edebe7",
    primary: "#b08a57",
    primaryForeground: "#0b0b0b",
    secondary: "#2a2a2a",
    secondaryForeground: "#cfcfcf",
    muted: "#2a2a2a",
    mutedForeground: "#a3a39f",
    destructive: "#ff6b6b",
    destructiveForeground: "#0b0b0b",
    border: "#3a3a3a",
    input: "#2a2a2a",
    sage: "#2f3a36",
    sageForeground: "#b8c9c1",
  },
} as const;

// Bronze one step deeper: the fill under a white label on a glass button (L 0.54).
export const accentDeep = "#8a6a3f";

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
