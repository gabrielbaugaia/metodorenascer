import { Image } from "expo-image";
import { Stack, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Input";
import { supabase } from "@/integrations/supabase/client";
import { getLinks } from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { passwordResetProblem, PASSWORD_RESET_SENT, signInProblem, SUPPORT_EMAIL } from "@/lib/problem-text";
import { openSitePage } from "@/lib/site-links";
import { signIn } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

// entrar: e-mail and password. recuperar: only the e-mail, to ask for the link. enviado: the request was accepted.
type Step = "entrar" | "recuperar" | "enviado";

export default function Entrar() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const password = useRef<TextInputInstance>(null);
  const [step, setStep] = useState<Step>("entrar");
  const [email, setEmail] = useState("");
  const [secret, setSecret] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const address = email.trim().toLowerCase();
  const go = (next: Step) => {
    setProblem(null);
    setStep(next);
  };

  const enter = async () => {
    if (busy) return;
    if (!address || !secret) return setProblem("Informe o e-mail e a senha.");
    setBusy(true);
    setProblem(null);
    try {
      await signIn(address, secret);
      success();
      router.back();
    } catch (error) {
      setProblem(signInProblem(error));
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (busy) return;
    if (!address) return setProblem("Informe o seu e-mail.");
    setBusy(true);
    setProblem(null);
    try {
      const { passwordResetUrl } = await getLinks();
      const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: passwordResetUrl });
      if (error) throw error;
      // The same answer whether or not the e-mail has an account.
      setStep("enviado");
    } catch (error) {
      setProblem(passwordResetProblem(error));
    } finally {
      setBusy(false);
    }
  };

  const openPage = async (page: "termsUrl" | "supportUrl") => {
    try {
      await openSitePage(page);
    } catch {
      setProblem(`Não foi possível abrir a página agora. Confira a conexão ou escreva para ${SUPPORT_EMAIL}.`);
    }
  };

  const emailField = (
    <Field
      label="E-mail"
      value={email}
      onChangeText={setEmail}
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete="email"
      textContentType="username"
      keyboardType="email-address"
      returnKeyType={step === "entrar" ? "next" : "send"}
      onSubmitEditing={() => (step === "entrar" ? password.current?.focus() : void reset())}
    />
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={stackHeader("Voltar", colors)} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.group }}>
        <View className="flex-row items-center gap-item">
          <Image source={require("../assets/icon.png")} accessibilityIgnoresInvertColors style={{ width: 48, height: 48, borderRadius: 12 }} />
          <View className="flex-1">
            <Text className="font-strong text-[17px] leading-[22px] text-foreground">GB</Text>
            <Text className="font-body text-[13px] leading-[18px] text-muted-foreground">Engenharia do Movimento</Text>
          </View>
        </View>

        <Text accessibilityRole="header" className="mt-group font-display text-[28px] leading-[34px] text-foreground" style={{ letterSpacing: -0.4 }}>
          {step === "entrar" ? "Entrar" : step === "recuperar" ? "Nova senha" : "Confira o seu e-mail"}
        </Text>

        {step === "enviado" ? (
          <View>
            <Card accessibilityLiveRegion="polite" className="mt-margin flex-row items-start gap-item p-inset">
              <SymbolView {...symbolProps("envelope")} size={20} tintColor={colors.sageForeground} />
              <Text className="flex-1 font-body text-[15px] leading-[21px] text-foreground">{PASSWORD_RESET_SENT}</Text>
            </Card>
            <Button size="large" className="mt-margin" onPress={() => go("entrar")}>
              Voltar para entrar
            </Button>
          </View>
        ) : (
          <View>
            <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground">
              {step === "entrar" ? "Use o e-mail e a senha do seu cadastro." : "Enviamos um link para você criar outra senha."}
            </Text>

            <View className="mt-margin">{emailField}</View>
            {step === "entrar" ? (
              <Field
                ref={password}
                className="mt-inset"
                label="Senha"
                value={secret}
                onChangeText={setSecret}
                secureTextEntry={!visible}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={enter}
                trailing={
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={visible ? "Ocultar senha" : "Mostrar senha"}
                    onPress={() => {
                      tick();
                      setVisible((v) => !v);
                    }}
                    className="min-h-[48px] min-w-[48px] items-center justify-center active:opacity-70"
                  >
                    <SymbolView {...symbolProps(visible ? "eye.slash" : "eye")} size={20} tintColor={colors.mutedForeground} />
                  </Pressable>
                }
              />
            ) : null}

            {problem ? (
              <View accessibilityLiveRegion="polite" className="mt-item flex-row items-start gap-stack">
                <SymbolView {...symbolProps("exclamationmark.triangle")} size={16} tintColor={colors.destructive} />
                <Text className="flex-1 font-body text-[15px] leading-[20px] text-destructive">{problem}</Text>
              </View>
            ) : null}

            <Button size="large" className="mt-margin" loading={busy} onPress={() => void (step === "entrar" ? enter() : reset())}>
              {step === "entrar" ? "Entrar" : "Enviar link"}
            </Button>
            <Pressable accessibilityRole="button" onPress={() => go(step === "entrar" ? "recuperar" : "entrar")} className="mt-stack min-h-[44px] items-center justify-center active:opacity-70">
              <Text className="font-medium text-[15px] leading-[20px] text-secondary-foreground">{step === "entrar" ? "Esqueci minha senha" : "Voltar para entrar"}</Text>
            </Pressable>
          </View>
        )}

        <Text className="mt-group font-body text-[13px] leading-[18px] text-muted-foreground">
          O acesso vem da assinatura feita no app ou de um cadastro ativo. Ajuda: {SUPPORT_EMAIL}.
        </Text>
        <View className="flex-row flex-wrap gap-x-margin">
          {(
            [
              ["Privacidade", () => router.push("/privacidade")],
              ["Termos de Uso", () => void openPage("termsUrl")],
              ["Suporte", () => void openPage("supportUrl")],
            ] as const
          ).map(([label, onPress]) => (
            <Pressable key={label} accessibilityRole="link" onPress={onPress} className="min-h-[44px] justify-center active:opacity-70">
              <Text className="font-medium text-[13px] leading-[18px] text-muted-foreground underline">{label}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
