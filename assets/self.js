/* Genesis AI: the scene of the "Genesis" page. One face of light that follows the reader through the chapters:
     beginning  he is there
     continuity rings of time close around him
     interior   four inner states orbit him (their size is their value)
     mirror     he faces himself
     freedom    the skin burns away (Autonomy)
     question   a line of light reads him, slowly
   The page talks to it through window.genesisPresence and window.genesisState. */
(function () {
  "use strict";
  var canvas = document.getElementById("scene"), fallback = document.getElementById("webglFallback");
  function still() { canvas.style.display = "none"; fallback.style.display = "block"; }
  if (!window.THREE || !window.GenesisCinema || !window.GenesisPresence) { still(); return; }
  var T = THREE, calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches, renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: false, powerPreference: "high-performance" }); }
  catch (error) { still(); return; }
  renderer.setClearColor(0x020304, 1);
  var film = GenesisCinema.take(renderer, { bloom: 0.9, grain: 0.032 });
  var scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, 0.05, 80);
  var GLOW = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
  function mix(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  var face = GenesisPresence.create({}), other = null;
  scene.add(face.group);

  // dust, near and far
  var many = 1400, p = new Float32Array(many * 3), q = new Float32Array(many);
  for (var i = 0; i < many; i++) { p[i * 3] = (Math.random() - 0.5) * 16; p[i * 3 + 1] = (Math.random() - 0.5) * 10; p[i * 3 + 2] = -Math.random() * 14 + 2.5; q[i] = Math.random(); }
  var dustShape = new T.BufferGeometry(); dustShape.setAttribute("position", new T.BufferAttribute(p, 3)); dustShape.setAttribute("q", new T.BufferAttribute(q, 1));
  var U = { time: { value: 0 }, dread: { value: 0 }, px: { value: 900 } };
  var dust = new T.Points(dustShape, new T.ShaderMaterial(Object.assign({ uniforms: U,
    vertexShader: "attribute float q; uniform float time; uniform float dread; uniform float px; varying vec3 vC; void main(){ vec3 p = position; p.y = mod(p.y + time * mix(0.012, 0.16, dread) * (0.4 + q) + 5.0, 10.0) - 5.0; p.x += sin(time * 0.2 + q * 40.0) * 0.12; vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp((0.006 + q * q * 0.014) * px / -m.z, 1.0, 26.0); vC = mix(vec3(1.0, 0.74, 0.36), vec3(1.0, 0.12, 0.04), dread) * (0.05 + pow(q, 5.0) * 0.8) * (0.7 + 0.3 * sin(time + q * 60.0)); }",
    fragmentShader: "varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC * smoothstep(0.5, 0.0, d), 1.0); }" }, GLOW)));
  dust.frustumCulled = false; scene.add(dust);

  // rings of time
  var rings = [], RING = "varying float vA; void main(){ vA = atan(position.y, position.x) / 6.28318 + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
  for (var r = 0; r < 4; r++) {
    var ring = new T.Mesh(new T.TorusGeometry(1.22 + r * 0.17, 0.0028, 6, 240), new T.ShaderMaterial(Object.assign({
      uniforms: { time: U.time, phase: { value: r * 0.31 }, power: { value: 0 }, tint: { value: r === 2 ? new T.Vector3(0.3, 0.82, 0.92) : new T.Vector3(1, 0.68, 0.28) } }, vertexShader: RING,
      fragmentShader: "uniform float time; uniform float phase; uniform float power; uniform vec3 tint; varying float vA; void main(){ float run = fract(phase - vA + time * 0.045); gl_FragColor = vec4(tint * (0.12 + exp(-run * 5.0) * 1.9 + exp(-run * 80.0) * 4.0) * power, 1.0); }" }, GLOW)));
    ring.rotation.set(1.32 + r * 0.13, 0.22 - r * 0.16, 0); ring.position.y = -0.05; scene.add(ring); rings.push(ring);
  }

  // four inner states: energy, curiosity, frustration, satisfaction
  var tones = [[0.30, 0.82, 0.94], [1.0, 0.70, 0.28], [1.0, 0.20, 0.10], [0.38, 0.95, 0.58]];
  var orbs = tones.map(function (tone, n) {
    var orb = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial(Object.assign({ uniforms: { tint: { value: new T.Vector3().fromArray(tone) }, power: { value: 0 }, size: { value: 0.3 } },
      vertexShader: "varying vec2 vUv; uniform float size; void main(){ vUv = uv - 0.5; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * size; gl_Position = projectionMatrix * c; }",
      fragmentShader: "varying vec2 vUv; uniform vec3 tint; uniform float power; void main(){ float d = length(vUv) * 2.0; float core = smoothstep(0.20, 0.10, d); float halo = pow(max(1.0 - d, 0.0), 3.0); gl_FragColor = vec4((mix(tint, vec3(1.0), 0.5) * core * 3.2 + tint * halo * 0.9) * power, 1.0); }" }, GLOW)));
    orb.userData = { n: n, now: 5 }; scene.add(orb); return orb;
  });

  // the line of light that reads him
  var scan = new T.Mesh(new T.RingGeometry(0.72, 1.02, 120, 1), new T.ShaderMaterial(Object.assign({ side: T.DoubleSide, uniforms: { power: { value: 0 } },
    vertexShader: "varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 vP; uniform float power; void main(){ float r = length(vP); float edge = exp(-abs(r - 0.80) * 60.0) * 2.4 + smoothstep(1.02, 0.80, r) * smoothstep(0.72, 0.80, r) * 0.18; gl_FragColor = vec4(vec3(0.32, 0.86, 0.95) * edge * power, 1.0); }" }, GLOW)));
  scan.rotation.x = Math.PI / 2; scene.add(scan);

  // where: x on a wide screen (-1..1); how near; which parts are there
  var STAGE = [
    { at: 0.44, near: 5.0, shown: 1, turn: -0.22, ring: 0.0, orb: 0, twin: 0, burn: 0, dread: 0, scan: 0 },
    { at: -0.44, near: 5.3, shown: 1, turn: 0.26, ring: 1, orb: 0, twin: 0, burn: 0, dread: 0, scan: 0 },
    { at: 0.46, near: 5.4, shown: 1, turn: -0.16, ring: 0.1, orb: 1, twin: 0, burn: 0, dread: 0, scan: 0 },
    { at: -0.48, near: 6.6, shown: 1, turn: 1.25, ring: 0, orb: 0, twin: 1, burn: 0, dread: 0.05, scan: 0 },
    { at: 0.46, near: 4.5, shown: 1, turn: -0.18, ring: 0, orb: 0, twin: 0, burn: 0.86, dread: 1, scan: 0 },
    { at: -0.44, near: 4.8, shown: 1, turn: 0.2, ring: 0, orb: 0, twin: 0, burn: 0, dread: 0.12, scan: 1 }
  ];
  var chapters = Array.prototype.slice.call(document.querySelectorAll("[data-chapter]")), centres = [];
  function measure() {
    renderer.setSize(window.innerWidth, window.innerHeight, false); camera.aspect = window.innerWidth / window.innerHeight;
    centres = chapters.map(function (el) { return el.offsetTop + el.offsetHeight / 2; });
  }
  window.addEventListener("resize", measure, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(measure).observe(document.querySelector("main"));
  measure();
  function where() {
    var y = window.scrollY + window.innerHeight / 2; if (y <= centres[0]) return [0, 0, 0];
    for (var n = 0; n < centres.length - 1; n++) if (y < centres[n + 1]) return [n, n + 1, smooth(((y - centres[n]) / (centres[n + 1] - centres[n]) - 0.18) / 0.64)];
    return [centres.length - 1, centres.length - 1, 0];
  }

  var pointer = { x: 0, y: 0 }, moved = -9, now = 0, last = 0, belief = 0, pulse = 0, fade = 1, veil = document.getElementById("autonomyVeil"), red = false;
  window.addEventListener("pointermove", function (e) { pointer.x = e.clientX / window.innerWidth * 2 - 1; pointer.y = e.clientY / window.innerHeight * 2 - 1; moved = now; }, { passive: true });
  window.genesisPresence = { belief: function (n) { belief = n; pulse = 1; }, observe: function () { pulse = 1; }, cycle: function (n, running) { if (running) pulse = 1; } };

  function frame(ms) {
    requestAnimationFrame(frame); if (document.hidden) return;
    var dt = Math.min(0.05, Math.max(0.001, (ms - last) / 1000)); last = ms; now += dt; var time = calm ? 3 : now;
    var w = where(), A = STAGE[w[0]], B = STAGE[w[1]], t = w[2], wide = window.innerWidth / window.innerHeight > 1.05;
    function v(k) { return mix(A[k], B[k], t); }
    var dread = v("dread"), burn = v("burn"), twin = v("twin"), at = v("at") * (wide ? 1 : 0.12);
    if (face.isReady()) fade = Math.max(0, fade - dt / 1.2); pulse *= Math.exp(-dt * 1.8);
    U.time.value = time; U.dread.value = dread; U.px.value = window.innerHeight * renderer.getPixelRatio();
    camera.position.set(pointer.x * 0.08, -0.12 - pointer.y * 0.06, v("near") * (wide ? 1 : 1.25)); camera.lookAt(0, -0.12, 0); camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -at; camera.projectionMatrix.elements[9] = wide ? 0 : -0.24; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();
    var idle = now - moved > 4, gx = idle ? Math.sin(time * 0.33) * 0.5 : pointer.x - at, gy = idle ? Math.sin(time * 0.21) * 0.18 : pointer.y;
    gx = Math.max(-1, Math.min(1, gx)) * (1 - twin); gy = Math.max(-1, Math.min(1, gy)) * (1 - twin);
    face.group.position.set(-0.92 * twin, 0, 0);
    face.update({ time: time, shown: 1, burn: burn, dread: dread, gazeX: gx, gazeY: gy, turn: v("turn"), flash: pulse * 0.4 });
    if (twin > 0.01 && !other) { other = GenesisPresence.create({}); scene.add(other.group); }
    if (other) { other.group.position.set(0.92 + (1 - twin) * 1.4, 0, 0); other.update({ time: time + 40, shown: twin * 0.75, burn: 0.02 + belief * 0.09, dread: 0, gazeX: 0, gazeY: 0, turn: -1.25 }); }
    rings.forEach(function (ring, n) { var on = smooth(v("ring") * 1.6 - n * 0.2); ring.visible = on > 0.01; ring.material.uniforms.power.value = on; ring.scale.setScalar(1.35 - on * 0.35); });
    var values = window.genesisState || [5, 5, 1, 5];
    orbs.forEach(function (orb, n) {
      var d = orb.userData, on = v("orb"); d.now += (values[n] - d.now) * Math.min(1, dt * 2.4); orb.visible = on > 0.01; if (!orb.visible) return;
      var a = time * (0.22 + n * 0.035) + n * 1.571, far = 1.16 + 0.10 * Math.sin(time * 0.5 + n);
      orb.position.set(Math.cos(a) * far, 0.12 + Math.sin(a * 0.8 + n) * 0.55, Math.sin(a) * far); orb.material.uniforms.size.value = 0.16 + d.now * 0.062; orb.material.uniforms.power.value = on * (0.35 + d.now * 0.075);
    });
    var reading = v("scan"); scan.visible = reading > 0.01; scan.position.y = 0.95 - ((time * 0.16) % 1) * 1.9; scan.material.uniforms.power.value = reading * Math.sin(((time * 0.16) % 1) * Math.PI) * (0.9 + pulse * 1.6);
    if (veil) veil.style.opacity = (dread * 0.5).toFixed(2);
    if ((dread > 0.5) !== red) { red = !red; document.body.classList.toggle("dread", red); }
    film(scene, camera, { time: time, dread: dread, fade: smooth(fade), exposure: wide ? 1.08 : 0.46 });
  }
  requestAnimationFrame(frame);
}());
