// 1.57.0 (DESIGN.md § 6 “Fuoco in shader”): le fiamme HD-2D (scia del Firewheel e delle combo, fiammata del ranger Alfa; dalla 1.57.1 l’Area infuocata, dalla 1.57.2 la fiamma del missile della Sky Guard) disegnate da WebGL.
// Con un WebGL finto: sorgenti raccolte durante il mondo e disegnate in due passaggi (calore, fiamme) una volta per fotogramma, anche col bloom
// spento e in pausa; direzione del getto di Alfa; classica e senza WebGL: nessun fuoco in shader; contesto perso: si torna alle fiamme a pixel.
const { makeGame } = require("./bot.js");
const ok = (c) => c ? "✓" : "✗ ERRORE";
const P = (h, ...pairs) => pairs.reduce((a, [x, y]) => { if (!a.includes(x)) throw new Error("manca: " + x.slice(0, 60)); return a.replace(x, y); }, h);
const hook = (h) => P(h, ["requestAnimationFrame(frame);\n})();", `requestAnimationFrame(frame);
window.__x = { settings, state: () => state, FIRE: () => FIRE, spawnEnt, FX: DRAW.FX, pauseGame, player: () => player };
})();`]);
// WebGL finto (come in v147.js): conta i passaggi
const FAKE_GL = `<script>(() => {
  class WebGLRenderingContext {}
  window.WebGLRenderingContext = WebGLRenderingContext;
  const log = window.__gl = { draws: 0 };
  const K = { COMPILE_STATUS: 1, LINK_STATUS: 2, FRAMEBUFFER_COMPLETE: 36053, FRAMEBUFFER: 36160 };
  const gl = new Proxy(new WebGLRenderingContext(), { get(t, p) {
    if (p in K) return K[p];
    if (typeof p === "string" && /^[A-Z_0-9]+$/.test(p)) return 7;
    if (p === "getShaderParameter" || p === "getProgramParameter") return () => true;
    if (p === "checkFramebufferStatus") return () => K.FRAMEBUFFER_COMPLETE;
    if (p === "drawArrays") return () => { log.draws++; };
    return () => ({});
  } });
  const base = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type) { return type === "webgl" ? gl : base.call(this, type); };
})();</script>
`;
const GL = (h) => P(h, ['<script src="bloom.js"></script>', FAKE_GL + '<script src="bloom.js"></script>']);
const GLI = (h) => h.includes('<script src="bloom.js"></script>') ? GL(h) : P(h, ["<script>\n// Planet Defense · composizione WebGL", FAKE_GL + "<script>\n// Planet Defense · composizione WebGL"]);
// scia di prova (punti come quelli di kTrail) e getto di Alfa (come l’entità di RANGER_FX.alfa)
const trail = (X) => { const pts = []; for (let i = 0; i < 8; i++) pts.push({ x: 60 + i * 20, y: 300, t: 0.5 + i * 0.2 }); X.spawnEnt({ dead: false, under: true, update() {}, draw() { X.FX.fireTrail(pts, 2); } }); };
const jet = (X, ang) => { const r = { x: 150, y: 560 }; X.spawnEnt({ dead: false, t: 5, life: 6, len: 100, ang, update() {}, draw() { X.FX.rangerFlame(this, r); } }); };
const spy = (F) => { const log = []; const add = F.add; F.add = function (...a) { log.push(a); return add.apply(this, a); }; return log; };

{
  const g = makeGame({ patch: (h) => GLI(hook(h)), settings: { graphics: "hd2d", bloom: false } }), X = g.win.__x, L = g.win.__gl;
  const F = X.FIRE();
  console.log("HD-2D con WebGL finto: fuoco in shader creato", !!F, "· canvas 360 × 640", F && F.canvas.width + "×" + F.canvas.height, ok(F && F.ok && F.canvas.width === 360 && F.canvas.height === 640));
  g.key("Enter"); for (let i = 0; i < 5; i++) g.frame();
  let d0 = L.draws; g.frame();
  console.log("ondata senza fuoco e bloom spento: nessun passaggio", L.draws - d0, ok(L.draws === d0));
  const A = spy(F); trail(X); g.frame(); const nT = A.length; d0 = L.draws; A.length = 0; g.frame();
  const up = A.every((a) => a[4] === 0 && a[5] === -1);
  console.log("scia: sorgenti", nT, "(verso l’alto:", up + ") · passaggi per fotogramma", L.draws - d0, "(calore, fiamme) · sorgenti svuotate", F.count(),
    ok(nT > 40 && up && L.draws - d0 === 2 && F.count() === 0));
  A.length = 0; jet(X, -1.2); g.frame();
  const J = A.filter((a) => a[4] !== 0);
  const dir = J.length && J.every((a) => Math.abs(a[4] - Math.cos(-1.2)) < 1e-6 && Math.abs(a[5] - Math.sin(-1.2)) < 1e-6);
  const wid = J.length > 2 && J[J.length - 1][2] > J[0][2] * 2;
  console.log("fiammata di Alfa: sorgenti", J.length, "· nella direzione del getto", dir, "· più larga in punta", wid, ok(J.length > 8 && dir && wid));
  // 1.57.1: Area infuocata della Sky Guard (raggio 34: 8 lingue sul bordo e 5 al centro)
  A.length = 0; X.spawnEnt({ x: 120, y: 330, r: 34, t: 3, age: 1, dead: false, under: true, update() {}, draw() { X.FX.fireField(this); } }); g.frame();
  const Z = A.filter((a) => a[3] > 1.5);   // le lingue isolate hanno calore oltre 1 (scia e getto al massimo 1)
  console.log("Area infuocata: sorgenti", Z.length, "(8 sul bordo e 5 al centro) · verso l’alto", Z.every((a) => a[5] === -1), ok(Z.length === 13 && Z.every((a) => a[5] === -1)));
  // 1.57.2: fiamma del propulsore del missile della Sky Guard, all’indietro rispetto alla direzione del missile, più calda alla bocca
  A.length = 0; X.spawnEnt({ x: 200, y: 400, a: -1, age: 0, dead: false, update() {}, draw() { X.FX.missile(this, false); } }); g.frame();
  const Mi = A.filter((a) => Math.abs(a[4] + Math.cos(-1)) < 1e-6 && Math.abs(a[5] + Math.sin(-1)) < 1e-6);
  const back = Mi.length && Mi.every((a) => (a[0] - 200) * Math.cos(-1) + (a[1] - 400) * Math.sin(-1) < 0);
  console.log("missile: sorgenti", Mi.length, "· dietro e all’indietro", back, "· più calde alla bocca", Mi.length > 1 && Mi[0][3] > Mi[Mi.length - 1][3], ok(Mi.length >= 4 && back && Mi[0][3] > Mi[Mi.length - 1][3]));
  // 1.57.3: fuori dal disegno del mondo (icone, menu) niente sorgenti: le fiamme restano a pixel
  A.length = 0; X.FX.fireTrail([{ x: 50, y: 50, t: 1 }, { x: 60, y: 50, t: 1 }], 2);
  console.log("fuori dal mondo: sorgenti", A.length, ok(A.length === 0));
  X.pauseGame(); d0 = L.draws; g.frame();
  console.log("in pausa il fuoco resta:", L.draws - d0, "passaggi", ok(X.state() === "pause" && L.draws - d0 === 2));
  F.canvas.dispatchEvent(new g.win.Event("webglcontextlost")); d0 = L.draws; g.frame();
  console.log("contesto WebGL del fuoco perso: ok", F.ok, "· nessun passaggio (fiamme a pixel)", L.draws === d0, "· errori", g.errors.length, ok(!F.ok && L.draws === d0 && !g.errors.length));
}
{
  const g = makeGame({ patch: (h) => GLI(hook(h)), settings: { graphics: "classic" } }), X = g.win.__x;
  console.log("classica con WebGL: nessun fuoco in shader", X.FIRE(), ok(X.FIRE() === null));
}
{
  const g = makeGame({ patch: hook, settings: { graphics: "hd2d" } }), X = g.win.__x;
  g.key("Enter"); g.frame(); trail(X); jet(X, -1.5); for (let i = 0; i < 30; i++) g.frame();
  console.log("HD-2D senza WebGL (jsdom): FIRE", X.FIRE(), "· scia e fiammata a pixel senza errori", g.errors.length, ok(X.FIRE() === null && !g.errors.length));
  console.log("errori JS:", g.errors.length ? g.errors[0] : "nessuno");
}
