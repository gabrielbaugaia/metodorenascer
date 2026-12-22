import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";

import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** A surface one step above the ground, with a faint edge of the ink. */
export function Card({ className, ...props }: ViewProps) {
  return <View className={cn("rounded-card border-hairline border-foreground/10 bg-card", className)} {...props} />;
}

/** The one surface a screen leads with: a quiet light across graphite. */
export function FeatureCard({ children, className }: { children: ReactNode; className?: string }) {
  const colors = useThemeColors();
  return (
    <View className={cn("overflow-hidden rounded-hero border-hairline border-foreground/15 bg-card", className)}>
      <LinearGradient pointerEvents="none" colors={[colors.secondary, colors.card, colors.card]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View className="p-margin">{children}</View>
    </View>
  );
}
