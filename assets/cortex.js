/* Genesis AI: one direction on a sphere becomes one point on a folded brain.
   GenesisCortex(x, y, z) returns [x, y, z, how high the fold is (0..1)]. */
(function () {
  "use strict";
  function mix(a, b, t) { return a + (b - a) * t; }
  function noiseJs(x, y, z) {
    function h(a, b, c) { var v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); }
    var i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    return mix(mix(mix(h(i, j, k), h(i + 1, j, k), u), mix(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), mix(mix(h(i, j, k + 1), h(i + 1, j, k + 1), u), mix(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w);
  }
  function cortex(ux, uy, uz) {
    // one direction on a sphere to a point on a folded brain; the fourth number is how high the fold is
    var side = ux < 0 ? -1 : 1, ax = Math.abs(ux);
    var wx = noiseJs(ux * 2.2 + 9, uy * 2.2, uz * 2.2) - 0.5, wy = noiseJs(ux * 2.2, uy * 2.2 + 5, uz * 2.2) - 0.5, wz = noiseJs(ux * 2.2, uy * 2.2, uz * 2.2 + 3) - 0.5;
    var n = noiseJs(ux * 4.6 + wx * 5 + side * 20, uy * 4.6 + wy * 5, uz * 4.6 + wz * 5), fold = 1 - Math.pow(Math.abs(2 * n - 1), 0.62);
    fold = 1 - fold; var r = 0.955 + fold * 0.085;
    var x = side * (0.045 + Math.pow(ax, 0.82) * 0.62), y = uy * 0.70, z = uz * 0.92;
    if (y < -0.18) y = -0.18 + (y + 0.18) * 0.56;                       // flat underneath
    if (z > 0) x *= 1 - z * 0.20;                                      // narrower in front
    var up = Math.max(0, Math.min(1, uy * 2 + 0.5)); up = up * up * (3 - 2 * up);
    y += (0.16 - z * z * 0.16) * (0.2 + 0.8 * up);                     // high in the middle, no step at the waist
    return [x * r, y * r + 0.10, z * r, fold];
  }
  // three random numbers (0..1) to a point of the cerebellum or the brain stem
  cortex.behind = function (a, b, c) {
    var ca = a * 6.28318;
    if (c > 0.27) { var cb = Math.acos(b * 2 - 1), stripe = 0.94 + 0.06 * Math.cos(Math.cos(cb) * 46); return [Math.sin(cb) * Math.cos(ca) * 0.46 * stripe, -0.36 + Math.cos(cb) * 0.20 * stripe, -0.62 + Math.sin(cb) * Math.sin(ca) * 0.27 * stripe, stripe > 0.97 ? 0.9 : 0.2]; }
    return [Math.cos(ca) * (0.11 - b * 0.03), -0.32 - b * 0.55, -0.32 - b * 0.12 + Math.sin(ca) * 0.11, 0.3];
  };
  window.GenesisCortex = cortex;
}());
