import { Text, View } from "react-native";

import { Chip } from "@/components/ui/Chip";

/** One answer out of a few, as a wrapping row of chips. `problem` says what is missing, under the chips. */
export function Choice<T extends string>({ label, options, value, onChange, problem }: { label: string; options: readonly { value: T; label: string }[]; value: T | null; onChange: (value: T) => void; problem?: string | null }) {
  return (
    <View className="mt-inset">
      <Text className="mb-stack font-medium text-[15px] leading-[20px] text-foreground">{label}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row flex-wrap gap-stack">
        {options.map((option) => (
          <Chip key={option.value} label={option.label} selected={option.value === value} onPress={() => onChange(option.value)} />
        ))}
      </View>
      {problem ? <Text className="mt-stack font-body text-[13px] leading-[18px] text-destructive">{problem}</Text> : null}
    </View>
  );
}

export const stackHeader = (back: string, colors: { background: string; primary: string; foreground?: string }) => ({
  headerShown: true,
  title: "",
  headerBackTitle: back,
  headerShadowVisible: false,
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.foreground ?? colors.primary,
});
