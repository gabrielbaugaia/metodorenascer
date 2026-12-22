import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Pressable, type PressableProps, Text } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

interface ButtonProps extends Omit<PressableProps, "children"> {
  /** default: the screen's one main action. secondary: a quiet filled action. tinted: an action inside a card. */
  variant?: "default" | "secondary" | "tinted" | "ghost" | "destructive";
  size?: "large" | "regular";
  /** Shows a spinner and stops presses while the action runs. */
  loading?: boolean;
  icon?: SFSymbol;
  android?: AndroidSymbol;
  className?: string;
  children: string;
}

const sizeStyles = {
  large: "min-h-[54px] rounded-[16px] px-margin",
  regular: "min-h-[46px] rounded-control px-inset",
};

const variantStyles = {
  default: "bg-foreground active:bg-foreground/80",
  secondary: "border-hairline border-foreground/15 bg-secondary active:bg-foreground/15",
  tinted: "border-hairline border-primary/40 bg-primary/15 active:bg-primary/25",
  ghost: "active:bg-secondary",
  destructive: "bg-destructive active:bg-destructive/80",
};

const labelStyles = {
  default: "text-background",
  secondary: "text-foreground",
  tinted: "text-primary",
  ghost: "text-foreground",
  destructive: "text-destructive-foreground",
};

export function Button({ variant = "default", size = "regular", loading, icon, android, disabled, children, className, ...props }: ButtonProps) {
  const colors = useThemeColors();
  const ink = variant === "default" ? colors.background : variant === "destructive" ? colors.destructiveForeground : variant === "tinted" ? colors.primary : colors.foreground;
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(off), busy: Boolean(loading) }}
      disabled={off}
      className={cn("flex-row items-center justify-center gap-stack", sizeStyles[size], variantStyles[variant], disabled ? "opacity-50" : "", className)}
      {...props}
    >
      {loading ? <ActivityIndicator size="small" color={ink} /> : icon ? <SymbolView {...symbolProps(icon, { android })} size={size === "large" ? 18 : 16} tintColor={ink} /> : null}
      <Text className={cn("font-strong", size === "large" ? "text-[17px] leading-[22px]" : "text-[15px] leading-[20px]", labelStyles[variant])}>{children}</Text>
    </Pressable>
  );
}
