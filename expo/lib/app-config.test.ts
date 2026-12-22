// Regras da ficha do app que as lojas conferem: identificador, permissões mínimas e leitura de saúde sem escrita.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

type Plugin = string | [string, Record<string, unknown>];
const config = JSON.parse(readFileSync(join(import.meta.dir, "..", "app.json"), "utf8")).expo as {
  version: string;
  icon: string;
  userInterfaceStyle: string;
  ios: { bundleIdentifier: string; infoPlist?: Record<string, unknown> };
  android: { package: string; permissions: string[] };
  plugins: Plugin[];
};
const options = (name: string) => {
  const found = config.plugins.find((p) => (Array.isArray(p) ? p[0] : p) === name);
  return Array.isArray(found) ? found[1] : found ? {} : null;
};

describe("ficha do app", () => {
  test("identificador oficial nas duas lojas e versão definida", () => {
    expect(config.ios.bundleIdentifier).toBe("br.com.gabrielbau.app");
    expect(config.android.package).toBe("br.com.gabrielbau.app");
    expect(config.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test("saúde somente leitura: sem escrita no Apple Saúde nem no Health Connect, sem leitura em segundo plano", () => {
    const healthkit = options("@kingstinct/react-native-healthkit");
    expect(healthkit?.["NSHealthUpdateUsageDescription"]).toBe(false);
    expect(healthkit?.["background"]).toBe(false);
    expect(String(healthkit?.["NSHealthShareUsageDescription"])).toMatch(/lê .* para acompanhar/);
    expect(config.android.permissions.length).toBeGreaterThan(0);
    for (const permission of config.android.permissions) expect(permission).toMatch(/^android\.permission\.health\.READ_/);
  });

  test("sem microfone, e câmera e fotos com o motivo em português", () => {
    const picker = options("expo-image-picker");
    expect(picker?.["microphonePermission"]).toBe(false);
    expect(String(picker?.["cameraPermission"])).toContain("check-in");
    expect(String(picker?.["photosPermission"])).toContain("check-in");
    const text = JSON.stringify(config);
    expect(text).not.toContain("RECORD_AUDIO");
    expect(text).not.toContain("NSMicrophoneUsageDescription");
    expect(text).not.toMatch(/WRITE_|ACCESS_FINE_LOCATION|ACCESS_BACKGROUND_LOCATION|READ_CONTACTS/);
  });

  test("ícone e abertura existem e seguem o fundo escuro da marca", () => {
    expect(readFileSync(join(import.meta.dir, "..", config.icon)).length).toBeGreaterThan(1000);
    const splash = options("expo-splash-screen");
    expect(splash?.["backgroundColor"]).toBe("#0B0B0B");
    expect(readFileSync(join(import.meta.dir, "..", String(splash?.["image"]))).length).toBeGreaterThan(1000);
    expect(config.userInterfaceStyle).toBe("dark");
  });

  test("sem extensões nem atalhos que as lojas não assinam", () => {
    expect(options("expo-widgets")).toBeNull();
    expect(options("expo-app-intents")).toBeNull();
  });
});
