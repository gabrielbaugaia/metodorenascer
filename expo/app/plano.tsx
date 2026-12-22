import Constants from "expo-constants";
import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useMemo, useState } from "react";
import { Linking, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { remoteState, ScreenTitle, SectionTitle } from "@/components/screen";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, FeatureCard } from "@/components/ui/Card";
import { getSubscription, validateStorePurchase } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { getStore, type StoreProduct } from "@/lib/store/adapter";
import { buy, manageUrl, planCards, restore, type Validate } from "@/lib/store/paywall";
import { offerMode, outcomeText, planText, type PaywallOutcome } from "@/lib/store/plan-text";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

const SUPPORT_EMAIL = "suporte@gabrielbau.com.br";
const platform = Platform.OS === "ios" || Platform.OS === "android" ? Platform.OS : null;

export default function Plano() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const store = useMemo(() => getStore(), []);
  const availability = store.availability();
  const remote = useRemote(() => getSubscription(platform ? { platform } : {}), true);
  const data = remote.data;
  const pending = remoteState(remote, "Seu plano");
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [linkFailed, setLinkFailed] = useState(false);

  // Prices are the store's own: they are asked only where the store is connected and the products exist.
  const productIds = data?.plans.map((plan) => plan.productId).filter((id): id is string => id !== null).join(",") ?? "";
  useEffect(() => {
    if (availability.kind !== "ready" || !productIds) return;
    let alive = true;
    store.products(productIds.split(",")).then(
      (found) => alive && setProducts(found),
      () => alive && setProducts([]),
    );
    return () => {
      alive = false;
    };
  }, [store, availability.kind, productIds]);

  const cards = data ? planCards(data.plans, data.purchasesReady, availability, products) : [];
  // Without a working store purchase the screen does not sell: no price, no button, no "restore".
  const mode = offerMode(cards);
  const text = data ? planText(data) : null;

  // The server asks Apple or Google before answering; anything but a confirmed purchase is a refusal.
  const validate: Validate = async (proof) => {
    if (!platform) return false;
    const answer = await validateStorePurchase({ platform, ...proof });
    return answer.status === "active";
  };

  const finish = (outcome: PaywallOutcome) => {
    setMessage(outcomeText(outcome));
    if (outcome === "active") remote.reload();
  };

  const onBuy = async (productId: string) => {
    if (busy) return;
    setBusy(productId);
    setMessage(null);
    finish(await buy(store, productId, validate));
    setBusy(null);
  };

  const onRestore = async () => {
    if (busy) return;
    setBusy("restore");
    setMessage(null);
    finish(await restore(store, validate));
    setBusy(null);
  };

  const open = async (url: string) => {
    setLinkFailed(false);
    try {
      await Linking.openURL(url);
    } catch {
      setLinkFailed(true);
    }
  };

  const storeUrl = platform ? manageUrl(platform, Constants.expoConfig?.android?.package ?? "br.com.gabrielbau.app") : null;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={stackHeader("Perfil", colors)} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}>
        <ScreenTitle title="Plano" />
        {pending ? (
          pending
        ) : data && text ? (
          <View>
            <FeatureCard className="mt-margin">
              <View className="flex-row items-start justify-between gap-item">
                <Text className="flex-1 font-strong text-[22px] leading-[28px] text-foreground">{text.headline}</Text>
                <StatusBadge state={text.state === "active" ? "done" : "pending"} label={text.stateLabel} />
              </View>
              {text.origin ? <Text className="mt-stack font-body text-[15px] leading-[20px] text-secondary-foreground">{text.origin}</Text> : null}
              {text.period ? <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground">{text.period}</Text> : null}
              {text.state !== "active" ? (
                <Text className="mt-stack font-body text-[15px] leading-[21px] text-muted-foreground">Treino, dieta e evolução voltam a aparecer com um plano ativo nesta conta.</Text>
              ) : null}
              {text.manage === "store" && storeUrl ? (
                <View>
                  <Button variant="secondary" className="mt-inset" onPress={() => void open(storeUrl)}>
                    Gerenciar assinatura
                  </Button>
                  <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">Troca e cancelamento são feitos na sua conta da loja.</Text>
                </View>
              ) : null}
              {text.manage === "email" ? (
                <View>
                  <Button variant="secondary" className="mt-inset" icon="envelope.fill" android="mail" onPress={() => void open(`mailto:${SUPPORT_EMAIL}`)}>
                    Escrever para o suporte
                  </Button>
                  <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">Plano contratado fora do app: troca e cancelamento por e-mail.</Text>
                </View>
              ) : null}
            </FeatureCard>
            {linkFailed ? (
              <Text accessibilityLiveRegion="polite" className="mt-stack font-body text-[15px] leading-[20px] text-destructive">
                Não foi possível abrir agora. Escreva para {SUPPORT_EMAIL}.
              </Text>
            ) : null}

            {cards.length > 0 ? (
              <View>
                <SectionTitle>Planos</SectionTitle>
                {mode === "info" ? <Text className="mb-item font-body text-[15px] leading-[21px] text-muted-foreground">Para comparar. Esta versão do app não vende assinaturas.</Text> : null}
                <View className="gap-item">
                  {cards.map((card) => (
                    <Card key={card.slug} className="p-inset">
                      <View className="flex-row items-baseline gap-item">
                        <Text className="flex-1 font-strong text-[17px] leading-[22px] text-foreground">{card.name}</Text>
                        {mode === "store" && card.priceLabel ? <Text className="font-strong text-[17px] leading-[22px] text-foreground">{card.priceLabel}</Text> : null}
                      </View>
                      {card.intro ? <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground">{card.intro}</Text> : null}
                      <View className="mt-item gap-stack">
                        {card.features.map((feature) => (
                          <View key={feature} className="flex-row items-start gap-stack">
                            <View className="pt-[3px]">
                              <SymbolView {...symbolProps("checkmark")} size={14} tintColor={colors.primary} />
                            </View>
                            <Text className="flex-1 font-body text-[15px] leading-[20px] text-foreground">{feature}</Text>
                          </View>
                        ))}
                      </View>
                      {mode === "store" && card.canBuy && card.productId ? (
                        <Button className="mt-inset" loading={busy === card.productId} disabled={busy !== null && busy !== card.productId} onPress={() => void onBuy(card.productId as string)}>
                          {busy === card.productId ? "Aguardando a loja" : `Assinar ${card.name}`}
                        </Button>
                      ) : null}
                    </Card>
                  ))}
                </View>
              </View>
            ) : null}

            {message ? (
              <Text accessibilityLiveRegion="polite" className="mt-item font-body text-[15px] leading-[21px] text-foreground">
                {message}
              </Text>
            ) : null}

            {mode === "store" ? (
              <View>
                <Button variant="secondary" className="mt-group" loading={busy === "restore"} disabled={busy !== null && busy !== "restore"} onPress={() => void onRestore()}>
                  {busy === "restore" ? "Consultando a loja" : "Restaurar compras"}
                </Button>
                <Text className="mt-item font-body text-[13px] leading-[18px] text-muted-foreground">O plano é liberado depois que a loja confirma o pagamento. O cancelamento segue as regras da loja.</Text>
              </View>
            ) : text.manage !== "email" ? (
              <View className="mt-group">
                <Button variant="secondary" icon="envelope.fill" android="mail" onPress={() => void open(`mailto:${SUPPORT_EMAIL}`)}>
                  Falar com o suporte
                </Button>
                <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">Dúvidas sobre o seu acesso, por e-mail.</Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
