// 1.47.0 (DESIGN.md § 6): popup “Opzioni” nel menu principale, vibrazione (pattern, priorità, barriera ogni 500 ms, spenta, senza supporto),
// prova WebGL (bloom solo in HD-2D, senza WebGL nulla cambia; con un WebGL finto: passaggi, strato acceso solo nell’ondata, misure).
const { makeGame, play } = require("./bot.js");
const ok = (c) => c ? "✓" : "✗ ERRORE";
const P = (h, ...pairs) => pairs.reduce((a, [x, y]) => { if (!a.includes(x)) throw new Error("manca: " + x.slice(0, 60)); return a.replace(x, y); }, h);
const hook = (h) => P(h,
  ["const reloadPage = () => location.reload();", "const reloadPage = () => { window.__reloads = (window.__reloads || 0) + 1; };"],
  ["requestAnimationFrame(frame);\n})();", `requestAnimationFrame(frame);
window.__x = { settings, state: () => state, opts: () => optsOpen, vibe, VB, VIBE, makeSave, BLOOM, PERF, FXC, pauseGame, resumeGame, player: () => player, playerTick, enemies: () => enemies };
})();`]);
// navigator.vibrate finto: registra i pattern
const VIB = (h) => h.replace('<canvas id="c"', '<script>window.__vib = []; navigator.vibrate = (p) => { window.__vib.push(JSON.stringify(p)); return true; };</script>\n<canvas id="c"');
// WebGL finto (jsdom non ce l’ha): conta i passaggi e le copie; getContext("webgl") dà il finto, il resto resta lo stub dei test
const FAKE_GL = `<script>(() => {
  class WebGLRenderingContext {}
  window.WebGLRenderingContext = WebGLRenderingContext;
  const log = window.__gl = { draws: 0, uploads: 0, reads: 0, lost: null };
  const K = { COMPILE_STATUS: 1, LINK_STATUS: 2, FRAMEBUFFER_COMPLETE: 36053, FRAMEBUFFER: 36160 };
  const inst = new WebGLRenderingContext();
  const gl = new Proxy(inst, { get(t, p) {
    if (p in K) return K[p];
    if (typeof p === "string" && /^[A-Z_0-9]+$/.test(p)) return 7;
    if (p === "getShaderParameter" || p === "getProgramParameter") return () => true;
    if (p === "checkFramebufferStatus") return () => K.FRAMEBUFFER_COMPLETE;
    if (p === "drawArrays") return () => { log.draws++; };
    if (p === "texImage2D") return (...a) => { if (a.length === 6) log.uploads++; };
    if (p === "readPixels") return () => { log.reads++; };
    return () => ({});
  } });
  const base = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type) { return type === "webgl" ? gl : base.call(this, type); };
})();</script>
`;
const GL = (h) => h.replace('<script src="bloom.js"></script>', () => FAKE_GL + '<script src="bloom.js"></script>').replace("<script>\n// Planet Defense · composizione WebGL", () => FAKE_GL + "<script>\n// Planet Defense · composizione WebGL");
const saved = (g) => JSON.parse(g.win.localStorage.getItem("fortress-proto-v1") || "{}");
const shot = (g) => { g.texts.length = 0; g.frame(); return g.texts.slice(); };
const tap = (g, x, y) => { g.click(x, y); g.up(x, y); };
const ROW = (i) => 88 + 52 + i * 50 + 20;       // centro della riga i del popup (0 grafica, 1 bloom, 2 volume, 3 suoni, 4 vibrazione, 5 scuotimento, 6 fps; dalla 1.58.15)

console.log("— Popup opzioni —");
{
  const g = makeGame({ patch: (h) => VIB(hook(h)) }), X = g.win.__x;
  const T0 = shot(g);
  console.log("menu: pulsante “Opzioni”, niente più “Classica ⇄” né “Campioni” in basso:", T0.includes("Opzioni") && !T0.includes("Campioni"),
    ok(T0.includes("Opzioni") && !T0.some((s) => /Classica ⇄|HD-2D ⇄/.test(s)) && !T0.includes("Campioni") && !T0.some((s) => /^Volume \d/.test(s))));
  tap(g, 180, 614); const T1 = shot(g);
  const names = ["Grafica HD-2D", "Bloom (prova WebGL)", "Volume", "Suoni campionati", "Vibrazione", "Scuotimento dello schermo", "Contatore fps", "Chiudi"];
  console.log("tocco su “Opzioni” → popup:", X.opts(), "· righe:", names.filter((n) => T1.includes(n)).length + "/" + names.length, "· bloom in classica:", T1.includes("Solo con la grafica HD-2D"),
    ok(X.opts() && names.every((n) => T1.includes(n)) && T1.includes("Solo con la grafica HD-2D")));
  g.key("Enter"); g.frame(); const st = X.state();
  console.log("Invio con il popup aperto: si chiude e non parte la partita (stato " + st + ", aperto " + X.opts() + ")", ok(st === "menu" && !X.opts()));
  tap(g, 180, 614); g.frame(); tap(g, 180, 280); g.frame();
  console.log("tocco sul riquadro sopra “Standard” (riga del volume): resta nel menu, popup aperto:", X.state(), X.opts(), ok(X.state() === "menu" && X.opts()));
  tap(g, 180, 60); g.frame();
  console.log("tocco fuori dal riquadro → chiuso:", !X.opts(), ok(!X.opts()));
  tap(g, 180, 614); g.frame(); g.key("Escape"); g.frame();
  console.log("Esc → chiuso:", !X.opts(), ok(!X.opts() && X.state() === "menu"));
  tap(g, 180, 614); g.frame(); tap(g, 180, 88 + 464 - 36); g.frame();
  console.log("“Chiudi” → chiuso:", !X.opts(), ok(!X.opts()));
  g.key("o"); g.frame(); const o1 = X.opts(); g.key("o"); g.frame();
  console.log("tasto O apre e chiude:", o1, !X.opts(), ok(o1 && !X.opts()));
  // interruttori
  tap(g, 180, 614); g.frame();
  const v0 = X.settings.vibra; tap(g, 180, ROW(4)); g.frame();
  console.log("Vibrazione: acceso", v0, "→", X.settings.vibra, "· salvato", saved(g).vibra, ok(v0 === true && X.settings.vibra === false && saved(g).vibra === false));
  g.win.__vib.length = 0; tap(g, 300, ROW(4)); g.frame();
  console.log("riacceso dall’interruttore: vibrazione di prova", g.win.__vib.join(" "), ok(X.settings.vibra === true && g.win.__vib.join() === "[20,60,20]"));
  const s0 = X.settings.shake; tap(g, 180, ROW(5)); g.frame();
  console.log("Scuotimento dello schermo:", s0, "→", X.settings.shake, "· salvato", saved(g).shake, ok(s0 === true && X.settings.shake === false && saved(g).shake === false));
  const f0 = X.settings.fps; tap(g, 180, ROW(6)); g.frame();
  console.log("Contatore fps:", f0, "→", X.settings.fps, ok(f0 === false && X.settings.fps === true && saved(g).fps === true));
  const b0 = X.settings.bloom; tap(g, 180, ROW(1)); g.frame();
  console.log("Bloom in classica: riga spenta, il tocco non cambia nulla:", b0, "→", X.settings.bloom, ok(b0 === true && X.settings.bloom === true));
  tap(g, 180, ROW(0)); g.frame();
  console.log("Grafica HD-2D: salvata", saved(g).graphics, "· pagina ricaricata", g.win.__reloads || 0, ok(saved(g).graphics === "hd2d" && g.win.__reloads === 1));
  console.log("fuori dall’esportazione: vibra, bloom e scuotimento", JSON.stringify(X.makeSave().settings), ok(!("vibra" in X.makeSave().settings) && !("bloom" in X.makeSave().settings) && !("shake" in X.makeSave().settings)));
  console.log("errori JS:", g.errors.length ? g.errors[0] : "nessuno");
}
{
  const rd = (s) => { const g = makeGame({ patch: hook, settings: s }); return g.win.__x.settings.vibra + "/" + g.win.__x.settings.bloom; };
  const r = [rd(null), rd({ vibra: false, bloom: false }), rd({ vibra: "no", bloom: 0 }), rd({ vibra: true })];
  console.log("impostazioni lette (vibra/bloom): di base", r[0], "· false salvati", r[1], "· non validi", r[2], "· true", r[3], ok(r.join() === "true/true,false/false,true/true,true/true"));
}
{
  const g = makeGame({ patch: hook }), X = g.win.__x;   // senza navigator.vibrate (come su iPhone)
  tap(g, 180, 614); const T = shot(g); tap(g, 180, ROW(4)); g.frame();
  console.log("senza supporto: “Non supportata su questo dispositivo”, il tocco non cambia nulla, vibe() non fa nulla:", T.includes("Non supportata su questo dispositivo"), X.settings.vibra, X.vibe("boss"),
    ok(T.includes("Non supportata su questo dispositivo") && X.settings.vibra === true && X.vibe("boss") === false && g.errors.length === 0));
}

console.log("— Vibrazione —");
{
  const g = makeGame({ patch: (h) => VIB(hook(h)) }), X = g.win.__x, V = g.win.__vib;
  const reset = () => { V.length = 0; X.VB.until = 0; X.VB.prio = 0; X.VB.barrierAt = -1e9; };
  console.log("pattern:", JSON.stringify(X.VIBE), ok(JSON.stringify(X.VIBE) === '{"barrier":[15],"frenzy":[20,60,20],"mini":[40,50,40],"boss":[60,60,60,60,150]}'));
  reset(); X.vibe("barrier"); X.vibe("barrier"); X.VB.until = 0; X.vibe("barrier");
  console.log("barriera tre volte di seguito: vibrazioni", V.length, "(una ogni 500 ms)", ok(V.join() === "[15]"));
  reset(); X.VB.barrierAt = -1e9; X.vibe("boss"); X.vibe("mini"); X.vibe("frenzy"); X.vibe("barrier");
  console.log("durante il boss: mini-boss, frenesia e barriera non interrompono:", V.join(" "), ok(V.join() === "[60,60,60,60,150]"));
  reset(); X.vibe("barrier"); X.vibe("frenzy"); X.vibe("mini"); X.vibe("boss");
  console.log("in ordine crescente ognuno interrompe il precedente:", V.join(" "), ok(V.join(" ") === "[15] [20,60,20] [40,50,40] [60,60,60,60,150]"));
  reset(); X.vibe("mini"); X.vibe("mini");
  console.log("stessa importanza: la seconda riparte:", V.length, ok(V.length === 2));
  reset(); X.VB.until = 0; X.settings.vibra = false; const r = [X.vibe("boss"), X.vibe("barrier")]; X.settings.vibra = true;
  console.log("spenta: nessuna vibrazione", r.join(), V.length, ok(V.length === 0 && r.every((v) => !v)));
}
{
  // in partita: barriera colpita, mini-boss e boss finale, frenesia pronta; esito uguale senza vibrazione
  const cnt = (g) => { const c = {}; for (const p of g.win.__vib) c[p] = (c[p] || 0) + 1; return c; };
  // seme 5 dalla 1.55.0: col guardiano ridisegnato (bocca del cannone spostata) il seme 1 perde all’ondata 9; serve una partita vinta, con la barriera colpita e il boss finale
  const a = play({ seed: 5, cleared: 29, level: 30, patch: (h) => VIB(hook(h)) }, "smart");
  const b = play({ seed: 5, cleared: 29, level: 30, patch: hook }, "smart");
  const c = cnt(a.g);
  console.log("livello 30: esito", a.result + a.wave, "/", b.result + b.wave, "· vibrazioni:", JSON.stringify(c),
    ok(a.result === b.result && a.wave === b.wave && a.picks.join() === b.picks.join() && c["[15]"] > 0 && c["[40,50,40]"] >= 1 && a.result === "VINTO" && c["[60,60,60,60,150]"] === 1));
  console.log("barriera al massimo una ogni 500 ms (tempo reale): " + c["[15]"] + " vibrazioni", ok(c["[15]"] > 0));
  const g = makeGame({ patch: (h) => VIB(hook(h)), cleared: 5, level: 5 }), X = g.win.__x; g.key("Enter"); g.frame();
  const p = X.player(); p.up.frenzy1 = 1; p.st.charge = 0.5; p.st.frenzyT = 0; X.VB.until = 0; g.win.__vib.length = 0;
  X.playerTick(p, 0.05); const v1 = g.win.__vib.length; p.st.charge = 0.9999; X.playerTick(p, 0.05); const v2 = g.win.__vib.join(); p.st.frenzyT = 0; p.st.charge = 1; X.VB.until = 0; X.playerTick(p, 0.05);
  console.log("frenesia pronta: a metà carica", v1, "· arrivata a 1 →", v2, "· già piena nessuna nuova:", g.win.__vib.length, ok(v1 === 0 && v2 === "[20,60,20]" && g.win.__vib.length === 1));
  console.log("errori JS:", a.errors.concat(b.errors, g.errors).length ? a.errors.concat(b.errors, g.errors)[0] : "nessuno");
}

console.log("— Prova WebGL (bloom) —");
{
  const g = makeGame({ patch: hook, settings: { graphics: "hd2d" } }), X = g.win.__x;
  tap(g, 180, 614); const T = shot(g);
  console.log("HD-2D senza WebGL (jsdom): BLOOM", X.BLOOM, "· strato nascosto", X.FXC.hidden, "· riga “WebGL non disponibile”:", T.includes("WebGL non disponibile"),
    ok(X.BLOOM === null && X.FXC.hidden && T.includes("WebGL non disponibile")));
  g.key("Escape"); g.key("Enter"); for (let i = 0; i < 300; i++) g.frame();
  console.log("partita senza WebGL: stato", X.state(), "· strato nascosto", X.FXC.hidden, "· errori", g.errors.length, ok(X.state() === "play" && X.FXC.hidden && !g.errors.length));
}
{
  const g = makeGame({ patch: (h) => GL(hook(h)), settings: { graphics: "classic" } }), X = g.win.__x;
  console.log("classica con WebGL: nessuno strato (BLOOM null)", X.BLOOM, ok(X.BLOOM === null && g.win.__gl.draws === 0));
}
{
  const g = makeGame({ patch: (h) => GL(hook(h)), settings: { graphics: "hd2d" } }), X = g.win.__x, L = g.win.__gl;
  console.log("HD-2D con WebGL finto: BLOOM creato", !!X.BLOOM, "· nel menu strato nascosto, passaggi", L.draws, ok(!!X.BLOOM && X.FXC.hidden && L.draws === 0));
  tap(g, 180, 614); const T = shot(g);
  console.log("riga del bloom: “Bagliore delle luci durante l’ondata”", T.includes("Bagliore delle luci durante l’ondata"), ok(T.includes("Bagliore delle luci durante l’ondata")));
  g.key("Escape"); g.key("Enter"); g.frame(); const d0 = L.draws, u0 = L.uploads; g.frame();
  const cvs = g.win.document.getElementById("c").style;
  // 1.56.0, composizione WebGL: due copie per fotogramma (mondo piccolo per il bloom, immagine intera da comporre); il Canvas sotto è trasparente
  console.log("nell’ondata: composizione visibile", !X.FXC.hidden, "· Canvas trasparente", cvs.opacity === "0", "· passaggi per fotogramma", L.draws - d0,
    "(soglia, 2 × 2 sfocature, composizione) · copie", L.uploads - u0, "· nessuna attesa della GPU", L.reads,
    ok(!X.FXC.hidden && cvs.opacity === "0" && L.draws - d0 === 6 && L.uploads - u0 === 2 && L.reads === 0));
  console.log("strato senza fusione del browser:", g.win.getComputedStyle(X.FXC).mixBlendMode || "(nessuna)", ok(!/screen/.test(g.win.getComputedStyle(X.FXC).mixBlendMode || "")));
  X.pauseGame(); g.frame(); const hp = X.FXC.hidden, dp = L.draws; g.frame();
  console.log("in pausa: si vede il Canvas", hp, cvs.opacity === "", "· nessun passaggio", L.draws === dp, ok(hp && cvs.opacity === "" && L.draws === dp));
  X.resumeGame(); g.frame();
  X.settings.bloom = false; g.frame(); const off = X.FXC.hidden, d1 = L.draws; g.frame();
  console.log("bloom spento: strato nascosto", off, "· nessun passaggio", L.draws === d1, ok(off && L.draws === d1));
  X.settings.bloom = true; X.settings.fps = true; g.frame(); const r0 = L.reads; g.frame();
  console.log("contatore fps acceso: nessuna attesa della GPU (dalla 1.56.0)", L.reads - r0, ok(L.reads - r0 === 0));
  X.PERF.t = -1e9; g.frame(); g.texts.length = 0; g.frame();   // riepilogo subito (di solito ogni 500 ms)
  const line = g.texts.find((s) => /^disegno \d+,\d .*copia \d+,\d · WebGL \d+,\d ms$/.test(s));
  if (!line) console.log("testi:", g.texts.filter((s) => /disegno|fps/.test(s)).join(" / "));
  console.log("misure sotto il contatore:", line || "(manca)", "·", JSON.stringify(X.PERF.show && Object.keys(X.PERF.show)), ok(!!line && X.PERF.show && X.PERF.show.bloom === true));
  console.log("errori JS:", g.errors.length ? g.errors[0] : "nessuno");
}
{
  // contesto perso: lo strato si spegne e il gioco continua
  const g = makeGame({ patch: (h) => GL(hook(h)), settings: { graphics: "hd2d" } }), X = g.win.__x;
  g.key("Enter"); g.frame(); g.frame();
  const ev = new g.win.Event("webglcontextlost", { cancelable: true }); X.FXC.dispatchEvent(ev); g.frame(); g.frame();
  const op = g.win.document.getElementById("c").style.opacity;
  console.log("contesto WebGL perso: strato nascosto", X.FXC.hidden, "· Canvas di nuovo visibile", op === "", "· ok", X.BLOOM.ok, "· stato", X.state(),
    ok(X.FXC.hidden && op === "" && X.BLOOM.ok === false && X.state() === "play" && !g.errors.length));
}
