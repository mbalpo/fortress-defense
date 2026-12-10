// Soglie di livello sull’albero dei Sigilli (10/12/2026): misura di cinque casi con l’albero atteso di curva.js (stessi Sigilli, stessa strategia di base)
// e l’equipaggiamento atteso (EQUIP, default 1,5). Il gioco non cambia: soglie e “senza torrette” sono simulate qui.
// Attenzione: le VARIANTI (A, B, M, N, E, F) e NODO_G sostituiscono frammenti del sorgente della 1.42.1, prima del pacchetto “Torrette essenziali” (1.43.0):
// sul gioco di oggi (che le contiene già) falliscono con “manca”. Restano per rifare le misure del § 5 su quella versione.
//   1 → albero atteso di oggi
//   2 → ◆ e ✦ spesi prima sul guardiano (tutti i nodi del guardiano comprabili, dal più conveniente), il resto come nel caso 1
//   3 → come 2, senza torrette in partita (le carte “Nuova torretta” non escono)
//   4 → come 2, con le soglie
//   5 → albero atteso, con le soglie
//   6 → albero atteso, senza torrette in partita (controllo del caso 3)
// Soglie (livelli Standard completati): nodi da 20 livelli di danno (Danno maggiorato di guardiano e torrette, sezione Tipi: per tipo e Tutte)
// 1-5 liberi, 6-10 dal 100, 11-15 dal 140, 16-20 dal 180; nodi da 3 livelli del guardiano (+1 proiettile, Ventaglio e Frenesia potenziati)
// 1 libero, 2 dal 100, 3 dal 140. Si gioca il livello L con L − 1 completati.
// Per ogni partita conta il danno inflitto (al più la vita rimasta del nemico) per sorgente: guardiano (colpi e contrattacco), torrette (anche le
// loro bruciature), altro (Barriera ustionante e riflettente, Riflesso maggiore).
// Con TORRETTE=<n> le carte “Nuova torretta” escono solo finché in campo ci sono meno di n torrette (casi 1, 2, 4, 5).
// Con DANNO_T=<k> tutto il danno delle torrette (anche le loro bruciature) è moltiplicato per k.
// Il danno è diviso anche per bersaglio (boss finale, mini-boss, altri nemici); per le partite perse conta quelle con il boss finale
// in campo e la sua vita rimasta.
// Con EQUIPAGGIATE=<n> (1-4), prima di ogni altra spesa si compra lo Sblocco permanente di n torrette (le più economiche, a parità
// nell’ordine di TURRET_ORDER) e si equipaggiano; se ◆ o ✦ non bastano si aggiungono, e la riga dice quanti (extra).
// Con CARTA_T=<x> ogni carta presa da una torretta in partita aggiunge x al moltiplicatore del suo danno (1 + x × carte);
// le bruciature delle torrette prendono la media delle torrette in campo.
// Con VARIANTE=<lettere> (proposte del 10/12/2026, solo nella misura):
//   A → nodo condiviso “Danno maggiorato delle torrette” nella sezione Tipi (20 livelli, costi come quello del guardiano): vale come il Danno maggiorato
//       di ogni torretta (conta il più alto dei due); il bot lo pesa come quello del guardiano
//   B → equipaggiamento: la Testa dà danno delle torrette % invece del guardiano, e i Moduli 3 (per torre), 9 (per Modulo) e 12 (per carta) valgono anche per le torrette
//   F → valori più forti: nodo condiviso senza ✦ (solo ◆), “Danno di tutte le torrette” e nodi per tipo ×2 (+6% e +12% a livello),
//       Testa e Nucleo con i valori dell’Arma (+6 / +10 / +15 / +21 / +28%)
//   M → solo i Moduli 3, 9 e 12 anche sulle torrette (la parte “Moduli generici” di B, Testa invariata)
//   N → Nucleo con i valori dell’Arma (+6 / +10 / +15 / +21 / +28%)
// Con CRESCITA=<g> ogni torretta ha +g di danno (somma) per ogni ondata già passata in campo: all’ondata w, presa all’ondata b, × (1 + g × (w − b)).
// Con VITA_N=<k> la vita di tutti i nemici (boss compresi) è moltiplicata per k: serve a portare il confronto sotto il tetto del 100%.
//   E → equipaggiamento con più statistiche base (ripartizione del 10/12/2026, valori [Claude] solo per la misura), v = valore base del pezzo:
//       Arma: guardiano v e torrette v · Guanti: guardiano v e ricarica delle torrette −0,75 v · Testa: guardiano v e durata degli stati +1,4 v
//       Nucleo: torrette v (valori dell’Arma) e ricarica delle torrette −0,5 v · Armatura e Stivali: vita v e danno subito −0,35 v;
//       Moduli delle torrette (23-28) con valori ×2. Con E valgono anche M e N.
// Con NODO_G=<b> il Danno maggiorato del guardiano dà b per livello alle sue carte danno invece di 0,4 (le torrette restano a 0,4).
// Con BASE_G=<k> tutto il danno del guardiano (colpi, esplosioni, extra dei Moduli; non il contrattacco) è moltiplicato per k.
// Uso: CASO=<1-6> node tests/tools/soglie.js <livelli> [partite per bot, default 30] [primo seme, default 1]
// Esce una riga JSON per livello: vittorie e danno per bot (random, smart).
const { play, makeGame } = require("../bot.js");
const { gearFor } = require("./equip-atteso.js");
const EQUIP = process.env.EQUIP === undefined ? 1.5 : +process.env.EQUIP, CASO = +(process.env.CASO || 1);
const LVS = process.argv[2].split(",").map(Number), N = +(process.argv[3] || 30), S0 = +(process.argv[4] || 1), PER = 1.5;
const VAR = process.env.VARIANTE || "";
const EQN = +(process.env.EQUIPAGGIATE || 0);
const SOGLIE = CASO === 4 || CASO === 5, GUARD = CASO >= 2 && CASO <= 4, NOTUR = CASO === 3 || CASO === 6;
const KT = +(process.env.DANNO_T || 1), CT = +(process.env.CARTA_T || 0), GW = +(process.env.CRESCITA || 0), VN = +(process.env.VITA_N || 1), BG = +(process.env.BASE_G || 1), NG = process.env.NODO_G === undefined ? null : +process.env.NODO_G;
const MAXT = process.env.TORRETTE === undefined ? null : +process.env.TORRETTE;
const sub = (h, x, y) => { if (!h.includes(x)) throw new Error("manca " + x); return h.replace(x, y); };
const EV = (h) => sub(variant(h), "requestAnimationFrame(frame);\n})();", "requestAnimationFrame(frame);\nwindow.__ev = (c) => eval(c);\n})();");
function variant(h) {
  if (VAR.includes("A")) {
    h = sub(h, 'lvNode("types:all", "types",', `lvNode("types:std:dmg", "types", "Danno maggiorato delle torrette", 20, (L) => "carte danno ×" + fmt(1 + STD_BOOST.bonus * L), null, ${VAR.includes("F") ? "null" : "MAJ_EVERY5"}),\n  lvNode("types:all", "types",`);
    h = sub(h, "if (u.cat === \"std\") sb[u.id] = treeLv(def.id + \":std:\" + u.id);", "if (u.cat === \"std\") sb[u.id] = def.id !== \"player\" && u.id === \"dmg\" ? Math.max(treeLv(def.id + \":std:dmg\"), treeLv(\"types:std:dmg\")) : treeLv(def.id + \":std:\" + u.id);");
  }
  if (VAR.includes("B")) h = sub(h, 'testa:    { name: "Testa",    stat: "pdmg"', 'testa:    { name: "Testa",    stat: "tdmg"');
  if (VAR.includes("E")) {
    h = sub(h, "    s[PIECES[pc].stat] += pieceBase(pc, e) / 100;", `    s[PIECES[pc].stat] += pieceBase(pc, e) / 100;
    { const v = pieceBase(pc, e) / 100;
      if (pc === "arma") s.tdmg += v; else if (pc === "guanti") s.trate = (s.trate || 0) + 0.75 * v; else if (pc === "testa") s.sdur = (s.sdur || 0) + 1.4 * v;
      else if (pc === "nucleo") s.trate = (s.trate || 0) + 0.5 * v; else s.red += 0.35 * v; }`);
    h = sub(h, "case 28: s.tdmg += f; break;", "case 28: s.tdmg += 2 * f; break;");
    h = sub(h, "default: s.type[MOD[fx].type] = (s.type[MOD[fx].type] || 0) + f;", "default: s.type[MOD[fx].type] = (s.type[MOD[fx].type] || 0) + 2 * f;");
    h = sub(h, "const cdOf = (s) => s.def.reload *", "const cdOf = (s) => (TURRETS[s.id] ? 1 - Math.min(0.5, GEAR.trate || 0) : 1) * s.def.reload *");
    h = sub(h, 'statDur = 1 + TREE_VAL.statDur * treeLv("types:status");', 'statDur = 1 + TREE_VAL.statDur * treeLv("types:status") + (GEAR.sdur || 0);');
  }
  if (NG !== null) h = sub(h, "const SB = (s, id) => (s.sb && s.sb[id]) || 0;", `const SB = (s, id) => ((s.sb && s.sb[id]) || 0) * (s.id === "player" && id === "dmg" ? ${NG} / 0.4 : 1);`);
  if (VAR.includes("B") || VAR.includes("M") || VAR.includes("E")) {
    h = sub(h, "  s.pdmg += s.perMod * s.mods;", "  s.pdmg += s.perMod * s.mods; s.tdmg += s.perMod * s.mods;");
    h = sub(h, "((s.tb || 1) + (s.top ? cardsBonus - 1 : 0) + powerBonus)", "((s.tb || 1) + (TURRETS[s.id] ? GEAR.perTower * slots.filter(Boolean).length + GEAR.perCard * runPicks : 0) + (s.top ? cardsBonus - 1 : 0) + powerBonus)");
  }
  if ((VAR.includes("N") || VAR.includes("E")) && !VAR.includes("F")) h = sub(h, 'stat: "tdmg", base: [4, 7, 11, 15, 20],  pool: [30,', 'stat: "tdmg", base: [6, 10, 15, 21, 28],  pool: [30,');
  if (VAR.includes("F")) {
    h = sub(h, "const TREE_VAL = { typeDmg: 0.06, allDmg: 0.03,", "const TREE_VAL = { typeDmg: 0.12, allDmg: 0.06,");
    if (VAR.includes("B")) h = sub(h, 'stat: "tdmg", base: [4, 7, 11, 15, 20],  pool: [22,', 'stat: "tdmg", base: [6, 10, 15, 21, 28],  pool: [22,');
    h = sub(h, 'stat: "tdmg", base: [4, 7, 11, 15, 20],  pool: [30,', 'stat: "tdmg", base: [6, 10, 15, 21, 28],  pool: [30,');
  }
  return h;
}
function patch(h) {
  h = variant(h);
  h = sub(h, "  e.hp -= d; e.flash = 0.06;", "  { const k = src === \"burn\" ? (e.burnSrc || \"t\") : src || \"?\"; const D = window.__dm || (window.__dm = {}), v = Math.max(0, Math.min(d, e.hp)); D[k] = (D[k] || 0) + v; const B = window.__db || (window.__db = {}), q = (e.final ? 'boss' : e.boss ? 'mini' : 'altri') + ':' + k; B[q] = (B[q] || 0) + v; if (e.final) window.__fb = e; }\n  e.hp -= d; e.flash = 0.06;");
  if (VN !== 1) h = sub(h, "hp: hp * hpN, maxHp: hp * hpN,", `hp: hp * hpN * ${VN}, maxHp: hp * hpN * ${VN},`);
  if (BG !== 1) h = sub(h, "  if (FINAL_M[src]) base *= FINAL_M[src];\n", `  if (FINAL_M[src]) base *= FINAL_M[src];\n  if (src === "player") base *= ${BG};\n`);
  if (GW) {
    h = sub(h, "return { id: def.id, def, x, y, up: {}, level: 1,", "return { born: wave, id: def.id, def, x, y, up: {}, level: 1,");
    h = sub(h, "  if (FINAL_M[src]) base *= FINAL_M[src];\n", `  if (FINAL_M[src]) base *= FINAL_M[src];
  if (TURRETS[src] || (src === "burn" && e.burnSrc === "t")) { const ts = slots.filter((t) => t && (src === "burn" || t.id === src)); if (ts.length) base *= 1 + ${GW} * ts.reduce((a, t) => a + Math.max(0, wave - (t.born || 1)), 0) / ts.length; }\n`);
  }
  if (KT !== 1 || CT) h = sub(h, "  if (FINAL_M[src]) base *= FINAL_M[src];\n", `  if (FINAL_M[src]) base *= FINAL_M[src];
  if (TURRETS[src] || (src === "burn" && e.burnSrc === "t")) { base *= ${KT};
    if (${CT}) { const ts = slots.filter((t) => t && (src === "burn" || t.id === src)); if (ts.length) base *= 1 + ${CT} * ts.reduce((a, t) => a + cardCount(t), 0) / ts.length; } }\n`);
  h = sub(h, "slots[f] = newTurret(opt.id, f); markTop();", "slots[f] = newTurret(opt.id, f); markTop(); window.__nt = (window.__nt || 0) + 1;");   // torrette prese da carta
  h = sub(h, "const burn = (e, t, dps) => {", "const burn = (e, t, dps) => { e.burnSrc = \"t\";");
  h = sub(h, "if (AB.burnT > 0) burn(e, 3, AB.burnDps);", "if (AB.burnT > 0) { burn(e, 3, AB.burnDps); e.burnSrc = \"dome\"; }");
  if (MAXT !== null && !NOTUR) h = sub(h, "  if (slots.indexOf(null) >= 0)\n    for (const id of TURRET_ORDER)", `  if (slots.indexOf(null) >= 0 && owned.length < ${MAXT})\n    for (const id of TURRET_ORDER)`);
  if (NOTUR) h = sub(h, "  if (slots.indexOf(null) >= 0)\n    for (const id of TURRET_ORDER)", "  if (false)\n    for (const id of TURRET_ORDER)");
  return h;
}
// come curva.js (EPICA e EPICA100 0,5)
const epicAt = (L) => Math.floor(0.5 * Math.max(0, L - 51));
const sealsAt = (L) => Math.floor(PER * Math.max(0, L - 31) + 3 * epicAt(L));
const majorsAt = (L) => Math.floor(epicAt(L) * (1 - 0.9 ** 3) + Math.floor(epicAt(L) / 10));
const SPEND = `(() => {
  const extra = { seals: 0, majors: 0 };
  for (let i = 0; i < ${EQN}; i++) {
    const rest = (id) => TREE[id].filter((n) => n.kind !== "start" && n.kind !== "level" && nodeLv(n) < n.max).reduce((a, n) => a + n.costs[0], 0);
    const id = TURRET_ORDER.filter((t) => !progress.loadout.includes(t)).sort((a, b) => rest(a) - rest(b))[0];
    for (;;) {
      const n = TREE[id].find((n) => n.kind !== "start" && n.kind !== "level" && nodeLv(n) < n.max && !n.req.some((r) => treeLv(r) < 1));
      if (!n) break;
      if (progress.seals < nodeCost(n)) { extra.seals += nodeCost(n) - progress.seals; progress.seals = nodeCost(n); }
      if (progress.majors < nodeMCost(n)) { extra.majors += nodeMCost(n) - progress.majors; progress.majors = nodeMCost(n); }
      if (!buyNode(n)) throw new Error("acquisto non riuscito " + n.id);
    }
    progress.loadout.push(id);
  }
  const C = progress.cleared, SOGLIE = ${SOGLIE}, GUARD = ${GUARD};
  const big = (n) => n.id === "types:all" || n.id.startsWith("types:dmg:") || /:std:dmg$/.test(n.id);
  const small = (n) => n.id === "player:std:proj" || n.id === "player:fan" || n.id === "player:frenzy";
  const cap = (n) => !SOGLIE ? n.max : big(n) ? (C >= 180 ? 20 : C >= 140 ? 15 : C >= 100 ? 10 : 5) : small(n) ? (C >= 140 ? 3 : C >= 100 ? 2 : 1) : n.max;
  const W = (n) => n.kind === "perm" || n.kind === "start" ? 99 : n.id === "types:all" || n.id === "player:std:dmg" || n.id === "types:std:dmg" || n.id === "barrier:cards" ? 1 : n.id === "barrier:hp" || n.id === "barrier:red" ? 1.3
    : n.id.startsWith("types:dmg") ? 2.5 : /:std:dmg$/.test(n.id) ? 4 : n.kind === "ability" ? (!n.req.length ? 3 : 99) : n.kind === "level" ? 6 : 3;
  const W2 = (n) => W(n) * (GUARD && n.who === "player" && n.kind !== "start" ? 1e-3 : 1);
  for (;;) {
    let best = null, bw = Infinity;
    for (const n of Object.values(TREE_NODE)) if (nodeState(n) === "ready" && nodeLv(n) < cap(n)) { const w = (nodeCost(n) + 5 * nodeMCost(n)) * W2(n); if (w < bw) { bw = w; best = n; } }
    if (!best) break; buyNode(best);
  }
  return JSON.stringify({ tree: progress.tree, seals: progress.seals, majors: progress.majors, loadout: progress.loadout, extra });
})()`;
const grandfather = (L) => L - 1 >= 40 ? { "ab:regen": 1, "ab:repulse": 1, "ab:burn": 1 } : {};
function treeFor(L) {
  const C = L - 1;
  const g = makeGame({ patch: EV, cleared: C, level: L, storage: { "fortress-progress-v1": JSON.stringify({ cleared: C, seen: [], seals: sealsAt(L), majors: majorsAt(L), tree: grandfather(L) }) } });
  return JSON.parse(g.win.__ev(SPEND));
}
const TUR = new Set(["sky", "laser", "disr", "aero", "thunder", "beam", "wheel", "hive", "rail", "tesla", "vortex", "t"]);
for (const L of LVS) {
  const T = treeFor(L), gear = EQUIP ? gearFor(L, EQUIP, 1, epicAt(L)) : undefined;
  const storage = { "fortress-progress-v1": JSON.stringify({ cleared: L - 1, seen: [], tree: T.tree, loadout: T.loadout, gear }) };
  const out = { caso: CASO, torrette: MAXT, dannoT: KT, cartaT: CT, variante: VAR, crescita: GW, vitaN: VN, nodoG: NG, baseG: BG, L, seals: sealsAt(L), majors: majorsAt(L), left: [T.seals, T.majors], loadout: T.loadout, extra: T.extra, tree: T.tree, bot: {} };
  for (const pol of ["random", "smart"]) {
    let w = 0, wave = 0, nt = 0, lb = 0, lhp = 0; const dm = { g: 0, t: 0, a: 0 }, db = {};
    for (let seed = S0; seed < S0 + N; seed++) {
      const r = play({ seed, patch, cleared: L - 1, level: L, storage }, pol, "Enter");
      if (r.result === "VINTO") w++; wave += r.wave; nt += r.g.win.__nt || 0;
      const D = r.g.win.__dm || {};
      for (const k in D) dm[k === "player" || k === "counter" ? "g" : TUR.has(k) ? "t" : "a"] += D[k];
      const B = r.g.win.__db || {};
      for (const q in B) { const [tg, k] = q.split(":"), c = db[tg] || (db[tg] = { g: 0, t: 0, a: 0 }); c[k === "player" || k === "counter" ? "g" : TUR.has(k) ? "t" : "a"] += B[q]; }
      const fb = r.g.win.__fb; if (r.result !== "VINTO" && fb && !fb.dead) { lb++; lhp += Math.max(0, fb.hp) / fb.maxHp; }
      r.g.win.close();
    }
    out.bot[pol] = { w, n: N, wave: wave / N, nt: nt / N, dm, db, perseBoss: lb, vitaBoss: lb ? lhp / lb : null };
  }
  console.log(JSON.stringify(out));
}
