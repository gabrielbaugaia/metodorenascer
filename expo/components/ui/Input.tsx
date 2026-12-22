import type { Ref } from "react";
import { Text, TextInput, type TextInputInstance, type TextInputProps, View } from "react-native";

import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

interface InputProps extends TextInputProps {
  className?: string;
  ref?: Ref<TextInputInstance>;
}

export function Input({ className, ref, ...props }: InputProps) {
  return (
    <TextInput
      ref={ref}
      className={cn(
        "min-h-[48px] rounded-control border-hairline border-foreground/10 bg-input px-inset py-3 font-body text-[17px] text-foreground placeholder:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

interface FieldProps extends Omit<TextInputProps, "className"> {
  label: string;
  /** Shown after the value, such as "kg". */
  unit?: string;
  className?: string;
}

/** A labelled figure: the name above, the unit inside the field after the value. */
export function Field({ label, unit, className, accessibilityLabel, ...props }: FieldProps) {
  const colors = useThemeColors();
  return (
    <View className={cn("flex-1", className)}>
      <Text className="mb-inline font-medium text-[13px] leading-[18px] text-muted-foreground">{label}</Text>
      <View className="min-h-[48px] flex-row items-center rounded-control border-hairline border-foreground/10 bg-input px-inset">
        <TextInput
          accessibilityLabel={accessibilityLabel ?? label}
          placeholderTextColor={colors.mutedForeground}
          className="min-h-[48px] min-w-0 flex-1 font-strong text-[17px] text-foreground"
          style={{ fontVariant: ["tabular-nums"] }}
          {...props}
        />
        {unit ? <Text className="ml-stack font-body text-[15px] leading-[20px] text-muted-foreground">{unit}</Text> : null}
      </View>
    </View>
  );
}
