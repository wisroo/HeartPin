import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const readSource = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const infoPlist = readSource("../../../ios/App/App/Info.plist");
const androidManifest = readSource("../../../android/app/src/main/AndroidManifest.xml");
const mainActivity = readSource("../../../android/app/src/main/java/com/heartpin/app/MainActivity.java");

describe("native media configuration", () => {
  it("fits the Android WebView inside the system bars when edge-to-edge is enforced", () => {
    const config = JSON.parse(readSource("../../../capacitor.config.json"));
    expect(config.android?.adjustMarginsForEdgeToEdge).toBe("auto");
  });

  it("declares iOS photo-read, photo-add, and camera usage descriptions", () => {
    expect(infoPlist).toMatch(
      /<key>NSPhotoLibraryUsageDescription<\/key>\s*<string>[^<]+<\/string>/,
    );
    expect(infoPlist).toMatch(
      /<key>NSCameraUsageDescription<\/key>\s*<string>[^<]+<\/string>/,
    );
    expect(infoPlist).toMatch(/<key>NSPhotoLibraryAddUsageDescription<\/key>\s*<string>[^<]+<\/string>/);
  });

  it("keeps Android original-photo permissions", () => {
    expect(androidManifest).toContain("android.permission.READ_MEDIA_IMAGES");
    expect(androidManifest).toContain("android.permission.ACCESS_MEDIA_LOCATION");
  });

  it("offers a system app chooser with multi-image selection and a file option", () => {
    const plugin = readSource("../../../android/app/src/main/java/com/heartpin/app/HeartPinMediaPlugin.java");
    expect(plugin).toContain("Intent.ACTION_PICK");
    expect(plugin).toContain("com.sec.android.gallery3d");
    expect(plugin).toContain("MediaStore.EXTRA_PICK_IMAGES_MAX");
    expect(plugin).toContain("Intent.createChooser");
    expect(plugin).toContain("Intent.EXTRA_ALLOW_MULTIPLE");
    expect(plugin).toContain("Intent.ACTION_OPEN_DOCUMENT");
  });

  it("registers the Android original-photo plugin", () => {
    expect(mainActivity).toContain("registerPlugin(HeartPinMediaPlugin.class)");
  });
});
