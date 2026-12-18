import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { remoteState, RowLine, SectionTitle } from "@/components/screen";
import { getAssessment } from "@/lib/api.gen";
import { longDate, one } from "@/lib/format";
import { readable, useColumns } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

const SKINFOLD: Record<string, string> = {
  chest: "Peitoral", midaxillary: "Axilar média", triceps: "Tríceps", subscapular: "Subescapular",
  abdominal: "Abdominal", suprailiac: "Supra-ilíaca", thigh: "Coxa",
};
const CIRCUMFERENCE: Record<string, string> = {
  neck: "Pescoço", shoulders: "Ombros", chest: "Tórax", arm_right: "Braço direito", arm_left: "Braço esquerdo",
  waist: "Cintura", abdomen: "Abdômen", hip: "Quadril", thigh_right: "Coxa direita", thigh_left: "Coxa esquerda",
  calf_right: "Panturrilha direita", calf_left: "Panturrilha esquerda",
};
const POSITION: Record<string, string> = { front: "Frente", right: "Perfil direito", left: "Perfil esquerdo", back: "Costas" };
const readableName = (name: string, names: Record<string, string>) => names[name] ?? name.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

function Reading({ label, value, unit, first }: { label: string; value: string; unit?: string; first?: boolean }) {
  return (
    <View className="min-h-[52px] flex-row items-center">
      {first ? null : <RowLine />}
      <Text className="flex-1 font-body text-[17px] leading-[22px] text-foreground">{label}</Text>
      <View className="flex-row items-baseline">
        <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {value}
        </Text>
        {unit ? <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">{unit}</Text> : null}
      </View>
    </View>
  );
}

export default function Avaliacao() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { width } = useColumns(150);
  const assessment = useRemote(() => getAssessment({ id }), true);
  const data = assessment.data;
  const pending = remoteState(assessment, "Sua avaliação");

  const summary: { label: string; value: number; unit: string }[] = [];
  if (data) {
    const rows: [string, number | null, string][] = [
      ["Peso", data.weightKg, "kg"],
      ["Massa magra", data.leanMassKg, "kg"],
      ["Massa gorda", data.fatMassKg, "kg"],
      ["IMC", data.bmi, ""],
      ["Relação cintura-quadril", data.waistHipRatio, ""],
      ["Relação cintura-estatura", data.waistHeightRatio, ""],
      ["Soma das dobras", data.skinfoldSumMm, "mm"],
    ];
    for (const [label, value, unit] of rows) if (value !== null) summary.push({ label, value, unit });
  }

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true, title: "", headerBackTitle: "Evolução", headerShadowVisible: false, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.primary }} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.group }}>
        {pending || !data ? (
          pending
        ) : (
          <View>
            <Text className="font-medium text-[15px] leading-[20px] text-muted-foreground">Avaliação física, {longDate(data.date)}</Text>
            {data.bodyFatPct !== null ? (
              <View className="mt-stack flex-row items-baseline" accessible accessibilityLabel={`${one(data.bodyFatPct)} por cento de gordura`}>
                <Text className="font-display text-[76px] leading-[90px] text-foreground" style={{ fontVariant: ["tabular-nums"], letterSpacing: -2 }}>
                  {one(data.bodyFatPct)}
                </Text>
                <Text className="ml-stack font-body text-[17px] leading-[22px] text-muted-foreground">% de gordura</Text>
              </View>
            ) : null}

            <View className="mt-group">
              {summary.map(({ label, value, unit }, i) => (
                <Reading key={label} first={i === 0} label={label} value={value < 5 ? value.toFixed(2).replace(".", ",") : one(value)} unit={unit} />
              ))}
            </View>

            {data.circumferences.length > 0 ? (
              <View>
                <SectionTitle>Circunferências</SectionTitle>
                {data.circumferences.map((m, i) => (
                  <Reading key={m.name} first={i === 0} label={readableName(m.name, CIRCUMFERENCE)} value={one(m.value)} unit="cm" />
                ))}
              </View>
            ) : null}

            {data.skinfolds.length > 0 ? (
              <View>
                <SectionTitle>Dobras cutâneas</SectionTitle>
                {data.skinfolds.map((m, i) => (
                  <Reading key={m.name} first={i === 0} label={readableName(m.name, SKINFOLD)} value={one(m.value)} unit="mm" />
                ))}
              </View>
            ) : null}

            {data.recommendations ? (
              <View>
                <SectionTitle>Recomendações da Equipe GB</SectionTitle>
                <Text className="font-body text-[17px] leading-[24px] text-foreground">{data.recommendations}</Text>
              </View>
            ) : null}
            {data.notes ? (
              <View>
                <SectionTitle>Observações</SectionTitle>
                <Text className="font-body text-[17px] leading-[24px] text-foreground">{data.notes}</Text>
              </View>
            ) : null}

            {data.photos.length > 0 ? (
              <View>
                <SectionTitle>Fotos</SectionTitle>
                <View className="flex-row flex-wrap gap-item">
                  {data.photos.map((photo) => (
                    <View key={photo.position} style={{ width }}>
                      <Image
                        source={{ uri: photo.url }}
                        contentFit="cover"
                        transition={200}
                        accessibilityLabel={`Foto: ${readableName(photo.position, POSITION)}`}
                        style={{ width, height: width * 1.33, borderRadius: 12, backgroundColor: colors.muted }}
                      />
                      <Text className="mt-inline font-body text-[13px] leading-[18px] text-muted-foreground">{readableName(photo.position, POSITION)}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
