import { Pressable, Text, View } from "react-native";

import { tick } from "@/lib/haptics";

/** One answer out of a few, as a wrapping row of chips; the chosen one takes the accent. */
export function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly { value: T; label: string }[]; value: T | null; onChange: (value: T) => void }) {
  return (
    <View className="mt-inset">
      <Text className="mb-stack font-medium text-[15px] leading-[20px] text-foreground">{label}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row flex-wrap gap-stack">
        {options.map((option) => {
          const on = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => {
                tick();
                onChange(option.value);
              }}
              className={on ? "min-h-[44px] min-w-[44px] items-center justify-center rounded-control bg-primary px-inset active:opacity-80" : "min-h-[44px] min-w-[44px] items-center justify-center rounded-control bg-secondary px-inset active:opacity-80"}
            >
              <Text className={on ? "font-medium text-[15px] leading-[20px] text-primary-foreground" : "font-medium text-[15px] leading-[20px] text-foreground"}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const stackHeader = (back: string, colors: { background: string; primary: string }) => ({
  headerShown: true,
  title: "",
  headerBackTitle: back,
  headerShadowVisible: false,
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.primary,
});
