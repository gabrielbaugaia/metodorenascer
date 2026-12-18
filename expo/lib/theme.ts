import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Type: Fraunces for figures and titles, Inter Tight for everything read.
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

// The idea: a bronze plate on graphite. Figures in Fraunces, the week as a bronze rule, everything else quiet.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#07090d",
    foreground: "#f2efe8",
    card: "#111722",
    cardForeground: "#f2efe8",
    primary: "#b08a57",
    primaryForeground: "#07090d",
    secondary: "#171d29",
    secondaryForeground: "#f2efe8",
    muted: "#171d29",
    mutedForeground: "#a09a8c",
    destructive: "#ff6b6b",
    destructiveForeground: "#07090d",
    border: "#1f2633",
    input: "#171d29",
  },
  dark: {
    background: "#07090d",
    foreground: "#f2efe8",
    card: "#111722",
    cardForeground: "#f2efe8",
    primary: "#b08a57",
    primaryForeground: "#07090d",
    secondary: "#171d29",
    secondaryForeground: "#f2efe8",
    muted: "#171d29",
    mutedForeground: "#a09a8c",
    destructive: "#ff6b6b",
    destructiveForeground: "#07090d",
    border: "#1f2633",
    input: "#171d29",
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
