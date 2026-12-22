import Constants from "expo-constants";
import { Stack } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Linking, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { remoteState, RowLine, ScreenTitle, SectionTitle } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { getSubscription, validateStorePurchase } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { getStore, type StoreProduct } from "@/lib/store/adapter";
import { buy, manageUrl, planCards, restore, type Validate } from "@/lib/store/paywall";
import { outcomeText, planText, type PaywallOutcome } from "@/lib/store/plan-text";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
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

  const unavailableReason = availability.kind === "unavailable" ? availability.reason : "A compra pela loja ainda não está disponível.";
  const cards = data ? planCards(data.plans, data.purchasesReady, availability, products) : [];
  const anyCanBuy = cards.some((card) => card.canBuy);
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
            <View className="mt-group">
              <Text className={data.status === "active" ? "font-display text-[28px] leading-[34px] text-primary" : "font-display text-[28px] leading-[34px] text-foreground"}>{text.headline}</Text>
              {text.origin ? <Text className="mt-stack font-body text-[17px] leading-[22px] text-foreground">{text.origin}</Text> : null}
              {text.period ? <Text className="mt-inline font-body text-[15px] leading-[20px] text-muted-foreground">{text.period}</Text> : null}
              {data.status === "expired" ? (
                <Text className="mt-stack font-body text-[15px] leading-[21px] text-muted-foreground">O conteúdo do acompanhamento volta a aparecer quando um plano estiver ativo nesta conta.</Text>
              ) : null}
            </View>

            {text.manage === "store" && storeUrl ? (
              <View className="mt-group">
                <GlassButton label="Gerenciar assinatura" fullWidth onPress={() => void open(storeUrl)} />
                <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">Troca de plano e cancelamento são feitos na sua conta da loja.</Text>
              </View>
            ) : null}
            {text.manage === "email" ? (
              <View className="mt-group">
                <GlassButton label="Escrever para o suporte" fullWidth onPress={() => void open(`mailto:${SUPPORT_EMAIL}`)} />
                <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">
                  Este plano foi contratado fora do app. Cancelamento e troca são pedidos por {SUPPORT_EMAIL}.
                </Text>
              </View>
            ) : null}
            {linkFailed ? (
              <Text className="mt-stack font-body text-[15px] leading-[20px] text-destructive">Não foi possível abrir agora. Escreva para {SUPPORT_EMAIL}.</Text>
            ) : null}

            <SectionTitle>Planos</SectionTitle>
            {anyCanBuy ? null : (
              <Text className="mb-item font-body text-[15px] leading-[21px] text-muted-foreground">
                {availability.kind === "unavailable" ? unavailableReason : "Os planos ainda não estão disponíveis na loja para compra pelo app."}
              </Text>
            )}
            {cards.map((card, index) => (
              <View key={card.slug} className="py-inset">
                {index > 0 ? <RowLine /> : null}
                <View className="flex-row items-baseline">
                  <Text className="flex-1 font-display text-[22px] leading-[28px] text-foreground">{card.name}</Text>
                  <Text className={card.priceLabel ? "ml-item font-medium text-[17px] leading-[22px] text-primary" : "ml-item font-body text-[15px] leading-[20px] text-muted-foreground"}>
                    {card.priceLabel ?? "Indisponível na loja"}
                  </Text>
                </View>
                {card.intro ? <Text className="mt-inline font-body text-[15px] leading-[21px] text-muted-foreground">{card.intro}</Text> : null}
                <View className="mt-stack">
                  {card.features.map((feature) => (
                    <Text key={feature} className="mt-inline font-body text-[15px] leading-[21px] text-foreground">
                      {feature}
                    </Text>
                  ))}
                </View>
                {card.canBuy && card.productId ? (
                  <View className="mt-item">
                    <GlassButton
                      label={busy === card.productId ? "Aguardando a loja" : `Assinar ${card.name}`}
                      prominent
                      fullWidth
                      tint={accentDeep}
                      onPress={() => void onBuy(card.productId as string)}
                    />
                  </View>
                ) : null}
              </View>
            ))}

            {message ? (
              <Text accessibilityLiveRegion="polite" className="mt-item font-body text-[15px] leading-[21px] text-foreground">
                {message}
              </Text>
            ) : null}

            <Pressable accessibilityRole="button" disabled={busy !== null} onPress={() => void onRestore()} className="mt-group min-h-[50px] items-center justify-center rounded-control bg-secondary active:opacity-80">
              <Text className="font-medium text-[17px] leading-[22px] text-foreground">{busy === "restore" ? "Consultando a loja" : "Restaurar compras"}</Text>
            </Pressable>
            <Text className="mt-item font-body text-[13px] leading-[18px] text-muted-foreground">
              O plano só é liberado depois que a loja confirma o pagamento. O cancelamento de uma assinatura feita pelo app segue as regras da loja.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
