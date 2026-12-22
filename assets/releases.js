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
  var train = "2.5.12";
  var android = "2.5.11";
  var bridge = "2.5.9";

  window.GENESIS_RELEASES = {
    train: train,
    notes: {
      version: train,
      text: "Google sign-in works again: you sign in once, in a real Chrome or Edge window, and Genesis stays signed in there. Help is written anew, in plain words, with pictures of today's window. New installations start with today's models only. More than a hundred fixes: long answers are no longer cut off, nothing you type is lost, Exit closes in order, and backups can be restored from Settings. The phone app has its own update, 2.5.11. The Browser Bridge stays at 2.5.9."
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
