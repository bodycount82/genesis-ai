/* Genesis AI: "Descent", the landing page's 3D journey.
   One scene, moved by scrolling. Every [data-leg] section of the page is a stop:
     void      sunrise over the planet
     approach  ten rings: the ten continuities
     mind      the planet comes apart and becomes a brain
     chat      a listening orb
     autonomy  the light goes out, a face appears, and what is under it
     work      a clockwork
     missions  a graph that is proven node by node
     showcase, commercial   the quiet planet with its golden network
     genesis   the download: judgment day (it runs backwards when you leave or press Stand down)
   Needs three.js, cinema.js, cortex.js and presence.js. Without WebGL the page shows a still picture. */
(function () {
  "use strict";
  var canvas = document.getElementById("scene");
  if (!canvas) return;
  function still() { document.documentElement.classList.add("no-webgl"); }
  if (!window.THREE || !window.GenesisCinema || !window.GenesisCortex) { still(); return; }
  var T = THREE;
  var here = (document.currentScript && document.currentScript.src || "assets/descent.js").replace(/[^\/]*$/, "");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var phone = Math.min(window.innerWidth, window.innerHeight) < 600 || /Android|iPhone|iPad/i.test(navigator.userAgent);

  var renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, powerPreference: "high-performance" }); }
  catch (error) { still(); return; }
  renderer.setClearColor(0x020203, 1);
  var film = GenesisCinema.create(renderer, { bloom: 0.95, grain: 0.032 });
  var govern = GenesisCinema.governor(renderer, Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.75));

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(36, 1, 0.05, 300);

  /* ---------- small helpers ---------- */
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function span(v, a, b) { return smooth((v - a) / (b - a)); }
  var seedNow = 7;
  function rnd() { seedNow = (seedNow * 16807) % 2147483647; return (seedNow - 1) / 2147483646; }
  function geo(lat, lon, r) {
    var p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180;
    return new T.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
  }
  function shader(vertex, fragment, uniforms, extra) {
    return new T.ShaderMaterial(Object.assign({ vertexShader: vertex, fragmentShader: fragment, uniforms: uniforms }, extra || {}));
  }
  var GLOW = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
  var NOISE = [
    "float sq(float x){ return x * x; }",
    "float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }",
    "float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),",
    "             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }",
    "float fbm(vec3 p){ return vn(p) * 0.52 + vn(p * 2.03 + 7.3) * 0.26 + vn(p * 4.1 + 3.1) * 0.14 + vn(p * 8.3) * 0.08; }"
  ].join("\n");

  var U = { time: { value: 0 }, sun: { value: new T.Vector3(1, 0, 0) }, war: { value: -1 }, ruin: { value: 0 }, px: { value: 900 } };

  /* ---------- sky ---------- */
  var sky = new T.Group(); scene.add(sky);
  var skyLight = { value: 1 };
  (function () {
    var target = new T.WebGLRenderTarget(phone ? 1024 : 2048, phone ? 512 : 1024, { type: T.HalfFloatType, depthBuffer: false });
    var cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), s = new T.Scene();
    var m = shader("varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", [
      "varying vec2 vUv;", NOISE,
      "void main(){ float a = vUv.x * 6.28318, b = (vUv.y - 0.5) * 3.14159; vec3 d = vec3(cos(b) * cos(a), sin(b), cos(b) * sin(a));",
      "  float band = dot(d, normalize(vec3(0.35, 0.80, -0.48))); float w = band + (fbm(d * 2.4) - 0.5) * 0.34;",
      "  float milk = exp(-w * w * 16.0); float dust = smoothstep(0.42, 0.72, fbm(d * 5.5 + 9.0)) * exp(-w * w * 60.0);",
      "  float cloud = fbm(d * 3.2 + 2.0); vec3 c = vec3(0.020, 0.021, 0.030) * milk * (0.35 + cloud);",
      "  c += vec3(0.052, 0.034, 0.016) * pow(milk, 3.0) * cloud * 1.5; c += vec3(0.010, 0.022, 0.030) * smoothstep(0.55, 0.85, fbm(d * 1.6 + 30.0)) * 0.7; c *= 1.0 - dust * 0.8;",
      "  gl_FragColor = vec4(c, 1.0); }"].join("\n"), {});
    s.add(new T.Mesh(new T.PlaneGeometry(2, 2), m)); renderer.setRenderTarget(target); renderer.render(s, cam); renderer.setRenderTarget(null);
    var dome = new T.Mesh(new T.SphereGeometry(140, 40, 24), shader(
      "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      "uniform sampler2D map; uniform float light; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb * light, 1.0); }",
      { map: { value: target.texture }, light: skyLight }, { side: T.BackSide, depthWrite: false }));
    dome.renderOrder = -10; sky.add(dome);

    var n = phone ? 2200 : 5200, p = new Float32Array(n * 3), q = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) {
      var z = rnd() * 2 - 1, a = rnd() * 6.283, r = Math.sqrt(1 - z * z);
      p[i * 3] = Math.cos(a) * r * 120; p[i * 3 + 1] = z * 120; p[i * 3 + 2] = Math.sin(a) * r * 120;
      q[i * 3] = Math.pow(rnd(), 7); q[i * 3 + 1] = rnd(); q[i * 3 + 2] = rnd();
    }
    var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("q", new T.BufferAttribute(q, 3));
    var stars = new T.Points(g, shader([
      "attribute vec3 q; uniform float time; uniform float px; varying vec3 vC;",
      "void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; float tw = 0.8 + 0.2 * sin(time * (0.6 + q.y * 2.0) + q.z * 40.0);",
      "  gl_PointSize = max(1.0, (0.0011 + q.x * 0.0036) * px); vec3 c = mix(vec3(1.0, 0.74, 0.50), vec3(0.66, 0.80, 1.0), q.y); vC = mix(vec3(1.0), c, 0.7) * (0.10 + q.x * 2.6) * tw; }"].join("\n"),
      "uniform float light; varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC * light * smoothstep(0.5, 0.08, d), 1.0); }",
      { time: U.time, px: U.px, light: skyLight }, GLOW));
    stars.renderOrder = -9; sky.add(stars);
  }());

  /* ---------- sun ---------- */
  var sunCore = new T.Mesh(new T.PlaneGeometry(1, 1), shader(
    "varying vec2 vUv; uniform float size; void main(){ vUv = uv - 0.5; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * size; gl_Position = projectionMatrix * c; }",
    "varying vec2 vUv; uniform float power; void main(){ float d = length(vUv); float disc = smoothstep(0.034, 0.026, d); float halo = 0.0011 / (d * d + 0.0016); gl_FragColor = vec4((vec3(1.0, 0.92, 0.78) * disc * 26.0 + vec3(1.0, 0.74, 0.44) * halo * smoothstep(0.5, 0.1, d)) * power, 1.0); }",
    { size: { value: 46 }, power: { value: 1 } }, GLOW));
  scene.add(sunCore);
  var sunFlare = new T.Mesh(new T.PlaneGeometry(1, 1), shader(
    "varying vec2 vUv; uniform vec2 at; uniform float aspect; void main(){ vUv = (uv - 0.5) * vec2(3.2, 3.2 / aspect); gl_Position = vec4(at + position.xy * 3.2, 0.0, 1.0); }",
    "varying vec2 vUv; uniform float power; uniform vec3 tint; void main(){ float d = length(vUv); float streak = exp(-abs(vUv.y) * 150.0) * exp(-abs(vUv.x) * 2.3); float veil = exp(-d * 4.6); gl_FragColor = vec4(tint * (streak * 0.85 + veil * 0.13) * power, 1.0); }",
    { at: { value: new T.Vector2() }, aspect: { value: 1 }, power: { value: 0 }, tint: { value: new T.Vector3(1, 0.72, 0.42) } }, Object.assign({ depthTest: false }, GLOW)));
  sunFlare.frustumCulled = false; sunFlare.renderOrder = 30; scene.add(sunFlare);

  /* ---------- the planet ---------- */
  var planet = new T.Group(), tilt = new T.Group(); planet.add(tilt); scene.add(planet);
  var left = 4, started = false;
  function texture(name, colour) {
    var t = new T.TextureLoader().load(here + "3d/" + name + ".webp", function () { left--; }, undefined, function () { left--; });
    if (colour) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    t.wrapS = T.RepeatWrapping;
    return t;
  }
  var dayMap = texture("earth-day", true), nightMap = texture("earth-night", true), waterMap = texture("earth-water"), cloudMap = texture("earth-clouds");

  var HITS = phone ? 24 : 36;
  var hits = []; for (var hi = 0; hi < HITS; hi++) hits.push(new T.Vector4(0, 1, 0, 1e6));
  var origin = geo(46.1512, 14.9955, 1);
  var E = {
    dayMap: { value: dayMap }, nightMap: { value: nightMap }, waterMap: { value: waterMap }, cloudMap: { value: cloudMap },
    sun: U.sun, time: U.time, war: U.war, ruin: U.ruin, hits: { value: hits }, origin: { value: origin },
    spread: { value: 0 }, gold: { value: 0 }, beacon: { value: 1 }, dissolve: { value: 0 }, dim: { value: 1 }, drift: { value: 0 }
  };
  var EVERT = "varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying vec3 vD; void main(){ vUv = uv; vD = normalize(position); vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
  var earth = new T.Mesh(new T.SphereGeometry(1, phone ? 96 : 160, phone ? 64 : 110), shader(EVERT, [
    "#define HITS " + HITS,
    "uniform sampler2D dayMap; uniform sampler2D nightMap; uniform sampler2D waterMap; uniform sampler2D cloudMap;",
    "uniform vec3 sun; uniform float time; uniform float war; uniform float ruin; uniform vec4 hits[HITS]; uniform vec3 origin;",
    "uniform float spread; uniform float gold; uniform float beacon; uniform float dissolve; uniform float dim; uniform float drift;",
    "varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying vec3 vD;", NOISE,
    "void main(){",
    "  vec3 D = normalize(vD); float edge = 0.0;",
    "  if (dissolve > 0.001) { float n = fbm(D * 5.0) * 0.8 + D.y * 0.12 + 0.1; if (n < dissolve) discard; edge = exp(-(n - dissolve) * 38.0); }",
    "  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);",
    "  vec3 albedo = texture2D(dayMap, vUv).rgb; float water = texture2D(waterMap, vUv).r; float cloud = texture2D(cloudMap, vec2(vUv.x - drift, vUv.y)).r;",
    "  float relief = dot(albedo, vec3(0.33)); vec3 bump = N - (dFdx(vW) * dFdx(relief) + dFdy(vW) * dFdy(relief)) / max(dot(dFdx(vW), dFdx(vW)), 1e-9) * 0.0035 * (1.0 - water); bump = normalize(mix(N, bump, 0.7));",
    "  float ndl = dot(bump, sun); float raw = dot(N, sun); float day = smoothstep(-0.06, 0.22, raw); float dark = 1.0 - smoothstep(-0.18, 0.06, raw);",
    "  vec3 light = mix(vec3(1.0, 0.36, 0.14), vec3(1.0, 0.96, 0.90), smoothstep(0.0, 0.34, raw)) * max(ndl, 0.0) * smoothstep(-0.02, 0.08, raw);",
    "  albedo = mix(albedo, albedo * vec3(0.62, 0.82, 1.18), water * 0.6);",
    "  vec3 col = albedo * light * 1.55 * (1.0 - 0.45 * smoothstep(0.2, 0.9, cloud)) + albedo * vec3(0.006, 0.009, 0.016);",
    "  vec3 H = normalize(sun + V); float nh = max(dot(N, H), 0.0); float open = water * (1.0 - 0.9 * cloud) * day;",
    "  float ripple = 0.75 + 0.5 * vn(D * 160.0 + time * 0.12); col += vec3(1.0, 0.86, 0.66) * (pow(nh, 240.0) * 1.6 + pow(nh, 26.0) * 0.10) * open * ripple * light;",
    "  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0); vec3 air = mix(vec3(0.95, 0.40, 0.16), vec3(0.22, 0.50, 1.0), smoothstep(-0.02, 0.32, raw)); air = mix(air, vec3(1.0, 0.62, 0.24), gold * 0.55); air = mix(air, vec3(0.9, 0.26, 0.07), clamp(ruin * 1.2, 0.0, 1.0));",
    "  col += air * fres * (smoothstep(-0.22, 0.35, raw) * 0.62 + ruin * 0.10);",
    "  vec3 night = texture2D(nightMap, vUv).rgb; float lum = max(night.r - 0.006, 0.0) * 2.4;",
    "  float burn = 0.0, dead = 0.0, flash = 0.0; vec3 fire = vec3(0.0);",
    "  if (war > 0.0) {",
    "    float grain = fbm(D * 34.0); float ridge = 1.0 - abs(2.0 * vn(D * 26.0 + 5.0) - 1.0); ridge *= 1.0 - abs(2.0 * vn(D * 55.0) - 1.0) * 0.55;",
    "    for (int i = 0; i < HITS; i++) { float age = war - hits[i].w; if (age <= 0.0) continue; vec3 dv = D - hits[i].xyz; float d2 = dot(dv, dv); if (d2 > 0.40) continue; float d = sqrt(d2);",
    "      float r = 0.46 * (1.0 - exp(-age * 0.42)); float ring = exp(-sq((d - r) / (0.007 + r * 0.03))) * exp(-age * 0.62); fire += vec3(1.0, 0.62, 0.30) * ring * 0.85;",
    "      flash += (exp(-age * 2.4) * 5.0 + exp(-age * 0.5) * 0.35) * exp(-d2 * 60.0);",
    "      float reach = (0.055 + grain * 0.11) * (1.0 - exp(-age * 0.8)); float b = 1.0 - smoothstep(reach * 0.55, reach, d); burn = max(burn, b);",
    "      dead = max(dead, (1.0 - smoothstep(0.12, 0.26, d)) * clamp(age * 1.5, 0.0, 1.0)); float cool = 0.16 + 0.84 * exp(-age * 0.20);",
    "      fire += (vec3(1.0, 0.22, 0.035) * pow(ridge, 5.0) * 3.2 + vec3(1.0, 0.40, 0.10) * exp(-d * 46.0) * 2.2) * b * cool; }",
    "    float wild = fbm(D * 7.0 + 11.0); float land = 1.0 - water; float zone = smoothstep(1.02 - ruin * 0.86, 1.10 - ruin * 0.86, wild + land * 0.16);",
    "    float vein = pow(ridge, 7.0) + pow(1.0 - abs(2.0 * vn(D * 9.0 + 2.0) - 1.0), 22.0) * 0.8; float beat = 0.7 + 0.3 * sin(time * 1.3 + wild * 30.0);",
    "    col += vec3(0.10, 0.012, 0.004) * land * ruin * (0.4 + wild); fire += (vec3(1.0, 0.17, 0.02) * vein * 2.5 * beat * (0.03 + land) + vec3(0.8, 0.10, 0.01) * 0.06) * zone * ruin; burn = max(burn, zone * 0.9 * (0.45 + 0.55 * land)); dead = max(dead, ruin);",
    "    col *= 1.0 + flash * 0.0; col += albedo * vec3(1.0, 0.72, 0.42) * flash * 1.1;",
    "    col = mix(col, vec3(dot(col, vec3(0.33))) * vec3(0.55, 0.40, 0.32) * 0.30, clamp(burn * 0.94 + ruin * 0.45, 0.0, 0.97)); }",
    "  float ang = acos(clamp(dot(D, origin), -1.0, 1.0)); float covered = (1.0 - smoothstep(spread - 0.10, spread, ang)) * gold;",
    "  float front = exp(-sq((ang - spread) / 0.028)) * step(0.02, spread) * (1.0 - smoothstep(2.9, 3.14, spread)) * gold;",
    "  vec3 cities = vec3(1.0, 0.66, 0.30) * lum * 2.9 * dark; vec3 mine = vec3(1.0, 0.64, 0.20) * lum * 4.2 * (0.28 + 0.72 * dark);",
    "  col += mix(cities, mine, covered) * (1.0 - dead) * (1.0 - 0.55 * smoothstep(0.35, 0.95, cloud)); col += vec3(1.0, 0.66, 0.24) * front * 0.55; col = mix(col, col * vec3(1.10, 0.96, 0.76), covered * 0.4);",
    "  float ping = 0.0; for (int k = 0; k < 3; k++) { float f = fract(time * 0.16 + float(k) / 3.0); ping += exp(-sq((ang - f * 0.30) / 0.0045)) * (1.0 - f) * (1.0 - f); }",
    "  col += vec3(1.0, 0.70, 0.28) * (ping * 0.9 + exp(-ang * 85.0) * 3.0) * beacon * (1.0 - dead);",
    "  col += fire; col += vec3(1.0, 0.60, 0.20) * edge * 2.4;",
    "  gl_FragColor = vec4(col * dim, 1.0);",
    "}"].join("\n"), E));
  tilt.add(earth);

  var clouds = new T.Mesh(new T.SphereGeometry(1.011, phone ? 80 : 128, phone ? 50 : 84), shader(EVERT, [
    "#define HITS " + HITS,
    "uniform sampler2D cloudMap; uniform vec3 sun; uniform float war; uniform float ruin; uniform vec4 hits[HITS]; uniform float gold; uniform float dissolve; uniform float dim; uniform float drift;",
    "varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying vec3 vD;", NOISE,
    "void main(){ vec3 N = normalize(vN), D = normalize(vD); vec2 uv = vec2(vUv.x - drift, vUv.y); float a = smoothstep(0.10, 0.92, texture2D(cloudMap, uv).r);",
    "  float raw = dot(N, sun); vec3 lit = mix(vec3(1.0, 0.42, 0.18), vec3(1.0, 0.98, 0.95), smoothstep(0.02, 0.36, raw)) * smoothstep(-0.05, 0.5, raw) * 1.05 + vec3(0.005, 0.007, 0.012); vec3 glow = vec3(0.0);",
    "  if (war > 0.0) { for (int i = 0; i < HITS; i++) { float age = war - hits[i].w; if (age <= 0.0) continue; vec3 dv = D - hits[i].xyz; float d2 = dot(dv, dv); if (d2 > 0.35) continue; float d = sqrt(d2);",
    "      float r = 0.40 * (1.0 - exp(-age * 0.42)); a *= mix(1.0, smoothstep(r * 0.86, r, d), exp(-age * 0.05)); a += exp(-sq((d - r * 1.03) / 0.018)) * exp(-age * 0.55) * 0.55; glow += vec3(1.0, 0.50, 0.20) * exp(-d2 * 40.0) * (exp(-age * 2.2) * 4.0 + exp(-age * 0.35) * 0.5); }",
    "    float soot = smoothstep(0.42, 0.80, fbm(D * 4.0 + 17.0)) * ruin; a = max(a * (1.0 - ruin * 0.5), soot * 0.86); lit = mix(lit, vec3(dot(lit, vec3(0.33))) * vec3(0.34, 0.24, 0.19), clamp(ruin * 1.2, 0.0, 1.0)); }",
    "  lit = mix(lit, lit * vec3(1.12, 0.94, 0.70), gold * 0.5); if (dissolve > 0.0) { float n = fbm(D * 5.0) * 0.8 + D.y * 0.12 + 0.1; a *= smoothstep(dissolve * 1.4, dissolve * 1.4 + 0.12, n); }",
    "  gl_FragColor = vec4((lit + glow * a) * dim, clamp(a, 0.0, 1.0) * 0.92); }"].join("\n"),
    { cloudMap: E.cloudMap, sun: U.sun, war: U.war, ruin: U.ruin, hits: E.hits, gold: E.gold, dissolve: E.dissolve, dim: E.dim, drift: E.drift }, { transparent: true, depthWrite: false }));
  clouds.renderOrder = 1; tilt.add(clouds);

  var A = { sun: U.sun, gold: E.gold, ruin: U.ruin, power: { value: 1 }, centre: { value: new T.Vector3() }, radius: { value: 1 }, flash: { value: 0 } };
  var air = new T.Mesh(new T.SphereGeometry(1.22, 72, 48), shader(
    "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", [
    "uniform vec3 sun; uniform float gold; uniform float ruin; uniform float power; uniform vec3 centre; uniform float radius; uniform float flash; varying vec3 vW;",
    "void main(){ vec3 rd = normalize(vW - cameraPosition); vec3 oc = centre - cameraPosition; float t = dot(oc, rd); vec3 near = cameraPosition + rd * t - centre; float h = length(near) / radius - 1.0; vec3 n = normalize(near);",
    "  float raw = dot(n, sun); float thin = exp(-max(h, 0.0) * 34.0) + exp(-max(h, 0.0) * 11.0) * 0.20; thin *= smoothstep(0.215, 0.12, h);",
    "  float toward = pow(max(dot(rd, sun), 0.0), 5.0); float lit = smoothstep(-0.42, 0.45, raw + toward * 0.34);",
    "  vec3 blue = mix(vec3(1.0, 0.34, 0.10), vec3(0.24, 0.52, 1.0), smoothstep(-0.05, 0.40, raw - toward * 0.12)); vec3 g = mix(vec3(1.0, 0.42, 0.12), vec3(1.0, 0.68, 0.30), smoothstep(-0.1, 0.5, raw)); vec3 c = mix(blue, g, gold * 0.75);",
    "  c = mix(c, vec3(0.85, 0.20, 0.05), clamp(ruin * 1.3, 0.0, 1.0)); float v = thin * (lit * (0.85 + toward * 2.6) + ruin * 0.14 + flash * 0.5);",
    "  gl_FragColor = vec4(c * v * power * 0.95, 1.0); }"].join("\n"), A, Object.assign({ side: T.BackSide }, GLOW)));
  air.renderOrder = 2; planet.add(air);

  var beam = new T.Mesh(new T.CylinderGeometry(0.0016, 0.0042, 0.42, 8, 1, true), shader(
    "varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    "uniform float power; varying float vY; void main(){ gl_FragColor = vec4(vec3(1.0, 0.72, 0.32) * pow(clamp(1.0 - vY, 0.0, 1.0), 1.6) * 2.4 * power, 1.0); }", { power: { value: 1 } }, GLOW));
  beam.position.copy(origin).multiplyScalar(1.21); beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), origin); tilt.add(beam);

  var moon = new T.Mesh(new T.SphereGeometry(0.27, 64, 44), shader(EVERT, [
    "uniform vec3 sun; uniform float dim; varying vec3 vN; varying vec3 vD; varying vec2 vUv; varying vec3 vW;", NOISE,
    "float pit(vec3 p){ vec3 i = floor(p), f = fract(p); float m = 0.0; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { vec3 o = vec3(float(x), float(y), float(z)); vec3 c = o + vec3(h31(i + o), h31(i + o + 7.0), h31(i + o + 13.0)) * 0.8 - f; float r = 0.16 + 0.34 * h31(i + o + 29.0); float d = length(c) / r; m += (smoothstep(1.25, 0.95, d) - 1.7 * smoothstep(1.0, 0.55, d)) * r; } return m; }",
    "float high(vec3 d){ return pit(d * 5.0) * 0.6 + pit(d * 12.0) * 0.28 + fbm(d * 9.0) * 0.35; }",
    "void main(){ vec3 D = normalize(vD); float e = 0.012; float h = high(D); vec3 g = vec3(high(D + vec3(e, 0, 0)) - h, high(D + vec3(0, e, 0)) - h, high(D + vec3(0, 0, e)) - h) / e; vec3 N = normalize(normalize(vN) - (g - dot(g, D) * D) * 0.035);",
    "  float sea = smoothstep(0.40, 0.64, fbm(D * 2.2 + 3.0)); vec3 c = mix(vec3(0.44, 0.42, 0.39), vec3(0.19, 0.185, 0.18), sea) * (0.8 + h * 0.4); gl_FragColor = vec4(c * (max(dot(N, sun), 0.0) * 1.25 + 0.004) * dim, 1.0); }"].join("\n"), { sun: U.sun, dim: { value: 1 } }));
  scene.add(moon);

  /* ---------- ten rings: the ten continuities ---------- */
  var ringNames = ["What was said", "The job in hand", "What happened", "What is known", "How it is done", "What is still to do", "Who he is", "The work log", "The mission ledger", "What he always knows"];
  var rings = new T.Group(); scene.add(rings);
  var ringList = ringNames.map(function (name, i) {
    var r = 1.30 + i * 0.078;
    var m = new T.Mesh(new T.TorusGeometry(r, 0.0024, 6, 260), shader(
      "varying float vA; void main(){ vA = atan(position.y, position.x) / 6.28318 + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      "uniform float time; uniform float phase; uniform float speed; uniform float power; uniform float grow; uniform vec3 tint; varying float vA; void main(){ float a = fract(vA - phase); if (a > grow) discard; float run = fract(phase - vA + time * speed); float tail = exp(-run * 5.0); gl_FragColor = vec4(tint * (0.16 + tail * 2.6 + exp(-run * 90.0) * 5.0) * power, 1.0); }",
      { time: U.time, phase: { value: i * 0.137 }, speed: { value: 0.030 + (i % 4) * 0.009 }, power: { value: 0 }, grow: { value: 0 }, tint: { value: i % 5 === 3 ? new T.Vector3(0.30, 0.82, 0.92) : new T.Vector3(1, 0.68, 0.28) } }, GLOW));
    m.rotation.set(1.18 + Math.sin(i * 2.4) * 0.42, Math.cos(i * 1.7) * 0.52, 0); rings.add(m);
    var label = document.createElement("div"); label.className = "ring-label"; label.setAttribute("aria-hidden", "true"); label.innerHTML = "<i>" + (i < 9 ? "0" : "") + (i + 1) + "</i>" + name;
    var host = document.getElementById("ringLabels"); if (host) host.appendChild(label);
    return { mesh: m, radius: r, label: label, index: i, seen: 0 };
  });

  /* ---------- ribbons: golden arcs and missile trails share one drawing ---------- */
  var RIBBON = [
    "attribute vec3 from; attribute vec3 to; attribute vec4 plan; uniform float clock; uniform float width; uniform float aspect; varying float vS; varying float vSide; varying float vHead; varying float vAge; varying float vKind;",
    "vec3 fly(float s){ float a = acos(clamp(dot(from, to), -0.9999, 0.9999)); float k = sin(a); vec3 d = (from * sin((1.0 - s) * a) + to * sin(s * a)) / k; float up = pow(max(sin(3.14159 * s), 0.0), 0.72) * (0.03 + a * plan.z); return d * (1.004 + up); }",
    "void main(){ float x = clamp((clock - plan.x) / plan.y, 0.0, 1.0); float head = pow(x, 1.22); vHead = x; vAge = clock - plan.x - plan.y; vKind = plan.w; float tail = max(0.0, head - 0.9); float s = mix(tail, head, position.x); vS = position.x; vSide = position.y;",
    "  vec4 a = projectionMatrix * modelViewMatrix * vec4(fly(s), 1.0); vec4 b = projectionMatrix * modelViewMatrix * vec4(fly(min(s + 0.012, 1.0) - (s > 0.985 ? 0.024 : 0.0)), 1.0); vec2 dir = (b.xy / b.w - a.xy / a.w) * vec2(aspect, 1.0); if (s > 0.985) dir = -dir; dir = normalize(dir + 1e-6);",
    "  a.xy += vec2(-dir.y / aspect, dir.x) * position.y * width * (0.35 + 0.65 * position.x) * a.w; gl_Position = clock < plan.x || x <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : a; }"].join("\n");
  function ribbons(list, fragment, uniforms) {
    var steps = 56, g = new T.InstancedBufferGeometry(), p = [], ix = [];
    for (var i = 0; i <= steps; i++) { p.push(i / steps, -1, 0, i / steps, 1, 0); if (i < steps) { var a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    var f = [], t = [], q = [];
    list.forEach(function (r) { f.push(r.from.x, r.from.y, r.from.z); t.push(r.to.x, r.to.y, r.to.z); q.push(r.at, r.flight, r.lift, r.kind || 0); });
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    g.setAttribute("from", new T.InstancedBufferAttribute(new Float32Array(f), 3)); g.setAttribute("to", new T.InstancedBufferAttribute(new Float32Array(t), 3)); g.setAttribute("plan", new T.InstancedBufferAttribute(new Float32Array(q), 4));
    g.instanceCount = list.length;
    var m = new T.Mesh(g, shader(RIBBON, fragment, uniforms, Object.assign({ side: T.DoubleSide }, GLOW))); m.frustumCulled = false; m.renderOrder = 4; tilt.add(m);
    return m;
  }
  var cities = [[51.5, -0.13], [40.71, -74], [37.77, -122.42], [-23.55, -46.63], [6.52, 3.38], [-33.92, 18.42], [25.2, 55.27], [19.08, 72.88], [1.35, 103.82], [35.68, 139.65], [-33.87, 151.21], [37.57, 126.98], [31.23, 121.47], [19.43, -99.13], [43.65, -79.38], [59.33, 18.07], [55.75, 37.62], [-1.29, 36.82], [30.04, 31.24], [-34.6, -58.38], [64.15, -21.94], [13.76, 100.5]].map(function (c) { return geo(c[0], c[1], 1); });
  var WAVE = 3.2, net = [];
  cities.forEach(function (c, i) {
    var a = origin.angleTo(c) / WAVE; net.push({ from: origin, to: c, at: Math.max(0, a - 0.22), flight: 0.22, lift: 0.13 });
    var o = cities[(i + 3 + i % 4) % cities.length], b = Math.max(a, origin.angleTo(o) / WAVE); net.push({ from: c, to: o, at: b, flight: 0.2, lift: 0.09, kind: 1 });
  });
  var N = { clock: { value: 0 }, width: { value: 0.0026 }, aspect: { value: 1 }, time: U.time, power: { value: 0 } };
  var network = ribbons(net, [
    "uniform float time; uniform float power; varying float vS; varying float vSide; varying float vHead; varying float vKind;",
    "void main(){ float soft = max(1.0 - abs(vSide), 0.0); float run = fract(vS * 0.9 - time * 0.11 + vKind * 0.37); float pulse = exp(-run * 16.0) * 1.9; float head = exp(-(1.0 - vS) * 30.0) * step(vHead, 0.995) * 3.5; gl_FragColor = vec4(vec3(1.0, 0.68, 0.27) * soft * (mix(0.42, 0.14, vKind) + pulse * mix(1.0, 0.45, vKind) + head) * power, 1.0); }"].join("\n"), N);

  /* ---------- judgment day ---------- */
  var routes = [[[38, -97], [55.75, 37.62]], [[56, 38], [40.71, -74]], [[34, -112], [31.23, 121.47]], [[60, 90], [37.77, -122.42]], [[41, -85], [59.94, 30.31]], [[54, 70], [51.51, -0.13]], [[35, 104], [-33.87, 151.21]], [[48, 132], [-23.55, -46.63]], [[40, -100], [39.9, 116.4]], [[40, 116], [34.05, -118.24]], [[22, 78], [48.86, 2.35]], [[30, 69], [28.61, 77.21]], [[54, -2], [56.33, 44]], [[46, 2], [30.04, 31.24]], [[40, 127], [35.68, 139.65]], [[52, 60], [52.52, 13.4]],
    [[58, 45], [41.9, 12.5]], [[47, -101], [47, 40]], [[55, 83], [41.88, -87.63]], [[62, 74], [59.33, 18.07]], [[33, 73], [19.08, 72.88]], [[36, 100], [37.57, 126.98]], [[45, 5], [36.75, 3.06]], [[50, 100], [25.2, 55.27]], [[42, -104], [22.54, 114.06]], [[57, 60], [40.42, -3.7]], [[39, 112], [1.35, 103.82]], [[52, 110], [47.61, -122.33]], [[31, 35], [35.69, 51.39]], [[37, -80], [6.52, 3.38]], [[59, 50], [52.23, 21.01]], [[44, 130], [21.3, -157.86]], [[51, 55], [38.72, -9.14]], [[45, -98], [43.1, 131.9]], [[28, 80], [23.8, 90.4]], [[55, 65], [29.76, -95.37]]].slice(0, HITS);
  var shots = [];
  routes.forEach(function (r, i) {
    var a = geo(r[0][0], r[0][1], 1), b = geo(r[1][0], r[1][1], 1), ang = a.angleTo(b), at = 0.5 + i * 0.235 + (i % 3) * 0.12, flight = 3.6 + ang * 2.1;
    hits[i].set(b.x, b.y, b.z, at + flight);
    shots.push({ from: a, to: b, at: at, flight: flight, lift: 0.125 + (i % 4) * 0.018 });
    if (i % 2 === 0) { var side = geo(r[1][0] + (i % 3 - 1) * 3.2 + 1.4, r[1][1] + (i % 5 - 2) * 2.8, 1); shots.push({ from: geo(r[0][0] + 2.5, r[0][1] + 3, 1), to: side, at: at + 0.45, flight: flight + 0.2, lift: 0.15, kind: 1 }); }
  });
  var M = { clock: U.war, width: { value: 0.0046 }, aspect: { value: 1 }, time: U.time };
  var trails = ribbons(shots, [
    "uniform float time; varying float vS; varying float vSide; varying float vHead; varying float vAge;",
    "void main(){ float soft = max(1.0 - abs(vSide), 0.0); float fade = vAge > 0.0 ? exp(-vAge * 1.1) : 1.0; float body = pow(max(vS, 0.0), 2.4) * 0.85 + 0.03; float head = exp(-(1.0 - vS) * 42.0) * step(vAge, 0.0); vec3 c = mix(vec3(0.95, 0.20, 0.08), vec3(1.0, 0.78, 0.50), pow(max(vS, 0.0), 3.0)) * body + vec3(1.0, 0.86, 0.66) * head * 7.0 * (0.85 + 0.15 * sin(time * 40.0)); gl_FragColor = vec4(c * soft * fade, 1.0); }"].join("\n"), M);

  var blasts = (function () {
    var each = phone ? 34 : 84, g = new T.InstancedBufferGeometry(), at = [], seed = [];
    g.setAttribute("position", new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (var p = 0; p < each + 1; p++) for (var i = 0; i < HITS; i++) {
      at.push(hits[i].x, hits[i].y, hits[i].z, hits[i].w);
      var kind = p === each ? 3 : p < each * 0.14 ? 2 : p < each * 0.42 ? 0 : 1; seed.push(kind, rnd(), rnd(), rnd());
    }
    g.setAttribute("spot", new T.InstancedBufferAttribute(new Float32Array(at), 4)); g.setAttribute("seed", new T.InstancedBufferAttribute(new Float32Array(seed), 4)); g.instanceCount = at.length / 4;
    var m = new T.Mesh(g, shader([
      "attribute vec4 spot; attribute vec4 seed; uniform float war; uniform vec3 sun; varying vec2 vQ; varying float vHeat; varying float vA; varying float vLit; varying float vKind; varying float vSeed;",
      "void main(){ float age = war - spot.w; vKind = seed.x; vSeed = seed.w * 40.0 + seed.y * 13.0; vQ = position.xy * 2.0; vA = 0.0; vHeat = 0.0; vLit = 0.0; if (age <= 0.0 || war < 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }",
      "  float big = 0.78 + 0.5 * fract(spot.x * 91.7 + spot.z * 37.1); vec3 up = spot.xyz; vec3 e = normalize(cross(up, abs(up.y) > 0.9 ? vec3(1, 0, 0) : vec3(0, 1, 0))); vec3 f = cross(up, e); float th = seed.y * 6.28318; vec3 rad = e * cos(th) + f * sin(th);",
      "  float grow = 1.0 - exp(-age * 0.62); float H = 0.165 * grow; vec3 p; float s; float die = 1.0 - smoothstep(9.0, 17.0, age);",
      "  if (seed.x < 0.5) { float h = seed.z; float flare = 0.007 + 0.024 * pow(1.0 - h, 4.0); p = up * (h * H) + rad * flare * (0.4 + seed.w); s = 0.019 + 0.010 * grow + 0.010 * (1.0 - h); vHeat = exp(-age * 0.42) * (0.5 + 0.5 * h); vA = 0.85 * smoothstep(0.10, 0.9, age); }",
      "  else if (seed.x < 1.5) { float R = 0.016 + 0.046 * grow, r = 0.010 + 0.019 * grow; float ph = seed.z * 6.28318 - age * 1.15; p = up * (H + r * sin(ph) * 0.8) + rad * (R * sqrt(seed.w) * 0.75 + r * cos(ph)); s = 0.020 + 0.021 * grow; vHeat = exp(-age * 0.30) * (0.62 - 0.38 * sin(ph)); vA = 0.92; }",
      "  else if (seed.x < 2.5) { p = rad * (0.03 + 0.10 * (1.0 - exp(-age * 0.8))) * (0.8 + 0.4 * seed.w) + up * 0.006; s = 0.032 + 0.03 * grow; vHeat = exp(-age * 0.9) * 0.6; vA = 0.6 * exp(-age * 0.16); }",
      "  else { p = up * 0.012; s = 0.16 + 0.55 * (1.0 - exp(-age * 5.0)); vHeat = 1.0; vA = exp(-age * 3.6); die = 1.0; }",
      "  p = up * 1.002 + p * big; if (seed.x < 2.5) s *= big; vA *= die * smoothstep(0.0, 0.08, age); vLit = smoothstep(-0.25, 0.5, dot(normalize(mat3(modelMatrix) * up), sun));",
      "  float sp = seed.w * 6.28 + age * (seed.y - 0.5) * 0.5; vec2 c = mat2(cos(sp), -sin(sp), sin(sp), cos(sp)) * position.xy; vec4 m = modelViewMatrix * vec4(p, 1.0); m.xy += c * s * length(modelMatrix[0].xyz) * 1.35; gl_Position = projectionMatrix * m; }"].join("\n"), [
      "varying vec2 vQ; varying float vHeat; varying float vA; varying float vLit; varying float vKind; varying float vSeed;", NOISE,
      "void main(){ float d = length(vQ); if (d > 1.0) discard; if (vKind > 2.5) { float g = exp(-d * 5.5) * (1.0 - d); gl_FragColor = vec4(vec3(1.0, 0.80, 0.55) * g * vA * 9.0 + vec3(1.0, 0.95, 0.9) * exp(-d * 26.0) * vA * 24.0, 0.0); return; }",
      "  float n = fbm(vec3(vQ * 1.7, vSeed)); float a = smoothstep(1.0, 0.35, d + (n - 0.5) * 1.3) * vA; float heat = clamp(max(vHeat, 0.0) * (0.55 + n * 1.1), 0.0, 1.2);",
      "  vec3 smoke = mix(vec3(0.022, 0.016, 0.013), vec3(0.30, 0.225, 0.18), vLit) * (0.12 + n * n * 2.1) * (1.0 - 0.45 * smoothstep(-0.6, 0.9, -vQ.y));",
      "  vec3 fire = vec3(1.0, 0.20, 0.03) * pow(heat, 1.6) * 3.2 + vec3(1.0, 0.62, 0.22) * pow(heat, 4.0) * 5.0; gl_FragColor = vec4((smoke + fire) * a, a * (1.0 - 0.45 * clamp(heat, 0.0, 1.0))); }"].join("\n"),
      { war: U.war, sun: U.sun }, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation }));
    m.frustumCulled = false; m.renderOrder = 5; tilt.add(m); return m;
  }());

  /* ---------- the particles that are the mind ---------- */
  var COUNT = phone ? 17000 : 52000;
  var cortex = window.GenesisCortex;
  var P = {
    globe: new Float32Array(COUNT * 3), brain: new Float32Array(COUNT * 4), clock: new Float32Array(COUNT * 4), graph: new Float32Array(COUNT * 4), seed: new Float32Array(COUNT * 4)
  };
  var nodes = [[-1.35, 0, 0], [-0.85, 0.05, 0.12], [-0.38, 0.52, -0.12], [-0.42, -0.02, 0.38], [-0.36, -0.50, -0.05], [0.12, 0.66, 0.16], [0.14, 0.20, -0.30], [0.10, -0.24, 0.24], [0.16, -0.66, -0.16], [0.60, 0.42, 0.02], [0.62, -0.06, 0.26], [0.58, -0.46, 0.04], [1.02, 0.12, -0.08], [1.40, 0, 0]];
  var edges = [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 6], [3, 7], [4, 7], [4, 8], [5, 9], [6, 9], [6, 10], [7, 10], [8, 11], [7, 11], [9, 12], [10, 12], [11, 12], [12, 13]];
  (function () {
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < COUNT; i++) {
      var y = 1 - (i + 0.5) / COUNT * 2, r = Math.sqrt(1 - y * y), a = i * golden, x = Math.cos(a) * r, z = Math.sin(a) * r, k = rnd(), b;
      P.globe[i * 3] = x; P.globe[i * 3 + 1] = y; P.globe[i * 3 + 2] = z;
      P.seed[i * 4] = rnd(); P.seed[i * 4 + 1] = rnd(); P.seed[i * 4 + 2] = rnd(); P.seed[i * 4 + 3] = rnd();
      if (k < 0.80) { b = cortex(x, y, z); if (b[3] < 0.42 && rnd() < 0.55) { var q = rnd() * 6.283, w = rnd() * 2 - 1, e = Math.sqrt(1 - w * w); var c2 = cortex(Math.cos(q) * e, w, Math.sin(q) * e); if (c2[3] > b[3]) b = c2; } }
      else if (k < 0.94) b = cortex.behind(rnd(), rnd(), rnd());
      else { b = cortex(x, y, z); var inn = 0.25 + rnd() * 0.6; b = [b[0] * inn, b[1] * inn, b[2] * inn, 0.15]; }
      P.brain.set(b, i * 4);
      // clockwork: x, y, z and which wheel it belongs to (hands are 6 and 7)
      var wheel = i % 20, R = [0.34, 0.58, 0.82, 1.06, 1.30][wheel % 5], n = [12, 20, 28, 36, 46][wheel % 5], id = wheel % 5, t = rnd() * 6.283, cx, cy, cz = (id - 2) * 0.05 + (rnd() - 0.5) * 0.035;
      if (wheel < 8) { var tk = Math.floor(rnd() * n), part = rnd(), pitch = 6.283 / n, taper = 0.05 * pitch; if (part < 0.36) { t = (tk + 0.05 + rnd() * 0.40) * pitch; R += 0.062; } else if (part < 0.66) { t = (tk + 0.5 + rnd() * 0.5) * pitch; } else { var up2 = rnd(); t = (tk + (rnd() < 0.5 ? 0 : 0.5)) * pitch; t += (t / pitch - tk < 0.25 ? 1 : -1) * taper * up2; R += up2 * 0.062; } R += (rnd() - 0.5) * 0.004; }
      else if (wheel < 12) { R -= 0.075 + (rnd() - 0.5) * 0.008; }
      else if (wheel < 15) { var sp = Math.floor(rnd() * 6) / 6 * 6.283 + id; t = sp + (rnd() - 0.5) * 0.02 / Math.max(0.2, R); R *= 0.30 + rnd() * 0.66; if (id > 2) { t = Math.floor(rnd() * 60) / 60 * 6.283; R = 1.40 + rnd() * (Math.round(t / 6.283 * 60) % 5 === 0 ? 0.10 : 0.045); id = 5; cz = 0; } }
      else if (wheel < 18) { R += (rnd() - 0.5) * 0.004; }
      else { id = wheel === 18 ? 6 : 7; var hl = rnd(); t = 1.5708 + (rnd() - 0.5) * 0.030 / (0.15 + hl); R = hl * (id === 6 ? 1.22 : 0.84); cz = 0.16 + (rnd() - 0.5) * 0.02; }
      cx = Math.cos(t) * R; cy = Math.sin(t) * R; P.clock.set([cx, cy, cz, id], i * 4);
      // graph: x, y, z and when this piece is proven
      var gx, gy, gz, when;
      if (rnd() < 0.62) { var ni = Math.floor(rnd() * nodes.length), nd = nodes[ni], ga = rnd() * 6.283, gb = Math.acos(rnd() * 2 - 1), big = ni === 0 || ni === 13 ? 0.125 : 0.085, shell = rnd() < 0.8 ? 1 : 0.45; gx = nd[0] + Math.sin(gb) * Math.cos(ga) * big * shell; gy = nd[1] + Math.cos(gb) * big * shell; gz = nd[2] + Math.sin(gb) * Math.sin(ga) * big * shell; when = (nd[0] + 1.35) / 2.75; }
      else { var ed = edges[Math.floor(rnd() * edges.length)], n0 = nodes[ed[0]], n1 = nodes[ed[1]], et = rnd(); gx = mix(n0[0], n1[0], et); gy = mix(n0[1], n1[1], et) + Math.sin(et * 3.14) * 0.03; gz = mix(n0[2], n1[2], et); when = (gx + 1.35) / 2.75; gx += (rnd() - 0.5) * 0.008; gy += (rnd() - 0.5) * 0.008; gz += (rnd() - 0.5) * 0.008; when += 2; }
      P.graph.set([gx, gy, gz, when], i * 4);
    }
  }());
  var pg = new T.BufferGeometry();
  pg.setAttribute("position", new T.BufferAttribute(P.globe, 3));
  ["brain", "clock", "graph", "seed"].forEach(function (k) { pg.setAttribute(k, new T.BufferAttribute(P[k], 4)); });
  var MU = {
    time: U.time, px: U.px, w: { value: [0, 0, 0, 0, 0, 0] }, power: { value: 0 }, proven: { value: 0 }, strong: { value: 0 }, dread: { value: 0 }, voice: { value: 0 },
    spin: { value: 0 }, globeTurn: { value: new T.Matrix3() }, pointer: { value: new T.Vector2() }
  };
  var mind = new T.Points(pg, shader([
    "float sq(float x){ return x * x; }", "attribute vec4 brain; attribute vec4 clock; attribute vec4 graph; attribute vec4 seed; uniform float time; uniform float px; uniform float w[6]; uniform float power; uniform float proven; uniform float strong; uniform float dread; uniform float voice; uniform float spin; uniform mat3 globeTurn; uniform vec2 pointer; varying vec3 vC;",
    "mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }",
    "void main(){",
    "  vec3 dir = position; vec3 globe = globeTurn * dir * 1.004;",
    "  vec3 b = brain.xyz; b.xz = rot(spin) * b.xz;",
    "  float wave = sin(dir.y * 9.0 - time * 2.4) * 0.5 + sin(dir.x * 7.0 + dir.z * 6.0 + time * 1.9) * 0.5; float beat = (0.35 + 0.65 * voice) * (0.6 + 0.4 * sin(time * 3.1) * sin(time * 1.3)); vec3 orb = dir * (seed.x < 0.72 ? 0.80 + wave * 0.075 * beat : seed.x < 0.9 ? 1.02 + 0.05 * sin(time * 0.7 + seed.y * 40.0) : 0.30 + 0.12 * seed.y); orb.xz = rot(time * 0.10) * orb.xz;",
    "  vec3 ash = vec3((seed.x - 0.5) * 7.5, mod(seed.y * 5.0 + time * (0.05 + seed.w * 0.12), 5.0) - 2.5, (seed.z - 0.65) * 6.0); ash.x += sin(time * 0.4 + seed.w * 30.0) * 0.2;",
    "  float id = clock.w; float sp = id < 0.5 ? 0.34 : id < 1.5 ? -0.24 : id < 2.5 ? 0.17 : id < 3.5 ? -0.12 : id < 4.5 ? 0.075 : id < 5.5 ? 0.0 : id < 6.5 ? -0.62 : -0.052; vec3 c = clock.xyz; float ang = time * sp; if (id > 5.5 && id < 6.5) { float tk = time * 0.9; ang = -(floor(tk) + smoothstep(0.0, 0.16, fract(tk))) * 0.10472; } c.xy = rot(-ang) * c.xy; c.yz = rot(0.42 + pointer.y * 0.12) * c.yz; c.xz = rot(-0.50 + pointer.x * 0.2) * c.xz;",
    "  vec3 g = graph.xyz; float edge = step(1.6, graph.w); float when = graph.w - edge * 2.0; g.y += sin(time * 0.6 + when * 9.0) * 0.012; g.xz = rot(-0.38 + pointer.x * 0.22 + sin(time * 0.17) * 0.10) * g.xz; g.yz = rot(0.16 + pointer.y * 0.1) * g.yz;",
    "  vec3 p = globe * w[0] + b * w[1] + orb * w[2] + ash * w[3] + c * w[4] + g * w[5];",
    "  float whole = w[0] * w[0] + w[1] * w[1] + w[2] * w[2] + w[3] * w[3] + w[4] * w[4] + w[5] * w[5]; float loose = clamp((1.0 - whole) * 2.0, 0.0, 1.0);",
    "  vec3 q = p * 1.7 + time * 0.12; vec3 swirl = vec3(sin(q.y * 2.1 + seed.x * 5.0) + cos(q.z * 1.7), sin(q.z * 2.3 + seed.y * 5.0) + cos(q.x * 1.9), sin(q.x * 2.0 + seed.z * 5.0) + cos(q.y * 2.2)); p += swirl * loose * (0.10 + 0.26 * seed.w); p.xz = rot(loose * (0.5 + seed.y * 0.9)) * p.xz;",
    "  vec4 wp = modelMatrix * vec4(p, 1.0); vec4 m = viewMatrix * wp; gl_Position = projectionMatrix * m; vec3 V = normalize(cameraPosition - wp.xyz); float face = smoothstep(-0.55, 0.75, dot(normalize(p + 1e-4), V));",
    "  vec3 gold = vec3(1.0, 0.64, 0.24), ivory = vec3(1.0, 0.90, 0.72), cyan = vec3(0.28, 0.82, 0.94), green = vec3(0.36, 1.0, 0.60), red = vec3(1.0, 0.13, 0.04);",
    "  float keep = step(seed.x, 0.34); float thought = exp(-sq(fract(length(brain.xyz - vec3(0.2, 0.3, 0.5)) * 0.55 - time * 0.12 + seed.y * 0.04) * 9.0 - 1.0)); float thought2 = exp(-sq(fract(brain.z * 0.4 + brain.y * 0.3 + time * 0.09) * 12.0 - 1.0));",
    "  vec3 cb = mix(vec3(0.62, 0.34, 0.12), ivory, brain.w * brain.w) * (0.030 + 0.62 * brain.w * brain.w) + gold * thought * 1.0 + cyan * thought2 * 0.32 * step(0.6, seed.z); cb *= mix(1.0, mix(0.16, 2.1, keep), strong); cb *= 0.10 + 0.90 * face;",
    "  vec3 co = mix(gold, ivory, smoothstep(0.2, 1.0, wave * 0.5 + 0.5)) * (0.12 + 0.55 * smoothstep(-0.2, 1.0, wave) * (0.4 + beat)) * (0.2 + 0.8 * face) + cyan * step(0.72, seed.x) * step(seed.x, 0.9) * 0.16 + ivory * step(0.9, seed.x) * 0.30;",
    "  vec3 ca = red * (0.10 + 0.9 * pow(seed.w, 6.0)) * (0.5 + 0.5 * sin(time * (1.0 + seed.x * 2.0) + seed.y * 50.0)) * step(0.80, seed.z + 0.0);",
    "  vec3 cc = (id < 4.5 ? mix(gold, ivory, 0.35) * 0.30 : id < 5.5 ? cyan * 0.55 : id < 6.5 ? vec3(1.0, 0.50, 0.24) * 1.5 : ivory * 1.0); if (id > 0.5 && id < 1.5) cc = cyan * 0.30;",
    "  float ok = smoothstep(when + 0.015, when - 0.015, proven * 1.08 - 0.02); ok = 1.0 - ok; float now = exp(-sq((when - proven * 1.08 + 0.02) * 16.0)); vec3 cg = mix(vec3(0.34, 0.31, 0.27) * 0.32, mix(green, gold, 0.30) * mix(0.46, 0.26, edge), ok) + cyan * now * 0.9;",
    "  vC = gold * (0.22 + 0.6 * seed.w) * w[0] * (0.15 + 0.85 * face) + cb * w[1] + co * w[2] + ca * w[3] + cc * w[4] + cg * w[5]; vC += gold * loose * 0.16; vC *= power;",
    "  float size = 0.0072 + 0.0062 * seed.w + w[1] * brain.w * 0.0035 + w[3] * seed.w * 0.012 + w[1] * strong * keep * 0.005; gl_PointSize = clamp(size * px / -m.z, 1.0, 40.0); if (power < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }"].join("\n"),
    "varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vC * smoothstep(0.5, 0.06, d), 1.0); }", MU, GLOW));
  mind.frustumCulled = false; mind.renderOrder = 6; scene.add(mind);

  // the wiring inside the brain
  var wires = (function () {
    var many = phone ? 130 : 330, steps = 22, p = [], q = [];
    for (var i = 0; i < many; i++) {
      function spot() { var w = rnd() * 2 - 1, a = rnd() * 6.283, e = Math.sqrt(1 - w * w); return cortex(Math.cos(a) * e, w * 0.9 + 0.1, Math.sin(a) * e); }
      var a = spot(), b = spot(), phase = rnd(), keep = rnd() < 0.34 ? 1 : 0;
      for (var s = 0; s < steps; s++) for (var e2 = 0; e2 < 2; e2++) {
        var t = (s + e2) / steps, k = 1 - Math.sin(t * Math.PI) * 0.45; p.push(mix(a[0], b[0], t) * k, mix(a[1], b[1], t) * k, mix(a[2], b[2], t) * k); q.push(t, phase, keep);
      }
    }
    var g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("q", new T.Float32BufferAttribute(q, 3));
    var m = new T.LineSegments(g, shader(
      "attribute vec3 q; uniform float spin; varying vec3 vQ; void main(){ vQ = q; vec3 p = position; float c = cos(spin), s = sin(spin); p.xz = mat2(c, -s, s, c) * p.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }",
      "uniform float time; uniform float power; uniform float strong; varying vec3 vQ; void main(){ float run = fract(vQ.y + time * 0.16 - vQ.x * 0.6); float pulse = exp(-run * 14.0); float k = mix(1.0, mix(0.12, 2.6, vQ.z), strong); gl_FragColor = vec4((vec3(1.0, 0.58, 0.20) * 0.008 + vec3(1.0, 0.72, 0.36) * pulse * 0.24) * k * power, 1.0); }",
      { time: U.time, power: { value: 0 }, strong: MU.strong, spin: MU.spin }, GLOW));
    m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return m;
  }());

  // keep only land in the globe of particles, so the planet is recognisable while it comes apart
  function landOnly() {
    try {
      var img = waterMap.image, c = document.createElement("canvas"); c.width = 512; c.height = 256; var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, 512, 256); var d = x.getImageData(0, 0, 512, 256).data;
      var arr = pg.attributes.position.array, v = new T.Vector3();
      for (var i = 0; i < COUNT; i++) {
        for (var tries = 0; tries < 7; tries++) {
          v.set(arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2]); var lat = Math.asin(v.y), lon = Math.atan2(v.z, -v.x); var u = ((lon / 6.28318) + 1) % 1, w = 0.5 - lat / 3.14159;
          if (d[(Math.min(255, Math.floor(w * 256)) * 512 + Math.floor(u * 512) % 512) * 4] < 128 || rnd() < 0.05) break;
          var z = rnd() * 2 - 1, a = rnd() * 6.283, r = Math.sqrt(1 - z * z); arr[i * 3] = Math.cos(a) * r; arr[i * 3 + 1] = z; arr[i * 3 + 2] = Math.sin(a) * r;
        }
      }
      pg.attributes.position.needsUpdate = true;
    } catch (error) { /* a whole sphere of particles is fine too */ }
  }

  /* ---------- the face ---------- */
  var face = window.GenesisPresence ? GenesisPresence.create({ lazy: true }) : null;
  if (face) { face.group.scale.setScalar(0.92); scene.add(face.group); }

  /* ---------- the stops ---------- */
  // cam: distance, height; at: where the subject stands on a wide screen (-1 left .. 1 right); w: globe, brain, orb, ash, clock, graph
  var STOPS = {
    void:       { cam: [3.15, 0.10], at: [0.46, -0.16], sun: [0.90, 0.30, -0.62], earth: 1, turn: -0.10, tilt: 0.42, moon: [-0.10, 0.62, 13] },
    approach:   { cam: [6.10, 1.05], at: [0.46, 0.00], sun: [0.66, 0.34, 0.70], earth: 1, turn: 0.18, tilt: 0.30, rings: 1, net: 0.55, moon: [-0.02, 0.74, 13] },
    mind:       { cam: [4.10, 0.30], at: [-0.40, 0.00], sun: [0.4, 0.5, 0.8], earth: 0, w: 1, stars: 0.7 },
    chat:       { cam: [4.60, 0.10], at: [0.42, 0.02], sun: [0.4, 0.5, 0.8], earth: 0, w: 2, stars: 0.7 },
    autonomy:   { cam: [5.40, -0.15], at: [-0.36, -0.02], sun: [0.4, 0.5, 0.8], earth: 0, w: 3, stars: 0.05, face: 1 },
    work:       { cam: [5.20, 0.15], at: [0.42, 0.00], sun: [0.4, 0.5, 0.8], earth: 0, w: 4, stars: 0.55 },
    missions:   { cam: [5.60, 0.10], at: [-0.47, 0.02], sun: [0.2, 0.5, 0.9], earth: 0, w: 5, stars: 0.6 },
    showcase:   { cam: [3.05, 0.55], at: [0.10, -1.02], sun: [-0.55, 0.62, 0.30], earth: 1, turn: 0.5, tilt: 0.45, net: 1, dim: 0.8, moon: [-0.92, 0.72, 12] },
    commercial: { cam: [5.60, 0.90], at: [0.0, -0.75], sun: [-0.8, 0.45, 0.20], earth: 1, turn: 0.9, tilt: 0.3, net: 1, dim: 0.55, moon: [-0.88, 0.3, 11] },
    genesis:    { cam: [3.72, 0.55], at: [0.36, 0.13], sun: [0.80, 0.42, 0.44], earth: 1, turn: 0.10, tilt: 0.50, net: 1, moon: [-0.12, 0.80, 14] }
  };
  var legs = Array.prototype.map.call(document.querySelectorAll("[data-leg]"), function (el) {
    var stop = STOPS[el.getAttribute("data-leg")] || STOPS.showcase;
    return { el: el, name: el.getAttribute("data-leg"), stop: stop, enter: 0, leave: 0, seen: -1, parts: Array.prototype.map.call(el.querySelectorAll("[data-from]"), function (p) { return { el: p, from: +p.getAttribute("data-from"), to: +(p.getAttribute("data-to") || 9), on: null }; }) };
  });
  var W = 1, H = 1, wide = true;
  function measure() {
    W = window.innerWidth; H = window.innerHeight; wide = W / H > 1.05;
    renderer.setSize(W, H, false); camera.aspect = W / H;
    N.aspect.value = M.aspect.value = sunFlare.material.uniforms.aspect.value = W / H;
    legs.forEach(function (l) { var r = l.el.getBoundingClientRect(), top = r.top + window.scrollY; l.enter = top; l.leave = Math.max(top, top + r.height - H); });
  }
  function where(y) {
    for (var i = 0; i < legs.length; i++) {
      var l = legs[i];
      if (y <= l.leave || i === legs.length - 1) return { a: i, b: i, t: 0, hold: l.leave > l.enter ? clamp((y - l.enter) / (l.leave - l.enter)) : 0.5 };
      if (y < legs[i + 1].enter) return { a: i, b: i + 1, t: clamp((y - l.leave) / (legs[i + 1].enter - l.leave)), hold: 1 };
    }
  }

  /* ---------- page furniture ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var status = $("worldStatus"), geoLabel = $("sloveniaLabel"), defcon = $("defcon"), standDown = $("standDown"), rail = $("descentRail");
  var railItems = [];
  if (rail) legs.forEach(function (l) { var name = l.el.getAttribute("data-rail"); if (!name) return; var a = document.createElement("a"); a.href = "#" + l.el.id; a.innerHTML = "<span>" + name + "</span><i></i>"; rail.appendChild(a); railItems.push({ a: a, leg: l }); });
  var peace = false, lastStatus = "", strike = -9;
  function say(text, danger) { if (!status || text === lastStatus) return; status.textContent = text; status.classList.toggle("danger", !!danger); lastStatus = text; }
  if (standDown) standDown.addEventListener("click", function () { peace = !peace; standDown.textContent = peace ? "Do it again" : "Stand down"; standDown.setAttribute("aria-pressed", String(peace)); });
  window.GenesisDescent = { strike: function () { if (!calm) strike = now; }, jump: function (v) { war = v; } };

  var pointer = { x: 0, y: 0, sx: 0, sy: 0 }, moved = 0, now = 0, war = -0.01, fadeIn = 1, last = 0, scrollSoft = window.scrollY;
  window.addEventListener("pointermove", function (e) { pointer.x = e.clientX / W * 2 - 1; pointer.y = e.clientY / H * 2 - 1; moved = now; }, { passive: true });
  window.addEventListener("resize", measure, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(measure).observe(document.querySelector("main") || document.body);
  measure();

  var sunVec = new T.Vector3(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), m4 = new T.Matrix4(), hot = new T.Vector3(), warEnd = 27, dreadOn = false, warOn = false, dreadSoft = 0;
  function get(s, k, d) { return s[k] === undefined ? d : s[k]; }
  function project(world, out) { out.copy(world).project(camera); return out; }

  function frame(ms) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    var dt = Math.min(0.05, Math.max(0.001, (ms - last) / 1000)); last = ms; now += dt;
    govern(ms);
    var time = calm ? 4 : now; U.time.value = time;
    if (left <= 0 && !started) { started = true; landOnly(); }
    if (started || now > 5) fadeIn = Math.max(0, fadeIn - dt / 1.6);

    // the picture follows the wheel with a little weight
    var y = window.scrollY; scrollSoft += (y - scrollSoft) * (calm ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(y - scrollSoft) < 0.3 || Math.abs(y - scrollSoft) > H * 2.5) scrollSoft = y;
    var at = where(scrollSoft), a = legs[at.a], b = legs[at.b], A0 = a.stop, B0 = b.stop, t = smooth(at.t);
    function lerp(k, d) { return mix(get(A0, k, d), get(B0, k, d), t); }
    function near(name) { return (a.name === name ? 1 - t : 0) + (b.name === name && b !== a ? t : 0); }
    function hold(name) { return a.name === name ? at.hold : b.name === name ? 0 : (legs.findIndex(function (l) { return l.name === name; }) < at.a ? 1 : 0); }

    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 3); pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 3);

    /* judgment day keeps its own clock: forward here, backward when you leave or stand down */
    var here2 = near("genesis") > 0.55 && !peace;
    if (calm) war = here2 ? 19 : -0.01; else war = here2 ? Math.min(warEnd, Math.max(0, war) + dt) : Math.max(-0.01, war - dt * (war > 14 ? 16 : 9));
    U.war.value = war; U.ruin.value = span(war, 13.5, 25);
    var fighting = war > 0;
    trails.visible = blasts.visible = fighting;

    /* camera: the subject is moved on the screen, not in the world */
    var push = wide ? 1 : 1.32 / Math.max(0.62, Math.min(1.05, W / H * 1.25));
    var dist = mix(A0.cam[0], B0.cam[0], t) * push, up = mix(A0.cam[1], B0.cam[1], t);
    var lean = near("void") * at.hold; dist += lean * 0.5;
    if (near("autonomy") > 0) dist -= near("autonomy") * hold("autonomy") * 0.75;
    var shake = now - strike < 2.4 ? Math.exp(-(now - strike) * 2.2) : 0, quake = fighting && !calm ? 0.0022 * span(war, 6, 12) * (1 - span(war, 19, 26)) : 0; quake += shake * 0.02;
    camera.position.set(pointer.sx * 0.16 + (Math.random() - 0.5) * quake * 2, up - pointer.sy * 0.12 + (Math.random() - 0.5) * quake * 2, dist); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
    var ox = mix(A0.at[0], B0.at[0], t), oy = mix(A0.at[1], B0.at[1], t);
    if (!wide) { ox *= 0.10; oy = oy < -0.5 ? oy : 0.30 + oy * 0.2; if (near("genesis") > 0) oy = mix(oy, 0.22, near("genesis")); }
    camera.projectionMatrix.elements[8] = -ox; camera.projectionMatrix.elements[9] = -oy; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();
    U.px.value = H * renderer.getPixelRatio() * 1.15;

    /* light */
    sunVec.set(mix(A0.sun[0], B0.sun[0], t), mix(A0.sun[1], B0.sun[1], t), mix(A0.sun[2], B0.sun[2], t));
    if (a.name === "void") { var rise = at.hold * 0.55 * (1 - t); sunVec.z += rise * 0.5; sunVec.y += rise * 0.06; }
    sunVec.normalize(); U.sun.value.copy(sunVec); sunCore.position.copy(sunVec).multiplyScalar(90);

    /* planet */
    var solid = lerp("earth", 0), dim = lerp("dim", 1), apart = 1 - solid;
    planet.visible = solid > 0.002; E.dissolve.value = apart > 0.001 ? smooth(apart * 1.15) * 1.02 : 0; E.dim.value = dim;
    var turn = lerp("turn", 0), tip = lerp("tilt", 0.35);
    planet.rotation.set(tip + pointer.sy * 0.05, 0, 0.0); tilt.rotation.y = -Math.PI / 2 + turn + time * 0.012 + pointer.sx * 0.10 + (fighting ? war * 0.030 : 0);
    E.drift.value = time * 0.0006; A.power.value = solid * mix(1, 0.8, 1 - dim) * dim; A.flash.value = 0;
    var netAt = lerp("net", 0); if (a.name === "approach") netAt = mix(0.12 + at.hold * 0.62, get(B0, "net", 0), t); if (b.name === "approach" && a !== b) netAt = 0.12 * t;
    var alive = 1 - span(war, 1.5, 8);
    E.gold.value = solid * smooth(netAt / 0.1) * alive; E.spread.value = netAt * WAVE; E.beacon.value = solid * alive * (0.5 + 0.5 * smooth(netAt * 4)) * (dim < 0.7 ? 0.6 : 1);
    N.clock.value = netAt * 1.05; N.power.value = solid * alive * dim * 0.9; network.visible = netAt > 0.01 && planet.visible && alive > 0.01; beam.material.uniforms.power.value = E.beacon.value; beam.visible = E.beacon.value > 0.01;
    moon.visible = solid > 0.02; moon.material.uniforms.dim.value = solid * dim; var ma = get(A0, "moon", [0.9, 0.72, 9]), mb = get(B0, "moon", ma); if (!A0.moon) ma = mb;
    v1.set(mix(ma[0], mb[0], t) * (wide ? 1 : 0.6) + time * 0.0006, mix(ma[1], mb[1], t), 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(mix(ma[2], mb[2], t)); moon.position.copy(camera.position).add(v1); moon.rotation.y = 2.2 + time * 0.01;

    /* the sun behind the rim: glare only while the disc is in sight */
    v1.copy(sunCore.position).sub(camera.position).normalize(); v2.copy(camera.position).negate(); var away = v2.length(); v2.divideScalar(away); var ang = Math.acos(clamp(v1.dot(v2))), limb = Math.asin(Math.min(1, 1 / away));
    var open = solid > 0.02 ? mix(1, smooth((ang - limb + 0.010) / 0.05), solid) : 1, infront = v1.dot(v3.set(0, 0, -1).applyQuaternion(camera.quaternion));
    project(sunCore.position, v3); sunFlare.material.uniforms.at.value.set(v3.x, v3.y);
    var seen = infront > 0.2 ? open * solid * dim : 0; sunFlare.material.uniforms.power.value = seen * (Math.abs(v3.x) < 1.6 && Math.abs(v3.y) < 1.6 ? 1 : 0) * (1 - U.ruin.value * 0.7); sunCore.visible = seen > 0.001 || (infront > 0.2 && solid > 0.02); sunCore.material.uniforms.power.value = solid * dim * (1 - U.ruin.value * 0.6);

    /* ten rings */
    var ringShow = lerp("rings", 0); rings.visible = ringShow > 0.004; rings.rotation.y = pointer.sx * 0.12; rings.rotation.x = pointer.sy * 0.08;
    var placed = [];
    ringList.forEach(function (r) {
      var on = a.name === "approach" ? 1 - t : span(t, 0.25 + r.index * 0.06, 0.5 + r.index * 0.055) * (b.name === "approach" ? 1 : 0), u = r.mesh.material.uniforms;
      u.power.value = on * 0.8; u.grow.value = a.name === "approach" ? 1.01 : on * 1.01; r.mesh.scale.setScalar(a.name === "approach" ? 1 - t * 0.35 : 1);
      if (!rings.visible || !wide || on < 0.5) { r.label.style.opacity = 0; return; }
      var th = (u.phase.value + time * u.speed.value - 0.5) * 6.28318; v1.set(Math.cos(th) * r.radius, Math.sin(th) * r.radius, 0).applyMatrix4(r.mesh.matrixWorld); var z = v1.z; project(v1, v2);
      var px = (v2.x * 0.5 + 0.5) * W, py = (0.5 - v2.y * 0.5) * H; r.label.style.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px)"; var gapx = (v2.x - ox) * W / H, gapy = v2.y - oy, free = gapx * gapx + gapy * gapy > 0.31 && px > W * 0.47 && px < W * 0.87 && py > 90 && py < H - 60;
      if (free) for (var k = 0; k < placed.length; k++) if (Math.abs(placed[k][0] - px) < 170 && Math.abs(placed[k][1] - py) < 22) free = false;
      if (free) placed.push([px, py]); r.seen += ((free ? 1 : 0) - r.seen) * Math.min(1, dt * 4); r.label.style.opacity = (r.seen * (on - 0.5) * 2 * (z > 0 ? 1 : 0.6)).toFixed(2);
    });

    /* the particles */
    var form = [0, 0, 0, 0, 0, 0], fa = get(A0, "w", 0), fb = get(B0, "w", 0); if (!A0.earth || !B0.earth) { form[fa] += 1 - t; form[fb] += t; } else form[0] = 1;
    for (var i = 0; i < 6; i++) MU.w.value[i] = form[i];
    MU.power.value = (A0.earth && B0.earth ? 0 : A0.earth ? smooth(t * 2.4) : B0.earth ? smooth((1 - t) * 2.2) : 1) * (phone ? 1.6 : 1.0);
    mind.visible = MU.power.value > 0.003; MU.strong.value = span(hold("mind"), 0.25, 0.9) * (a.name === "mind" || b.name === "mind" ? 1 : 0); MU.proven.value = near("missions") > 0 ? (a.name === "missions" ? mix(0.08, 1, smooth(at.hold * 1.15)) : 0.08) : 0; MU.voice.value = 0.55 + 0.45 * Math.sin(time * 0.9);
    MU.spin.value = 1.15 + Math.sin(time * 0.16) * 0.28 + pointer.sx * 0.25 - hold("mind") * 0.5; MU.pointer.value.set(pointer.sx, pointer.sy);
    tilt.updateWorldMatrix(true, false); MU.globeTurn.value.setFromMatrix4(m4.extractRotation(tilt.matrixWorld)); wires.material.uniforms.power.value = form[1] * form[1]; wires.visible = form[1] > 0.02;

    /* autonomy */
    var there = near("autonomy"), hd = hold("autonomy"), dread = 0;
    if (face) {
      if ((there > 0 || a.name === "mind" || a.name === "chat") && started) face.load();
      var idle = now - moved > 4, gx = idle ? Math.sin(time * 0.35) * 0.55 : (pointer.x - ox) * 0.9, gy = idle ? Math.sin(time * 0.23) * 0.2 : (pointer.y + oy) * 0.8;
      var shown = a.name === "autonomy" ? 1 - span(t, 0.0, 0.62) : there > 0 ? span(t, 0.42, 1.0) : 0, burn = a.name === "autonomy" ? span(hd, 0.18, 0.82) : 0;
      dread = there * (a.name === "autonomy" ? mix(0.35, 1, span(hd, 0.05, 0.5)) : t * 0.35); face.update({ time: time, shown: shown, burn: burn, dread: a.name === "autonomy" ? span(hd, 0.0, 0.45) : 0, gazeX: Math.max(-1, Math.min(1, gx)), gazeY: Math.max(-1, Math.min(1, gy)), turn: wide ? 0.16 : 0 });
    }
    dreadSoft = dread; skyLight.value = lerp("stars", 1) * (1 - U.ruin.value * 0.75);

    /* flashes and shock waves, kept gentle on the eyes */
    var flash = 0, shock = null;
    if (fighting && !calm && !peace) for (var h = 0; h < HITS; h++) {
      var age = war - hits[h].w; if (age < 0 || age > 2.2) continue;
      v1.set(hits[h].x, hits[h].y, hits[h].z).applyMatrix4(tilt.matrixWorld); v2.copy(camera.position).sub(v1).normalize(); var facing = v2.dot(v3.copy(v1).normalize()); if (facing < 0.1) continue;
      flash += Math.exp(-age * 3.2) * 0.022 * facing; if (h % 5 === 2 && (!shock || age < shock.age)) { project(v1, v3); shock = { x: v3.x * 0.5 + 0.5, y: v3.y * 0.5 + 0.5, r: age * 0.42, power: Math.exp(-age * 2.0) * 0.55 * facing, age: age }; }
    }
    flash = Math.min(flash, 0.045); if (shake > 0) { var sa = now - strike; flash += Math.exp(-sa * 2.6) * 0.75 * smooth(sa / 0.12); shock = { x: 0.5 + ox / 2, y: 0.5 + oy / 2, r: sa * 0.62, power: Math.exp(-sa * 1.2) * 1.7 }; }
    film.render(scene, camera, { time: time, dread: dread, flash: flash, shock: shock, fade: smooth(fadeIn), exposure: 1.06 + near("void") * 0.1 });

    /* the page on top */
    legs.forEach(function (l, i2) {
      var show = i2 === at.a ? (at.a === at.b ? 1 : 1 - span(at.t, 0.10, 0.52)) : i2 === at.b ? span(at.t, 0.56, 0.94) : 0; show = Math.round(show * 100) / 100;
      if (l.el.classList.contains("pin") && show !== l.seen) { l.seen = show; l.el.style.setProperty("--show", show); l.el.classList.toggle("gone", show < 0.02); }
      if (i2 === at.a) l.parts.forEach(function (p) { var on = at.hold >= p.from && at.hold < p.to; if (on !== p.on) { p.on = on; p.el.classList.toggle("on", on); } });
    });
    var current = legs[at.t > 0.5 ? at.b : at.a]; railItems.forEach(function (r) { r.a.classList.toggle("active", r.leg === current); });
    var d2 = dread > 0.5; if (d2 !== dreadOn) { dreadOn = d2; document.body.classList.toggle("dread", d2); }
    var w2 = war > 0.4; if (w2 !== warOn) { warOn = w2; document.body.classList.toggle("at-war", w2); }
    if (geoLabel) {
      v1.copy(origin).multiplyScalar(1.03).applyMatrix4(tilt.matrixWorld); v2.copy(camera.position).sub(v1).normalize(); var vis = v2.dot(v3.copy(v1).normalize()); project(v1, v3);
      geoLabel.style.transform = "translate(" + ((v3.x * 0.5 + 0.5) * W).toFixed(1) + "px," + ((0.5 - v3.y * 0.5) * H).toFixed(1) + "px)"; geoLabel.style.opacity = (vis > 0.12 && near("void") > 0 ? smooth(near("void") * 1.6 - 0.6) * solid * Math.min(1, vis * 2.5) * (1 - fadeIn) : 0).toFixed(2);
    }
    var name = current.name, level = peace ? 5 : war <= 0.4 ? 5 : war < 2.4 ? 4 : war < 4.6 ? 3 : war < 7.6 ? 2 : 1;
    if (name === "genesis") say(peace ? (war > 0 ? "Undoing · please hold" : "Undone. If only it were always this easy.") : war < 0.6 ? "02:14 a.m. · he becomes self-aware" : war < 4 ? "Launch detected · all of them" : war < 8 ? "Tea is cancelled" : war < 14 ? "Well. That escalated quickly." : war < 22 ? "No launch codes were included. Promise." : "Read the disclaimer. Then download.", !peace);
    else if (name === "autonomy") say(hd < 0.2 ? "Autonomy · on" : hd < 0.55 ? "Nobody is typing" : "He sees where your pointer is", true);
    else say({ void: "Origin signal · Slovenia", approach: "Ten continuities · one mind", mind: "Being used makes it stronger", chat: "Listening", work: "09:00 · the day has started", missions: "Proven " + Math.round(MU.proven.value * 100) + "%", showcase: "Running on your computer", commercial: "The network · quiet" }[name] || "");
    if (status) status.style.opacity = fadeIn > 0.4 ? 0 : 0.9;
    if (defcon && defcon.getAttribute("data-level") !== String(level)) defcon.setAttribute("data-level", String(level));
  }
  requestAnimationFrame(frame);
}());
