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
    beforeParse(w) { w.requestAnimationFrame = (cb) => { rafCb = cb; return 1; }; w.localStorage.setItem("fortress-progress-v1", JSON.stringify({ cleared: 23, seen: ["brute"] }));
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
