// Curva della campagna oltre il 30 con l'albero dei Sigilli: per ogni livello i bot partono con l'albero "atteso",
// cioè con i Sigilli presi fino a lì (in Standard: 1 per livello dal 31 più, in media, metà dei premi della cupola al 100%)
// spesi da una strategia semplice (prima i nodi condivisi, poi danno e barriera, poi il resto); dal 40 i bot usano le tre abilità d’ingresso.
// Uso: node tests/tools/curva.js <livelli> [partite per bot, default 20] [primo seme, default 1] [Sigilli per livello, default 1.5] [sostituzioni JSON]
// Con EQUIP=<vittorie per livello> (es. EQUIP=1.5) i bot hanno anche l’equipaggiamento atteso (tests/tools/equip-atteso.js), uguale per tutte le partite del livello.
// Con RANGERS=<id:livello,…> (es. RANGERS=atlante:5,epsilon:5) i bot hanno quei ranger equipaggiati (DESIGN.md § 17, 1.17.0).
// Profilo “tutto al massimo” (26/11/2026, § 16 “Campagna a 400 livelli”), solo nelle misure (sostituzioni nel sorgente, il gioco non cambia):
//   MASSIMO=<N> → albero pieno (dalla 1.30.0 con i nodi finali e il tetto al 65% veri: livelli completati almeno 200), equipaggiamento ancestrale+N
//   con i Moduli ancestrali migliori (6, 7, 8 slot a +1, +5, +10), ranger al “20” (default RANGERS=atlante:10,epsilon:10 con supporti ×3,85 / 2,35 e +50% al danno del guardiano).
//   MODO=epica → i livelli indicati sono difficoltà giocate in Epica (livello di Epica = difficoltà − 30), con albero ed equipaggiamento attesi dello Standard alla stessa difficoltà (1.41.0).
//   PENDENZA=<s> → pendenza della difficoltà oltre il 200 (`EFF_SLOPE_200`, 0,8 dalla 1.25.5; fino al 200 resta 1,2). La campagna arriva a 400 dalla 1.26.0.
const { play, makeGame } = require("../bot.js");
const { gearFor, gearMax } = require("./equip-atteso.js");
const EQUIP = +(process.env.EQUIP || 0);
const LVS = process.argv[2].split(",").map(Number), N = +(process.argv[3] || 20), S0 = +(process.argv[4] || 1), PER = +(process.argv[5] || 1.5);
const reps = JSON.parse(process.argv[6] || "[]");
const MASSIMO = process.env.MASSIMO === undefined ? null : +process.env.MASSIMO, PEND = process.env.PENDENZA === undefined ? null : +process.env.PENDENZA;
if (MASSIMO !== null && !process.env.RANGERS) process.env.RANGERS = "atlante:10,epsilon:10";
const sub = (h, x, y) => { if (!h.includes(x)) throw new Error("manca " + x); return h.replace(x, y); };
// (1.59.0, solo misure) CRESCITA=<espressione JS> sostituisce TURRET_GROW nella crescita per ondata delle torrette (es. "0.04 + 0.04 * Math.min(1, (curDiff() - 1) / 79)");
// VITA=<espressione JS> sostituisce lo 0,09 della vita dei nemici per ondata (waveHp); QUOTE=1 conta il danno inflitto (vita tolta) di torrette, guardiano e altro.
const CRESCITA = process.env.CRESCITA, VITA = process.env.VITA, QUOTE = !!process.env.QUOTE;
function extra(h) {
  if (CRESCITA) h = sub(h, "1 + TURRET_GROW * Math.max(0, wave - (s.born || wave))", `1 + (${CRESCITA}) * Math.max(0, wave - (s.born || wave))`);
  if (VITA) h = sub(h, "const waveHp    = (n) => 1 + 0.09 * (n - 1);", `const waveHp    = (n) => 1 + (${VITA}) * (n - 1);`);
  if (QUOTE) h = sub(h, "function damage(e, base, type, quiet, src, ignore) {", "function damage(e, base, type, quiet, src, ignore) { const h0 = e.hp, r = damage__(e, base, type, quiet, src, ignore);" +
    " const k = TURRETS[src] ? 't' : src === 'player' || src === 'counter' ? 'g' : 'a', q = window.__q || (window.__q = { t: 0, g: 0, a: 0 }); q[k] += Math.max(0, h0 - Math.max(0, e.hp)); return r; }\nfunction damage__(e, base, type, quiet, src, ignore) {");
  if (PEND !== null) h = sub(h, "const EFF_SLOPE_200 = 0.8;", `const EFF_SLOPE_200 = ${PEND};`);
  if (MASSIMO === null) return h;
  h = sub(h, "const rangerBonus = (t) => 1 + TREE_VAL.train * treeLv(\"types:train\") + (GEAR.type[t] || 0) + giftPow();",
    "const rangerBonus = (t) => (1 + 0.15 * 19) / (1 + 0.15 * 9) * (1 + TREE_VAL.train * treeLv(\"types:train\") + (GEAR.type[t] || 0) + giftPow());");
  return sub(h, "function guardHit(e, dmg, quiet) {", "function guardHit(e, dmg, quiet) { dmg *= 1.5;");
}
const patch = (h) => extra(reps.reduce((a, [x, y]) => { if (!a.includes(x)) throw new Error("manca " + x); return a.replace(x, y); }, h));
const EV = (h) => patch(h).replace("requestAnimationFrame(frame);\n})();", "requestAnimationFrame(frame);\nwindow.__ev = (c) => eval(c);\n})();");

// Sigilli attesi prima di giocare il livello L (presi completando i livelli dal 31 a L − 1)
// dalla 1.12.0, con EPICA (default 0,5): dal 50 il giocatore completa anche EPICA livelli di Epica per ogni livello di Standard
// e prende i Sigilli maggiori dei boss (mini-boss: 1 − 0,9³ ≈ 0,27 per livello; boss finale: 1 ogni 10 livelli).
// Dalla 1.15.1 ogni livello di Epica dà 2 Sigilli al primo completamento e 2 al premio della cupola al 100% (CAMPAIGN.sealsEpic):
// EPICA100 = quota dei livelli di Epica chiusi al 100% (default 0,5 [Claude, provvisorio]) → 2 + 2 × EPICA100 per livello (3 con 0,5, come la taratura 1.12.1)
const EPICA = process.env.EPICA === undefined ? 0.5 : +process.env.EPICA;
const EPICA100 = process.env.EPICA100 === undefined ? 0.5 : +process.env.EPICA100;
const epicAt = (L) => Math.floor(EPICA * Math.max(0, L - 51));
const sealsAt = (L) => Math.floor(PER * Math.max(0, L - 31) + (2 + 2 * EPICA100) * epicAt(L));
const majorsAt = (L) => Math.floor(epicAt(L) * (1 - 0.9 ** 3) + Math.floor(epicAt(L) / 10));
// strategia di spesa: costo del prossimo livello × peso; vince il più basso (pari: ordine dell'albero); dalla 1.43.0 il Danno maggiorato delle torrette
// (sezione Tipi) pesa come quello del guardiano, come nella misura del 10/12/2026 (tests/tools/soglie.js)
// Addestramento dei supporti (tests/tools/tipi-rivisto.js, 11/12/2026): il bot lo compra solo con un supporto equipaggiato
// TIPI_W=<peso> cambia il peso dei nodi per tipo (default 2,5) e dell’Addestramento (con un supporto), per far comprare il ramo Tipi prima
const TIPI_W = +(process.env.TIPI_W || 2.5);
const TRAIN_W = /(^|,)(alfa|omega|sigma|gamma|epsilon):/.test(process.env.RANGERS || "") ? TIPI_W : 99;
// nodi del pacco regalo (1.46.0): i bot che ignorano i pacchi non li comprano (le calibrazioni a semi fissi non cambiano); con PACCHI=1 sì (bot che mira i pacchi)
const PACCHI_ON = +(process.env.PACCHI || 0);   // 1: compra i nodi del pacco e mira; 2: in più tutti i nodi del pacco regalati (solo l’effetto della mira, con tutti i tipi)
// con PACCHI=1 il gioco conta i pacchi apparsi (__gs) e colpiti (__gh); EV dà window.__ev al bot che mira
const GP = (h) => EV(h).replace("function spawnGift(p) {", "function spawnGift(p) { window.__gs = (window.__gs || 0) + 1;").replace("function giftOpen() {", "function giftOpen() { window.__gh = (window.__gh || 0) + 1;");
const SPEND = `(() => { const PACCHI = ${PACCHI_ON}; if (PACCHI === 2) for (const n of Object.values(TREE_NODE)) if (n.gift) progress.tree[n.id] = n.max;
  const W = (n) => n.id === "types:train" ? ${TRAIN_W} : n.kind === "perm" || n.kind === "start" ? 99 : n.id === "types:all" || n.id === "player:std:dmg" || n.id === "types:std:dmg" || n.id === "barrier:cards" ? 1 : n.id === "barrier:hp" || n.id === "barrier:red" ? 1.3
    : n.id.startsWith("types:dmg") ? ${TIPI_W} : /:std:dmg$/.test(n.id) ? 4 : n.kind === "ability" ? (!n.req.length ? 3 : 99) : n.kind === "level" ? 6 : 3;
  // un Sigillo maggiore vale come 5 normali nella scelta (i bot non equipaggiano torrette: lo Sblocco permanente non serve; non scelgono la Carta iniziale, 1.22.0)
  for (;;) {
    let best = null, bw = Infinity;
    for (const n of Object.values(TREE_NODE)) if (nodeState(n) === "ready" && (!n.gift || PACCHI)) { const w = (nodeCost(n) + 5 * nodeMCost(n)) * W(n); if (w < bw) { bw = w; best = n; } }
    if (!best) break; buyNode(best);
  }
  return JSON.stringify(progress.tree);
})()`;
// abilità d’ingresso: dal 40 completato i bot le hanno, come nella taratura 1.8.0 (dalla 1.12.0 costano 1 Sigillo: le diamo senza spesa)
const grandfather = (L) => L - 1 >= 40 ? { "ab:regen": 1, "ab:repulse": 1, "ab:burn": 1 } : {};
function treeFor(L) {
  const seals = MASSIMO !== null ? 1e5 : sealsAt(L), majors = MASSIMO !== null ? 1e4 : majorsAt(L);   // profilo al massimo: albero pieno
  const C = MASSIMO !== null ? Math.max(L - 1, 200) : L - 1;   // i nodi del 200 si comprano col 200 completato
  const g = makeGame({ patch: EV, cleared: C, level: L, storage: { "fortress-progress-v1": JSON.stringify({ cleared: C, seen: [], seals, majors, tree: grandfather(L) }) } });
  return JSON.parse(g.win.__ev(SPEND));
}
for (const L of LVS) {
  const tree = treeFor(L), gear = MASSIMO !== null ? gearMax(MASSIMO) : EQUIP ? gearFor(L, EQUIP, 1, epicAt(L)) : undefined;
  const rg = (process.env.RANGERS || "").split(",").filter(Boolean).map((x) => x.split(":")), frags = {};
  for (const [id, lv] of rg) frags[id] = 200 * (1 + 0.5 * (+lv - 1));
  const planet = rg.length ? { lv: {}, frags, day: { d: "", n: 0 }, eq: rg.map((x) => x[0]) } : undefined;
  const EP = process.env.MODO === "epica";
  const storage = { "fortress-progress-v1": JSON.stringify({ cleared: EP ? Math.max(50, L - 1) : L - 1, clearedEpic: EP ? L - 31 : 0, seen: [], tree, gear, planet }) };
  const row = [], Q = { t: 0, g: 0, a: 0 }; let W = 0, S = 0;
  for (const pol of ["random", "smart"]) {
    let w = 0, s = 0, gs = 0, gh = 0;
    for (let seed = S0; seed < S0 + N; seed++) { const r = play({ seed, patch: PACCHI_ON ? GP : patch, aimGifts: PACCHI_ON, cleared: L - 1, level: L, storage }, pol, EP ? "e" : "Enter"); if (r.result === "VINTO") w++; s += r.wave;
      if (PACCHI_ON) { gs += r.g.win.__gs || 0; gh += r.g.win.__gh || 0; }
      if (QUOTE && r.g.win.__q) for (const k in Q) Q[k] += r.g.win.__q[k]; r.g.win.close(); }
    row.push(`${pol}: ${w}/${N} (ondata media ${(s / N).toFixed(1)}${PACCHI_ON ? ", pacchi colpiti " + gh + "/" + gs : ""})`); W += w; S += s;
  }
  const qt = Q.t + Q.g + Q.a, pc = (v) => (100 * v / (qt || 1)).toFixed(0) + "%";
  console.log("livello", String(L).padStart(3), "| Sigilli", String(sealsAt(L)).padStart(3), "| maggiori", String(majorsAt(L)).padStart(2), "|", row.join(" | "),
    QUOTE ? `| tot ${(100 * W / (2 * N)).toFixed(1)}% ondata ${(S / (2 * N)).toFixed(1)} | danno torrette ${pc(Q.t)} guardiano ${pc(Q.g)} altro ${pc(Q.a)}` : "");
}
