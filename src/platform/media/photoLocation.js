import { Capacitor, registerPlugin } from "@capacitor/core";

const HeartPinMedia = registerPlugin("HeartPinMedia");

export async function lookupPhotoLocation(lat, lng) {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") return null;
  const result = await HeartPinMedia.lookupPhotoLocation({ lat, lng });
  return result.name || null;
}
