import { Stack, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassButton } from "@/components/ui/GlassButton";
import { Input } from "@/components/ui/Input";
import { supabase } from "@/integrations/supabase/client";
import { getLinks } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { passwordResetProblem, PASSWORD_RESET_SENT, signInProblem, SUPPORT_EMAIL } from "@/lib/problem-text";
import { openSitePage } from "@/lib/site-links";
import { signIn } from "@/lib/supabase-auth";
import { accentDeep, space, useThemeColors } from "@/lib/theme";

export default function Entrar() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const password = useRef<TextInputInstance>(null);
  const [email, setEmail] = useState("");
  const [secret, setSecret] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const address = email.trim().toLowerCase();

  const enter = async () => {
    if (busy) return;
    if (!address || !secret) return setMessage({ text: "Informe o e-mail e a senha.", error: true });
    setBusy(true);
    setMessage(null);
    try {
      await signIn(address, secret);
      success();
      router.back();
    } catch (error) {
      setMessage({ text: signInProblem(error), error: true });
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (busy) return;
    if (!address) return setMessage({ text: "Informe o seu e-mail acima para receber o link de nova senha.", error: true });
    setBusy(true);
    setMessage(null);
    try {
      const { passwordResetUrl } = await getLinks();
      const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: passwordResetUrl });
      if (error) throw error;
      setMessage({ text: PASSWORD_RESET_SENT, error: false });
    } catch (error) {
      setMessage({ text: passwordResetProblem(error), error: true });
    } finally {
      setBusy(false);
    }
  };

  const openPage = async (page: "termsUrl" | "supportUrl") => {
    try {
      await openSitePage(page);
    } catch {
      setMessage({ text: `Não foi possível abrir a página agora. Confira a conexão ou escreva para ${SUPPORT_EMAIL}.`, error: true });
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={{ headerShown: true, title: "", headerBackTitle: "Voltar", headerShadowVisible: false, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.primary }} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.group, paddingBottom: insets.bottom + space.group }}
      >
        <Text accessibilityRole="header" className="font-display text-[34px] leading-[41px] text-foreground" style={{ letterSpacing: -0.8 }}>
          Entrar
        </Text>
        <Text className="mt-stack font-body text-[17px] leading-[24px] text-muted-foreground">
          Use o mesmo e-mail e a mesma senha da sua área de aluno.
        </Text>

        <Text className="mb-stack mt-group font-medium text-[15px] leading-[20px] text-foreground">E-mail</Text>
        <Input
          value={email}
          onChangeText={setEmail}
          accessibilityLabel="E-mail"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
          keyboardType="email-address"
          returnKeyType="next"
          placeholderTextColor={colors.mutedForeground}
          onSubmitEditing={() => password.current?.focus()}
          className="font-body text-[17px]"
        />
        <Text className="mb-stack mt-inset font-medium text-[15px] leading-[20px] text-foreground">Senha</Text>
        <Input
          ref={password}
          value={secret}
          onChangeText={setSecret}
          accessibilityLabel="Senha"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          placeholderTextColor={colors.mutedForeground}
          onSubmitEditing={enter}
          className="font-body text-[17px]"
        />

        {message ? (
          <Text accessibilityLiveRegion="polite" className={message.error ? "mt-item font-body text-[15px] leading-[20px] text-destructive" : "mt-item font-body text-[15px] leading-[20px] text-foreground"}>
            {message.text}
          </Text>
        ) : null}

        <View className="mt-group">
          <GlassButton label={busy ? "Aguarde…" : "Entrar"} prominent fullWidth tint={accentDeep} onPress={enter} />
        </View>
        <Pressable accessibilityRole="button" onPress={reset} className="mt-stack min-h-[44px] items-center justify-center active:opacity-70">
          <Text className="font-medium text-[15px] leading-[20px] text-primary">Esqueci minha senha</Text>
        </Pressable>

        <Text className="mt-group font-body text-[13px] leading-[18px] text-muted-foreground">
          A conta é criada pela Equipe GB quando o seu acompanhamento começa. Não consegue entrar? Escreva para {SUPPORT_EMAIL}.
        </Text>
        <View className="mt-stack flex-row flex-wrap gap-x-group">
          <Pressable accessibilityRole="link" onPress={() => router.push("/privacidade")} className="min-h-[44px] justify-center active:opacity-70">
            <Text className="font-medium text-[15px] leading-[20px] text-primary">Privacidade</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => void openPage("termsUrl")} className="min-h-[44px] justify-center active:opacity-70">
            <Text className="font-medium text-[15px] leading-[20px] text-primary">Termos de Uso</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => void openPage("supportUrl")} className="min-h-[44px] justify-center active:opacity-70">
            <Text className="font-medium text-[15px] leading-[20px] text-primary">Suporte</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
