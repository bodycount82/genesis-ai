/* Genesis AI: the camera every 3D page is filmed with.
   Renders a three.js scene in high dynamic range, then adds glow, colour grading, film grain,
   vignette and (optionally) a shock wave that bends the picture.

     var film = GenesisCinema.create(renderer, { bloom: 0.9 });
     film.render(scene, camera, { time: t, dread: 0..1, flash: 0..1, shock: {x, y, r, power} });

   Without WebGL 2 it draws the scene directly, so a page never depends on it. */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T) return;

  var QUAD = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  var LEVELS = 6;

  function pass(fragment, uniforms, extra) {
    return new T.ShaderMaterial(Object.assign({
      vertexShader: QUAD, fragmentShader: fragment, uniforms: uniforms, depthTest: false, depthWrite: false
    }, extra || {}));
  }

  function create(renderer, options) {
    options = options || {};
    var direct = !renderer.capabilities.isWebGL2;
    var small = Math.min(window.innerWidth, window.innerHeight) < 600;
    var camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    var stage = new T.Scene();
    var quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    quad.frustumCulled = false;
    stage.add(quad);
    var main = null, down = [], up = [], width = 0, height = 0;

    if (!direct) {
      renderer.toneMapping = T.NoToneMapping;
      renderer.getContext().getExtension("EXT_color_buffer_float");
    }

    function target(w, h, scene) {
      return new T.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), {
        type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter,
        depthBuffer: !!scene, stencilBuffer: false, samples: scene && !small ? 4 : 0, generateMipmaps: false
      });
    }

    var first = pass([
      "uniform sampler2D src; uniform vec2 texel; varying vec2 vUv;",
      "vec3 tap(vec2 o){ vec3 c = min(texture2D(src, vUv + o * texel).rgb, vec3(24.0)); return c; }",
      "vec4 soft(vec3 c){ float w = 1.0 / (1.0 + max(c.r, max(c.g, c.b))); return vec4(c * w, w); }",
      "void main(){",
      "  vec4 s = soft(tap(vec2(-1.0,-1.0))) + soft(tap(vec2(1.0,-1.0))) + soft(tap(vec2(-1.0,1.0))) + soft(tap(vec2(1.0,1.0))) + soft(tap(vec2(0.0)));",
      "  vec3 c = s.rgb / s.a; float l = max(c.r, max(c.g, c.b));",
      "  c *= smoothstep(0.22, 1.1, l);",
      "  gl_FragColor = vec4(max(c, vec3(0.0)), 1.0);",
      "}"].join("\n"), { src: { value: null }, texel: { value: new T.Vector2() } });

    var shrink = pass([
      "uniform sampler2D src; uniform vec2 texel; varying vec2 vUv;",
      "vec3 t(float x, float y){ return texture2D(src, vUv + vec2(x, y) * texel).rgb; }",
      "void main(){",
      "  vec3 c = t(0.0,0.0) * 0.125;",
      "  c += (t(-2.0,-2.0) + t(2.0,-2.0) + t(-2.0,2.0) + t(2.0,2.0)) * 0.03125;",
      "  c += (t(0.0,-2.0) + t(-2.0,0.0) + t(2.0,0.0) + t(0.0,2.0)) * 0.0625;",
      "  c += (t(-1.0,-1.0) + t(1.0,-1.0) + t(-1.0,1.0) + t(1.0,1.0)) * 0.125;",
      "  gl_FragColor = vec4(c, 1.0);",
      "}"].join("\n"), { src: { value: null }, texel: { value: new T.Vector2() } });

    var grow = pass([
      "uniform sampler2D src; uniform sampler2D base; uniform vec2 texel; uniform float spread; varying vec2 vUv;",
      "vec3 t(float x, float y){ return texture2D(src, vUv + vec2(x, y) * texel).rgb; }",
      "void main(){",
      "  vec3 c = t(0.0,0.0) * 4.0 + (t(-1.0,0.0) + t(1.0,0.0) + t(0.0,-1.0) + t(0.0,1.0)) * 2.0 + t(-1.0,-1.0) + t(1.0,-1.0) + t(-1.0,1.0) + t(1.0,1.0);",
      "  gl_FragColor = vec4(texture2D(base, vUv).rgb + c / 16.0 * spread, 1.0);",
      "}"].join("\n"), { src: { value: null }, base: { value: null }, texel: { value: new T.Vector2() }, spread: { value: 1.0 } });

    var finish = pass([
      "uniform sampler2D src; uniform sampler2D glow; uniform float bloom; uniform float exposure; uniform float time;",
      "uniform float dread; uniform float flash; uniform float aspect; uniform vec4 shock; uniform float grain; uniform float fade;",
      "varying vec2 vUv;", "float sq(float x){ return x * x; }",
      "float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }",
      "vec3 aces(vec3 c){",
      "  c = mat3(0.59719,0.07600,0.02840, 0.35458,0.90834,0.13383, 0.04823,0.01566,0.83777) * (c / 0.6);",
      "  c = (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.4329510) + 0.238081);",
      "  return clamp(mat3(1.60475,-0.10208,-0.00327, -0.53108,1.10813,-0.07276, -0.07367,-0.00605,1.07602) * c, 0.0, 1.0);",
      "}",
      "void main(){",
      "  vec2 uv = vUv; vec2 c = uv - 0.5;",
      "  vec2 q = (uv - shock.xy) * vec2(aspect, 1.0); float d = length(q);",
      "  float band = exp(-sq((d - shock.z) * 9.0)) * shock.w;",
      "  uv -= normalize(q + 1e-5) / vec2(aspect, 1.0) * band * 0.045;",
      "  float split = 0.0009 + dread * 0.0016 + band * 0.012; vec2 off = c * dot(c, c) * 4.0 * split;",
      "  vec3 col = vec3(texture2D(src, uv + off).r, texture2D(src, uv).g, texture2D(src, uv - off).b);",
      "  vec3 halo = texture2D(glow, uv).rgb;",
      "  col += halo * bloom * (1.0 + dread * 0.5) + halo * band * 1.2;",
      "  col += vec3(1.0, 0.72, 0.42) * flash;",
      "  col = aces(col * exposure);",
      "  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));",
      "  vec3 bad = mix(vec3(l), col, 0.72) * vec3(1.10, 0.86, 0.82); col = mix(col, bad, dread * 0.8);",
      "  float v = smoothstep(1.05, 0.25, length(c * vec2(1.0, 0.92)) * (1.1 + dread * 0.32)); col *= mix(0.42, 1.0, v);",
      "  col = mix(col, vec3(0.012, 0.012, 0.016), fade);",
      "  col = mix(col * 12.92, 1.055 * pow(max(col, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, col));",
      "  float n = hash(gl_FragCoord.xy + fract(time) * 517.0) - 0.5; col += n * (grain * (1.0 - l * 0.7) + 0.004);",
      "  gl_FragColor = vec4(col, 1.0);",
      "}"].join("\n"), {
      src: { value: null }, glow: { value: null }, bloom: { value: 1 }, exposure: { value: 1 }, time: { value: 0 }, dread: { value: 0 },
      flash: { value: 0 }, aspect: { value: 1 }, shock: { value: new T.Vector4(0, 0, 0, 0) }, grain: { value: 0.03 }, fade: { value: 0 }
    });

    function drop() {
      [main].concat(down, up).forEach(function (t) { if (t) t.dispose(); });
      main = null; down = []; up = [];
    }
    function size() {
      var buffer = renderer.getDrawingBufferSize(new T.Vector2());
      if (main && buffer.x === width && buffer.y === height) return;
      drop(); width = buffer.x; height = buffer.y;
      main = target(width, height, true);
      var w = width, h = height;
      for (var i = 0; i < LEVELS; i++) {
        w = Math.max(2, w >> 1); h = Math.max(2, h >> 1);
        down.push(target(w, h)); if (i < LEVELS - 1) up.push(target(w, h));
      }
    }
    function draw(material, to) {
      quad.material = material;
      renderer.setRenderTarget(to || null);
      renderer.render(stage, camera);
    }

    function render(scene, view, look) {
      look = look || {};
      if (direct) { renderer.setRenderTarget(null); renderer.render(scene, view); return; }
      size();
      renderer.setRenderTarget(main);
      renderer.render(scene, view);
      first.uniforms.src.value = main.texture; first.uniforms.texel.value.set(1 / width, 1 / height);
      draw(first, down[0]);
      for (var i = 1; i < LEVELS; i++) {
        shrink.uniforms.src.value = down[i - 1].texture; shrink.uniforms.texel.value.set(1 / down[i - 1].width, 1 / down[i - 1].height);
        draw(shrink, down[i]);
      }
      var last = down[LEVELS - 1];
      for (var k = LEVELS - 2; k >= 0; k--) {
        grow.uniforms.src.value = last.texture; grow.uniforms.base.value = down[k].texture;
        grow.uniforms.texel.value.set(1 / last.width, 1 / last.height); grow.uniforms.spread.value = 0.92;
        draw(grow, up[k]); last = up[k];
      }
      var u = finish.uniforms, s = look.shock;
      u.src.value = main.texture; u.glow.value = up[0].texture;
      u.bloom.value = (look.bloom === undefined ? (options.bloom === undefined ? 0.9 : options.bloom) : look.bloom) * 0.16;
      u.exposure.value = look.exposure || options.exposure || 1.08;
      u.time.value = look.time || 0; u.dread.value = look.dread || 0; u.flash.value = look.flash || 0; u.fade.value = look.fade || 0;
      u.aspect.value = width / height; u.grain.value = options.grain === undefined ? 0.035 : options.grain;
      if (s) u.shock.value.set(s.x, s.y, s.r, s.power); else u.shock.value.set(0, 0, 0, 0);
      draw(finish, null);
    }
    return { render: render, dispose: drop };
  }

  /* Drops the resolution step by step when a computer cannot keep up, and never flickers back. */
  function governor(renderer, best) {
    var steps = [best, Math.min(best, 1.25), 1, 0.8, 0.62].filter(function (v, i, a) { return a.indexOf(v) === i && v <= best; });
    var at = 0, slow = 0, seen = 0, last = 0;
    renderer.setPixelRatio(steps[0]);
    return function (now) {
      var dt = now - last; last = now;
      if (document.hidden || dt > 400 || dt <= 0) { slow = 0; seen = 0; return; }
      seen++; if (dt > 27) slow++;
      if (seen >= 70) {
        if (slow > 42 && at < steps.length - 1) { at++; renderer.setPixelRatio(steps[at]); }
        seen = 0; slow = 0;
      }
    };
  }

  /* For a page that only wants the look: returns draw(scene, camera, look). */
  function take(renderer, options) {
    var film = create(renderer, options), govern = governor(renderer, Math.min(window.devicePixelRatio || 1, 1.75));
    return function (scene, camera, look) { govern(performance.now()); film.render(scene, camera, look); };
  }

  window.GenesisCinema = { create: create, governor: governor, take: take };
}());
