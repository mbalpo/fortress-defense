// Planet Defense · composizione WebGL della grafica HD-2D (1.56.0, DESIGN.md § 6 “Composizione WebGL”; prima, dalla 1.47.0, prova del bloom
// su uno strato fuso dal browser). Il Canvas 2D disegna tutto come prima, mondo e HUD; qui si copia il mondo della battaglia (prima dell’HUD)
// in un canvas piccolo, si estraggono le parti luminose e si sfocano a risoluzione ridotta; poi l’immagine intera del Canvas va in una texture
// e WebGL compone le due cose (“screen”: schiarisce soltanto) nel canvas visibile, a piena risoluzione. Niente fusione CSS e niente attese
// della GPU: le misure sono tempi della CPU e gli fps. Nessuna regola di gioco passa di qui.
// Senza WebGL (o se il contesto si perde) FORTRESS_BLOOM_CREATE restituisce null o si spegne da sé: si vede il Canvas, come sempre.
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
  overlay.width = source.width || CW; overlay.height = source.height || CH;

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
  // composizione: immagine intera del Canvas (t) e bloom (b) fusi con “screen”, come faceva il browser con lo strato sopra (1.47.0);
  // dalla 1.58.0 con le distorsioni dello spazio (w: centro, raggio, forza in pixel del gioco; ws: torsione): attorno a ogni centro l’immagine si legge
  // più lontano e ruotata (lo spazio si torce e viene risucchiato), con i tre colori leggermente sfasati come una lente; a pixel del gioco:
  // lo spostamento si calcola al centro di ogni pixel del gioco e si arrotonda a pixel interi, così la deformazione resta a scalini come il resto;
  // dalla 1.61.0 (Marco: “l’effetto pixel anche nella deformazione”) dove lo spazio si deforma ogni pixel del gioco prende un solo colore, letto al suo
  // centro: niente dettagli più fini della pixel art (mezzi pixel, bordi lisci) dal Canvas a piena risoluzione; fuori dalla deformazione e nelle zone protette l’immagine resta com’è;
  // l’HUD (in alto fino a 56–76 px, in basso da 572–584 px: etichette delle torrette e cupola) non si deforma
  // campi a fascia (1.58.0, Disruption Drone; bd: y del centro, mezza altezza, forza 0–1, tempo): dentro la fascia l’immagine ondeggia di lato
  // e si ingrandisce un poco verso il centro, come vista attraverso il campo
  // calore (1.58.5, Campo laser; hz: y, mezza altezza, forza, tempo): lungo una riga orizzontale l’immagine tremola, irregolare, come sopra una cosa rovente: fino a 2 pixel sulla riga, sfuma fino a niente a mezza altezza
  // fasce e calore si fermano ai lati (22–30 px dal bordo), dove stanno i droni del campo (1.58.5)
  // calore lungo un segmento (1.58.9, raggi di Laser e Beam; sg: x1, y1, x2, y2; sq: mezza larghezza, forza, tempo): come il calore della riga, ma in
  // qualunque direzione: l’immagine tremola di traverso al raggio, forte sul raggio e niente a mezza larghezza
  // zone protette (1.59.0, Marco: le distorsioni non devono deformare scritte e droni dell’Hive): maschera a celle di 2 × 2 pixel del gioco (k, kz = 1 se
  // ce n’è almeno una), riempita a ogni fotogramma con rettangoli e cerchi (keepRect, keepCircle); dove lo spostamento o la separazione dei colori
  // non sono nulli, se il pixel è nella maschera, o se pesca (anche con un solo colore) da un pixel nella maschera, resta com’è: dentro non si sposta
  // nulla e fuori nessuno spalma le lettere sullo sfondo. Senza zone (kz = 0) il calcolo è quello di prima
  const NW = 12, NB = 4, NS = 8, MW = 180, MH = 320;
  const FS_OUT = "precision highp float; varying vec2 uv; uniform sampler2D t; uniform sampler2D b; uniform sampler2D k; uniform float s, kz; uniform vec2 L;" +
    " uniform vec4 w[" + NW + "]; uniform vec2 ws[" + NW + "]; uniform vec4 bd[" + NB + "]; uniform vec4 hz[" + NB + "]; uniform vec4 gp[" + NB + "]; uniform vec4 sg[" + NS + "]; uniform vec4 sq[" + NS + "];" +
    " float K(vec2 p) { return texture2D(k, vec2(p.x / L.x, 1.0 - p.y / L.y)).r; }" +
    " void main() { vec2 p0 = vec2(uv.x, 1.0 - uv.y) * L, c0 = floor(p0) + 0.5, p = c0; float e = 0.0;" +
    "   for (int i = 0; i < " + NW + "; i++) { vec4 c = w[i]; if (c.w <= 0.0) continue; vec2 d = p - c.xy; float f = c.w * exp(-2.0 * dot(d, d) / (c.z * c.z));" +
    "     float an = ws[i].x * f, cs = cos(an), sn = sin(an); p = c.xy + vec2(cs * d.x - sn * d.y, sn * d.x + cs * d.y) * (1.0 + ws[i].y * f); e += f; }" +
    "   float ex = smoothstep(22.0, 30.0, c0.x) * smoothstep(22.0, 30.0, L.x - c0.x);" +
    "   for (int i = 0; i < " + NB + "; i++) { vec4 c = bd[i]; if (c.z <= 0.0) continue; float dy = c0.y - c.x, f = c.z * (1.0 - smoothstep(c.y - 5.0, c.y - 1.5, abs(dy))) * ex;" +
    "     p.x += f * 2.5 * sin(c0.y * 0.55 - c.w * 7.0) + f * 1.5 * sin(c0.x * 0.08 + c.w * 3.0); p.y -= dy * 0.18 * f; e += 0.6 * f; }" +
    "   for (int i = 0; i < " + NB + "; i++) { vec4 c = hz[i]; if (c.z <= 0.0) continue; float dy = c0.y - c.x, f = c.z * pow(1.0 - clamp(abs(dy) / c.y, 0.0, 1.0), 1.5) * ex;" +
    "     p.y += f * 1.7 * (0.8 * sin(c0.x * 0.53 - c.w * 23.0) * sin(c0.x * 0.11 + c.w * 5.0) + 0.7 * sin(c0.x * 0.19 + c.w * 11.0) * sin(c0.x * 0.041 - c.w * 3.0)); p.x += f * 0.8 * sin(c0.y * 1.3 + c0.x * 0.05 + c.w * 17.0); e += 0.2 * f; }" +
    // stretta (1.58.8, Campo attrattivo): l’immagine si comprime verso la riga centrale e onde corrono dai margini al centro
    "   for (int i = 0; i < " + NB + "; i++) { vec4 c = gp[i]; if (c.z <= 0.0) continue; float dy = c0.y - c.x, ad = abs(dy), f = c.z * (1.0 - smoothstep(c.y - 5.0, c.y - 1.5, ad)) * ex;" +
    "     p.y += dy * 0.4 * f + sign(dy) * f * 2.2 * sin(ad * 0.45 + c.w * 9.0); e += 0.5 * f; }" +
    "   for (int i = 0; i < " + NS + "; i++) { vec4 a = sg[i], q = sq[i]; if (q.y <= 0.0) continue; vec2 ab = a.zw - a.xy; float L2 = max(dot(ab, ab), 1.0), ln = sqrt(L2);" +
    "     float u = clamp(dot(c0 - a.xy, ab) / L2, 0.0, 1.0), d = length(c0 - a.xy - ab * u); if (d >= q.x) continue; float f = q.y * pow(1.0 - d / q.x, 1.5), sl = u * ln;" +
    "     vec2 nn = vec2(-ab.y, ab.x) / ln; p += nn * f * 1.7 * (0.8 * sin(sl * 0.53 - q.z * 23.0) * sin(sl * 0.11 + q.z * 5.0) + 0.7 * sin(sl * 0.19 + q.z * 11.0) * sin(sl * 0.041 - q.z * 3.0));" +
    "     p += ab / ln * f * 0.8 * sin(d * 1.3 + sl * 0.05 + q.z * 17.0); e += 0.2 * f; }" +
    "   float m = smoothstep(56.0, 76.0, c0.y) * (1.0 - smoothstep(572.0, 584.0, c0.y)); e *= m;" +
    "   vec2 sh = floor((p - c0) * m + 0.5), ch = floor((p - c0) * 0.1 * min(e, 1.0) + 0.5);" +
    "   bool px = e > 0.03 || sh.x != 0.0 || sh.y != 0.0 || ch.x != 0.0 || ch.y != 0.0;" +
    "   if (kz > 0.5 && px) { vec2 s1 = c0 + sh;" +
    "     if (K(c0) + K(s1) + K(s1 + ch) + K(s1 - ch) > 0.5) { sh = vec2(0.0); ch = vec2(0.0); px = false; } }" +
    "   vec2 P = (px ? c0 : p0) + sh, q = vec2(P.x / L.x, 1.0 - P.y / L.y), o = vec2(ch.x / L.x, -ch.y / L.y);" +
    "   vec3 a = vec3(texture2D(t, q + o).r, texture2D(t, q).g, texture2D(t, q - o).b), g = texture2D(b, q).rgb * s;" +
    "   gl_FragColor = vec4(1.0 - (1.0 - a) * (1.0 - g), 1.0); }";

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
    const u = {}; for (const n of ["t", "b", "k", "kz", "th", "kn", "d", "s", "L", "w[0]", "ws[0]", "bd[0]", "hz[0]", "gp[0]", "sg[0]", "sq[0]"]) u[n] = gl.getUniformLocation(p, n);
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
  let P, src, scene, A, B, mtex;
  const mask = new Uint8Array(MW * MH);
  try {
    P = { bright: program(FS_BRIGHT), blur: program(FS_BLUR), out: program(FS_OUT) };
    src = texture(0, 0); scene = texture(0, 0); A = target(BW, BH); B = target(BW, BH);
    mtex = texture(0, 0); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, MW, MH, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, mask);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  } catch (e) { return null; }

  let lost = false, grabbed = false, keptN = 0;
  const KEEP = [];   // zone protette del fotogramma: [x0, y0, x1, y1] o [x, y, r] (pixel del gioco)
  // maschera del fotogramma: celle di 2 px coperte da un rettangolo o il cui centro sta entro r + 1,42 dal centro di un cerchio (così ogni pixel del cerchio è dentro)
  function fillMask() {
    mask.fill(0);
    const cell = (i0, j0, i1, j1, f) => { i0 = Math.max(0, i0); j0 = Math.max(0, j0); i1 = Math.min(MW - 1, i1); j1 = Math.min(MH - 1, j1);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (!f || f(i, j)) mask[j * MW + i] = 255; };
    for (const z of KEEP) {
      if (z.length === 4) cell(Math.floor(z[0] / 2), Math.floor(z[1] / 2), Math.ceil(z[2] / 2) - 1, Math.ceil(z[3] / 2) - 1);
      else { const R = z[2] + 1.42, R2 = R * R;
        cell(Math.floor((z[0] - R) / 2), Math.floor((z[1] - R) / 2), Math.floor((z[0] + R) / 2), Math.floor((z[1] + R) / 2), (i, j) => (2 * i + 1 - z[0]) ** 2 + (2 * j + 1 - z[1]) ** 2 <= R2); }
    }
  }
  const WARP = [], wbuf = new Float32Array(NW * 4), wsb = new Float32Array(NW * 2), BAND = [], bbuf = new Float32Array(NB * 4), HAZE = [], hbuf = new Float32Array(NB * 4), GRIP = [], gbuf = new Float32Array(NB * 4), SEG = [], sgb = new Float32Array(NS * 4), sqb = new Float32Array(NS * 4);
  overlay.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });   // si spegne: resta il disegno 2D
  function pass(prog, from, to, setup) {
    gl.useProgram(prog.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null);
    gl.viewport(0, 0, to ? to.w : overlay.width, to ? to.h : overlay.height);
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
    // bloom (soglia, due sfocature orizzontale e verticale, due giri) e composizione con l’immagine intera del Canvas (mondo e HUD),
    // a piena risoluzione nel canvas visibile; nessuna attesa della GPU
    // distorsione dello spazio per questo fotogramma (1.58.0): centro e raggio in pixel del gioco, forza (0–1 circa), torsione in radianti;
    // al massimo NW, le più forti
    // pull (1.58.1): quanto si legge più lontano dal centro; positivo = risucchio (l’immagine si stringe verso il centro), negativo = espulsione (si gonfia)
    warp(x, y, r, k, sw, pull = 0.3) { if (!lost && k > 0.01 && r > 0) WARP.push([x, y, r, k, sw, pull]); },
    band(y, hh, k, t) { if (!lost && k > 0.01 && hh > 0 && BAND.length < NB) BAND.push([y, hh, k, t]); },
    haze(y, hh, k, t) { if (!lost && k > 0.01 && hh > 0 && HAZE.length < NB) HAZE.push([y, hh, k, t]); },
    grip(y, hh, k, t) { if (!lost && k > 0.01 && hh > 0 && GRIP.length < NB) GRIP.push([y, hh, k, t]); },
    seg(x1, y1, x2, y2, hh, k, t) { if (!lost && k > 0.01 && hh > 0) SEG.push([x1, y1, x2, y2, hh, k, t]); },
    warps() { return WARP.length + BAND.length + HAZE.length + GRIP.length + SEG.length; },
    // zone protette (1.59.0) in pixel del gioco, già con il margine: rettangolo (x, y, larghezza, altezza) e cerchio (centro, raggio)
    keepRect(x, y, w, h) { if (!lost && w > 0 && h > 0 && KEEP.length < 400) KEEP.push([x, y, x + w, y + h]); },
    keepCircle(x, y, r) { if (!lost && r > 0 && KEEP.length < 400) KEEP.push([x, y, r]); },
    keeps() { return KEEP.length; },
    kept() { return keptN; },                        // zone usate nell’ultimo render (0: nessuna distorsione o nessuna zona; per i test)
    keepMask() { return mask; },
    // bloom (soglia, due sfocature orizzontale e verticale, due giri) e composizione con l’immagine intera del Canvas (mondo e HUD) e le distorsioni,
    // a piena risoluzione nel canvas visibile; nessuna attesa della GPU. bloom = false: solo le distorsioni (bloom spento nelle opzioni)
    render(bloom = true) {
      if (lost || (bloom && !grabbed) || (!bloom && !WARP.length && !BAND.length && !HAZE.length && !GRIP.length && !SEG.length)) { grabbed = false; WARP.length = 0; BAND.length = 0; HAZE.length = 0; GRIP.length = 0; SEG.length = 0; KEEP.length = 0; keptN = 0; return false; }
      const kz = KEEP.length > 0 && WARP.length + BAND.length + HAZE.length + GRIP.length + SEG.length > 0;   // la maschera serve solo con qualche distorsione
      grabbed = false;
      if (overlay.width !== source.width || overlay.height !== source.height) { overlay.width = source.width; overlay.height = source.height; }
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      if (bloom) {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cap);
        pass(P.bright, src, A, (u) => { gl.uniform1f(u.th, THRESHOLD); gl.uniform1f(u.kn, KNEE); });
        for (const k of [1, 2]) {
          pass(P.blur, A.tex, B, (u) => gl.uniform2f(u.d, k / BW, 0));
          pass(P.blur, B.tex, A, (u) => gl.uniform2f(u.d, 0, k / BH));
        }
      }
      WARP.sort((a, b) => b[3] - a[3]); wbuf.fill(0); wsb.fill(0);
      for (let i = 0; i < Math.min(NW, WARP.length); i++) { wbuf.set(WARP[i].slice(0, 4), i * 4); wsb[i * 2] = WARP[i][4]; wsb[i * 2 + 1] = WARP[i][5]; }
      WARP.length = 0; bbuf.fill(0); BAND.forEach((b, i) => bbuf.set(b, i * 4)); BAND.length = 0;
      hbuf.fill(0); HAZE.forEach((b, i) => hbuf.set(b, i * 4)); HAZE.length = 0; gbuf.fill(0); GRIP.forEach((b, i) => gbuf.set(b, i * 4)); GRIP.length = 0;
      SEG.sort((a, b) => b[5] - a[5]); sgb.fill(0); sqb.fill(0);   // i più forti, al massimo NS
      for (let i = 0; i < Math.min(NS, SEG.length); i++) { sgb.set(SEG[i].slice(0, 4), i * 4); sqb.set([SEG[i][4], SEG[i][5], SEG[i][6], 0], i * 4); }
      SEG.length = 0;
      keptN = kz ? KEEP.length : 0;
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, mtex);
      if (kz) { fillMask(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, MW, MH, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, mask); }
      KEEP.length = 0;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);   // immagine intera, dopo l’HUD
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, A.tex);
      pass(P.out, scene, null, (u) => { gl.uniform1i(u.b, 1); gl.uniform1i(u.k, 2); gl.uniform1f(u.kz, kz ? 1 : 0); gl.uniform1f(u.s, bloom ? STRENGTH : 0);
        gl.uniform2f(u.L, 360, 640); gl.uniform4fv(u["w[0]"], wbuf); gl.uniform2fv(u["ws[0]"], wsb); gl.uniform4fv(u["bd[0]"], bbuf); gl.uniform4fv(u["hz[0]"], hbuf); gl.uniform4fv(u["gp[0]"], gbuf); gl.uniform4fv(u["sg[0]"], sgb); gl.uniform4fv(u["sq[0]"], sqb); });
      gl.activeTexture(gl.TEXTURE0);
      return true;
    },
    drop() { grabbed = false; WARP.length = 0; BAND.length = 0; HAZE.length = 0; GRIP.length = 0; SEG.length = 0; KEEP.length = 0; keptN = 0; },
  };
};

// Planet Defense · fuoco in shader (1.57.0, DESIGN.md § 6 “Fuoco in shader”) [Claude]: le fiamme della grafica HD-2D (scia del Firewheel e delle combo
// Droni incendiari e Fulmini di fuoco, fiammata del ranger Alfa; pronto per altre) disegnate da WebGL in un canvas a parte, grande quanto la griglia
// logica (360 × 640: un pixel del gioco = un pixel del fuoco), che il Canvas 2D incolla nel mondo prima dell’HUD. Così il fuoco sta sotto l’HUD,
// si vede anche col bloom spento e in pausa, e il bloom lo fa brillare come tutto il resto.
// Chi disegna aggiunge “sorgenti di calore” (add: centro, raggio, calore 0–1, direzione in cui va la fiamma); il primo passaggio le somma in una mappa
// del calore a metà risoluzione (con la direzione media), il secondo ne ricava le fiamme: lingue di rumore che scorrono nella direzione della fiamma,
// colori dalla brace rossa al cuore chiaro e faville; la luce morbida attorno la mette chi disegna (light). Ai bordi, dove il calore è poco, le fiamme piegano verso l’alto.
// Senza WebGL FORTRESS_FIRE_CREATE restituisce null e si disegnano le fiamme di prima (Canvas). Nessuna regola di gioco passa di qui.
window.FORTRESS_FIRE_CREATE = function (W, H) {
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  let gl = null;
  try { gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }); } catch (e) { gl = null; }
  if (!gl) return null;
  const HW = Math.ceil(W / 2), HH = Math.ceil(H / 2), MAX = 1500;   // mappa del calore a metà risoluzione; sorgenti per fotogramma al massimo
  const PREC = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
  // sorgenti: un quadrato per sorgente; p in pixel del gioco (y verso il basso)
  const VS_HEAT = "attribute vec2 p; attribute vec4 a; attribute vec2 f; uniform vec2 S; varying vec2 q; varying vec4 b; varying vec2 g;" +
    " void main() { q = p; b = a; g = f; gl_Position = vec4(p.x / S.x * 2.0 - 1.0, 1.0 - p.y / S.y * 2.0, 0.0, 1.0); }";
  const FS_HEAT = PREC + "varying vec2 q; varying vec4 b; varying vec2 g;" +
    " void main() { vec2 d = (q - b.xy) / b.z; float w = b.w * 0.2 * exp(-2.5 * dot(d, d)); if (dot(d, d) > 1.0) w = 0.0;" +
    " gl_FragColor = vec4(w, w * (0.5 + 0.5 * g.x), w * (0.5 + 0.5 * g.y), 1.0); }";
  const VS_FIRE = "attribute vec2 p; uniform vec2 S; varying vec2 q; void main() { q = p; gl_Position = vec4(p.x / S.x * 2.0 - 1.0, 1.0 - p.y / S.y * 2.0, 0.0, 1.0); }";
  const FS_FIRE = PREC + "varying vec2 q; uniform sampler2D h; uniform vec2 S; uniform float T;" +
    " float hs(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }" +
    " float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);" +
    "   return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }" +
    " vec4 H(vec2 p) { return texture2D(h, vec2(p.x / S.x, 1.0 - p.y / S.y)); }" +
    " void main() {" +
    "   vec2 p = floor(q) + 0.5; vec4 h0 = H(p); float t = T;" +
    "   vec4 hf = h0 + H(p + vec2(6.0, 0.0)) + H(p - vec2(6.0, 0.0)) + H(p + vec2(0.0, 6.0)) + H(p - vec2(0.0, 6.0));" +   // direzione media della fiamma
    "   vec2 fl = vec2(0.0, -1.0); if (hf.r > 0.012) { vec2 g = hf.gb / hf.r * 2.0 - 1.0; if (length(g) > 0.2) fl = normalize(g); }" +    // dove non c’è calore: verso l’alto
"   vec2 sd = vec2(-fl.y, fl.x); float s = dot(p, fl), u = dot(p, sd);" +
    "   float L = 6.0 + 34.0 * pow(ns(vec2(u * 0.19 + sin(s * 0.05) * 0.4, t * 2.2 - s * 0.012)) * 0.75 + ns(vec2(u * 0.07, t * 0.9)) * 0.25, 2.0);" +   // altezza della lingua in questa colonna
    "   vec2 pw = p + sd * (ns(vec2(s * 0.09 - t * 2.3, u * 0.05)) - 0.5) * 5.0;" +             // bordi che ondeggiano
    "   float v = H(pw).r * 1.05;" +
    "   for (int k = 1; k <= 10; k++) { float d = float(k) * 2.6; vec4 hk = H(pw - fl * d);" +   // calore indietro, sfuma con la distanza;
    "     vec2 gk = hk.r > 0.004 ? hk.gb / hk.r * 2.0 - 1.0 : vec2(0.0, -1.0); float al = smoothstep(0.2, 0.7, dot(gk, fl) / max(length(gk), 0.05));" +   // conta solo il fuoco
    "     v = max(v, hk.r * al * pow(max(0.0, 1.0 - d / L), 0.75)); }" +                         // che va nella stessa direzione (1.57.2: niente lingue verso l’alto dai getti)
    "   float n = ns(vec2(u * 0.4, s * 0.21 - t * 8.0));" +                                     // tremito che scorre lungo la fiamma
    "   v = v * (0.7 + 0.6 * n) * 2.1;" +
    "   v = floor(v * 12.0 + hs(p + floor(t * 12.0)) * 0.2) / 12.0;" +                       // gradini sottili (griglia a 1 px) con un filo di grana
    // 1.57.0: Marco ha provato una via di mezzo più a pixel (fasce nette, retino, 15 al secondo) e ha preferito questa versione sfumata
    "   vec3 c = mix(vec3(0.36, 0.07, 0.09), vec3(0.85, 0.27, 0.23), smoothstep(0.16, 0.34, v));" +
    "   c = mix(c, vec3(1.0, 0.54, 0.24), smoothstep(0.34, 0.54, v)); c = mix(c, vec3(1.0, 0.82, 0.4), smoothstep(0.54, 0.76, v));" +
    "   c = mix(c, vec3(1.0, 0.97, 0.84), smoothstep(0.78, 1.05, v));" +
    "   float a = smoothstep(0.12, 0.26, v) * (0.6 + 0.4 * smoothstep(0.26, 0.46, v));" +
"   vec2 cell = vec2(u / 5.0, (s - t * 26.0) / 5.0), ci = floor(cell), cf = fract(cell) - 0.5;" +       // faville che volano via
    "   float sp = step(0.955, hs(ci)) * step(length(cf), 0.22) * smoothstep(0.08, 0.3, H(p - fl * 12.0).r) * (1.0 - smoothstep(0.2, 0.4, h0.r));" +
    "   vec3 col = c * a; float al = a;" +
    "   col = mix(col, vec3(1.0, 0.9, 0.6), sp); al = max(al, sp);" +
    "   gl_FragColor = vec4(col, al); }";
  function program(vs, fs, names) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (const n of names) u[n] = gl.getUniformLocation(p, n);
    return { p, u, a: { p: gl.getAttribLocation(p, "p"), a: gl.getAttribLocation(p, "a"), f: gl.getAttribLocation(p, "f") } };
  }
  let PH, PF, heat, hfb, vb, qb;
  try {
    PH = program(VS_HEAT, FS_HEAT, ["S"]); PF = program(VS_FIRE, FS_FIRE, ["S", "h", "T"]);
    heat = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, heat);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, HW, HH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    hfb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, hfb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, heat, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("framebuffer");
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    vb = gl.createBuffer(); qb = gl.createBuffer();
  } catch (e) { return null; }
  let lost = false;
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });
  const data = new Float32Array(MAX * 6 * 8);    // per vertice: posizione (2), centro, raggio, calore (4), direzione (2)
  let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  return {
    canvas: cv,
    get ok() { return !lost; },
    count() { return n; },
    reset() { n = 0; x0 = y0 = 1e9; x1 = y1 = -1e9; },
    // sorgente di calore: centro (x, y), raggio r, calore k (circa 0–1 con sorgenti fitte a metà raggio;
    // una sorgente da sola, lingua isolata, vuole 2–4), direzione della fiamma (dx, dy; verso l’alto: 0, -1)
    add(x, y, r, k, dx, dy) {
      if (n >= MAX || k <= 0.01 || r <= 0) return;
      const l = Math.hypot(dx, dy) || 1, fx = dx / l, fy = dy / l, o = n * 48;
      const c = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      for (let i = 0; i < 6; i++) data.set([x + c[i][0] * r, y + c[i][1] * r, x, y, r, k, fx, fy], o + i * 8);
      n++;
      x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r);
    },
    // disegna le fiamme del fotogramma; restituisce il rettangolo da incollare (in pixel del gioco) o null; t = tempo del gioco in s
    render(t) {
      if (lost || !n) { this.reset(); return null; }
      const M = 30, bx = Math.max(0, Math.floor(x0 - M)), by = Math.max(0, Math.floor(y0 - M)),   // margine per lingue, faville e velo
        bw = Math.min(W, Math.ceil(x1 + M)) - bx, bh = Math.min(H, Math.ceil(y1 + M)) - by;
      if (bw <= 0 || bh <= 0) { this.reset(); return null; }
      // 1) mappa del calore: somma delle sorgenti
      gl.bindFramebuffer(gl.FRAMEBUFFER, hfb); gl.viewport(0, 0, HW, HH);
      gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(PH.p); gl.uniform2f(PH.u.S, W, H);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * 48), gl.STREAM_DRAW);
      gl.enableVertexAttribArray(PH.a.p); gl.vertexAttribPointer(PH.a.p, 2, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(PH.a.a); gl.vertexAttribPointer(PH.a.a, 4, gl.FLOAT, false, 32, 8);
      gl.enableVertexAttribArray(PH.a.f); gl.vertexAttribPointer(PH.a.f, 2, gl.FLOAT, false, 32, 24);
      gl.drawArrays(gl.TRIANGLES, 0, n * 6);
      gl.disableVertexAttribArray(PH.a.a); gl.disableVertexAttribArray(PH.a.f);
      // 2) fiamme, solo nel rettangolo che serve
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND);
      gl.enable(gl.SCISSOR_TEST); gl.scissor(bx, H - by - bh, bw, bh); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(PF.p); gl.uniform2f(PF.u.S, W, H); gl.uniform1f(PF.u.T, t % 600);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, heat); gl.uniform1i(PF.u.h, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([bx, by, bx + bw, by, bx + bw, by + bh, bx, by, bx + bw, by + bh, bx, by + bh]), gl.STREAM_DRAW);
      gl.enableVertexAttribArray(PF.a.p); gl.vertexAttribPointer(PF.a.p, 2, gl.FLOAT, false, 8, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disable(gl.SCISSOR_TEST);
      this.reset();
      return { x: bx, y: by, w: bw, h: bh };
    },
  };
};
