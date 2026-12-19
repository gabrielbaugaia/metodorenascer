import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

// The picker's native part arrives with the next rebuild of the app; until then the control says so instead of crashing.
const available = Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") !== null;

export const photoPickerAvailable = available;
export type PickedPhoto = { uri: string; base64: string };
export type PickResult = { kind: "picked"; photo: PickedPhoto } | { kind: "cancelled" } | { kind: "denied" } | { kind: "unavailable" };

/** Takes a photo or picks one from the library, as a JPEG small enough to send. */
export async function pickPhoto(from: "camera" | "library"): Promise<PickResult> {
  if (!available) return { kind: "unavailable" };
  const picker = await import("expo-image-picker");
  if (from === "camera") {
    const permission = await picker.requestCameraPermissionsAsync();
    if (!permission.granted) return { kind: "denied" };
  }
  const options = { mediaTypes: ["images" as const], quality: 0.5, base64: true, exif: false };
  const result = from === "camera" ? await picker.launchCameraAsync(options) : await picker.launchImageLibraryAsync(options);
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset?.base64) return { kind: "cancelled" };
  return { kind: "picked", photo: { uri: asset.uri, base64: asset.base64 } };
}
