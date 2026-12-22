import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

import { COMPRESSION_STEPS, fitsUpload, PHOTO_EDGE, resizeTarget } from "./photo-size";

// The picker's native part arrives with the next rebuild of the app; until then the control says so instead of crashing.
const available = Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") !== null;
// The part that shrinks photos arrives the same way. Without it a photo is sent only when it is already small enough.
const canShrink = Platform.OS === "web" || requireOptionalNativeModule("ExpoImageManipulator") !== null;

export const photoPickerAvailable = available;
export type PickedPhoto = { uri: string; base64: string };
export type PickResult =
  | { kind: "picked"; photo: PickedPhoto }
  | { kind: "cancelled" }
  | { kind: "denied" }
  | { kind: "unavailable" }
  | { kind: "too-large" };

export { PHOTO_PROBLEM } from "./problem-text";

/** Whether the system has not yet asked about the camera, so the app explains why before it does. */
export async function cameraNeedsPrimer(): Promise<boolean> {
  if (!available || Platform.OS === "web") return false;
  try {
    const picker = await import("expo-image-picker");
    const permission = await picker.getCameraPermissionsAsync();
    return !permission.granted && permission.canAskAgain && permission.status === picker.PermissionStatus.UNDETERMINED;
  } catch {
    return false;
  }
}

/** Takes a photo or picks one from the library, shrunk to a JPEG small enough to send in one request. */
export async function pickPhoto(from: "camera" | "library"): Promise<PickResult> {
  if (!available) return { kind: "unavailable" };
  const picker = await import("expo-image-picker");
  if (from === "camera") {
    const permission = await picker.requestCameraPermissionsAsync();
    if (!permission.granted) return { kind: "denied" };
  }
  const options = { mediaTypes: ["images" as const], quality: 0.5, base64: !canShrink, exif: false };
  const result = from === "camera" ? await picker.launchCameraAsync(options) : await picker.launchImageLibraryAsync(options);
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return { kind: "cancelled" };

  if (!canShrink) {
    if (!asset.base64) return { kind: "cancelled" };
    return fitsUpload(asset.base64.length) ? { kind: "picked", photo: { uri: asset.uri, base64: asset.base64 } } : { kind: "too-large" };
  }

  const { manipulateAsync, SaveFormat } = await import("expo-image-manipulator");
  const target = resizeTarget(asset.width, asset.height, PHOTO_EDGE);
  for (const compress of COMPRESSION_STEPS) {
    const shrunk = await manipulateAsync(asset.uri, target ? [{ resize: target }] : [], { compress, format: SaveFormat.JPEG, base64: true });
    if (shrunk.base64 && fitsUpload(shrunk.base64.length)) return { kind: "picked", photo: { uri: shrunk.uri, base64: shrunk.base64 } };
  }
  return { kind: "too-large" };
}
