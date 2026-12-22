import type { SFSymbol } from "expo-symbols";
import type { ColorValue } from "react-native";

import { Button } from "./Button";

export type GlassButtonProps = {
  label: string;
  onPress: () => void;
  /** The screen's one primary action. */
  prominent?: boolean;
  /** SF Symbol beside the label. */
  systemImage?: string;
  /** Spans its container. */
  fullWidth?: boolean;
  /** Kept for callers; every primary action shares one fill. */
  tint?: ColorValue;
};

/** The app's action button under its earlier name: one construction on iPhone, Android and Quick view. */
export function GlassButton({ label, onPress, prominent, fullWidth, systemImage }: GlassButtonProps) {
  return (
    <Button variant={prominent ? "default" : "secondary"} size="large" icon={systemImage as SFSymbol | undefined} onPress={onPress} className={fullWidth ? "self-stretch" : "self-start"}>
      {label}
    </Button>
  );
}
