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
  console.log("campo del Disruption Drone: fascia alla sua altezza", Bd.length && Bd[0].slice(0, 3).map((v) => +v.toFixed(2)).join("/"), ok(Bd.length === 1 && Bd[0][0] === 230 && Bd[0][1] === 21 && Bd[0][2] > 0.9));
  // 1.58.1: esplosione finale, fascia più forte del campo che si allarga spegnendosi
  const bl = (t) => { const o = { t, dead: false, update() {}, draw() { X.FX.disrBlast(this, 400, 21); } }; X.spawnEnt(o); Bd.length = 0; g.frame(); o.dead = true; return Bd.find((a) => a[0] === 400); };
  const b0 = bl(0.35), b1 = bl(0.1);
  console.log("esplosione finale: fascia forte all’inizio", b0 && +b0[2].toFixed(2), "· poi più larga e più debole", b1 && b1[1] > b0[1] && b1[2] < b0[2], ok(b0 && b0[2] > 1.2 && b0[1] === 21 && b1 && b1[1] > 21 && b1[2] < b0[2]));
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
    console.log("Campo amplificato: forza della fascia", [a1, a2, a4].map((v) => +v.toFixed(2)).join(" → "), ok(a1 > 0.9 && a2 > a1 && a4 > a2 && a4 <= 2)); }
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
// 1.58.8: blocco di effetti (solo disegno, HD-2D con WebGL): Doppia scarica più forte, Campo attrattivo (stretta), Collasso crescente,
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
  const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, discharge, shockFx, pushFx, bolt, zigzag, spawn,"])), settings: { graphics: "hd2d", bloom: false } }), X = g.win.__x, B = X.BLOOM;
  g.key("Enter"); g.frame();
  const Wp = spyOn(B, "warp"), Gp = spyOn(B, "grip");
  const peak = (fn, near) => { let m = 0; fn(); for (let i = 0; i < 26; i++) { Wp.length = 0; g.frame(); for (const a of Wp) if (near(a)) m = Math.max(m, a[2] * a[3]); } return m; };
  X.spawn({ enemy: "drone", x: 180 }); const e = X.enemies()[X.enemies().length - 1]; e.y = 300; e.hp = e.maxHp = 1e9; e.speed = 0;
  const atE = (a) => Math.abs(a[0] - e.x) < 1 && Math.abs(a[1] - e.y) < 1;
  const d1 = peak(() => X.discharge(e, 0), atE), d2 = peak(() => X.discharge(e, 0, true), atE);
  const fld = (grip) => { const o = { y: 450, t: 5, age: 1, grip, dead: false, update() {}, draw() { X.FX.disrField(this, 180, 560, 21); } }; X.spawnEnt(o); Gp.length = 0; g.frame(); o.dead = true; return Gp.filter((a) => a[0] === 450).length; };
  const vx = (gg) => { const o = { x: 100, y: 200, spin: 0, g: gg, dead: false, update() {}, draw() { X.FX.vortex(this, 32); } }; X.spawnEnt(o); Wp.length = 0; g.frame(); o.dead = true; const w = Wp.find((a) => a[0] === 100 && a[1] === 200); return w ? w[2] : 0; };
  const sh = peak(() => X.shockFx(260, 400, 40, 1), (a) => a[0] === 260 && a[1] === 400 && a[5] < 0);
  const pu = peak(() => X.pushFx(e), (a) => Math.abs(a[0] - e.x) < 1 && a[5] < 0);
  const bo = peak(() => X.bolt(X.zigzag(60, 100, 80, 220, 0), "#ffe04a", 0.3, 2), (a) => a[0] === 80 && a[1] === 220);
  const ok8 = d2 > d1 * 1.5 && fld(true) === 1 && fld(false) === 0 && vx(2) > vx(1) && sh > 0 && pu > 0 && bo > 0 && !g.errors.length;
  console.log("effetti 1.58.8: doppia scarica", Math.round(d1), "→", Math.round(d2), "· stretta", fld(true), fld(false), "· collasso", Math.round(vx(1)), "→", Math.round(vx(2)),
    "· onda", Math.round(sh), "· spinta", Math.round(pu), "· fulmine", Math.round(bo), "· errori", g.errors.length, ok(ok8));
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
// 1.58.4: scarica distruttiva, in HD-2D lo spazio implode (risucchio) e poi esplode (espulsione che si allarga); l’anello resta in tutte e due le grafiche
{
  const g = makeGame({ patch: (h) => GLI(P(hook(h), ["cv, tpFx, spawn,", "cv, tpFx, discharge, spawn,"])), settings: { graphics: "hd2d", bloom: false } }), X = g.win.__x, B = X.BLOOM;
  g.key("Enter"); g.frame();
  X.spawn({ enemy: "drone", x: 180 }); const e = X.enemies()[X.enemies().length - 1]; e.y = 300; e.hp = e.maxHp = 1e9; e.speed = 0;
  const Wp = spyOn(B, "warp"), n0 = X.ents().length; X.discharge(e, 0); const fx = X.ents().length - n0;
  const seen = []; for (let i = 0; i < 26; i++) { Wp.length = 0; g.frame(); const w = Wp.find((a) => Math.abs(a[0] - e.x) < 1 && Math.abs(a[1] - e.y) < 1); if (w) seen.push(w); }
  const inN = seen.filter((a) => a[5] > 0).length, out = seen.filter((a) => a[5] < 0), grows = out.length > 2 && out[out.length - 1][2] > out[0][2];
  console.log("scarica distruttiva: anello ed effetto", fx, "· implode", inN, "fotogrammi · poi esplode allargandosi", grows, "· errori", g.errors.length, ok(fx === 2 && inN >= 2 && grows && !g.errors.length));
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
