// Planet Defense · prova WebGL (1.47.0, DESIGN.md § 6 “Prova WebGL”): bloom della grafica HD-2D su uno strato separato.
// Il Canvas 2D disegna tutto come prima; qui si copia il mondo della battaglia (prima dell’HUD) in un canvas piccolo,
// si estraggono le parti luminose, si sfocano a risoluzione ridotta e il risultato va in un secondo canvas WebGL sopra il gioco,
// fuso con “screen” (CSS mix-blend-mode): schiarisce soltanto. Nessuna regola di gioco passa di qui.
// Senza WebGL (o se il contesto si perde) FORTRESS_BLOOM_CREATE restituisce null o si spegne da sé: resta il disegno di sempre.
window.FORTRESS_BLOOM_CREATE = function (source, overlay) {
  "use strict";
  const CW = 180, CH = 320;            // copia del mondo: metà della risoluzione logica (360 × 640)
  const BW = 90, BH = 160;             // sfocatura: un quarto
  const THRESHOLD = 0.62, KNEE = 0.28, STRENGTH = 0.85;   // soglia di luminosità, morbidezza della soglia, intensità (scelte di Claude)
  if (!overlay || typeof WebGLRenderingContext === "undefined") return null;
  let gl = null;
  try { gl = overlay.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false }); } catch (e) { gl = null; }
  if (!gl || !(gl instanceof WebGLRenderingContext)) return null;
  const cap = document.createElement("canvas"); cap.width = CW; cap.height = CH;
  const cx = cap.getContext("2d");
  if (!cx) return null;
  overlay.width = CW; overlay.height = CH;

  const VS = "attribute vec2 p; varying vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";
  const FS_BRIGHT = "precision mediump float; varying vec2 uv; uniform sampler2D t; uniform float th, kn;" +
    "void main() { vec3 c = texture2D(t, uv).rgb; float l = max(c.r, max(c.g, c.b));" +
    " float k = smoothstep(th - kn, th + kn, l); gl_FragColor = vec4(c * k, 1.0); }";
  // gaussiana a 9 campioni con 5 letture (pesi e scostamenti lineari)
  const FS_BLUR = "precision mediump float; varying vec2 uv; uniform sampler2D t; uniform vec2 d;" +
    "void main() { vec3 c = texture2D(t, uv).rgb * 0.2270270270;" +
    " c += texture2D(t, uv + d * 1.3846153846).rgb * 0.3162162162; c += texture2D(t, uv - d * 1.3846153846).rgb * 0.3162162162;" +
    " c += texture2D(t, uv + d * 3.2307692308).rgb * 0.0702702703; c += texture2D(t, uv - d * 3.2307692308).rgb * 0.0702702703;" +
    " gl_FragColor = vec4(c, 1.0); }";
  const FS_OUT = "precision mediump float; varying vec2 uv; uniform sampler2D t; uniform float s; void main() { gl_FragColor = vec4(texture2D(t, uv).rgb * s, 1.0); }";

  function shader(type, src) {
    const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || "shader");
    return sh;
  }
  function program(fs) {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "program");
    const u = {}; for (const n of ["t", "th", "kn", "d", "s"]) u[n] = gl.getUniformLocation(p, n);
    return { p, u };
  }
  function texture(w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return t;
  }
  function target(w, h) {
    const tex = texture(w, h), fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("framebuffer");
    return { tex, fb, w, h };
  }
  let P, src, A, B;
  try {
    P = { bright: program(FS_BRIGHT), blur: program(FS_BLUR), out: program(FS_OUT) };
    src = texture(0, 0); A = target(BW, BH); B = target(BW, BH);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  } catch (e) { return null; }

  let lost = false, grabbed = false;
  overlay.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });   // si spegne: resta il disegno 2D
  const px = new Uint8Array(4);
  function pass(prog, from, to, setup) {
    gl.useProgram(prog.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null);
    gl.viewport(0, 0, to ? to.w : CW, to ? to.h : CH);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from); gl.uniform1i(prog.u.t, 0);
    if (setup) setup(prog.u);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return {
    get ok() { return !lost; },
    // copia del mondo appena disegnato (prima dell’HUD) nel canvas piccolo
    capture() {
      if (lost) return;
      cx.globalCompositeOperation = "copy"; cx.drawImage(source, 0, 0, CW, CH);
      grabbed = true;
    },
    // effetto: soglia, due sfocature (orizzontale e verticale, due giri) e uscita sullo strato; sync = aspetta la GPU (per misurare)
    render(sync) {
      if (lost || !grabbed) return false;
      grabbed = false;
      gl.bindTexture(gl.TEXTURE_2D, src);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cap);
      pass(P.bright, src, A, (u) => { gl.uniform1f(u.th, THRESHOLD); gl.uniform1f(u.kn, KNEE); });
      for (const k of [1, 2]) {
        pass(P.blur, A.tex, B, (u) => gl.uniform2f(u.d, k / BW, 0));
        pass(P.blur, B.tex, A, (u) => gl.uniform2f(u.d, 0, k / BH));
      }
      pass(P.out, A.tex, null, (u) => gl.uniform1f(u.s, STRENGTH));
      if (sync) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return true;
    },
    drop() { grabbed = false; },
  };
};
