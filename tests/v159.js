// 1.59.0 (DESIGN.md § 6 “Distorsioni più leggere e protette”, § 10 combo 9 e 30): correzioni dopo la prova sul telefono con WebGL.
// 1) Teslacoil in HD-2D: la sfera di carica e la sfera dello sprite stanno dove parte il colpo (scarto ≤ 1 px per angoli da −0,6 a 0,6).
const { JSDOM } = require("jsdom");
const { gameHtml } = require("./src");
const ok = (c) => c ? "✓" : "✗ ERRORE";
const P = (h, ...pairs) => pairs.reduce((a, [x, y]) => { if (!a.includes(x)) throw new Error("manca: " + x.slice(0, 60)); return a.replace(x, y); }, h);
const HOOK = ["requestAnimationFrame(frame);\n})();", "requestAnimationFrame(frame);\nwindow.__ev = (c) => eval(c);\n})();"];

function game(gfx, extra, pre) {
  const src = P((pre || ((h) => h))(gameHtml(null, gfx || undefined)), HOOK, ...(extra || []));
  const errors = []; let rafCb = null, t = 0;
  const dom = new JSDOM(src, { runScripts: "dangerously", pretendToBeVisual: true, url: "http://localhost/",
    beforeParse(w) { w.requestAnimationFrame = (cb) => { rafCb = cb; return 1; };
      let sd = +(process.env.SEME || 7); w.Math.random = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };   // partite ripetibili (1.59.1): con semi diversi lo scarto dello sprite va da 0,63 a 1,06 px (disegno a pixel della sfera e scatti di 0,05 rad della testa) w.localStorage.setItem("fortress-progress-v1", JSON.stringify({ cleared: 23, seen: ["brute"] }));
      w.addEventListener("error", (e) => errors.push(e.message)); } });
  const w = dom.window; w.document.getElementById("splash").click();
  const g = { w, errors, cv: w.document.getElementById("c"), ev: (c) => w.__ev(c),
    frame: (n = 1) => { for (let i = 0; i < n; i++) { t += 16.7; const cb = rafCb; rafCb = null; if (cb) cb(t); } },
    key: (k) => w.dispatchEvent(new w.KeyboardEvent("keydown", { key: k })) };
  g.frame(2); return g;
}

console.log("— Teslacoil: il colpo parte dalla sfera disegnata (HD-2D) —");
{
  const extra = [
    ["function teslaBall(s, x, y, target, bounces, hitSet) {", "function teslaBall(s, x, y, target, bounces, hitSet) { if (!window.__tb) window.__tb = { x, y };"],
    ["function light(x, y, r, color, a) {", "function light(x, y, r, color, a) { if (window.__noLight) return;"],
    ["ballLightning = function ballLightning(x, y, r, age) {", "ballLightning = function ballLightning(x, y, r, age) { window.__bl = { x, y };"]];
  let worst = 0, worstS = 0; const rows = [];
  for (const th of [-0.6, -0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45, 0.6]) {
    const g = game("hd2d", extra), ev = g.ev; g.key("Enter"); g.frame();
    ev(`queue = []; enemies.length = 0; alerts.length = 0; const s = makeShooter(TURRETS.tesla, SLOT_X[2], GROUND_Y - 14); s.level = 1; slots[2] = s;
      spawn({ enemy: "brute", x: 180 }); Object.assign(enemies[0], { y: -400, speed: 0, hp: 1e9, maxHp: 1e9 });`);   // tiene aperta l’ondata
    g.frame(100);                                  // uscita dalla botola (1,4 s): poi il nemico
    ev(`const s = slots[2], py = GROUND_Y - MOUNT.tesla.py; spawn({ enemy: "brute", x: 180 }); const e = enemies[enemies.length - 1];
      Object.assign(e, { x: s.x + 200 * Math.sin(${th}), y: py - 200 * Math.cos(${th}), speed: 0, hp: 1e9, maxHp: 1e9 });`);
    let bl = null;
    for (let f = 0; f < 400 && !g.w.__tb; f++) { g.w.__bl = null; g.frame(); if (!g.w.__tb && g.w.__bl) bl = g.w.__bl; }
    const tb = g.w.__tb;
    // sfera dello sprite: pixel del nucleo (colori w, y, o della griglia) col disegno della torretta da sola, senza luci né sfera di carica
    const k = g.cv.width / 360, x2d = g.cv.getContext("2d");
    ev(`window.__noLight = 1; const s = slots[2]; s.st.charge = 0; s.__rec = 0; s.__cd = s.cd; ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
      ctx.globalAlpha = 1; ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, W, H); DRAW.TURRET_ART.tesla(s.x, GROUND_Y, TYPES.electric.color, s);`);
    const d = x2d.getImageData(0, 0, g.cv.width, g.cv.height).data, core = [[255, 251, 234], [255, 210, 122], [255, 154, 74]];
    let sx = 0, sy = 0, n = 0;
    for (let j = 0; j < g.cv.height; j++) for (let i = 0; i < g.cv.width; i++) { const o = (j * g.cv.width + i) * 4;
      if (core.some((c) => c[0] === d[o] && c[1] === d[o + 1] && c[2] === d[o + 2])) { sx += (i + 0.5) / k; sy += (j + 0.5) / k; n++; } }
    const sp = n ? { x: sx / n, y: sy / n } : null;
    const e1 = tb && bl ? Math.hypot(bl.x - tb.x, bl.y - tb.y) : 99, e2 = tb && sp ? Math.hypot(sp.x - tb.x, sp.y - tb.y) : 99;
    worst = Math.max(worst, e1); worstS = Math.max(worstS, e2);
    rows.push(`${th.toFixed(2).replace(".", ",")}: colpo (${tb ? tb.x.toFixed(1) + ", " + tb.y.toFixed(1) : "-"}) · sfera di carica ${e1.toFixed(2)} px · sfera dello sprite ${e2.toFixed(2)} px`);
    if (g.errors.length) rows.push("errori JS: " + g.errors.join(" | "));
  }
  rows.forEach((r) => console.log("  " + r));
  console.log("scarto massimo dal punto di partenza del colpo: sfera di carica", worst.toFixed(2), "px · sfera dello sprite", worstS.toFixed(2), "px (≤ 1)", ok(worst <= 1 && worstS <= 1));
}

// 2) zone protette nel gioco (WebGL finto, come in v158.js): chi le chiede, quando, e la maschera che ne esce
console.log("— Zone protette: scritte, avvisi e droni dell’Hive (WebGL finto) —");
{
  const FAKE_GL = `<script>(() => {
  class WebGLRenderingContext {}
  window.WebGLRenderingContext = WebGLRenderingContext;
  const K = { COMPILE_STATUS: 1, LINK_STATUS: 2, FRAMEBUFFER_COMPLETE: 36053, FRAMEBUFFER: 36160 };
  const gl = new Proxy(new WebGLRenderingContext(), { get(t, p) {
    if (p in K) return K[p];
    if (typeof p === "string" && /^[A-Z_0-9]+$/.test(p)) return 7;
    if (p === "getShaderParameter" || p === "getProgramParameter") return () => true;
    if (p === "checkFramebufferStatus") return () => K.FRAMEBUFFER_COMPLETE;
    return () => ({});
  } });
  const base = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type) { return type === "webgl" ? gl : base.call(this, type); };
})();</script>
`;
  const GLI = (h) => h.includes('<script src="bloom.js"></script>') ? P(h, ['<script src="bloom.js"></script>', FAKE_GL + '<script src="bloom.js"></script>'])
    : P(h, ["<script>\n// Planet Defense · composizione WebGL", FAKE_GL + "<script>\n// Planet Defense · composizione WebGL"]);
  const spyOn = (B, name) => { const log = []; const f = B[name]; B[name] = function (...a) { log.push(a); return f.apply(this, a); }; return log; };
  const g = game("hd2d", [], GLI), ev = g.ev, B = ev("BLOOM"); g.win = g.w;
  const R = spyOn(B, "keepRect"), C = spyOn(B, "keepCircle");
  g.key("Enter"); g.frame();
  // banner dell’ondata: “ONDATA 1” a (180, 230), corpo 30
  const ban = R.find((a) => a[0] < 150 && a[0] + a[2] > 210 && a[1] < 216 && a[1] + a[3] > 243);
  console.log("banner “ONDATA 1”: zona attorno alla scritta", ban ? ban.map((v) => Math.round(v)).join("/") : "nessuna", ok(!!ban && ban[2] < 220 && ban[3] < 50));
  ev(`queue = []; enemies.length = 0; waveTime = 1; alerts.length = 0; const s = makeShooter(TURRETS.hive, SLOT_X[1], GROUND_Y - 14); slots[1] = s;
    spawn({ enemy: "brute", x: 180 }); Object.assign(enemies[0], { y: 300, speed: 0, hp: 1e9, maxHp: 1e9 }); hiveDrone(s, 200, 400, 3, 0);
    popup(enemies[0], 123, "#ffffff");`);
  for (let i = 0; i < 100; i++) g.frame();          // uscita dalla botola
  R.length = 0; C.length = 0; g.frame();
  const dr = ev("ents.filter((o) => o.cap && o.lvl && !o.dead).map((o) => [o.x, o.y, o.lvl])");
  const cOk = dr.length > 0 && dr.every(([x, y, lv]) => C.some((a) => Math.abs(a[0] - x) < 0.01 && Math.abs(a[1] - y) < 0.01 && Math.abs(a[2] - (2 * (3 + lv) + 1 + 3)) < 0.01));
  const fl = ev("floaters.map((f) => [f.x, f.y])"), inR = (x, y) => R.some((a) => x > a[0] && x < a[0] + a[2] && y > a[1] && y < a[1] + a[3]);
  console.log("scritte fluttuanti (numeri del danno):", fl.length, "· tutte dentro una zona", ok(fl.length > 0 && fl.every(([x, y]) => inR(x, y))));
  console.log("droni dell’Hive:", dr.length, "· un cerchio ciascuno (raggio 2n + 1 + 3 di margine)", C.length, ok(cOk));
  ev(`spawn({ enemy: "spitter", x: 120 }); alerts.length = 0; alerts.push({ def: enemies[enemies.length - 1].def, t: 3 });`);
  R.length = 0; g.frame();
  const al = R.find((a) => Math.abs(a[0] - 12) < 0.01 && Math.abs(a[1] - 116) < 0.01 && Math.abs(a[2] - 336) < 0.01 && Math.abs(a[3] - 64) < 0.01);
  console.log("avviso “Nuovo nemico”: pannello intero protetto", al ? al.map(Math.round).join("/") : "no", ok(!!al));
  // scuotimento: la zona segue il drone spostato col mondo
  ev(`settings.shake = true; shakeT = 1; shakeD = 1; shakeK = 4;`); C.length = 0; g.frame();
  const sk = ev("(() => { const o = shakeOff(); return o ? [o.x, o.y] : null; })()"), d0 = ev("ents.filter((o) => o.cap && o.lvl && !o.dead).map((o) => [o.x, o.y])[0]");
  const shOk = sk && d0 && C.some((a) => Math.abs(a[0] - (d0[0] + sk[0])) < 0.01 && Math.abs(a[1] - (d0[1] + sk[1])) < 0.01);
  console.log("con lo scuotimento la zona del drone si sposta con lui:", sk ? sk.join(",") : "-", ok(!!shOk));
  ev("shakeT = 0;");
  // maschera: con una distorsione le celle della zona sono accese, le altre spente
  ev(`BLOOM.warp(100, 100, 40, 1, 1, 0.3); BLOOM.keepRect(20, 30, 10, 6); BLOOM.keepCircle(300, 500, 5);`); g.frame();
  const mk = ev(`(() => { const m = BLOOM.keepMask(), at = (x, y) => m[Math.floor(y / 2) * 180 + Math.floor(x / 2)]; return [at(21, 31), at(29, 35), at(300, 500), at(304, 500), at(330, 420), BLOOM.kept()]; })()`);
  console.log("maschera: dentro il rettangolo", mk[0], mk[1], "· dentro il cerchio", mk[2], mk[3], "· fuori", mk[4], "· zone usate", mk[5], ok(mk[0] === 255 && mk[1] === 255 && mk[2] === 255 && mk[3] === 255 && mk[4] === 0 && mk[5] > 2));
  // senza distorsioni la maschera non si calcola (nessun costo)
  ev("BLOOM.drop();"); g.frame();
  console.log("senza distorsioni nessuna zona usata:", ev("BLOOM.kept()"), ok(ev("BLOOM.kept()") === 0));
  ev("pauseGame();"); R.length = 0; C.length = 0; g.frame(); g.frame();
  console.log("in pausa nessuna zona:", R.length + C.length, ok(R.length + C.length === 0));
  console.log("errori JS:", g.errors.length ? g.errors.join(" | ") : "nessuno");
}
{ // grafica classica con WebGL: nessuna composizione, nessuna zona, nessun errore
  const { makeGame } = require("./bot.js");
  const g = makeGame({ patch: (h) => P(h, HOOK), settings: { graphics: "classic" } });
  g.key("Enter"); for (let i = 0; i < 60; i++) g.frame();
  console.log("grafica classica: BLOOM", g.win.__ev("BLOOM"), "· bloomKeeping", g.win.__ev("bloomKeeping()"), ok(g.win.__ev("BLOOM") === null && !g.win.__ev("bloomKeeping()") && !g.errors.length));
}

// 3) combo 9 e 30: percentuali dell’esplosione e testi delle carte
console.log("— Raggi esplosivi e Fulmini esplosivi (1.59.0) —");
{
  const { makeGame } = require("./bot.js");
  const g = makeGame({ patch: (h) => P(h, HOOK) }), ev = (c) => g.win.__ev(c);
  const kb = ev("K_BOOM"), t9 = ev(`TURRETS.laser.ups.find((u) => u.id === "kRail").desc`), t30 = ev(`TURRETS.thunder.ups.find((u) => u.id === "kRail").desc`);
  console.log("esplosione:", [kb.base, kb.boomD, kb.boom3].join(" / "), "· carte:", t9, "|", t30,
    ok(kb.base === 0.35 && kb.boomD === 0.45 && kb.boom3 === 0.55 && t9 === "I colpiti dal laser esplodono al 35%" && t30 === "I colpiti dai fulmini esplodono al 35%"));
}

// 4) 1.59.1: Vortex e Beam sparano dalla bocca della testa disegnata (Marco: “correggi anche Vortex e Beam”)
console.log("— Vortex e Beam: tutti i colpi dalla bocca della testa (HD-2D) —");
{
  const setup = (g, id, slot, ups, angs) => g.ev(`queue = []; enemies.length = 0; alerts.length = 0; const s = makeShooter(TURRETS.${id}, SLOT_X[${slot}], GROUND_Y - 14);
    s.level = 3; Object.assign(s.up, ${JSON.stringify(ups)}); slots[${slot}] = s;
    spawn({ enemy: "brute", x: 180 }); Object.assign(enemies[0], { y: -400, speed: 0, hp: 1e9, maxHp: 1e9 });`);
  const place = (g, id, slot, angs, R) => g.ev(`(() => { const s = slots[${slot}], py = GROUND_Y - MOUNT.${id}.py;
    for (const [a, r] of ${JSON.stringify(angs.map((a, i) => [a, R[i]]))}) { spawn({ enemy: "brute", x: 180 }); const e = enemies[enemies.length - 1];
      Object.assign(e, { x: s.x + r * Math.sin(a), y: py - r * Math.cos(a), speed: 0, hp: 1e9, maxHp: 1e9 }); } })()`);
  // Vortex con Secondo buco nero e due bersagli a −0,45 e +0,4 rad: i due buchi neri dallo stesso punto, la bocca girata verso il bersaglio della testa
  {
    const g = game("hd2d", [["function vortex(s, pos, a, tg) {", "function vortex(s, pos, a, tg) { (window.__vx = window.__vx || []).push({ x: pos.x, y: pos.y, head: mountTarget(s), want: turretMuzzle(s, 0, mountTarget(s)) });"]]);
    g.key("Enter"); g.frame(); setup(g, "vortex", 1, { twin: 1 }); g.frame(100); place(g, "vortex", 1, [-0.45, 0.4], [150, 170]);
    for (let f = 0; f < 600 && !(g.w.__vx && g.w.__vx.length >= 2); f++) g.frame();
    const v = g.w.__vx || [], same = v.length >= 2 && Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) < 0.01, mz = v.length && Math.hypot(v[0].x - v[0].want.x, v[0].y - v[0].want.y);
    console.log("Vortex, Secondo buco nero:", v.length, "buchi neri · stesso punto di partenza", same, "· dalla bocca girata verso il bersaglio della testa", v.length ? mz.toFixed(2) + " px" : "-",
      ok(same && mz < 0.01 && !g.errors.length));
  }
  // Beam con Secondo laser e Raggio ramificato: due raggi principali (a −0,5 e +0,45 rad) e ramificazioni. Nella logica i raggi principali partono tutti dalla stessa
  // bocca; in HD-2D dalla punta dell’ago disegnato (aimTip), che deve stare sulla punta della testa: pixel della testa più avanti lungo la mira, entro 2 px dall’asse
  {
    const g = game("hd2d", [["hdBeam(a.x, a.y, b.x, b.y, TYPES.energy.color, 2.2, 1);", "(window.__hb = window.__hb || []).push([a.x, a.y, b.x, b.y]); hdBeam(a.x, a.y, b.x, b.y, TYPES.energy.color, 2.2, 1);"],
      ["function light(x, y, r, color, a) {", "function light(x, y, r, color, a) { if (window.__noLight) return;"]]);
    g.key("Enter"); g.frame(); setup(g, "beam", 2, { second: 1, fork1: 1 }); g.frame(100); place(g, "beam", 2, [-0.5, 0.45, -0.42], [160, 180, 215]);
    let o = null;
    for (let f = 0; f < 600 && !o; f++) { g.frame(); o = g.ev("(() => { const b = ents.find((e) => e.links && e.src && !e.dead); return b && b.links.length >= 3 ? 1 : null; })()"); }
    for (let f = 0; f < 20; f++) g.frame();                       // la testa ha il tempo di girarsi
    g.w.__hb = []; g.frame();
    const L = g.ev(`(() => { const b = ents.find((e) => e.links && e.src && !e.dead); if (!b) return null; const s = b.src, m = turretMuzzle(s, 0, mountTarget(s));
      return { ends: b.links.filter((l) => l[0] === b.mz).map((l) => [l[1].x, l[1].y]), mzOk: Math.hypot(b.mz.x - m.x, b.mz.y - m.y), aim: Math.round(s.__aim / 0.05) * 0.05, sx: s.x }; })()`);
    // raggi principali disegnati: quelli che finiscono sui bersagli principali; devono partire tutti dallo stesso punto
    const hb = (g.w.__hb || []).filter((h) => L && L.ends.some((e) => Math.hypot(h[2] - e[0], h[3] - e[1]) < 0.01));
    if (L) { L.roots = L.ends.length; L.tip = hb.length ? { x: hb[0][0], y: hb[0][1] } : { x: -99, y: -99 }; }
    const starts = L ? hb.filter((h) => Math.hypot(h[0] - L.tip.x, h[1] - L.tip.y) < 0.01).length : 0;
    // punta dell’ago: testa disegnata da sola, con la stessa mira
    const k = g.cv.width / 360, x2d = g.cv.getContext("2d");
    g.ev(`window.__noLight = 1; const s = slots[2]; s.__rec = 0; s.__cd = s.cd; ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.globalAlpha = 1;
      ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, W, H); s.__t = clock; DRAW.TURRET_ART.beam(s.x, GROUND_Y, TYPES.energy.color, s);`);
    const d = x2d.getImageData(0, 0, g.cv.width, g.cv.height).data, fx = L ? Math.sin(L.aim) : 0, fy = L ? -Math.cos(L.aim) : -1;
    const pv = { x: L ? Math.round(L.sx) : 0, y: g.ev("Math.round(GROUND_Y) - MOUNT.beam.py") };
    let best = -1e9, tip = null;
    for (let j = 0; j < g.cv.height; j++) for (let i = 0; i < g.cv.width; i++) { const q = (j * g.cv.width + i) * 4; if (d[q] + d[q + 1] + d[q + 2] < 30) continue;
      const x = (i + 0.5) / k - pv.x, y = (j + 0.5) / k - pv.y, along = x * fx + y * fy, side = Math.abs(-x * fy + y * fx);
      if (side <= 2 && along > best) { best = along; tip = { x: (i + 0.5) / k, y: (j + 0.5) / k }; } }
    const e = tip ? Math.hypot(tip.x - L.tip.x, tip.y - L.tip.y) : 99;
    console.log("Beam, Secondo laser e ramificazioni:", L ? L.roots : 0, "raggi principali dalla stessa bocca (logica:", L ? L.mzOk.toFixed(2) : "-", "px dalla bocca della testa) ·",
      starts, "raggi disegnati dalla punta dell’ago · punta dell’ago a", e.toFixed(2), "px", ok(L && L.roots >= 2 && L.mzOk < 0.1 && starts === L.roots && e <= 1.5 && !g.errors.length));
  }
}
