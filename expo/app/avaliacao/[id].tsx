import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { remoteState, ScreenTitle, SectionTitle } from "@/components/screen";
import { Card } from "@/components/ui/Card";
import { Collapsible } from "@/components/ui/Collapsible";
import { getAssessment } from "@/lib/api.gen";
import { longDate, one } from "@/lib/format";
import { readable, useColumns } from "@/lib/layout";
import { space, tabular, useThemeColors } from "@/lib/theme";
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
    <View className="min-h-[44px] flex-row items-center">
      {first ? null : <View className="absolute left-0 right-0 top-0 h-hairline bg-foreground/10" />}
      <Text className="flex-1 font-body text-[15px] leading-[20px] text-foreground">{label}</Text>
      <View className="flex-row items-baseline">
        <Text className="font-strong text-[17px] leading-[22px] text-foreground" style={tabular}>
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
      ["Gordura", data.bodyFatPct, "%"],
      ["Peso", data.weightKg, "kg"],
      ["Massa magra", data.leanMassKg, "kg"],
      ["Massa gorda", data.fatMassKg, "kg"],
      ["IMC", data.bmi, ""],
      ["Cintura-quadril", data.waistHipRatio, ""],
      ["Cintura-estatura", data.waistHeightRatio, ""],
      ["Soma das dobras", data.skinfoldSumMm, "mm"],
    ];
    for (const [label, value, unit] of rows) if (value !== null) summary.push({ label, value, unit });
  }
  const pairs = Array.from({ length: Math.ceil(summary.length / 2) }, (_, i) => summary.slice(i * 2, i * 2 + 2));

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={stackHeader("Evolução", colors)} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}>
        <ScreenTitle title="Avaliação física" detail={data ? longDate(data.date) : null} />
        {pending || !data ? (
          pending
        ) : (
          <View>
            {summary.length > 0 ? (
              <View className="mt-margin gap-item">
                {pairs.map((pair) => (
                  <View key={pair[0]?.label} className="flex-row gap-item">
                    {pair.map(({ label, value, unit }) => (
                      <Card key={label} accessible accessibilityLabel={`${label}, ${one(value)} ${unit}`} className="min-h-[84px] flex-1 justify-between p-inset">
                        <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground">{label}</Text>
                        <View className="mt-stack flex-row items-baseline">
                          <Text className="font-strong text-[22px] leading-[28px] text-foreground" style={tabular}>
                            {value < 5 ? value.toFixed(2).replace(".", ",") : one(value)}
                          </Text>
                          {unit ? <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">{unit}</Text> : null}
                        </View>
                      </Card>
                    ))}
                    {pair.length === 1 ? <View className="flex-1" /> : null}
                  </View>
                ))}
              </View>
            ) : null}

            {data.recommendations ? (
              <View>
                <SectionTitle>Recomendações</SectionTitle>
                <Card className="p-inset">
                  <Text className="font-body text-[15px] leading-[22px] text-foreground">{data.recommendations}</Text>
                </Card>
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
                        style={{ width, height: width * 1.33, borderRadius: 14, backgroundColor: colors.muted }}
                      />
                      <Text className="mt-inline font-medium text-[13px] leading-[18px] text-muted-foreground">{readableName(photo.position, POSITION)}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {data.circumferences.length > 0 || data.skinfolds.length > 0 || data.notes ? (
              <View>
                <SectionTitle>Medidas</SectionTitle>
                <Card className="px-inset py-inline">
                  {data.circumferences.length > 0 ? (
                    <Collapsible label={`Circunferências (${data.circumferences.length})`}>
                      {data.circumferences.map((m, i) => (
                        <Reading key={m.name} first={i === 0} label={readableName(m.name, CIRCUMFERENCE)} value={one(m.value)} unit="cm" />
                      ))}
                    </Collapsible>
                  ) : null}
                  {data.skinfolds.length > 0 ? (
                    <View>
                      {data.circumferences.length > 0 ? <View className="h-hairline bg-foreground/10" /> : null}
                      <Collapsible label={`Dobras cutâneas (${data.skinfolds.length})`}>
                        {data.skinfolds.map((m, i) => (
                          <Reading key={m.name} first={i === 0} label={readableName(m.name, SKINFOLD)} value={one(m.value)} unit="mm" />
                        ))}
                      </Collapsible>
                    </View>
                  ) : null}
                  {data.notes ? (
                    <View>
                      {data.circumferences.length > 0 || data.skinfolds.length > 0 ? <View className="h-hairline bg-foreground/10" /> : null}
                      <Collapsible label="Observações">
                        <Text className="font-body text-[15px] leading-[22px] text-foreground">{data.notes}</Text>
                      </Collapsible>
                    </View>
                  ) : null}
                </Card>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
