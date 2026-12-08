/* The one place to change versions and download links.
   Files live in the Cloudflare R2 bucket in the layout the workspace "Upload to Cloudflare" uses:
     /installer/Genesis-Setup-<ver>.exe
     /android/Genesis-Android-<ver>.apk
     /extension/Genesis-Browser-Bridge-Setup-<ver>.exe  (zip kept as zipUrl)
   Versioning: all three share the Genesis release number (a "release train").
   A companion-only fix adds a fourth number (2.1.2.1, 2.1.2.2 ...) and still pairs
   with Genesis 2.1.2; when Genesis moves, everything moves with it. */
(function () {
  "use strict";
  var bucket = "https://pub-d9b3fb0b9c9f4e1a9eb645d1b333650a.r2.dev";
  var train = "2.5.7";
  var android = "2.5.6";   /* the phone app did not change in 2.5.7 */
  var bridge = "2.5.6";

  window.GENESIS_RELEASES = {
    train: train,
    notes: {
      version: train,
      text: "Genesis can now watch videos. It sees a video’s pictures over time and hears its speech; " +
        "Qwen 4 on Genesis’s own engine takes clips of up to a minute as real video. Long videos are " +
        "watched once in the background (with progress and a Stop button under Background tasks), so Genesis " +
        "can give an overview or find a moment, and that watching gives way to your conversation. Simple " +
        "cutting makes a new file. A model keeps its own settings when you switch its engine, and new Qwen 4 " +
        "downloads draft about 30% faster."
    },
    windows: {
      label: "Genesis AI for Windows",
      version: train,
      url: bucket + "/installer/Genesis-Setup-" + train + ".exe",
      platform: "Windows 10/11 · 64-bit"
    },
    android: {
      label: "Android companion",
      version: android,
      url: bucket + "/android/Genesis-Android-" + android + ".apk",
      platform: "Android 10+ · pairs with Genesis AI " + train
    },
    extension: {
      label: "Browser Bridge",
      version: bridge,
      url: bucket + "/extension/Genesis-Browser-Bridge-Setup-" + bridge + ".exe",
      zipUrl: bucket + "/extension/Genesis-Browser-Bridge-" + bridge + ".zip",
      platform: "Chrome · Edge · Brave · Opera · Vivaldi"
    }
  };
}());
