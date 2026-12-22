/* Genesis AI: the face, and what is under it.
   A bust drawn in thin lines of light. As `burn` rises the skin burns away in glowing edges and
   leaves a machine skull whose eyes follow the visitor.

     var face = GenesisPresence.create({ onReady: fn });
     scene.add(face.group);
     face.update({ time, burn: 0..1, shown: 0..1, dread: 0..1, gazeX: -1..1, gazeY: -1..1 }); */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T) return;
  var here = (document.currentScript && document.currentScript.src || "assets/presence.js").replace(/[^\/]*$/, "");

  function unpack(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + " " + r.status);
      return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    }).then(function (buffer) {
      // half a mesh is stored; the other half is its mirror image
      var head = new Uint32Array(buffer, 0, 2), n = head[0], t = head[1], at = 8;
      var p = new Int16Array(buffer, at, n * 4); at += n * 8;
      var q = new Int8Array(buffer, at, n * 4); at += n * 4;
      var a = new Uint8Array(buffer, at, n); at += n; at += (4 - at % 4) % 4;
      var ix = new Uint16Array(buffer, at, t * 3);
      var pos = new Float32Array(n * 6), nor = new Int8Array(n * 8), ao = new Uint8Array(n * 2), index = new Uint32Array(t * 6);
      for (var i = 0; i < n; i++) {
        var j = i + n;
        pos[i * 3] = p[i * 4] / 12000; pos[j * 3] = -pos[i * 3];
        pos[i * 3 + 1] = pos[j * 3 + 1] = p[i * 4 + 1] / 12000; pos[i * 3 + 2] = pos[j * 3 + 2] = p[i * 4 + 2] / 12000;
        nor[i * 4] = q[i * 4]; nor[j * 4] = -q[i * 4];
        nor[i * 4 + 1] = nor[j * 4 + 1] = q[i * 4 + 1]; nor[i * 4 + 2] = nor[j * 4 + 2] = q[i * 4 + 2];
        ao[i] = ao[j] = a[i];
      }
      for (var k = 0; k < t; k++) {
        index[k * 3] = ix[k * 3]; index[k * 3 + 1] = ix[k * 3 + 1]; index[k * 3 + 2] = ix[k * 3 + 2];
        var m = (t + k) * 3; index[m] = ix[k * 3] + n; index[m + 1] = ix[k * 3 + 2] + n; index[m + 2] = ix[k * 3 + 1] + n;
      }
      var g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(pos, 3));
      g.setAttribute("normal", new T.BufferAttribute(nor, 4, true));
      g.setAttribute("ao", new T.BufferAttribute(ao, 1, true));
      g.setIndex(new T.BufferAttribute(index, 1));
      g.boundingSphere = new T.Sphere(new T.Vector3(0, -0.5, 0), 2.6);
      return g;
    });
  }

  var NOISE = [
    "float sq(float x){ return x * x; }",
    "float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }",
    "float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),",
    "             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }",
    "float fbm(vec3 p){ return vn(p) * 0.52 + vn(p * 2.1 + 7.3) * 0.27 + vn(p * 4.3 + 3.1) * 0.14 + vn(p * 9.1) * 0.07; }",
    "float skinOrder(vec3 p){ return fbm(p * vec3(2.6, 2.2, 2.6) + 4.0) * 0.62 + 0.38 * smoothstep(-0.95, 0.95, -p.x * 0.9 + p.y * 0.25 + 0.1) + smoothstep(-0.75, -1.7, p.y) * 0.28; }"
  ].join("\n");
  var VERT = [
    "attribute float ao; varying vec3 vP; varying vec3 vN; varying vec3 vW; varying float vAo;",
    "void main(){ vP = position; vAo = ao; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }"
  ].join("\n");

  function create(options) {
    options = options || {};
    var group = new T.Group(); group.visible = false;
    var shared = {
      uTime: { value: 0 }, uBurn: { value: 0 }, uShown: { value: 0 }, uDread: { value: 0 }, uFlash: { value: 0 }
    };

    var skin = new T.ShaderMaterial({
      uniforms: shared, vertexShader: VERT, side: T.DoubleSide,
      fragmentShader: [
        "uniform float uTime; uniform float uBurn; uniform float uShown; uniform float uDread;",
        "varying vec3 vP; varying vec3 vN; varying vec3 vW; varying float vAo;", NOISE,
        "void main(){",
        "  float order = skinOrder(vP), cut = uBurn * 1.22 - 0.08; if (order < cut) discard;",
        "  float arrive = fbm(vP * 3.0 + 20.0) * 0.6 + (vP.y + 2.2) * 0.12; if (arrive > uShown * 1.25) discard;",
        "  float near = order - cut;",
        "  vec3 V = normalize(cameraPosition - vW); vec3 N = normalize(vN);",
        "  if (!gl_FrontFacing) { float e = exp(-near * 26.0) * step(0.001, uBurn); gl_FragColor = vec4(vec3(0.010, 0.007, 0.006) + vec3(1.0, 0.22, 0.04) * e * 0.8, 1.0); return; }",
        "  vec3 gold = mix(vec3(1.0, 0.70, 0.30), vec3(1.0, 0.16, 0.06), uDread); vec3 cool = mix(vec3(0.34, 0.80, 0.90), vec3(0.55, 0.06, 0.03), uDread);",
        "  float key = max(dot(N, normalize(vec3(-0.75, 0.55, 0.62))), 0.0); float side = max(dot(N, normalize(vec3(0.95, 0.15, -0.12))), 0.0);",
        "  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.2);",
        "  float lit = (key * 0.85 + side * 0.55) * (0.25 + 0.75 * vAo);",
        "  vec3 col = vec3(0.012, 0.012, 0.015) + gold * lit * 0.075 * vAo + cool * rim * 0.20;",
        "  float s = vP.y * 30.0 + vP.z * 5.0; float w = fwidth(s); float line = 1.0 - smoothstep(0.0, 1.5, abs(fract(s - 0.5) - 0.5) / max(w, 1e-4));",
        "  line *= smoothstep(0.9, 0.35, w); float major = step(4.5, mod(floor(s + 0.5), 5.0) + 1.0);",
        "  float scan = exp(-sq((vP.y - (1.4 - mod(uTime * 0.32, 4.2))) * 5.0));",
        "  col += gold * line * (0.05 + lit * 0.85 + rim * 0.30) * (0.8 + major * 0.8 + scan * 1.6);",
        "  vec2 g = vec2(atan(vP.x, vP.z + 0.1) * 34.0, vP.y * 30.0); vec2 gi = floor(g); float star = step(0.965, h31(vec3(gi, 3.0))); float tw = 0.5 + 0.5 * sin(uTime * 2.0 + h31(vec3(gi, 9.0)) * 40.0);",
        "  col += gold * star * tw * smoothstep(0.42, 0.0, length(fract(g) - 0.5)) * (0.2 + lit) * 1.8;",
        "  col += cool * scan * rim * 0.6;",
        "  float hot = exp(-near * 34.0) * smoothstep(0.0, 0.03, uBurn); float coal = exp(-near * 9.0) * smoothstep(0.0, 0.03, uBurn);",
        "  col *= 1.0 - coal * 0.85; col += vec3(1.0, 0.34, 0.07) * hot * 2.4 + vec3(1.0, 0.7, 0.36) * exp(-near * 150.0) * step(0.001, uBurn) * 3.6;",
        "  float front = exp(-abs(arrive - uShown * 1.25) * 40.0) * step(uShown, 0.99); col += gold * front * 1.6;",
        "  gl_FragColor = vec4(col, 1.0);",
        "}"].join("\n")
    });

    var steel = new T.ShaderMaterial({
      uniforms: shared, vertexShader: VERT,
      fragmentShader: [
        "uniform float uTime; uniform float uBurn; uniform float uShown; uniform float uDread; uniform float uFlash;",
        "varying vec3 vP; varying vec3 vN; varying vec3 vW; varying float vAo;", NOISE,
        "vec3 room(vec3 r){",
        "  vec3 c = mix(vec3(0.004, 0.004, 0.006), vec3(0.030, 0.034, 0.042), smoothstep(-0.2, 0.9, r.y));",
        "  c += vec3(0.95, 0.94, 1.0) * smoothstep(0.80, 0.97, dot(r, normalize(vec3(-0.55, 0.80, 0.30)))) * 1.5;",
        "  c += vec3(0.75, 0.82, 1.0) * smoothstep(0.10, 0.02, abs(r.y - 0.30 + r.x * 0.12)) * smoothstep(-0.35, 0.6, -r.x) * 0.55;",
        "  c += vec3(1.0, 0.10, 0.03) * smoothstep(0.05, 0.95, dot(r, normalize(vec3(0.75, -0.50, 0.42)))) * 0.55;",
        "  c += vec3(1.0, 0.18, 0.05) * smoothstep(0.90, 0.99, dot(r, normalize(vec3(0.95, 0.10, -0.25)))) * 2.0;",
        "  return c; }",
        "void main(){",
        "  if (uShown < 0.985 || skinOrder(vP) > uBurn * 1.22 + 0.0) discard;",
        "  vec3 V = normalize(cameraPosition - vW); vec3 N = normalize(vN);",
        "  float scratch = vn(vP * vec3(46.0, 9.0, 46.0)) - 0.5; float wear = fbm(vP * 5.0);",
        "  N = normalize(N + vec3(scratch * 0.05, (wear - 0.5) * 0.10, scratch * 0.03));",
        "  float seam = max(1.0 - smoothstep(0.0, 0.010, abs(vP.z + 0.10 + 0.12 * vP.y)), (1.0 - smoothstep(0.0, 0.009, abs(abs(vP.x) - 0.235 - 0.10 * (vP.y - 0.4)))) * step(-0.1, vP.z)) * smoothstep(0.26, 0.30, vP.y);",
        "  vec3 R = reflect(-V, N); float f = pow(1.0 - max(dot(N, V), 0.0), 5.0);",
        "  float ao = vAo * vAo; vec3 tint = mix(vec3(0.62, 0.63, 0.66), vec3(0.50, 0.40, 0.34), smoothstep(0.52, 0.75, wear));",
        "  vec3 col = room(R) * (tint + f * 0.5) * (0.10 + 0.90 * ao);",
        "  col *= 1.0 - seam * 0.92;",
        "  col += tint * (max(dot(N, normalize(vec3(-0.6, 0.6, 0.6))), 0.0) * 0.045 + max(dot(N, normalize(vec3(0.8, -0.3, 0.3))), 0.0) * vec3(0.10, 0.012, 0.006)) * ao;",
        "  float eyes = exp(-length(vec3(abs(vP.x) - 0.245, (vP.y - 0.03) * 1.2, vP.z - 0.52)) * 8.5); col += vec3(1.0, 0.06, 0.02) * eyes * 1.0 * uBurn;",
        "  col *= smoothstep(-2.1, -1.2, vP.y) * 0.85 + 0.15; col += col * uFlash * 3.0;",
        "  gl_FragColor = vec4(col, 1.0);",
        "}"].join("\n")
    });

    // An eye: warm and calm behind the skin, red once the skin is gone.
    function eye(x) {
      var holder = new T.Group(); holder.position.set(x, 0.035, 0.59);
      var ball = new T.Mesh(new T.SphereGeometry(0.108, 40, 28), new T.ShaderMaterial({
        uniforms: { uTime: shared.uTime, uDread: shared.uDread, uBurn: shared.uBurn, uShown: shared.uShown },
        vertexShader: "varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: [
          "float sq(float x){ return x * x; }", "uniform float uTime; uniform float uDread; uniform float uBurn; uniform float uShown; varying vec3 vP; varying vec3 vN; varying vec3 vW;",
          "void main(){ if (uShown < 0.9) discard; float r = length(vP.xy) / 0.108; float front = step(0.0, vP.z); vec3 V = normalize(cameraPosition - vW);",
          "  vec3 calm = vec3(0.95, 0.66, 0.26), red = vec3(1.0, 0.045, 0.015); vec3 c = mix(calm, red, uDread);",
          "  float a = atan(vP.y, vP.x); float ring = smoothstep(0.62, 0.54, r) * smoothstep(0.20, 0.30, r); float rays = 0.65 + 0.35 * sin(a * 24.0 + sin(a * 7.0) * 2.0);",
          "  float core = smoothstep(0.24, 0.04, r); float edge = exp(-sq((r - 0.60) * 16.0));",
          "  vec3 col = vec3(0.010) + c * front * (ring * rays * mix(0.55, 1.5, uDread) + edge * mix(0.5, 1.3, uDread) + core * mix(0.35, 11.0, uDread * uDread));",
          "  col += vec3(0.7) * pow(max(dot(reflect(-V, normalize(vN)), normalize(vec3(-0.5, 0.7, 0.6))), 0.0), 60.0) * 0.8;",
          "  gl_FragColor = vec4(col, 1.0); }"].join("\n")
      }));
      var glow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
        uniforms: { uPower: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv - 0.5; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.12, 1.0); c.xy += position.xy * vec2(2.6, 0.9); gl_Position = projectionMatrix * c; }",
        fragmentShader: "uniform float uPower; varying vec2 vUv; void main(){ float d = length(vUv * vec2(2.6, 0.9)); float streak = exp(-abs(vUv.y) * 95.0) * exp(-abs(vUv.x) * 7.0); float ball = exp(-d * 15.0); gl_FragColor = vec4(vec3(1.0, 0.07, 0.02) * (ball * 1.3 + streak * 0.55) * uPower, 1.0); }"
      }));
      glow.renderOrder = 9;
      holder.add(ball); holder.add(glow); group.add(holder);
      return { holder: holder, ball: ball, glow: glow };
    }
    var eyes = [eye(-0.255), eye(0.255)];

    // sparks that leave the burning edge
    var N = 900, seeds = new Float32Array(N * 4), base = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      var a = Math.random() * Math.PI * 2, y = Math.random();
      base[i * 3] = Math.cos(a) * (0.35 + Math.random() * 0.4); base[i * 3 + 1] = -1.3 + y * 2.4; base[i * 3 + 2] = Math.sin(a) * 0.6 + 0.1;
      for (var k = 0; k < 4; k++) seeds[i * 4 + k] = Math.random();
    }
    var sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(base, 3)); sg.setAttribute("seed", new T.BufferAttribute(seeds, 4));
    var sparks = new T.Points(sg, new T.ShaderMaterial({
      uniforms: { uTime: shared.uTime, uPower: { value: 0 }, uScale: { value: 900 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: [
        "attribute vec4 seed; uniform float uTime; uniform float uPower; uniform float uScale; varying float vA; varying float vHeat;",
        "void main(){ float life = fract(uTime * (0.10 + seed.x * 0.16) + seed.y); vec3 p = position; float t = life * 2.2;",
        "  p += vec3(sin(seed.z * 40.0 + t * 2.2) * 0.18 - t * 0.12, t * (0.55 + seed.w * 0.7), cos(seed.x * 50.0 + t * 1.7) * 0.22) * (0.4 + t * 0.6);",
        "  vA = smoothstep(0.0, 0.08, life) * (1.0 - life) * step(seed.z, uPower); vHeat = 1.0 - life;",
        "  vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = (0.006 + seed.w * 0.012) * uScale / -m.z; }"].join("\n"),
      fragmentShader: "varying float vA; varying float vHeat; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(mix(vec3(0.9, 0.08, 0.02), vec3(1.0, 0.62, 0.22), vHeat) * vA * 2.6 * smoothstep(0.5, 0.0, d), 1.0); }"
    }));
    sparks.frustumCulled = false;
    group.add(sparks);

    var state = { ready: false, gx: 0, gy: 0 };
    var loading = null;
    function load() {
      if (loading) return loading;
      loading = Promise.all([unpack(here + "3d/head.bin"), unpack(here + "3d/skull.bin")]).then(function (g) {
        group.add(new T.Mesh(g[0], skin)); group.add(new T.Mesh(g[1], steel));
        state.ready = true; if (options.onReady) options.onReady();
      }).catch(function (error) { if (window.console) console.warn("Genesis face not loaded:", error.message); });
      return loading;
    }
    if (!options.lazy) load();

    function update(s) {
      var shown = state.ready ? s.shown : 0;
      group.visible = shown > 0.002;
      if (!group.visible) return;
      shared.uTime.value = s.time; shared.uBurn.value = s.burn; shared.uShown.value = shown; shared.uDread.value = s.dread; shared.uFlash.value = s.flash || 0;
      state.gx += ((s.gazeX || 0) - state.gx) * 0.07; state.gy += ((s.gazeY || 0) - state.gy) * 0.07;
      group.rotation.y = (s.turn || 0) + state.gx * 0.30; group.rotation.x = state.gy * 0.13; group.rotation.z = Math.sin(s.time * 0.31) * 0.012;
      var pulse = 0.86 + 0.14 * Math.sin(s.time * 2.1) * Math.sin(s.time * 0.7);
      eyes.forEach(function (e) {
        e.ball.rotation.set(state.gy * 0.34, state.gx * 0.44, 0);
        e.glow.material.uniforms.uPower.value = Math.pow(s.dread, 2.0) * pulse * Math.min(1, shown * 1.2) * 0.9;
      });
      sparks.material.uniforms.uPower.value = s.burn > 0.01 ? Math.min(1, s.burn * 3) * (1 - 0.55 * s.burn) * shown : 0;
      sparks.material.uniforms.uScale.value = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2) * 1.1;
    }
    return { group: group, update: update, load: load, isReady: function () { return state.ready; } };
  }
  window.GenesisPresence = { create: create };
}());
