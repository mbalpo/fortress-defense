// Zone protette delle distorsioni (1.59.0, DESIGN.md § 6 “Distorsioni più leggere e protette”), con lo shader vero: app/bloom.js in Chrome headless
// (WebGL di SwiftShader). Scena: fondo con solo il verde, scritta rossa (banner “ONDATA 5”), drone blu dentro il campo del Disruption Drone.
// Controlli: con una distorsione forte sopra la scritta i pixel della zona sono identici a quelli del Canvas e fuori nessun pixel prende il rosso
// (lettere spalmate) o il blu (drone); senza zone l’immagine è identica a quella dello shader di prima (le righe nuove tolte); senza zone la scritta
// si deforma davvero (il controllo ha senso); dalla 1.61.0, a 2×, ogni pixel del gioco deformato ha un solo colore. A risoluzione 1× e 2×. Senza Chrome il test si salta e lo dice.
const fs = require("fs"), path = require("path"), os = require("os"), { spawnSync } = require("child_process");
const ok = (c) => c ? "✓" : "✗ ERRORE";
const CHROME = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => fs.existsSync(p));
if (!CHROME) { console.log("zone protette con WebGL: saltato (Chrome non trovato)"); process.exit(0); }
const NEW = fs.readFileSync(path.join(__dirname, "..", "app", "bloom.js"), "utf8");
// shader di prima: senza il controllo delle zone (stessa composizione, stesse distorsioni)
// (dalla 1.61.0 la zona toglie anche il colore unico per pixel: px = false)
const KEEP_LINES = `    "   if (kz > 0.5 && px) { vec2 s1 = c0 + sh;" +
    "     if (K(c0) + K(s1) + K(s1 + ch) + K(s1 - ch) > 0.5) { sh = vec2(0.0); ch = vec2(0.0); px = false; } }" +\n`;
if (!NEW.includes(KEEP_LINES)) { console.log("✗ ERRORE manca: controllo delle zone nello shader"); process.exit(0); }
const OLD = NEW.replace(KEEP_LINES, "").replace("window.FORTRESS_BLOOM_CREATE =", "window.OLD_BLOOM_CREATE =");
const page = `<!DOCTYPE html><html><body><pre id="r">…</pre><script>${NEW}</script><script>${OLD}</script><script>
(() => {
  const out = {};
  function run(create, dpr, zones) {
    const src = document.createElement("canvas"); src.width = 360 * dpr; src.height = 640 * dpr;
    const ov = document.createElement("canvas"), B = create(src, ov); if (!B) return null;
    const c = src.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let y = 0; y < 640; y += 4) { c.fillStyle = "rgb(0," + (60 + (y * 7) % 190) + ",0)"; c.fillRect(0, y, 360, 4); }   // righe verdi: lo spostamento si vede
    for (let x = 0; x < 360; x += 12) { c.fillStyle = "rgb(0,30,0)"; c.fillRect(x, 0, 2, 640); }
    c.font = "800 30px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "rgb(255,0,0)"; c.fillText("ONDATA 5", 180, 230);
    const m = c.measureText("ONDATA 5"), T = { x: 180 - m.width / 2 - 3, y: 230 - m.actualBoundingBoxAscent - 3, w: m.width + 6, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + 7 };
    c.fillStyle = "rgb(0,0,255)"; c.beginPath(); c.arc(150, 450, 9, 0, 6.2832); c.fill();   // drone dell’Hive
    B.warp(180, 228, 80, 1.0, 1.4, 0.35); B.warp(120, 236, 40, 0.9, -1.0, -0.6);             // buco nero e onda sopra la scritta
    B.seg(40, 220, 320, 244, 18, 1.5, 0.37);                                                  // calore di un raggio
    B.band(450, 21, 1.6, 0.31); B.haze(450, 21, 1.0, 0.31); B.grip(450, 21, 1.0, 0.31);        // campo, Campo laser, Campo attrattivo al massimo
    if (zones) { B.keepRect(T.x, T.y, T.w, T.h); B.keepCircle(150, 450, 9 + 3); }
    const t0 = performance.now(); B.render(false); const ms = performance.now() - t0;
    const rd = document.createElement("canvas"); rd.width = src.width; rd.height = src.height; const rc = rd.getContext("2d"); rc.drawImage(ov, 0, 0);
    return { a: rc.getImageData(0, 0, rd.width, rd.height).data, s: c.getImageData(0, 0, src.width, src.height).data, T, w: src.width, h: src.height, dpr, ms, kept: B.kept ? B.kept() : 0 };
  }
  for (const dpr of [1, 2]) {
    const R = run(window.FORTRESS_BLOOM_CREATE, dpr, true), N = run(window.FORTRESS_BLOOM_CREATE, dpr, false), O = run(window.OLD_BLOOM_CREATE, dpr, false);
    if (!R || !N || !O) { out["x" + dpr] = { gl: false }; continue; }
    const inT = (x, y) => x >= R.T.x && x <= R.T.x + R.T.w && y >= R.T.y && y <= R.T.y + R.T.h, inC = (x, y) => (x - 150) ** 2 + (y - 450) ** 2 <= 12 * 12;
    let diffT = 0, diffC = 0, diffCN = 0, redOut = 0, blueOut = 0, redOutN = 0, blueOutN = 0, same = 0, moved = 0;
    for (let j = 0; j < R.h; j++) for (let i = 0; i < R.w; i++) {
      const o = (j * R.w + i) * 4, x = (i + 0.5) / dpr, y = (j + 0.5) / dpr;
      const d = Math.abs(R.a[o] - R.s[o]) + Math.abs(R.a[o + 1] - R.s[o + 1]) + Math.abs(R.a[o + 2] - R.s[o + 2]);
      if (inT(x, y)) diffT += d > 0; else if (R.a[o] > 0) redOut++;
      if (inC(x, y)) diffC += d > 0; else if (R.a[o + 2] > 0) blueOut++;
      if (!inT(x, y) && N.a[o] > 0) redOutN++;
      if (!inC(x, y) && N.a[o + 2] > 0) blueOutN++;
      if (inC(x, y) && Math.abs(N.a[o] - N.s[o]) + Math.abs(N.a[o + 1] - N.s[o + 1]) + Math.abs(N.a[o + 2] - N.s[o + 2]) > 0) diffCN++;
      if (N.a[o] !== O.a[o] || N.a[o + 1] !== O.a[o + 1] || N.a[o + 2] !== O.a[o + 2]) same++;
      if (Math.abs(N.a[o + 1] - N.s[o + 1]) > 0) moved++;
    }
    // 1.61.0: dove lo spazio si deforma ogni pixel del gioco ha un solo colore (blocchi di dpr × dpr punti uguali); conta i blocchi cambiati e quelli non uniformi
    let blk = 0, mixed = 0;
    for (let J = 0; J + dpr <= N.h; J += dpr) for (let I = 0; I + dpr <= N.w; I += dpr) {
      let ch = false, mx = false; const o0 = (J * N.w + I) * 4;
      for (let j = J; j < J + dpr; j++) for (let i = I; i < I + dpr; i++) { const o = (j * N.w + i) * 4;
        if (N.a[o] !== N.s[o] || N.a[o + 1] !== N.s[o + 1] || N.a[o + 2] !== N.s[o + 2]) ch = true;
        if (N.a[o] !== N.a[o0] || N.a[o + 1] !== N.a[o0 + 1] || N.a[o + 2] !== N.a[o0 + 2]) mx = true; }
      if (ch) { blk++; if (mx) mixed++; }
    }
    out["x" + dpr] = { gl: true, blk, mixed, diffT, diffC, diffCN, redOut, blueOut, redOutN, blueOutN, diffOld: same, moved, ms: +R.ms.toFixed(2), msNo: +N.ms.toFixed(2), kept: R.kept };
  }
  document.getElementById("r").textContent = JSON.stringify(out);
})();
</script></body></html>`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zonegl-")), file = path.join(dir, "zone.html");
fs.writeFileSync(file, page);
const r = spawnSync(CHROME, ["--headless=new", "--disable-gpu-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-first-run", "--no-default-browser-check",
  "--user-data-dir=" + path.join(dir, "profilo"), "--dump-dom", "file://" + file], { encoding: "utf8", timeout: 120000 });
fs.rmSync(dir, { recursive: true, force: true });
const m = /<pre id="r">([^<]*)<\/pre>/.exec(r.stdout || "");
let res = null; try { res = JSON.parse(m[1].replace(/&quot;/g, '"')); } catch (e) {}
if (!res) { console.log("✗ ERRORE zone protette: nessun risultato da Chrome", (r.stderr || "").slice(0, 300)); process.exit(0); }
for (const k of ["x1", "x2"]) {
  const q = res[k];
  if (!q || !q.gl) { console.log("zone protette " + k + ": saltato (WebGL non disponibile in Chrome headless)"); continue; }
  console.log(`risoluzione ${k.slice(1)}×, distorsioni forti sopra la scritta e sul drone (${q.kept} zone):`);
  console.log("  scritta: pixel della zona diversi dal Canvas", q.diffT, "· pixel rossi fuori dalla zona", q.redOut, ok(q.diffT === 0 && q.redOut === 0));
  console.log("  drone nel campo del Disruption Drone: pixel diversi", q.diffC, "· pixel blu fuori", q.blueOut, ok(q.diffC === 0 && q.blueOut === 0));
  console.log("  senza zone: la scritta si spalma e il drone si deforma (pixel rossi fuori", q.redOutN + ", pixel del drone cambiati", q.diffCN + ", sfondo spostato", q.moved + ")", ok(q.redOutN > 50 && q.diffCN > 20 && q.moved > 1000));
  console.log("  senza zone: pixel diversi dallo shader di prima", q.diffOld, ok(q.diffOld === 0));
  if (k === "x2") console.log("  senza zone: pixel del gioco deformati", q.blk, "· con più di un colore", q.mixed, ok(q.blk > 1000 && q.mixed === 0));
  console.log("  tempo della CPU per render (SwiftShader, indicativo): con zone", q.ms, "ms · senza", q.msNo, "ms");
}
