import { Stack } from "expo-router";
import { useState } from "react";
import { Linking, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { ScreenTitle } from "@/components/screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getLinks } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";

const SECTIONS: { title: string; lines: string[] }[] = [
  {
    title: "O que o app usa",
    lines: [
      "Sua conta: nome, e-mail e senha protegida.",
      "Seu acompanhamento: treino, dieta, treinos e cardio registrados, lista de compras, peso e fotos dos check-ins e avaliações físicas.",
      "Câmera e fotos: usadas só quando você escolhe enviar as fotos do check-in, vistas por você e pela Equipe GB, ou a foto de um prato, que é lida para estimar os alimentos e não fica guardada.",
      "Anamnese, diário alimentar e receitas salvas, quando você os preenche.",
      "Dados do relógio, se você conectar: passos, distância, sono, frequência cardíaca em repouso, variabilidade, calorias ativas, minutos de exercício e treinos.",
    ],
  },
  {
    title: "Dados de saúde",
    lines: [
      "A leitura do app Saúde ou do Health Connect é só de consulta: nada é gravado ou alterado neles.",
      "Esses dados servem apenas para acompanhar a sua recuperação e orientar o seu treino e a sua dieta.",
      "Não são usados para publicidade, não são vendidos e não são repassados a corretores de dados.",
      "Você pode desligar a leitura em Perfil ou nos ajustes do celular.",
    ],
  },
  {
    title: "Onde ficam",
    lines: [
      "Os dados da conta ficam no servidor da consultoria, acessíveis a você e à Equipe GB.",
      "A sessão fica no armazenamento protegido do celular. O lembrete de treino e as marcações da lista de compras ficam no próprio aparelho.",
    ],
  },
  {
    title: "Leitura automática",
    lines: [
      "Parte das leituras de imagens e documentos do acompanhamento é automática, como descrito na política completa. Ela não substitui avaliação profissional.",
      "Para essas leituras, o arquivo ou trecho necessário pode ser enviado a serviços do Google (Gemini), como na foto do prato, nas fotos do check-in e nas receitas, e da OpenAI, como nos documentos anexados e nas imagens de movimento.",
    ],
  },
  {
    title: "Excluir",
    lines: ["Em Perfil, Excluir conta apaga a conta e os dados do acompanhamento. Registros de pagamento são mantidos pelo prazo legal."],
  },
  {
    title: "Contato",
    lines: ["Dúvidas sobre privacidade e seus dados: suporte@gabrielbau.com.br."],
  },
];

export default function Privacidade() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const [failed, setFailed] = useState(false);

  const openFull = async () => {
    setFailed(false);
    try {
      const { privacyUrl } = await getLinks();
      await Linking.openURL(privacyUrl);
    } catch {
      setFailed(true);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={stackHeader("Perfil", colors)} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}>
        <ScreenTitle title="Privacidade" detail="O resumo do que o app usa e por quê." />
        <View className="mt-margin gap-item">
          {SECTIONS.map((section) => (
            <Card key={section.title} className="p-inset">
              <Text accessibilityRole="header" className="font-strong text-[17px] leading-[22px] text-foreground">
                {section.title}
              </Text>
              {section.lines.map((line) => (
                <Text key={line} className="mt-stack font-body text-[15px] leading-[22px] text-secondary-foreground">
                  {line}
                </Text>
              ))}
            </Card>
          ))}
        </View>
        <Button variant="secondary" className="mt-margin" accessibilityRole="link" onPress={() => void openFull()}>
          Ler a política completa
        </Button>
        {failed ? (
          <Text accessibilityLiveRegion="polite" className="mt-stack font-body text-[15px] leading-[20px] text-destructive">
            Não foi possível abrir a política agora. Confira a conexão e tente de novo.
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}
