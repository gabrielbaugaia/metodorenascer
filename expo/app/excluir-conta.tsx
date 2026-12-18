import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ApiError, deleteAccount } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signOut } from "@/lib/supabase-auth";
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
      <Stack.Screen options={{ headerShown: true, title: "", headerBackTitle: "Perfil", headerBackVisible: !finished && step !== "working", headerShadowVisible: false, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.primary }} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.group }}>
        <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px] text-foreground" style={{ letterSpacing: -0.8 }}>
          {finished ? (step === "done" ? "Conta excluída" : "Pedido registrado") : "Excluir conta"}
        </Text>

        {finished ? (
          <View>
            <Text className="mt-inset font-body text-[17px] leading-[24px] text-muted-foreground">
              {step === "done"
                ? "Sua conta e os dados do seu acompanhamento foram apagados. Você saiu do app."
                : "Você saiu do app e a Equipe GB conclui a exclusão em até 15 dias, com confirmação por e-mail."}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => router.dismissTo("/")} className="mt-group min-h-[50px] items-center justify-center rounded-control bg-secondary active:opacity-80">
              <Text className="font-medium text-[17px] leading-[22px] text-foreground">Fechar</Text>
            </Pressable>
          </View>
        ) : (
          <View>
            <Text className="mt-inset font-body text-[17px] leading-[24px] text-muted-foreground">
              A exclusão é definitiva e não pode ser desfeita. É apagado:
            </Text>
            <View className="mt-item">
              {ERASED.map((line) => (
                <Text key={line} className="mb-stack font-body text-[17px] leading-[24px] text-foreground">
                  {line}
                </Text>
              ))}
            </View>
            <Text className="mt-item font-body text-[15px] leading-[21px] text-muted-foreground">
              Registros de pagamento são mantidos pelo prazo legal. Se você tem um plano com cobrança mensal, a Equipe GB encerra a cobrança ao receber este pedido.
            </Text>
            {problem ? <Text className="mt-inset font-body text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}

            {step === "explain" ? (
              <Pressable accessibilityRole="button" onPress={() => setStep("confirm")} className="mt-group min-h-[50px] items-center justify-center rounded-control bg-secondary active:opacity-80">
                <Text className="font-medium text-[17px] leading-[22px] text-destructive">Excluir minha conta</Text>
              </Pressable>
            ) : (
              <View className="mt-group">
                <Text className="font-medium text-[17px] leading-[22px] text-foreground">Tem certeza? Não há como recuperar depois.</Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={step === "working"}
                  onPress={erase}
                  className="mt-inset min-h-[50px] items-center justify-center rounded-control bg-destructive active:opacity-80"
                >
                  <Text className="font-strong text-[17px] leading-[22px] text-destructive-foreground">
                    {step === "working" ? "Excluindo…" : "Excluir definitivamente"}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={step === "working"}
                  onPress={() => router.back()}
                  className="mt-item min-h-[50px] items-center justify-center rounded-control bg-secondary active:opacity-80"
                >
                  <Text className="font-medium text-[17px] leading-[22px] text-foreground">Manter minha conta</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
