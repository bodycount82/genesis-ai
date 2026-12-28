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
  var train = "2.6.0";
  var android = "2.6.0";
  var bridge = "2.6.0";

  window.GENESIS_RELEASES = {
    train: train,
    notes: {
      version: train,
      text: "Team jobs: with Ultramode on, Genesis can give one large piece of work to several agents that carry on in the background: a research with its claims checked, a review of your changed code, or code changes that are tested and reviewed before they land in your folder (that last one needs Windows' closed box). His own Chrome or Edge window, the one you sign in to Google in, now sits right on the browser panel: you see the page itself instead of slow pictures of it. A helper whose online model hits a limit goes on with your backup model. The phone app and the Browser Bridge are 2.6.0 too, with no new features of their own."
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
