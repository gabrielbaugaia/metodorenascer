// lovable-skill: expo-backend-api@11. A newer skill release replaces this file; extend behavior in app code.
import { useEffect, useState, type ReactNode } from "react";
import { AppState, Pressable, StyleSheet, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  checkApiVersion,
  isUpdateAvailable,
  isUpdateRequired,
  onUpdateAvailableChange,
  onUpdateRequiredChange,
} from "../lib/lovable-api";

export function LovableApiGate({ children }: { children: ReactNode }) {
  const [updateRequired, setUpdateRequired] = useState(isUpdateRequired);
  const [updateAvailable, setUpdateAvailable] = useState(isUpdateAvailable);
  // Dismissed for this app session only; the notice returns at the next launch.
  const [dismissed, setDismissed] = useState(false);
  const dark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const unsubscribeRequired = onUpdateRequiredChange(setUpdateRequired);
    const unsubscribeAvailable = onUpdateAvailableChange(setUpdateAvailable);
    setUpdateRequired(isUpdateRequired());
    setUpdateAvailable(isUpdateAvailable());
    void checkApiVersion();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void checkApiVersion();
    });
    return () => {
      unsubscribeRequired();
      unsubscribeAvailable();
      subscription.remove();
    };
  }, []);

  if (!updateRequired) {
    return (
      <View style={styles.app}>
        {updateAvailable && !dismissed ? (
          <View
            accessibilityLiveRegion="polite"
            style={[styles.notice, dark && styles.noticeDark, { paddingTop: insets.top + 12 }]}
          >
            <Text style={[styles.noticeText, dark && styles.noticeTextDark]}>
              Há uma versão mais nova do app na loja.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar aviso de atualização"
              hitSlop={8}
              onPress={() => setDismissed(true)}
              style={styles.noticeButton}
            >
              <Text style={[styles.noticeButtonText, dark && styles.noticeButtonTextDark]}>Fechar</Text>
            </Pressable>
          </View>
        ) : null}
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.screen, dark && styles.screenDark]}>
      <Text accessibilityRole="header" style={[styles.title, dark && styles.titleDark]}>
        Atualização necessária
      </Text>
      <Text style={[styles.body, dark && styles.bodyDark]}>
        Esta versão do app não é mais atendida. Instale a versão mais recente pela loja para continuar.
      </Text>
    </View>
  );
}

// Plain StyleSheet: the installed file must render the same in an app without NativeWind.
const styles = StyleSheet.create({
  app: { flex: 1 },
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    backgroundColor: "#07090d",
  },
  screenDark: { backgroundColor: "#07090d" },
  title: { textAlign: "center", fontSize: 24, fontWeight: "600", color: "#f2efe8" },
  titleDark: { color: "#f2efe8" },
  body: { marginTop: 12, textAlign: "center", fontSize: 16, color: "#a09a8c" },
  bodyDark: { color: "#a09a8c" },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: "#111722",
  },
  noticeDark: { backgroundColor: "#111722" },
  noticeText: { flex: 1, fontSize: 14, color: "#f2efe8" },
  noticeTextDark: { color: "#f2efe8" },
  noticeButton: { minHeight: 44, minWidth: 44, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  noticeButtonText: { fontSize: 14, fontWeight: "600", color: "#b08a57" },
  noticeButtonTextDark: { color: "#b08a57" },
});
