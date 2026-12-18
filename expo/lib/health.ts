import type * as HealthKitModule from "@kingstinct/react-native-healthkit";
import { TurboModuleRegistry } from "react-native";
import type * as HealthConnectModule from "react-native-health-connect";

// Optional native modules: a plain import closes the app at launch in a build without them.
export const HealthKit: typeof HealthKitModule | null = TurboModuleRegistry?.get("NitroModules") && require("react-native-nitro-modules").NitroModules.hasHybridObject("CoreModule") ? require("@kingstinct/react-native-healthkit") : null;
export const HealthConnect: typeof HealthConnectModule | null = TurboModuleRegistry?.get("HealthConnect") ? require("react-native-health-connect") : null;
