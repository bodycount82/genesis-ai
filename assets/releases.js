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
  var train = "2.6.1";
  var android = "2.6.0";
  var bridge = "2.6.0";

  window.GENESIS_RELEASES = {
    train: train,
    notes: {
      version: train,
      text: "Genesis notices when a local model's files were moved and finds them again, and your backup model and helpers wait for a local engine that is still starting. New in 2.6.0: with Ultramode on, team jobs give one large piece of work to several agents that carry on in the background (research with its claims checked, a review of your changed code, or code changes tested and reviewed before they land in your folder; that last one needs Windows' closed box). His own Chrome or Edge window now sits right on the browser panel. The phone app and the Browser Bridge stay at 2.6.0."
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
