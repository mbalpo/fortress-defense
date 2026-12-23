// 1.58.0 (DESIGN.md § 6 “Distorsione dello spazio”): il buco nero della Gravity Gun e il campo del Disruption Drone deformano l’immagine nella
// composizione WebGL. Con un WebGL finto: richieste raccolte durante il mondo (centro, raggio, scia; fascia del campo), composizione accesa anche col
// bloom spento (un passaggio solo), niente in pausa, classica e senza WebGL: nessuna distorsione e nessun errore.
const { makeGame } = require("./bot.js");
const ok = (c) => c ? "✓" : "✗ ERRORE";
const P = (h, ...pairs) => pairs.reduce((a, [x, y]) => { if (!a.includes(x)) throw new Error("manca: " + x.slice(0, 60)); return a.replace(x, y); }, h);
const hook = (h) => P(h, ["requestAnimationFrame(frame);\n})();", `requestAnimationFrame(frame);
window.__x = { settings, state: () => state, BLOOM, spawnEnt, FX: DRAW.FX, pauseGame, FXC, cv, tpFx, spawn, enemies: () => enemies, ents: () => ents };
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
// 1.59.0: forza delle distorsioni del Disruption Drone (DISR_WARP_K in app/draw-hd2d.js, 0,65 [Claude]): le soglie sotto la moltiplicano
const KD = +/const DISR_WARP_K = ([\d.]+);/.exec(require("fs").readFileSync(require("path").join(__dirname, "..", "app", "draw-hd2d.js"), "utf8"))[1];
const spyOn = (B, name) => { const log = []; const f = B[name]; B[name] = function (...a) { log.push(a); return f.apply(this, a); }; return log; };
const vortexAt = (X, o) => X.spawnEnt(Object.assign({ spin: 0, dead: false, update(dt) { this.spin += 4 * dt; if (this.vy) this.y += this.vy * dt; }, draw() { X.FX.vortex(this, 32); } }, o));

{
  const g = makeGame({ patch: (h) => GLI(hook(h)), settings: { graphics: "hd2d", bloom: false } }), X = g.win.__x, L = g.win.__gl, B = X.BLOOM;
  g.key("Enter"); for (let i = 0; i < 5; i++) g.frame();
  let d0 = L.draws; g.frame();
  console.log("bloom spento, nessuna distorsione: nessun passaggio, si vede il Canvas", L.draws - d0, X.cv.style.opacity, ok(L.draws === d0 && X.cv.style.opacity !== "0"));
  const Wp = spyOn(B, "warp"), Bd = spyOn(B, "band");
  vortexAt(X, { x: 180, y: 300, vy: -130 }); for (let i = 0; i < 20; i++) g.frame();
  Wp.length = 0; d0 = L.draws; g.frame();
  const main = Wp.find((a) => a[4] > 0), wake = Wp.filter((a) => a[4] < 0);
  console.log("buco nero: distorsione al centro (raggio > 32, torsione positiva)", !!main && main[2] > 32, "· scia che si richiude dietro", wake.length,
    "· più debole del centro", wake.every((a) => a[3] < main[3]), "· sotto il buco nero", wake.every((a) => a[1] > main[1]),
    ok(main && main[2] > 32 && wake.length >= 2 && wake.every((a) => a[3] < main[3] && a[1] > main[1])));
  console.log("bloom spento con la distorsione: composizione accesa, un passaggio solo", L.draws - d0, "· Canvas nascosto", X.cv.style.opacity === "0", ok(L.draws - d0 === 1 && X.cv.style.opacity === "0"));
  X.spawnEnt({ x: 0, y: 230, t: 5, age: 1, dead: false, update(dt) { this.age += dt; }, draw() { X.FX.disrField(this, 180, 560, 21); } });
  g.frame(); Bd.length = 0; g.frame();
  console.log("campo del Disruption Drone: fascia alla sua altezza", Bd.length && Bd[0].slice(0, 3).map((v) => +v.toFixed(2)).join("/"), ok(Bd.length === 1 && Bd[0][0] === 230 && Bd[0][1] === 21 && Bd[0][2] > 0.9 * KD && Bd[0][2] <= KD + 1e-9));
  // 1.58.1: esplosione finale, fascia più forte del campo che si allarga spegnendosi
  const bl = (t) => { const o = { t, dead: false, update() {}, draw() { X.FX.disrBlast(this, 400, 21); } }; X.spawnEnt(o); Bd.length = 0; g.frame(); o.dead = true; return Bd.find((a) => a[0] === 400); };
  const b0 = bl(0.35), b1 = bl(0.1);
  console.log("esplosione finale: fascia forte all’inizio", b0 && +b0[2].toFixed(2), "· poi più larga e più debole", b1 && b1[1] > b0[1] && b1[2] < b0[2], ok(b0 && b0[2] > 1.2 * KD && b0[2] <= 1.6 * KD + 1e-9 && b0[1] === 21 && b1 && b1[1] > 21 && b1[2] < b0[2]));
  // 1.58.2: varchi del wormhole, l’ingresso risucchia (pull positivo), l’uscita espelle (negativo) e gira al contrario
  { const A = { x: 100, y: 400 }, Bq = { x: 250, y: 200 }, o = { t: 3, dead: false, update() {}, draw() { X.FX.portals(this, A, 22, Bq); } }; X.spawnEnt(o);
    Wp.length = 0; g.frame(); o.dead = true;
    const iA = Wp.find((a) => a[0] === 100 && a[1] === 400), iB = Wp.find((a) => a[0] === 250 && a[1] === 200);
    console.log("varchi: ingresso risucchia", iA && iA[5] > 0, "· uscita espelle", iB && iB[5] < 0, "· girano al contrario", iA && iB && iA[4] * iB[4] < 0,
      ok(iA && iB && iA[5] > 0 && iB[5] < 0 && iA[4] * iB[4] < 0)); }
  // 1.58.5: Campo laser, calore lungo il raggio solo col laser
  { const Hz = spyOn(B, "haze"), mk = (lz) => { const o = { y: 450, t: 5, age: 1, lz, dead: false, update() {}, draw() { X.FX.disrField(this, 180, 560, 21); } }; X.spawnEnt(o); Hz.length = 0; g.frame(); o.dead = true; return Hz.filter((a) => a[0] === 450).length; };
    const no = mk(null), si = mk({ segs: [{ x1: 14, y1: 450, x2: 346, y2: 450 }], w: 8 });
    console.log("Campo laser: calore attorno al raggio", si, "· campo senza laser", no, ok(si === 1 && no === 0)); }
  // 1.58.6: Campo amplificato, la fascia vibra di più col danno (fino al doppio)
  { const amp = (a) => { const o = { y: 470, t: 5, age: 1, amp: a, dead: false, update() {}, draw() { X.FX.disrField(this, 180, 560, 21); } }; X.spawnEnt(o); Bd.length = 0; g.frame(); o.dead = true; const b = Bd.find((v) => v[0] === 470); return b ? b[2] : 0; };
    const a1 = amp(1), a2 = amp(2), a4 = amp(4);
    console.log("Campo amplificato: forza della fascia", [a1, a2, a4].map((v) => +v.toFixed(2)).join(" → "), ok(a1 > 0.9 * KD && a2 > a1 && a4 > a2 && a4 <= 2 * KD + 1e-9)); }
  X.spawnEnt({ x: 0, y: 330, t: 5, age: 0.1, dead: false, update() {}, draw() { X.FX.disrField(this, 180, 560, 21); } });
  Bd.length = 0; g.frame();
  console.log("campo ancora in formazione (droni in volo): nessuna fascia per lui", Bd.filter((a) => a[0] === 330).length, ok(!Bd.some((a) => a[0] === 330)));
  X.pauseGame(); d0 = L.draws; Wp.length = 0; g.frame();
  console.log("in pausa: nessuna distorsione, si vede il Canvas", L.draws - d0, X.cv.style.opacity, ok(X.state() === "pause" && L.draws === d0 && X.cv.style.opacity !== "0"));
  console.log("errori JS:", g.errors.length ? g.errors[0] : "nessuno", ok(!g.errors.length));
}
{
  const g = makeGame({ patch: (h) => GLI(hook(h)), settings: { graphics: "hd2d", bloom: true } }), X = g.win.__x, L = g.win.__gl;
  g.key("Enter"); for (let i = 0; i < 5; i++) g.frame();
  vortexAt(X, { x: 180, y: 300 }); g.frame(); const d0 = L.draws; g.frame();
  console.log("bloom acceso con la distorsione: bloom e composizione come prima (6 passaggi)", L.draws - d0, ok(L.draws - d0 === 6));
}
{
  const g = makeGame({ patch: (h) => GLI(hook(h)), settings: { graphics: "classic" } }), X = g.win.__x;
  g.key("Enter"); g.frame(); vortexAt(X, { x: 180, y: 300 }); for (let i = 0; i < 10; i++) g.frame();
  console.log("classica con WebGL: nessuna composizione, buco nero senza errori", X.BLOOM, g.errors.length, ok(X.BLOOM === null && !g.errors.length));
}
// 1.58.11: scissione del meteorite (metà e quarti veri, pezzi sfalsati in altezza [Marco], crepa e schegge senza distorsioni), morte di boss e mini-boss
// (crepe e scoppio, onda d’urto dopo la prima parte), alati della Nave madre che escono da sotto le ali, scia dei Droni kamikaze; in classica niente effetti nuovi
const blk11 = (gfx) => {
  const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, splitRock, spawn, FIRE: () => FIRE, clock: () => clock,"])), settings: { graphics: gfx, bloom: false } }), X = g.win.__x, B = X.BLOOM;
  g.key("Enter"); g.frame();
  const foe = (x, y, d) => { X.spawn({ enemy: "brute", x }); const e = X.enemies()[X.enemies().length - 1]; e.y = y; e.hp = e.maxHp = 1e9; e.speed = 0; e.curSpeed = 0; if (d) e.def = Object.assign({}, e.def, d); return e; };
  const R = { err: 0 };
  // meteorite: due metà (tagli verticali, una sale e una scende), poi quarti (tagli orizzontali, più distanti); niente onda d’urto
  const m = foe(180, 300, { giant: true, look: "bigrock", r: 120, type: "physical", split: 2 });   // non boss: uccidere i pezzi non chiude il livello
  const Wp = B ? spyOn(B, "warp") : [], n0 = X.ents().length; X.splitRock(m); const fx0 = X.ents().slice(n0);
  const h = X.enemies().slice(-2); h.forEach((p) => { p.speed = 0; p.curSpeed = 0; });
  R.burst = fx0.filter((o) => o.seed != null && o.giant).length; R.shock = fx0.filter((o) => o.k != null).length;
  R.halves = h.length === 2 && h.every((p) => p.cuts && p.cuts.length === 1 && p.cuts[0].ax === "x") && h[0].cuts[0].keep === -1 && h[1].cuts[0].keep === 1 && Math.abs(Math.abs(h[0].y - h[1].y) - 72) < 0.01 && Math.abs(h[0].y + h[1].y - 600) < 0.01;
  R.slide = h.every((p) => p.slide && Math.abs(p.x + p.slide.dx - 180) < 0.01 && Math.abs(p.y + p.slide.dy - 300) < 0.01);
  for (let i = 0; i < 3; i++) g.frame(); Wp.length = 0; g.frame(); R.warp = Wp.filter((a) => Math.hypot(a[0] - 180, a[1] - 300) < 150).length;
  X.splitRock(h[0]); const q = X.enemies().slice(-2);
  R.quarters = q.every((p) => p.cuts.length === 2 && p.cuts[1].ax === "y") && Math.abs(Math.abs(q[0].x - q[1].x) - 2 * 0.85 * 60) < 0.01;
  // il pezzo si disegna come una metà: le fiamme in shader solo sul suo tratto di bordo (meno del meteorite intero)
  if (B) { const F = X.FIRE(), Fa = []; const add = F.add; F.add = function (...a) { Fa.push(a); return add.apply(this, a); }; for (let i = 0; i < 12; i++) g.frame();
    const big = foe(180, 470, { giant: true, look: "bigrock", r: 120, type: "physical" }); Fa.length = 0; g.frame(); const whole = Fa.filter((a) => Math.hypot(a[0] - big.x, a[1] - big.y) < 140).length;
    const pc = h[1]; Fa.length = 0; g.frame(); R.fire = [whole, Fa.filter((a) => Math.hypot(a[0] - pc.x, a[1] - pc.y) < 90).length]; big.hp = 0; }
  // Asteroide maggiore: pezzi alla stessa altezza, senza tagli
  const mj = foe(100, 250, { split: 1 }); X.splitRock(mj); const mp = X.enemies().slice(-2); R.minor = mp[0].y === mp[1].y && !mp[0].cuts && !mp[1].cuts;
  for (const e of X.enemies()) e.hp = 0; for (let i = 0; i < 40; i++) g.frame();
  // Nave madre: gli alati partono da sotto le ali (metà a sinistra, metà a destra) e scivolano al loro posto in 0,45 s
  const c = foe(180, -400, { giant: true, look: "carrier", name: "Nave madre", box: [60, 135], r: 60, type: "force", gl: 1 }); c.rel = [true, true, true];   // non boss, come sopra
  g.frame(); c.y = 200; c.rel = [false, true, true]; const k1 = X.enemies().length; g.frame(); const ws = X.enemies().slice(k1);
  const sx = ws.map((w) => Math.round(w.x + w.slide.dx - c.x)), sy = ws.map((w) => Math.round(w.y + w.slide.dy));
  R.wings = ws.length >= 6 && ws.every((w) => w.slide.d === 0.45) && sx.filter((v) => Math.abs(v + 60 * 1.94) <= 1.5).length === ws.length / 2 && sx.filter((v) => Math.abs(v - 60 * 1.94) <= 1.5).length === ws.length / 2
    && sy.every((v) => v === sy[0] && Math.abs(v - (c.y + 40.5)) <= 2);   // sotto l’ala, dove era agganciato il caccia esterno (la nave intanto scende un poco)
  for (const e of X.enemies()) e.hp = 0;
  // drone kamikaze: scia (ultime posizioni nel disegno) e lingua di fuoco; senza lancio niente scia
  const kd = X.spawnEnt({ x: 100, y: 500, lvl: 2, kami: 3, dead: false, update(dt) { this.y -= 150 * dt; }, draw() { X.FX.hiveDrone(this); } }); for (let i = 0; i < 8; i++) g.frame();
  R.trail = kd.fxTr ? kd.fxTr.length : 0; kd.kami = 0; g.frame(); R.trailOff = kd.fxTr === null; kd.dead = true;
  // morte di un boss: crepe e scoppio, onda d’urto dopo la prima parte. Pezzo di un gruppo (grp) e un nemico che resta in campo: niente carte
  // né fine dell’ondata, così il gioco continua e l’onda d’urto arriva
  foe(300, 100); const b = foe(180, 260, { r: 26 }); b.boss = true; b.grp = { left: 2 }; const old = new Set(X.ents()); b.dead = true; g.frame();   // insieme, non indice: le entità finite escono dalla lista
  const fresh = () => X.ents().filter((o) => !old.has(o) && (old.add(o), true));
  R.boom = fresh().filter((o) => o.pre != null).length; let shk = 0; for (let i = 0; i < 40; i++) { g.frame(); shk += fresh().filter((o) => o.k != null && o.x === 180).length; } R.bshock = shk;
  R.err = g.errors.length; return R;
};
{
  const h = blk11("hd2d"), c = blk11("classic");
  const okH = h.burst === 1 && h.shock === 0 && h.halves && h.slide && h.warp === 0 && h.quarters && h.fire[0] >= 20 && h.fire[1] > 0 && h.fire[1] < h.fire[0] && h.minor && h.boom === 1 && h.bshock === 1 && h.wings && h.trail > 2 && h.trailOff;
  const okC = c.burst === 0 && c.halves && c.minor && c.boom === 0 && c.bshock === 0 && c.wings && c.trail === 0;
  console.log("effetti 1.58.11 HD-2D: crepa", h.burst, "onda", h.shock, "· metà", h.halves, "scivolano", h.slide, "· distorsione", h.warp, "· quarti", h.quarters, "· fiamme intero/pezzo", h.fire,
    "· maggiore", h.minor, "· morte del boss", h.boom, "onda", h.bshock, "· alati", h.wings, "· scia", h.trail, h.trailOff, "· classica", c.burst, c.boom, c.trail, "· errori", h.err + c.err, ok(okH && okC && !h.err && !c.err));
}
// 1.58.12: quinto blocco (solo disegno): scintilla dove arriva il colpo dell’Hive e scia del colpo, gusci (riflesso, poi frammenti), rigenerazione
// (anello e crocette), eliche dei pacchi, aura dei ranger (scintille attorno alla sfera; il cubo di supporto dondola [Marco]); in classica niente di nuovo
const blk12 = (gfx) => {
  const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, hiveShotFx, spawn,"], ["ctx.rotate(sw);", "ctx.rotate(sw); (window.__sw = window.__sw || []).push(sw);"])), settings: { graphics: gfx, bloom: false } }), X = g.win.__x;
  g.key("Enter"); g.frame();
  const R = {};
  // colpo dell’Hive: alla fine del volo (0,14 s) in HD-2D nasce la scintilla, che dura 0,2 s; la scia del colpo tiene al massimo 5 posizioni
  const d = { x: 180, y: 520 }, e = { x: 180, y: 300 }, old = new Set(X.ents()); X.hiveShotFx(d, e, 2, 0, 1);
  const shot = X.ents().find((o) => !old.has(o)); for (let i = 0; i < 4; i++) g.frame(); R.tr = shot.fxTr ? shot.fxTr.length : 0;
  let hit = null; for (let i = 0; i < 12 && !hit; i++) { g.frame(); hit = X.ents().find((o) => !old.has(o) && o !== shot && o.a != null); }
  R.hit = !!hit && hit.lvl === 2 && Math.abs(hit.a + Math.PI / 2) < 0.01 && Math.abs(hit.y - 300) < 30; R.hitEnd = false;
  if (hit) { for (let i = 0; i < 20; i++) g.frame(); R.hitEnd = !X.ents().includes(hit); }
  // disegni nuovi: gusci (intero e mentre svanisce), rigenerazione, pacco con le eliche, ranger sfera e cubo
  const draw = (o) => X.spawnEnt(Object.assign({ dead: false, update() {} }, o));
  draw({ draw() { X.FX.husk({ x: 120, y: 300, r: 20, t: 3, max: 4 }); X.FX.husk({ x: 240, y: 300, r: 20, t: 0.3, max: 4 }); } });
  const f = X.enemies()[0] || (X.spawn({ enemy: "brute", x: 180 }), X.enemies()[0]); f.healT = 0.5; f.healC = "#3fe0a0"; f.hp = f.maxHp = 1e9;
  draw({ draw() { X.FX.gift({ x: 180, y: 200, kind: "frags", t: 6, phase: "hold", age: 1 }); } });
  draw({ draw() { X.FX.ranger({ x: 100, y: 560, bob: 0, type: "energy", d: { role: "conv" } }); X.FX.ranger({ x: 260, y: 560, bob: 0, type: "fire", d: { role: "sup", letter: "α" } }); } });
  g.win.__sw = []; for (let i = 0; i < 30; i++) g.frame();
  const sw = g.win.__sw; R.sw = sw.length ? Math.max(...sw) - Math.min(...sw) : 0; R.swMax = sw.length ? Math.max(...sw.map(Math.abs)) : 0;
  R.err = g.errors.length; return R;
};
{
  const h = blk12("hd2d"), c = blk12("classic");
  console.log("effetti 1.58.12 HD-2D: scia del colpo", h.tr, "· scintilla all’arrivo", h.hit, "finisce", h.hitEnd, "· dondolio del cubo", +h.sw.toFixed(3), "max", +h.swMax.toFixed(3),
    "· classica: scintilla", c.hit, "dondolio", c.sw, "· errori", h.err + c.err, ok(h.tr >= 2 && h.tr <= 5 && h.hit && h.hitEnd && h.sw > 0.02 && h.swMax <= 0.14 && !c.hit && c.sw === 0 && !h.err && !c.err));
}
// 1.58.18: gruppo F, solo disegno HD-2D. Uno sfondo per modalità (Standard, Epica con nebulosa e rovine, Protezione con stelle lontane, montagne a piramide
// e relitti), Luna con la fase del calendario solo nella Protezione, stelle cadenti e comete dal clock; in classica niente di tutto questo; nessun errore
{
  const run = (gfx) => {
    const rec = (k) => "(window.__gf = window.__gf || {})." + k + " = (window.__gf." + k + " || 0) + 1; ";
    const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, setMode: (m) => { mode = m; }, setClock: (t) => { clock = t; }, spawn,"],
      ...(gfx === "hd2d" ? [["function drawMoon(x, y, R) {", "window.__mp = moonPhase; window.__bgs = () => HD.bgs;\nfunction drawMoon(x, y, R) { " + rec("luna")],
        ["  if (t > 0 && t < 0.7 && hash2(n, 92) < 0.75) {", "  if (t > 0 && t < 0.7 && hash2(n, 92) < 0.75) { " + rec("stella")], ["  if (c > 0 && c < 9) {", "  if (c > 0 && c < 9) { " + rec("cometa")],
        ["function bgCloudNebula(put, blend, w, hz) {", "function bgCloudNebula(put, blend, w, hz) { " + rec("nebulosa")], ["function bgSpires(put, w, hz) {", "function bgSpires(put, w, hz) { " + rec("montagne")],
        ["function bgRuins(put, w, hz, F) {", "function bgRuins(put, w, hz, F) { " + rec("rovine")]] : []))), settings: { graphics: gfx, bloom: false } }), X = g.win.__x;
    g.key("Enter"); g.frame();
    const R = {}, cnt = () => Object.assign({}, g.win.__gf || {});
    for (const m of ["standard", "epic", "planet"]) { X.setMode(m); g.frame(); g.frame(); R[m] = cnt(); }
    X.setMode("planet"); X.setClock(45 * 3 + 6 + 4.5); g.frame(); for (let t = 0; t < 30 && !(g.win.__gf || {}).stella; t += 0.2) { X.setClock(t); g.frame(); }   // in 30 s almeno una stella cadente
    R.fin = cnt(); R.bgs = g.win.__bgs ? Object.keys(g.win.__bgs()).sort().join(",") : "";
    const mp = g.win.__mp; R.fasi = mp ? [mp(Date.UTC(2024, 0, 11, 11, 57)), mp(Date.UTC(2024, 0, 25, 17, 54)), mp(Date.UTC(2024, 0, 18, 3, 53))] : null;   // nuova, piena, primo quarto
    R.err = g.errors.length; return R;
  };
  const h = run("hd2d"), c = run("classic"), f = h.fin, F = h.fasi || [];
  const fasiOk = F.length === 3 && (F[0] < 0.02 || F[0] > 0.98) && Math.abs(F[1] - 0.5) < 0.02 && Math.abs(F[2] - 0.25) < 0.03;
  console.log("gruppo F (1.58.18) HD-2D: sfondi", h.bgs, "· luna in Standard", h.standard.luna || 0, "in Epica", (h.epic.luna || 0) - (h.standard.luna || 0), "in Protezione", (h.planet.luna || 0) - (h.epic.luna || 0),
    "· nebulosa", f.nebulosa || 0, "rovine", f.rovine || 0, "montagne", f.montagne || 0, "· stella cadente", f.stella || 0, "cometa", f.cometa || 0, "· fasi", F.map((x) => x.toFixed(3)).join(" "),
    "· classica", JSON.stringify(c.fin), "· errori", h.err + c.err,
    ok(h.bgs === "epic,planet,std" && !h.standard.luna && !h.epic.luna && h.planet.luna > 0 && f.nebulosa === 1 && f.rovine === 1 && f.montagne === 1 && f.stella > 0 && f.cometa > 0 && fasiOk
      && JSON.stringify(c.fin) === "{}" && !h.err && !c.err));
}
// 1.58.17: gruppo E, solo disegno HD-2D. Pacco sconfitto: nastro e coriandoli sopra il rullo del premio (FX.giftPop); pacco che se ne va: eliche più veloci
// e scia di fumo. In classica nessuna chiamata, in nessuna delle due grafiche errori
{
  const run = (gfx) => {
    const rec = (k) => "(window.__ge = window.__ge || {})." + k + " = (window.__ge." + k + " || 0) + 1; ";
    const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, spawnGift, giftHit, gift: () => gift, setState: (s) => { state = s; }, spawn,"],
      ...(gfx === "hd2d" ? [["const t = o.t, c = o.c, C = [", rec("pop") + "const t = o.t, c = o.c, C = ["], ["for (let k = 0; k < 6; k++) { const an = hash2(Math.round(q.y), k)", rec("fumo") + "for (let k = 0; k < 6; k++) { const an = hash2(Math.round(q.y), k)"]] : []))), settings: { graphics: gfx, bloom: false } }), X = g.win.__x;
    g.key("Enter"); g.frame();
    const R = {};
    X.spawnGift({ wave: 1, kind: "arsenal", done: false }); let q = X.gift(); q.y = 330; q.phase = "float"; q.hp = q.maxHp = 1e12; q.t = 0.001;
    for (let i = 0; i < 30; i++) g.frame();
    R.fumo = (g.win.__ge || {}).fumo || 0;
    X.setState("play"); X.spawnGift({ wave: 1, kind: "frags", done: false }); q = X.gift(); q.y = 300; q.phase = "float"; q.hp = q.maxHp = 1e12; q.t = 99; g.frame();
    X.giftHit(2e12); for (let i = 0; i < 10; i++) g.frame(); R.st = X.state();
    R.pop = (g.win.__ge || {}).pop || 0; R.err = g.errors.length; return R;
  };
  const h = run("hd2d"), c = run("classic");
  console.log("gruppo E (1.58.17) HD-2D: fumo", h.fumo, "coriandoli", h.pop, "sopra", h.st, "· classica fumo", c.fumo, "coriandoli", c.pop, "· errori", h.err + c.err,
    ok(h.fumo > 0 && h.pop > 0 && h.st === "giftReel" && c.fumo + c.pop === 0 && !h.err && !c.err));
}
// 1.58.16: gruppo D. Logica: i colpi partono dalla bocca delle torrette (MOUNT/muzzle), con la testa girata verso il bersaglio. Solo disegno, dalla 1.60.0
// in tutte e due le grafiche (prima solo HD-2D): teste che mirano (turretAimDraw in HD-2D, aimHead nella classica), botola negli slot vuoti, uscita dal suolo,
// anello del livello, polvere del guardiano, bossoli e scintille d’impatto
{
  const run = (gfx) => {
    const rec = (k) => "(window.__gd = window.__gd || {})." + k + " = (window.__gd." + k + " || 0) + 1; ";
    const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, turretMuzzle, MOUNT, slots: () => slots, player: () => player, newTurret, GROUND_Y, spawn,"],
      ...(gfx === "hd2d" ? [["function turretAimDraw(id, x, g, c, s) {", "function turretAimDraw(id, x, g, c, s) { " + rec("mira")], ["hatch = function hatch(x, g, k, a) {", "hatch = function hatch(x, g, k, a) { if (k > 0) " + rec("aperta") + " else " + rec("chiusa")]]
        : [["function aimHead(s, id, x, g, head) {", "function aimHead(s, id, x, g, head) { " + rec("mira")], ["function hatch(x, g, k, a) {                     //", "function hatch(x, g, k, a) { if (k > 0) " + rec("aperta") + " else " + rec("chiusa") + " //"]]),
      ["if (u >= 0 && u < 1.1) levelFx(s, u);", "if (u >= 0 && u < 1.1) { " + rec("livello") + " levelFx(s, u); }"], ["DUST.push({", rec("polvere") + "DUST.push({"])), settings: { graphics: gfx, bloom: false } }), X = g.win.__x;
    g.key("Enter"); g.frame();
    const R = {}, S = X.slots();
    X.spawn({ enemy: "brute", x: 300 }); const e = X.enemies()[X.enemies().length - 1]; e.hp = e.maxHp = 1e9; e.speed = 0; e.curSpeed = 0;
    X.spawnEnt({ dead: false, update() { e.x = 300; e.y = 360; e.hp = 1e9; }, draw() {} });
    const rail = X.newTurret("rail", 0), m0 = X.turretMuzzle(rail, 0, null), m1 = X.turretMuzzle(rail, 0, e), M = X.MOUNT.rail;
    R.bocca = Math.abs(m0.x - rail.x) < 1e-9 && Math.abs(m0.y - (X.GROUND_Y - M.py + M.m[0][1])) < 1e-9 && m1.x > rail.x + 10 && m1.y > m0.y;   // dritta e girata a destra
    S[0] = rail; S[3] = null;
    const seen = new Set(X.ents()); let cas = 0, spk = 0;
    for (let i = 0; i < 60; i++) { g.frame(); for (const o of X.ents()) if (!seen.has(o)) { seen.add(o); if (o.rot != null && o.n != null) cas++; if (o.kind != null && Math.abs(o.t - 0.2) < 0.06) spk++; } }
    R.cas = cas; R.spk = spk;
    for (let i = 0; i < 60; i++) g.frame();       // l’uscita dal suolo è finita
    S[0].level++; g.frame(); g.frame();
    X.player().targetX = 40; for (let i = 0; i < 10; i++) g.frame();
    R.d = Object.assign({}, g.win.__gd || {}); R.err = g.errors.length; return R;
  };
  const h = run("hd2d"), c = run("classic"), tutto = (R) => !!(R.d.mira && R.d.chiusa && R.d.aperta && R.d.livello && R.d.polvere && R.cas && R.spk);
  const conta = (R) => ["mira", "chiusa", "aperta", "livello", "polvere"].map((k) => k + " " + (R.d[k] || 0)).join(", ") + ", bossoli " + R.cas + ", scintille " + R.spk;
  console.log("gruppo D (1.58.16, classica dalla 1.60.0) bocca del Railgun:", h.bocca, c.bocca, "· HD-2D", conta(h), "· classica", conta(c), "· errori", h.err + c.err,
    ok(h.bocca && c.bocca && tutto(h) && tutto(c) && !h.err && !c.err));
}
// 1.58.15: gruppo C. Scuotimento dello schermo (in tutte e due le grafiche, spento dalle Opzioni) all’ingresso dei boss; in HD-2D crepe della cupola
// sotto il 30%, allarme sotto il 25%, onda di luce dopo un’ondata ripulita (quando si torna a giocare), crollo alla sconfitta, fuochi alla vittoria
{
  const run = (gfx) => {
    const rec = (k) => "(window.__gc = window.__gc || {})." + k + " = (window.__gc." + k + " || 0) + 1; ";
    const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, shake, shakeOff, endWave, domeSweepN: () => domeSweepN, shakeT: () => shakeT, setDome(v) { domeHp = v; }, domeMax: () => domeMax, setState(s) { state = s; }, spawn,"],
      ...(gfx === "hd2d" ? [["function domeCracks(frac) {", "function domeCracks(frac) { " + rec("crepe")], ["if (state === \"play\" && frac < 0.25) {", "if (state === \"play\" && frac < 0.25) { " + rec("allarme")],
        ["DOMEFX.pend = false; DOMEFX.sweepAt = clock;", "DOMEFX.pend = false; DOMEFX.sweepAt = clock; " + rec("onda")], ["lost0(); const t = end(\"lost\");", "lost0(); const t = end(\"lost\"); " + rec("crollo")],
        ["won0(); const t = end(\"won\")", rec("fuochi") + "won0(); const t = end(\"won\")"]] : []))), settings: { graphics: gfx, bloom: false } }), X = g.win.__x;
    g.key("Enter"); g.frame();
    const R = {};
    X.spawn({ enemy: "brute", x: 100 }); const e0 = X.enemies()[X.enemies().length - 1]; e0.hp = e0.maxHp = 1e9; e0.speed = 0; e0.curSpeed = 0;
    X.spawn({ def: Object.assign({}, e0.def, { boss: true }), x: 200 }); X.enemies()[X.enemies().length - 1].hp = 1e9;
    R.boss = X.shakeT() > 0; R.on = !!X.shakeOff();
    X.settings.shake = false; R.off = X.shakeOff() === null; X.settings.shake = true;
    for (let i = 0; i < 30; i++) g.frame(); R.fine = X.shakeT() === 0 && X.shakeOff() === null;
    g.win.__gc = {}; X.setDome(X.domeMax() * 0.2); g.frame(); R.crepe = g.win.__gc.crepe || 0; R.allarme = g.win.__gc.allarme || 0;
    X.setDome(X.domeMax() * 0.5); g.win.__gc = {}; g.frame(); R.sano = (g.win.__gc.crepe || 0) + (g.win.__gc.allarme || 0);
    const n0 = X.domeSweepN(); X.endWave(); R.sweepN = X.domeSweepN() - n0; X.setState("play"); g.frame(); g.frame(); R.onda = (g.win.__gc || {}).onda || 0;
    X.setState("lost"); g.frame(); R.crollo = g.win.__gc.crollo || 0;
    X.setState("won"); g.frame(); R.fuochi = g.win.__gc.fuochi || 0;
    R.err = g.errors.length; return R;
  };
  const h = run("hd2d"), c = run("classic");
  console.log("gruppo C (1.58.15) scuotimento: boss", h.boss, c.boss, "· attivo", h.on, c.on, "· spento dalle Opzioni", h.off, c.off, "· finisce", h.fine, c.fine,
    "· HD-2D crepe", h.crepe, "allarme", h.allarme, "a metà", h.sano, "· ondata ripulita", h.sweepN, c.sweepN, "onda", h.onda, "· crollo", h.crollo, "· fuochi", h.fuochi, "· errori", h.err + c.err,
    ok(h.boss && c.boss && h.on && c.on && h.off && c.off && h.fine && c.fine && h.crepe && h.allarme && h.sano === 0 && h.sweepN === 1 && c.sweepN === 1 && h.onda === 1 && h.crollo && h.fuochi && !h.err && !c.err));
}
// 1.58.14: gruppo B (solo disegno, HD-2D): ingresso dei boss (FX.warpIn, tolto nella 1.61.1: ora nessuna entità), morte leggera dei nemici normali (FX.foePop), pelle del Cristallo maggiore
// (FX.adaptShed), scia e scoppio degli intercettori, lente dello Spettro e lampeggio del Kamikaze (foeExtra); in classica nessuna entità nuova
{
  const run = (gfx) => {
    const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, onDeath, adaptShift, interceptor, spawn,"], ["function foeExtra(e) {", "function foeExtra(e) { (window.__fe = window.__fe || []).push(!!e.invis);"])), settings: { graphics: gfx, bloom: false } }), X = g.win.__x;
    g.key("Enter"); g.frame();
    const R = {}, fresh = (old) => X.ents().filter((o) => !old.has(o));
    X.spawn({ enemy: "brute", x: 100 }); const e0 = X.enemies()[X.enemies().length - 1]; e0.hp = e0.maxHp = 1e9; e0.speed = 0; e0.curSpeed = 0;
    let old = new Set(X.ents()); X.spawn({ def: Object.assign({}, e0.def, { boss: true }), x: 200 }); R.warp = fresh(old).filter((o) => "giant" in o || o.e === X.enemies()[X.enemies().length - 1]).length;   // 1.61.1: nessun effetto d’ingresso
    X.enemies()[X.enemies().length - 1].hp = 1e9;
    old = new Set(X.ents()); X.spawn({ def: Object.assign({}, e0.def, { boss: true, giant: true, box: [70, 30] }), x: 180 }); R.giant = fresh(old).filter((o) => "giant" in o).length;   // 1.61.1: niente iperspazio nemmeno per i giganti
    X.enemies().pop();                             // gigante finto (senza sagoma): solo per l’ingresso, non si disegna
    old = new Set(X.ents()); X.onDeath(e0); R.pop = fresh(old).filter((o) => o.r === e0.def.r && Math.abs(o.t - 0.28) < 1e-9).length;
    e0.adAcc = { fire: 10 }; e0.adN = 0; old = new Set(X.ents()); X.adaptShift(e0); R.shed = fresh(old).filter((o) => Math.abs(o.t - 0.7) < 1e-9 && o.e === e0 && typeof o.c === "string").length;
    X.interceptor(180, 300); X.spawnEnt({ proj: true, x: 186, y: 300, dead: false, update() {}, draw() {} }); old = new Set(X.ents()); g.frame(); g.frame();
    R.hit = fresh(old).filter((o) => Math.abs(o.t - 0.3) < 0.05 && o.x != null && !o.proj).length;
    old = new Set(X.ents()); X.interceptor(100, 400); const ic2 = fresh(old).find((o) => o.intercept); for (let i = 0; i < 4; i++) g.frame(); R.trail = ic2 && ic2.fxTr ? ic2.fxTr.length : 0;
    e0.invis = true; g.win.__fe = []; g.frame(); R.invis = (g.win.__fe || []).some((v) => v);
    R.err = g.errors.length; return R;
  };
  const h = run("hd2d"), c = run("classic");
  console.log("gruppo B (1.58.14) HD-2D: senza ingresso (1.61.1) boss", h.warp, "gigante", h.giant, "· morte leggera", h.pop, "· pelle", h.shed, "· intercettazione", h.hit, "scia", h.trail, "· Spettro", h.invis,
    "· classica", c.warp, c.pop, c.shed, c.hit, c.trail, "· errori", h.err + c.err,
    ok(h.warp === 0 && h.giant === 0 && h.pop === 1 && h.shed === 1 && h.hit === 1 && h.trail >= 3 && h.invis && c.warp + c.pop + c.shed + c.hit + c.trail === 0 && !h.err && !c.err));
}
// 1.58.13: gruppo A, stati sul corpo dei nemici (brina, scintille, contorni), solo disegno in HD-2D: disegnati per ogni stato, sui nemici normali
// e sui giganti, senza errori; in classica nessuno
{
  const run = (gfx) => {
    const g = makeGame({ patch: (h) => GLI(P(hook(h), ["function foeStatus(e) {", "function foeStatus(e) { (window.__fs = window.__fs || []).push([e.slowT > 0, e.paraT > 0, e.vulnT > 0, e.weakT > 0, !!e.def.giant]);"])), settings: { graphics: gfx, bloom: false } }), X = g.win.__x;
    g.key("Enter"); g.frame();
    const mk = (x, ks, d) => { X.spawn({ enemy: "brute", x }); const e = X.enemies()[X.enemies().length - 1]; e.y = 300; e.hp = e.maxHp = 1e9; e.speed = 0; e.curSpeed = 0; if (d) e.def = Object.assign({}, e.def, d); return [e, ks]; };
    const fs = [mk(40, ["slowT"]), mk(110, ["paraT"]), mk(180, ["vulnT"]), mk(250, ["weakT"]), mk(320, ["vulnT", "weakT"]), mk(180, ["slowT", "vulnT"], { giant: true, look: "bigrock", r: 60, type: "physical" })];
    X.spawnEnt({ dead: false, update() { for (const [e, ks] of fs) { e.y = 300; for (const k of ks) e[k] = 1; } }, draw() {} });
    for (let i = 0; i < 3; i++) g.frame(); g.win.__fs = []; g.frame();
    const L = g.win.__fs; return { slow: L.some((v) => v[0]), para: L.some((v) => v[1]), vuln: L.some((v) => v[2]), weak: L.some((v) => v[3]), giant: L.some((v) => v[4] && v[0] && v[2]), n: L.length, err: g.errors.length };
  };
  const h = run("hd2d"), c = run("classic");
  console.log("stati sul corpo (1.58.13) HD-2D: brina", h.slow, "scintille", h.para, "vulnerabilità", h.vuln, "indebolimento", h.weak, "gigante", h.giant, "· classica", c.n, "· errori", h.err + c.err,
    ok(h.slow && h.para && h.vuln && h.weak && h.giant && c.n === 0 && !h.err && !c.err));
}
// 1.58.8: blocco di effetti (solo disegno, HD-2D con WebGL): Doppia scarica più forte, Campo attrattivo (stretta), Collasso crescente,
// 1.58.10: boss giganti (meteorite: fiamme sul contorno della roccia, calore; raggio del Prisma: calore e una sola onda; disco: risucchio locale piccolo),
// nemici maggiori (lente del Riflesso, increspatura dell’immunità, calore dei cavi), barriera (gas, bordo delle abilità, urto sulla cupola),
// torrette e guardiano (fulmine globulare, mina che si arma, frenesia, Droni statici)
{
  const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, absorbFx, damage, domeHit, AB: () => AB, player: () => player, spawn, FIRE: () => FIRE,"])), settings: { graphics: "hd2d", bloom: false } }), X = g.win.__x, B = X.BLOOM, F = X.FIRE();
  g.key("Enter"); g.frame();
  const Wp = spyOn(B, "warp"), Sg = spyOn(B, "seg"), Fa = []; { const add = F.add; F.add = function (...a) { Fa.push(a); return add.apply(this, a); }; }
  const one = (draw) => { const o = { dead: false, update() {}, draw }; X.spawnEnt(o); Wp.length = 0; Sg.length = 0; Fa.length = 0; g.frame(); o.dead = true; return { w: Wp.filter((a) => a[0] === 100 && a[1] === 200), sg: Sg.slice(), s: Sg.length, f: Fa.slice() }; };
  const foe = (x, y) => { X.spawn({ enemy: "brute", x }); const e = X.enemies()[X.enemies().length - 1]; e.y = y; e.hp = e.maxHp = 1e9; e.speed = 0; e.curSpeed = 0; return e; };
  const m = foe(180, 470); m.def = Object.assign({}, m.def, { giant: true, look: "bigrock", r: 180 }); Fa.length = 0; Sg.length = 0; g.frame();
  const mf = Fa.filter((a) => Math.hypot(a[0] - m.x, a[1] - m.y) < 200), onRim = mf.length >= 25 && mf.every((a) => { const q = Math.hypot(a[0] - m.x, a[1] - m.y) / 180; return q > 0.75 && q < 1.08; }), met = onRim && Sg.filter((a) => a[0] === m.x).length === 1; m.hp = 0; g.frame();
  const ray = { x: 177, t: 0.75, y0: 150, y1: 310, boss: null }, atR = () => X.ents().filter((o) => o.x === 177 && o.y === 310 && o.k != null).length;
  const r1 = one(function () { X.FX.prismRay(ray); }), sh1 = atR(); one(function () { X.FX.prismRay(ray); }); const sh2 = atR();
  const d = foe(181, 260); d.def = Object.assign({}, d.def, { box: [150, 55] }); const n0 = X.ents().length; X.absorbFx(d); const ab = X.ents().slice(n0).find((o) => o.seed != null);
  Wp.length = 0; g.frame(); const aw = Wp.filter((a) => ab && Math.abs(a[0] - ab.x) < 1 && Math.abs(a[1] - ab.y) < 1), local = aw.length > 0 && aw.every((a) => a[2] <= 11 && a[4] === 0);
  const im = foe(80, 250); im.immT = 5; const n1 = X.ents().length; X.damage(im, 5, "physical", false, "laser"); X.damage(im, 5, "physical", false, "laser"); const rip = X.ents().slice(n1).filter((o) => Math.hypot(o.x - im.x, o.y - im.y) < 40 && o.t != null).length, hp = im.hp === 1e9;
  const lens = one(function () { X.FX.deflectOrb({ x: 100, y: 200, color: "#ffffff" }); }).w.length, cab = one(function () { d.rgTg = [im]; X.FX.regenCables(d); }).sg.filter((a) => a[0] === d.x && a[2] === im.x).length;
  const A = X.AB(); A.gasT = 5; A.gasH = 40; A.burnT = 5; A.burnDps = 0; Wp.length = 0; Sg.length = 0; g.frame(); const gas = Sg.length >= 6, aura = Wp.length >= 6; A.gasT = 0; A.burnT = 0;
  const n2 = X.ents().length; im.x = 133; im.y = 470; im.dmg = 0.001; X.domeHit(im); const hit = X.ents().slice(n2).filter((o) => o.x === 133 && o.k != null).length;
  const tb = one(function () { X.FX.teslaBall({ x: 100, y: 200, age: 1 }); }).w.length, mn = one(function () { X.FX.aeroMine({ x: 100, y: 200, age: 0.1 }); }).w.length, mn2 = one(function () { X.FX.aeroMine({ x: 100, y: 200, age: 2 }); }).w.length;
  const hs = one(function () { X.FX.hiveSparks({ x: 100, y: 200, lvl: 2 }); }).w.length;
  const p = X.player(); Sg.length = 0; g.frame(); const fz0 = Sg.length; p.st.frenzyT = 5; Sg.length = 0; g.frame(); const fz = Sg.length - fz0; p.st.frenzyT = 0;
  for (const e of X.enemies()) e.hp = 0;
  const ok10 = met && r1.sg.filter((a) => a[0] === 177).length === 1 && sh1 === 1 && sh2 === 1 && local && rip === 1 && hp && lens === 1 && cab === 1 && gas && aura && hit === 1 && tb === 1 && mn === 1 && mn2 === 0 && hs === 1 && fz === 1 && !g.errors.length;
  console.log("effetti 1.58.10: meteorite", mf.length, onRim, "· prisma", r1.sg.filter((a) => a[0] === 177).length, sh1, sh2, "· disco locale", local, "· immunità", rip, hp, "· lente", lens, "cavi", cab, "· gas", gas, "bordo", aura, "cupola", hit,
    "· teslacoil", tb, "mina", mn, mn2, "droni", hs, "frenesia", fz, "· errori", g.errors.length, ok(ok10));
}
// 1.58.9: Barriera Repulsiva (onda che spinge lo spazio: 7 punti sul fronte, solo quelli dentro lo schermo), nemici in fiamme (una lingua per sorgente, anche sui giganti; niente fiamme nei pixel del teletrasporto),
// calore lungo i raggi di Laser e Beam (seg, mai sul Campo laser, che ha il suo), lenti della bolla Gamma e del colpo caricato, crepitio delle sfere elettriche
{
  const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, discharge, shockFx, spawn, FIRE: () => FIRE,"])), settings: { graphics: "hd2d", bloom: false } }), X = g.win.__x, B = X.BLOOM, F = X.FIRE();
  g.key("Enter"); g.frame();
  const Wp = spyOn(B, "warp"), Sg = spyOn(B, "seg"), Fa = []; { const add = F.add; F.add = function (...a) { Fa.push(a); return add.apply(this, a); }; }
  const one = (draw) => { const o = { dead: false, update() {}, draw }; X.spawnEnt(o); Wp.length = 0; Sg.length = 0; Fa.length = 0; g.frame(); o.dead = true; return { w: Wp.length, s: Sg.length, f: Fa.slice() }; };
  const dome = one(function () { X.FX.domeWave({ t: 0.4, side: 1 }); }).w;
  X.spawn({ enemy: "wisp", x: 120 }); X.spawn({ enemy: "brute", x: 240 }); const [s1, b1] = X.enemies().slice(-2);
  for (const e of [s1, b1]) { e.y = 300; e.hp = e.maxHp = 1e9; e.speed = 0; e.curSpeed = 0; e.burnT = 30; e.burnDps = 0; }
  Fa.length = 0; g.frame(); const near = (e) => Fa.filter((a) => Math.abs(a[0] - e.x) < e.def.r && a[1] < e.y && a[1] > e.y - e.def.r), fs = near(s1), fb = near(b1);
  const smallIn = fs.length === 2 && fs.every((a) => a[2] < fb[0][2]), bigIn = fb.length === 3;
  for (const e of [s1, b1]) e.burnT = 0; Fa.length = 0; g.frame(); const off = near(s1).length + near(b1).length;
  const lz = one(function () { X.FX.laserRays([{ segs: [{ x1: 120, y1: 470, x2: 200, y2: 200 }], w: 8 }]); }).s, fld = one(function () { X.FX.laserRays([{ segs: [{ x1: 14, y1: 450, x2: 346, y2: 450 }], w: 8, field: true }]); }).s;
  const bm = one(function () { X.FX.beamLinks({ links: [[{ x: 60, y: 300 }, { x: 330, y: 300 }]] }); }).s;
  const bub = one(function () { X.FX.bubble({ x: 100, y: 200, age: 1, seed: 0 }); }).w, ch = one(function () { X.FX.guardBullet({ x: 100, y: 200, vx: 0, vy: -1 }, true); }).w;
  const orb = one(function () { X.FX.teslaOrb({ x: 100, y: 200, r: 30, t: 2, age: 1 }); }).w + one(function () { X.FX.fieldOrb({ x: 100, y: 200 }); }).w;
  const ok9 = dome >= 3 && smallIn && bigIn && off === 0 && lz === 1 && fld === 0 && bm === 1 && bub === 1 && ch === 1 && orb === 2 && !g.errors.length;
  console.log("effetti 1.58.9: barriera", dome, "· fiamme cristallo", fs.length, "asteroide", fb.length, "spente", off, "· calore laser", lz, "campo", fld, "beam", bm,
    "· bolla", bub, "colpo caricato", ch, "sfere", orb, "· errori", g.errors.length, ok(ok9));
}
// Colpi di forza, onde d’urto delle esplosioni, fulmini, Railgun, calore dell’area in fiamme
{
  const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, discharge, shockFx, pushFx, bolt, zigzag, spawn,"], ["function shockRing(x, y, R, a, col) {", "function shockRing(x, y, R, a, col) { (window.__sr = window.__sr || []).push([x, y, R, a]);"])), settings: { graphics: "hd2d", bloom: false } }), X = g.win.__x, B = X.BLOOM;
  g.key("Enter"); g.frame();
  const Wp = spyOn(B, "warp"), Gp = spyOn(B, "grip");
  const peak = (fn, near) => { let m = 0; fn(); for (let i = 0; i < 26; i++) { Wp.length = 0; g.frame(); for (const a of Wp) if (near(a)) m = Math.max(m, a[2] * a[3]); } return m; };
  X.spawn({ enemy: "drone", x: 180 }); const e = X.enemies()[X.enemies().length - 1]; e.y = 300; e.hp = e.maxHp = 1e9; e.speed = 0;
  const atE = (a) => Math.abs(a[0] - e.x) < 1 && Math.abs(a[1] - e.y) < 1;
  // 1.58.19 (Marco): esplosioni senza deformazione; al suo posto un anello di luce (shockRing): si misura quello, e la deformazione deve essere zero
  const ring = (fn, near) => { g.win.__sr = []; let m = 0, w = 0; fn(); for (let i = 0; i < 26; i++) { Wp.length = 0; g.win.__sr = []; g.frame(); for (const a of g.win.__sr) if (near(a)) m = Math.max(m, a[2] * a[3]); w += Wp.filter(near).length; } return [m, w]; };
  const [d1, dw1] = ring(() => X.discharge(e, 0), atE), [d2, dw2] = ring(() => X.discharge(e, 0, true), atE);
  const fld = (grip) => { const o = { y: 450, t: 5, age: 1, grip, dead: false, update() {}, draw() { X.FX.disrField(this, 180, 560, 21); } }; X.spawnEnt(o); Gp.length = 0; g.frame(); o.dead = true; return Gp.filter((a) => a[0] === 450).length; };
  const vx = (gg) => { const o = { x: 100, y: 200, spin: 0, g: gg, dead: false, update() {}, draw() { X.FX.vortex(this, 32); } }; X.spawnEnt(o); Wp.length = 0; g.frame(); o.dead = true; const w = Wp.find((a) => a[0] === 100 && a[1] === 200); return w ? w[2] : 0; };
  const [sh, shw] = ring(() => X.shockFx(260, 400, 40, 1), (a) => a[0] === 260 && a[1] === 400);
  const pu = peak(() => X.pushFx(e), (a) => Math.abs(a[0] - e.x) < 1 && a[5] < 0);
  const bo = peak(() => X.bolt(X.zigzag(60, 100, 80, 220, 0), "#ffe04a", 0.3, 2), (a) => a[0] === 80 && a[1] === 220);
  const ok8 = d2 > d1 * 1.5 && dw1 + dw2 + shw === 0 && fld(true) === 1 && fld(false) === 0 && vx(2) > vx(1) && sh > 0 && pu > 0 && bo > 0 && !g.errors.length;
  console.log("effetti 1.58.8: doppia scarica (anello)", Math.round(d1), "→", Math.round(d2), "· stretta", fld(true), fld(false), "· collasso", Math.round(vx(1)), "→", Math.round(vx(2)),
    "· onda", Math.round(sh), "· deformazioni", dw1 + dw2 + shw, "· spinta", Math.round(pu), "· fulmine", Math.round(bo), "· errori", g.errors.length, ok(ok8));
}
// 1.58.7: Salva di schegge dei droni (combo Aeroblast): in HD-2D lo sparo deforma lo spazio e le schegge sono bombette con la scia;
// la salva dell’Aeroblast da sola (senza verso) non cambia; in classica nessun effetto nuovo
const salvoTry = (gfx, dir) => {
  const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, salvo, spawn,"])), settings: { graphics: gfx, bloom: false } }), X = g.win.__x, B = X.BLOOM;
  g.key("Enter"); g.frame();
  const Wp = B ? spyOn(B, "warp") : [], n0 = X.ents().length; X.salvo({ type: "aero", level: 1, up: {} }, 14, 300, 5, dir); const ne = X.ents().slice(n0);
  for (let i = 0; i < 4; i++) g.frame();
  return { n: ne.length, shock: ne.filter((o) => o.dir && o.t != null).length, force: ne.filter((o) => o.force).length, inw: Wp.filter((a) => a[5] < 0 && a[0] < 60).length, err: g.errors.length };
};
{
  const h = salvoTry("hd2d", 1), a = salvoTry("hd2d", 0), c = salvoTry("classic", 1);
  console.log("salva dei droni: HD-2D sparo", h.shock, "bombette", h.force, "onda", h.inw, "· Aeroblast da solo", a.shock, a.force, "· classica", c.shock, "· errori", h.err + a.err + c.err,
    ok(h.shock === 1 && h.force === 5 && h.inw > 0 && a.n === 5 && a.shock === 0 && a.force === 0 && c.shock === 0 && c.n === 5 && !(h.err + a.err + c.err)));
}
// 1.58.4: scarica distruttiva; dalla 1.58.19 (Marco) in HD-2D niente deformazione: un anello di luce che si allarga; l’anello di prima resta in tutte e due le grafiche
{
  const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, discharge, spawn,"], ["function shockRing(x, y, R, a, col) {", "function shockRing(x, y, R, a, col) { (window.__sr = window.__sr || []).push([x, y, R, a]);"])), settings: { graphics: "hd2d", bloom: false } }), X = g.win.__x, B = X.BLOOM;
  g.key("Enter"); g.frame();
  X.spawn({ enemy: "drone", x: 180 }); const e = X.enemies()[X.enemies().length - 1]; e.y = 300; e.hp = e.maxHp = 1e9; e.speed = 0;
  const Wp = spyOn(B, "warp"), n0 = X.ents().length; X.discharge(e, 0); const fx = X.ents().length - n0;
  const at = (a) => Math.abs(a[0] - e.x) < 1 && Math.abs(a[1] - e.y) < 1, seen = []; let warps = 0;
  for (let i = 0; i < 26; i++) { Wp.length = 0; g.win.__sr = []; g.frame(); const r = g.win.__sr.find(at); if (r) seen.push(r); warps += Wp.filter(at).length; }
  const grows = seen.length > 2 && seen[seen.length - 1][2] > seen[0][2];
  console.log("scarica distruttiva: anello ed effetto", fx, "· anello di luce", seen.length, "fotogrammi, si allarga", grows, "· deformazioni", warps, "· errori", g.errors.length, ok(fx === 2 && grows && warps === 0 && !g.errors.length));
}
// 1.58.3: teletrasporto a pixel (solo disegno): in HD-2D il nemico resta nascosto mentre i pixel volano e torna visibile dopo 0,4 s; in classica l’anello
const tpTry = (gfx) => {
  const g = makeGame({ patch: hook, settings: { graphics: gfx } }), X = g.win.__x;
  g.key("Enter"); g.frame();
  X.spawn({ enemy: "drone", x: 180 }); const e = X.enemies()[X.enemies().length - 1]; e.y = 300; e.hp = e.maxHp = 1e9; e.speed = 0;
  const n0 = X.ents().length; e.y -= 90; X.tpFx(e, 180, 300); const fx = X.ents().length - n0, hid = e.tpHide;
  for (let i = 0; i < 30; i++) g.frame();
  return { fx, hid, after: e.tpHide, err: g.errors.length };
};
{
  const h = tpTry("hd2d"), c = tpTry("classic");
  console.log("teletrasporto HD-2D: effetto a pixel", h.fx, "· nemico nascosto", h.hid, "· di nuovo visibile dopo 0,4 s", !h.after,
    "· classica: anello, mai nascosto", c.fx, !c.hid, "· errori", h.err + c.err, ok(h.fx === 1 && h.hid === 1 && !h.after && c.fx === 1 && !c.hid && !h.err && !c.err));
}
{
  const g = makeGame({ patch: hook, settings: { graphics: "hd2d" } }), X = g.win.__x;
  g.key("Enter"); g.frame(); vortexAt(X, { x: 180, y: 300, vy: -100 });
  X.spawnEnt({ x: 0, y: 230, t: 5, age: 1, dead: false, update(dt) { this.age += dt; }, draw() { X.FX.disrField(this, 180, 560, 21); } });
  for (let i = 0; i < 30; i++) g.frame();
  console.log("HD-2D senza WebGL (jsdom): buco nero e campo come prima, senza errori", X.BLOOM, g.errors.length, ok(X.BLOOM === null && !g.errors.length));
}
