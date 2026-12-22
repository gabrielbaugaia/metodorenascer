import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { SymbolView } from "expo-symbols";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { ScreenTitle } from "@/components/screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ApiError, deleteAccount } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signOut } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

const ERASED = [
  "Cadastro e acesso: nome, e-mail e senha.",
  "Anamnese, treinos, dietas e treinos registrados.",
  "Avaliações, fotos, exames e documentos.",
  "Dados de saúde lidos do relógio.",
];

export default function ExcluirConta() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const [step, setStep] = useState<"explain" | "confirm" | "working" | "done" | "pending">("explain");
  const [problem, setProblem] = useState<string | null>(null);

  const erase = async () => {
    setStep("working");
    setProblem(null);
    try {
      const { completed } = await deleteAccount({ confirm: "EXCLUIR" });
      await signOut();
      setStep(completed ? "done" : "pending");
    } catch (error) {
      setProblem(
        error instanceof ApiError && error.status === 403
          ? "Esta conta administra a consultoria e não pode ser excluída pelo app."
          : "Não foi possível excluir agora. Confira a conexão e tente de novo.",
      );
      setStep("confirm");
    }
  };

  const finished = step === "done" || step === "pending";

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ ...stackHeader("Perfil", colors), headerBackVisible: !finished && step !== "working" }} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}>
        <ScreenTitle title={finished ? (step === "done" ? "Conta excluída" : "Pedido registrado") : "Excluir conta"} detail={finished ? null : "Definitivo: não há como desfazer."} />

        {finished ? (
          <Card className="mt-margin p-margin">
            <Text accessibilityLiveRegion="polite" className="font-body text-[15px] leading-[22px] text-foreground">
              {step === "done"
                ? "Sua conta e os dados do seu acompanhamento foram apagados. Você saiu do app."
                : "Você saiu do app e a Equipe GB conclui a exclusão em até 15 dias, com confirmação por e-mail."}
            </Text>
            <Button variant="secondary" size="large" className="mt-inset" onPress={() => router.dismissTo("/")}>
              Fechar
            </Button>
          </Card>
        ) : (
          <View>
            <Card className="mt-margin p-inset">
              <Text accessibilityRole="header" className="font-strong text-[17px] leading-[22px] text-foreground">
                O que é apagado
              </Text>
              {ERASED.map((line) => (
                <View key={line} className="mt-item flex-row items-start gap-stack">
                  <View className="pt-[3px]">
                    <SymbolView {...symbolProps("xmark")} size={14} tintColor={colors.destructive} />
                  </View>
                  <Text className="flex-1 font-body text-[15px] leading-[21px] text-foreground">{line}</Text>
                </View>
              ))}
            </Card>
            <Text className="mt-item font-body text-[13px] leading-[19px] text-muted-foreground">
              Registros de pagamento são mantidos pelo prazo legal. Se você tem um plano com cobrança mensal, a Equipe GB encerra a cobrança ao receber este pedido.
            </Text>
            {problem ? (
              <Text accessibilityLiveRegion="polite" className="mt-inset font-body text-[15px] leading-[20px] text-destructive">
                {problem}
              </Text>
            ) : null}

            {step === "explain" ? (
              <Button variant="secondary" size="large" className="mt-group" onPress={() => setStep("confirm")}>
                Excluir minha conta
              </Button>
            ) : (
              <Card className="mt-group p-inset">
                <Text accessibilityRole="header" className="font-strong text-[17px] leading-[22px] text-foreground">
                  Tem certeza?
                </Text>
                <Text className="mt-inline font-body text-[15px] leading-[21px] text-muted-foreground">Seus dados não podem ser recuperados depois.</Text>
                <Button variant="destructive" size="large" className="mt-inset" loading={step === "working"} onPress={() => void erase()}>
                  {step === "working" ? "Excluindo" : "Excluir definitivamente"}
                </Button>
                <Button variant="secondary" size="large" className="mt-item" disabled={step === "working"} onPress={() => router.back()}>
                  Manter minha conta
                </Button>
              </Card>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
