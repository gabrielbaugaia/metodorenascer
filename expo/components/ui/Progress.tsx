import { View } from "react-native";

/** A share of a whole as a thin bar; pass the words for it as the label. */
export function ProgressBar({ value, label }: { value: number; label: string }) {
  const share = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100) }} className="h-[6px] overflow-hidden rounded-full bg-foreground/10">
      <View className="h-[6px] rounded-full bg-primary" style={{ width: `${share * 100}%` }} />
    </View>
  );
}

/** A count out of a small whole (sets of an exercise, workouts of a week) as one mark each. */
export function Segments({ total, done, label }: { total: number; done: number; label: string }) {
  const count = Math.max(1, Math.min(12, Math.round(total)));
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: count, now: Math.min(count, done) }} className="flex-row gap-inline">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} className={i < done ? "h-[6px] flex-1 rounded-full bg-primary" : "h-[6px] flex-1 rounded-full bg-foreground/10"} />
      ))}
    </View>
  );
}
