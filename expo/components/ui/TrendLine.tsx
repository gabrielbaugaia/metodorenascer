import { useState } from "react";
import { View } from "react-native";
import Svg, { Circle, Polyline } from "react-native-svg";

import { useThemeColors } from "@/lib/theme";
import { chartPoints, type WeightPoint } from "@/lib/weight-trend";

const HEIGHT = 120;
const PAD = 12;

/** The weight history as one line through its real points, the newest marked. Say what it shows in `label`. */
export function TrendLine({ series, label }: { series: readonly WeightPoint[]; label: string }) {
  const colors = useThemeColors();
  const [width, setWidth] = useState(0);
  const points = chartPoints(series, width, HEIGHT, PAD);
  const last = points[points.length - 1];
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} onLayout={(event) => setWidth(Math.round(event.nativeEvent.layout.width))} style={{ height: HEIGHT }}>
      {width > 0 && last ? (
        <Svg width={width} height={HEIGHT}>
          {points.length > 1 ? (
            <Polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={colors.primary} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ) : null}
          {points.slice(0, -1).map((p) => (
            <Circle key={`${p.x}-${p.y}`} cx={p.x} cy={p.y} r={3} fill={colors.card} stroke={colors.primary} strokeWidth={1.5} />
          ))}
          <Circle cx={last.x} cy={last.y} r={5} fill={colors.foreground} />
        </Svg>
      ) : null}
    </View>
  );
}
