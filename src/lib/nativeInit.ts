// ported from main.tsx — native (Capacitor) start-up and the web push service worker.
import { Capacitor } from "@capacitor/core";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";
import { PushNotifications } from "@capacitor/push-notifications";
import { supabase } from "@/integrations/supabase/client";

let started = false;

export function initNativePlatform() {
  if (started || typeof window === "undefined") return;
  started = true;

  if (Capacitor.isNativePlatform()) {
    SplashScreen.hide();
    StatusBar.setStyle({ style: Style.Default });

    PushNotifications.addListener("registration", async (token) => {
      console.log("[Push] Registro bem-sucedido, token:", token.value);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("push_subscriptions").upsert(
          {
            user_id: user.id,
            endpoint: token.value,
            p256dh: "native",
            auth: "native",
          },
          { onConflict: "user_id,endpoint" },
        );
      }
    });

    PushNotifications.addListener("registrationError", (error) => {
      console.error("[Push] Erro no registro:", error);
    });

    PushNotifications.addListener("pushNotificationReceived", (notification) => {
      console.log("[Push] Notificação recebida:", notification);
    });

    PushNotifications.addListener("pushNotificationActionPerformed", (notification) => {
      console.log("[Push] Ação realizada na notificação:", notification);
    });
    return;
  }

  // Push-only service worker (public/sw.js has no fetch handler and never reloads the page),
  // registered so existing web push subscriptions keep working.
  if ("serviceWorker" in navigator) {
    const registerSW = () => {
      navigator.serviceWorker.register("/sw.js").catch((error) => {
        console.error("[SW] Falha ao registrar:", error);
      });
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(registerSW);
    } else {
      setTimeout(registerSW, 1000);
    }
  }
}
