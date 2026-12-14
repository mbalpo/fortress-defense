// Pacco regalo esteso (1.46.0, DESIGN.md § 17 “Pacco regalo esteso”): nodi della barriera in ◆ dal livello 60, fino a 3 pacchi per livello, tipi (Frammenti, Arsenale, Sigilli,
// Soccorso, Carte) con i pesi, contenuti, rullo alla sconfitta (tranne Carte), potenza e cura, Carte con Modulo 22 e Rinnova, Protezione planetaria, “Continua”.
const { makeGame } = require("./bot.js");
const ok = (c) => c ? "✓" : "✗ ERRORE";
const patch = (h) => h.replace("requestAnimationFrame(frame);\n})();", "requestAnimationFrame(frame);\nwindow.__ev = (c) => eval(c);\n})();");
const J = (ev, c) => JSON.parse(ev("JSON.stringify(" + c + ")"));
const IDS = ["alfa", "prometeo", "omega", "mnemosine", "sigma", "ceo", "gamma", "iperione", "epsilon", "atlante"];
const ALL = { "barrier:gift:prob": 5, "barrier:gift:types": 4, "barrier:gift:second": 1, "barrier:gift:third": 1 };   // 1.46.0: tipi in un solo nodo a 4 livelli (Marco, 14/12/2026)
const SEED = (s) => `giftRand = (() => { let x = ${s}; return () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648; })();`;
const errors = [];
function game(o) {
  o = o || {};
  const prog = { cleared: o.cleared || 200, clearedEpic: 200, seen: ["gift"], seals: o.seals || 0, majors: o.majors || 0, tree: o.tree || {}, gear: o.gear,
    planet: { lv: { fire: 3 }, frags: Object.fromEntries(IDS.map((id) => [id, 0])), day: { d: "", n: 0 }, eq: [] } };
  const storage = Object.assign({ "fortress-progress-v1": JSON.stringify(prog) }, o.storage || {});
  if (o.gfx) storage["fortress-proto-v1"] = JSON.stringify({ targeting: "closest", graphics: o.gfx });
  const g = makeGame({ patch, seed: o.seed || 5, storage }); g.frame();
  return { g, ev: g.win.__ev };
}
const START = (mode, lv) => `setSel("${mode}", ${lv}); startRun("${mode}"); queue = []; enemies = [];`;
// pacco di tipo k nell’ondata 4, fermo in (180, 400), campo vuoto con un nemico in coda lontano (l’ondata non finisce)
const READY = (k) => `giftPlan = [{ wave: 4, kind: "${k}", done: false }]; startWave(4); queue = [{ t: 999, enemy: "drone", x: 10 }]; enemies = []; ents = []; waveTime = 0.5; giftQ = [];
  spawnGift(giftPlan[0]); gift.x = gift.tx = 180; gift.y = gift.ty = 400; gift.phase = "float"; GIFT.speed = 0;`;
const done = (g) => errors.push(...g.errors);

// — Nodi —
{
  const { g, ev } = game({ cleared: 59, seals: 500 });
  const n = J(ev, `TREE.barrier.map((n) => ({ id: n.id, c: n.costs, m: n.mcosts, max: n.max, min: n.minLv || 0, gift: !!n.gift }))`);
  const gi = n.filter((x) => x.gift), ids = n.map((x) => x.id), tot = gi.reduce((a, x) => a + x.c.reduce((b, y) => b + y, 0), 0), maj = gi.reduce((a, x) => a + x.m.reduce((b, y) => b + y, 0), 0);
  const order = ids.indexOf("barrier:extra") < ids.indexOf("barrier:gift:prob") && ids.indexOf("barrier:gift:third") < ids.indexOf("barrier:cap") && ids[ids.length - 1] === "barrier:cap";
  const st59 = ev(`nodeState(TREE_NODE["barrier:gift:prob"])`);
  ev("progress.cleared = 60"); const st60 = ev(`nodeState(TREE_NODE["barrier:gift:prob"])`);
  const extraReq = J(ev, `TREE_NODE["barrier:extra"].req.filter((r) => r.includes("gift"))`);
  console.log("nodi del pacco:", gi.length, "· costi", gi.map((x) => x.c.join("/")).join(" "), "◆ =", tot, "· ✦", maj, "· dal 60:", st59, "→", st60, "· dopo la Carta extra e prima del Tetto:", order, "· non requisiti della Carta extra:", !extraReq.length,
    ok(gi.length === 4 && tot === 90 && gi.find((x) => x.id === "barrier:gift:types").c.join() === "4,8,12,16" && maj === 0 && gi.every((x) => x.min === 60) && st59 === "req" && st60 === "ready" && order && !extraReq.length && gi.find((x) => x.id === "barrier:gift:prob").max === 5));
  const r = J(ev, `(() => { const s = (id) => nodeState(TREE_NODE["barrier:gift:" + id]), T = TREE_NODE["barrier:gift:types"], out = [], on = [], sub = [];
    const kinds = () => GIFT_KINDS.filter(giftKindOn).join("+");
    out.push([s("types"), s("second"), s("third")].join(",")); on.push(kinds()); sub.push(T.lvSub(0));
    buyNode(T); out.push([s("second"), s("third")].join(",")); on.push(kinds()); sub.push(T.lvSub(1));
    buyNode(TREE_NODE["barrier:gift:second"]); out.push(s("third"));
    buyNode(T); on.push(kinds()); out.push(s("third")); const msg = TREE_NODE["barrier:gift:third"].reqMsg;
    buyNode(T); on.push(kinds()); out.push(s("third")); sub.push(T.lvSub(3));
    buyNode(T); on.push(kinds()); sub.push(T.lvSub(4));
    const fx = [1, 5].map((L) => TREE_NODE["barrier:gift:prob"].fx(L)); return { out, on, sub, fx, seals: progress.seals, msg }; })()`);
  console.log("requisiti: senza nodi", r.out[0], "· Tipi 1", r.out[1], "· Secondo", r.out[2], "· Tipi 2", r.out[3], "· Tipi 3", r.out[4], "· tipi per livello", r.on.join(" | "), "· righe", r.sub.join(" / "), "·", r.msg,
    "· testi", r.fx.join(" / "), "· spesi", 500 - r.seals, "◆",
    ok(r.out.join(";") === "ready,req,req;ready,req;req;req;ready" && r.on.join("|") === "frags|frags+arsenal|frags+arsenal+seals|frags+arsenal+seals+aid|frags+arsenal+seals+aid+cards"
      && r.sub[0] === "Livello 1: + Arsenale, pezzo o Modulo" && r.sub[1] === "Arsenale → + Sigilli, 5 ◆ o 1 ✦" && r.sub[2].endsWith("→ + Carte, una carta in più") && r.sub[3] === "Arsenale, Sigilli, Soccorso e Carte"
      && r.msg === "Prima il nodo “Tipi di pacco” al livello 3" && r.fx[0].includes("66%") && r.fx[1].includes("90%") && 500 - r.seals === 4 + 8 + 12 + 16 + 10));
  // Conversione (1.46.1) [deciso, Marco]: si apre solo con TUTTO l’albero, nodi del pacco compresi; nodi aggiunti dopo non la richiudono, “Azzera” sì
  const full = J(ev, `(() => { const out = []; progress.conv = null;
    for (const n of Object.values(TREE_NODE)) progress.tree[n.id] = n.gift ? 0 : n.max; out.push(treeFull());
    for (const n of Object.values(TREE_NODE)) if (n.gift) progress.tree[n.id] = n.max; out.push(treeFull(), progress.conv.length === Object.keys(TREE_NODE).length);
    TREE_NODE["prova:nuovo"] = { id: "prova:nuovo", max: 1, costs: [1], mcosts: [0], req: [] }; out.push(treeFull()); delete TREE_NODE["prova:nuovo"];   // nodo di una versione futura
    const sv = JSON.parse(JSON.stringify(makeSave())); out.push(sv.version, Array.isArray(sv.progress.conv), !!parseSave(JSON.stringify(sv)).conv);
    progress.tree["barrier:gift:third"] = 0; out.push(treeFull()); progress.tree["barrier:gift:third"] = 1; out.push(treeFull());
    // salvataggio di prima della 1.46.1 (senza conv) con l’albero di allora completo: resta aperta; uno della 1.46.1 (conv: null) no
    const old = { cleared: 200, r143: true, r144: true, tree: Object.fromEntries(Object.values(TREE_NODE).filter((n) => !n.gift).map((n) => [n.id, n.max])) };
    out.push(!!cleanSeals(old).conv, !!cleanSeals(Object.assign({ conv: null }, old)).conv);
    return out; })()`);
  console.log("Conversione: albero senza i nodi del pacco", full[0], "· con", full[1], "· nodi ricordati", full[2], "· nodo nuovo aggiunto dopo", full[3],
    "· salvataggio versione", full[4], "con conv", full[5], full[6], "· “Azzera” del Terzo pacco", full[7], "→ ricomprato", full[8], "· salvataggio vecchio completo", full[9], "· della 1.46.1 senza conv", full[10],
    ok(full.join() === "false,true,true,true,13,true,true,false,true,true,false"));
  g.frame(); done(g);
}

// — Probabilità, numero e tipi —
{
  const { ev } = game({ tree: { "barrier:gift:prob": 3 } });
  const p3 = ev(`(() => { ${SEED(3)} ${START("standard", 100)} let n = 0; for (let i = 0; i < 6000; i++) { giftRoll(); if (giftPlan.length) n++; } return n / 6000; })()`);
  const g5 = game({ tree: ALL });
  const st = J(g5.ev, `(() => { ${SEED(7)} ${START("standard", 100)} let n1 = 0, n2 = 0, n3 = 0, bad = 0; const first = {}, kinds = {};
    for (let i = 0; i < 20000; i++) { giftRoll(); const L = giftPlan.length; if (L >= 1) n1++; if (L >= 2) n2++; if (L >= 3) n3++;
      const w = giftPlan.map((p) => p.wave), k = giftPlan.map((p) => p.kind);
      if (new Set(w).size !== L || new Set(k).size !== L || w.some((x) => !GIFT.waves.includes(x)) || w.some((x, j) => j && x <= w[j - 1])) bad++;
      for (const x of k) kinds[x] = (kinds[x] || 0) + 1; }
    return { n1, n2, n3, bad, kinds }; })()`);
  console.log("probabilità del primo pacco: nodo al 3", (p3 * 100).toFixed(1) + "% (atteso 78) · al 5", (st.n1 / 200).toFixed(1) + "% (atteso 90)", ok(Math.abs(p3 - 0.78) < 0.02 && Math.abs(st.n1 / 20000 - 0.9) < 0.01));
  console.log("secondo e terzo pacco: secondo", (st.n2 / st.n1 * 100).toFixed(1) + "% dei primi · terzo", (st.n3 / st.n2 * 100).toFixed(1) + "% dei secondi (attesi 30)", ok(Math.abs(st.n2 / st.n1 - 0.3) < 0.015 && Math.abs(st.n3 / st.n2 - 0.3) < 0.03));
  // pesi del primo pacco: un solo pacco (senza Secondo), tutti i tipi sbloccati → 35/25/10/20/10
  const one = Object.assign({}, ALL); delete one["barrier:gift:second"]; delete one["barrier:gift:third"];
  const g1 = game({ tree: one });
  const w = J(g1.ev, `(() => { ${SEED(11)} ${START("standard", 100)} const k = {}; let n = 0; for (let i = 0; i < 20000; i++) { giftRoll(); if (giftPlan.length) { n++; k[giftPlan[0].kind] = (k[giftPlan[0].kind] || 0) + 1; } } return Object.fromEntries(Object.entries(k).map(([a, b]) => [a, Math.round(b / n * 1000) / 10])); })()`);
  const wt = { frags: 35, arsenal: 25, seals: 10, aid: 20, cards: 10 };
  console.log("pesi del primo pacco (%):", JSON.stringify(w), ok(Object.keys(wt).every((k) => Math.abs((w[k] || 0) - wt[k]) < 1.2)));
  const base = game();
  const k0 = J(base.ev, `(() => { ${SEED(13)} ${START("standard", 100)} const k = new Set(); let max = 0; for (let i = 0; i < 3000; i++) { giftRoll(); giftPlan.forEach((p) => k.add(p.kind)); max = Math.max(max, giftPlan.length); } return { k: [...k], max }; })()`);
  const ga = game({ tree: { "barrier:gift:types": 1, "barrier:gift:second": 1 } });
  const ka = J(ga.ev, `(() => { ${SEED(17)} ${START("standard", 100)} const k = new Set(); let max = 0; for (let i = 0; i < 3000; i++) { giftRoll(); giftPlan.forEach((p) => k.add(p.kind)); max = Math.max(max, giftPlan.length); } return { k: [...k].sort(), max }; })()`);
  const gm = game({ tree: { "barrier:gift:types": 1, "barrier:gift:second": 1 } });
  gm.ev(`for (const id of ${JSON.stringify(IDS)}) progress.planet.frags[id] = 2100;`);
  const km = J(gm.ev, `(() => { ${SEED(19)} ${START("standard", 100)} const k = new Set(); let max = 0; for (let i = 0; i < 3000; i++) { giftRoll(); giftPlan.forEach((p) => k.add(p.kind)); max = Math.max(max, giftPlan.length); } return { k: [...k], max }; })()`);
  console.log("tipi: senza nodi", k0.k.join(","), "(al massimo", k0.max + ") · con Arsenale e Secondo", ka.k.join(","), "(" + ka.max + ") · così con i ranger al massimo", km.k.join(","), "(" + km.max + ")",
    ok(k0.k.join(",") === "frags" && k0.max === 1 && ka.k.join(",") === "arsenal,frags" && ka.max === 2 && km.k.join(",") === "arsenal" && km.max === 1 && !st.bad));
  g5.ev(START("standard", 100)); const mr = g5.ev(`(() => { const R = Math.random; let n = 0; Math.random = () => { n++; return R(); }; for (let i = 0; i < 500; i++) giftRoll(); for (const k of ["frags", "arsenal", "seals", "aid"]) for (let i = 0; i < 50; i++) giftReward(k); Math.random = R; return n; })()`);
  console.log("Math.random: tiri e premi di tutti i tipi con tutti i nodi →", mr, "chiamate", ok(mr === 0));
}

// — Contenuti —
{
  const { g, ev } = game({ tree: ALL });
  const s = J(ev, `(() => { ${SEED(23)} ${START("epic", 270)} const k = { seals: 0, majors: 0 }; const s0 = [progress.seals, progress.majors]; for (let i = 0; i < 4000; i++) k[giftReward("seals").kind]++; return { k, d: [progress.seals - s0[0], progress.majors - s0[1]] }; })()`);
  console.log("Sigilli: 5 ◆", (s.k.seals / 40).toFixed(1) + "% · 1 ✦", (s.k.majors / 40).toFixed(1) + "% · accreditati", s.d.join(" e "), ok(Math.abs(s.k.seals / 4000 - 0.8) < 0.02 && s.d[0] === 5 * s.k.seals && s.d[1] === s.k.majors));
  const a = J(ev, `(() => { ${SEED(29)} ${START("epic", 270)} const k = { pcs: 0, mods: 0 }, r = [0, 0, 0, 0, 0]; let bad = 0; const g0 = JSON.stringify(progress.gear);
    for (let i = 0; i < 2000; i++) { const x = giftReward("arsenal"); if (!k.hasOwnProperty(x.kind)) bad++; else { k[x.kind]++; r[x.r]++; } } return { k, r, bad, changed: JSON.stringify(progress.gear) !== g0 }; })()`);
  console.log("Arsenale: pezzi", a.k.pcs, "· Moduli", a.k.mods, "· rarità", a.r.join("/"), ok(!a.bad && a.changed && Math.abs(a.k.pcs - 1000) < 90 && a.r[0] > 0 && a.r[4] > 0));
  const aid = J(ev, `(() => { ${SEED(31)} ${START("standard", 100)} domeHp = domeMax / 2; const k = {}; for (let i = 0; i < 6000; i++) { const x = giftReward("aid"); const key = x.aid + Math.round(x.v * 100); k[key] = (k[key] || 0) + 1; } return k; })()`);
  const aw = { heal5: 25, heal10: 20, heal25: 12, heal50: 3, power50: 40 };
  console.log("Soccorso con la barriera a metà (%):", JSON.stringify(Object.fromEntries(Object.entries(aid).map(([k, v]) => [k, Math.round(v / 60 * 10) / 10]))), ok(Object.keys(aw).every((k) => Math.abs((aid[k] || 0) / 60 - aw[k]) < 1.6)));
  const full = J(ev, `(() => { ${START("standard", 100)} domeHp = domeMax; const k = new Set(); for (let i = 0; i < 500; i++) k.add(giftReward("aid").aid); return [...k]; })()`);
  console.log("barriera piena: esiti", full.join(","), ok(full.join(",") === "power"));
  g.frame(); done(g);
}

// — Rullo, cura e potenza —
{
  const { g, ev } = game({ tree: ALL });
  ev(START("standard", 100) + READY("aid") + ` domeHp = domeMax * 0.4; giftRand = () => 0.01;`);   // 0,01: cura 5% (primo esito)
  ev(`spawn({ enemy: "drone", x: 100 }); Object.assign(enemies[0], { x: 100, y: 200, speed: 0, hp: 1e9, maxHp: 1e9 });`);
  const hp0 = ev("domeHp"), y0 = ev("enemies[0].y");
  ev("giftHit(1e9); update(0.02)");
  const r1 = J(ev, "({ state, reel: !!giftReel, rows: giftReel && giftReel.list.length, last: giftReel && giftReel.list[giftReel.list.length - 1], hp: domeHp, done: giftPlan[0].done, saved: suspended.gift[0].done })");
  for (let i = 0; i < 30; i++) g.frame();                                // 30 fotogrammi: la battaglia è ferma
  const still = J(ev, "({ y: enemies[0].y, state })");
  ev("giftReelTap()"); const afterTap = J(ev, "({ state, spin: giftReelSpinning() })");
  for (let i = 0; i < 70; i++) g.frame();                                // 0,8 s fermo sull’esito, poi torna in battaglia
  const end = J(ev, "({ state, hp: domeHp, max: domeMax, note: giftNote && giftNote.gain })");
  console.log("rullo: stato", r1.state, "· righe", r1.rows, "(l’ultima è l’esito:", JSON.stringify(r1.last) + ") · nemico fermo", still.y === y0, "· un tocco lo salta:", afterTap.state, !afterTap.spin, "· poi", end.state,
    ok(r1.state === "giftReel" && r1.rows === 16 && r1.last.kind === "aid" && still.y === y0 && still.state === "giftReel" && afterTap.state === "giftReel" && !afterTap.spin && end.state === "play"));
  console.log("cura: vita prima", Math.round(hp0), "· durante il rullo", Math.round(r1.hp), "· dopo", Math.round(end.hp), "(+5% di", end.max + ") · avviso", end.note && end.note.aid, "· risolto ma non ancora salvato:", r1.done, !r1.saved,
    ok(r1.hp === hp0 && Math.abs(end.hp - hp0 - Math.round(end.max * 0.05)) < 1e-6 && end.note.aid === "heal" && r1.done && !r1.saved));
  // potenza: +50% al danno di guardiano, torrette e ranger di supporto (1.46.1), sommata agli altri bonus
  ev(START("standard", 100) + READY("aid") + ` domeHp = domeMax; slots[0] = makeShooter(TURRETS.sky, SLOT_X[0], GROUND_Y - 14);`);
  const d0 = J(ev, "[dmgM(player), dmgM(slots[0]), rangerBonus('fire')]");
  ev("giftHit(1e9); update(0.02); giftReelTap(); giftReelTap();");
  const d1 = J(ev, "[dmgM(player), dmgM(slots[0]), giftPowT, state, rangerBonus('fire')]");
  ev("powerBonus = 0.15"); const d2 = J(ev, "dmgM(player)"); ev("powerBonus = 0");
  console.log("potenza: guardiano", d0[0].toFixed(2), "→", d1[0].toFixed(2), "· Sky Guard", d0[1].toFixed(2), "→", d1[1].toFixed(2), "· tempo", d1[2], "s · con la Potenziante +15%:", d2.toFixed(2), "· supporti (1.46.1)", d0[2].toFixed(2), "→", d1[4].toFixed(2),
    ok(Math.abs(d1[4] - d0[2] - 0.5) < 1e-9 && Math.abs(d1[0] - d0[0] * 1.5) < 1e-9 && Math.abs(d1[1] / d0[1] - 1.5) < 1e-9 && d1[2] === 20 && d1[3] === "play" && Math.abs(d2 - d0[0] * 1.65) < 1e-9));
  // il tempo scorre solo con nemici a schermo e passa all’ondata dopo
  ev("queue = [{ t: 999, enemy: 'drone', x: 10 }]; enemies = []; for (let i = 0; i < 100; i++) update(0.02);");
  const t1 = ev("giftPowT");
  ev(`spawn({ enemy: "drone", x: 100 }); Object.assign(enemies[0], { x: 100, y: 200, speed: 0, hp: 1e9, maxHp: 1e9 }); for (let i = 0; i < 100; i++) { update(0.02); domeHp = domeMax; }`);
  const t2 = ev("giftPowT");
  ev("enemies = []; queue = []; update(0.02); pick(0);"); const t3 = J(ev, "[giftPowT, wave, JSON.parse(localStorage.getItem(RUN_KEY)).gp]");
  console.log("tempo della potenza: 2 s senza nemici", t1, "· 2 s con un nemico", t2.toFixed(2), "· ondata dopo", t3[1], "→", t3[0].toFixed(2), "s (salvati", t3[2].toFixed(2) + ")",
    ok(t1 === 20 && Math.abs(t2 - 18) < 0.05 && t3[1] === 5 && Math.abs(t3[0] - t2) < 1e-9 && Math.abs(t3[2] - t2) < 1e-9));
  g.frame(); done(g);
}

// — Carte —
{
  const { g, ev } = game({ tree: ALL });
  ev(START("standard", 100) + READY("cards"));
  const p0 = ev("runPicks"), w0 = ev("wave");
  ev("giftHit(1e9); update(0.02)");
  const c1 = J(ev, "({ state, gm: giftMode, n: options.length, reel: !!giftReel })");
  g.texts.length = 0; g.frame(); const t = g.texts.join("|");
  ev("pick(0)"); const c2 = J(ev, "({ state, wave, picks: runPicks, gm: giftMode, saved: suspended.gift[0].done, cards: suspended.cards.length, mem: runCards.length })");
  console.log("Carte: alla sconfitta", c1.state, "con", c1.n, "carte, niente rullo:", !c1.reel, "· titolo", t.includes("Pacco regalo · Carte"), "· dopo la scelta", c2.state, "ondata", c2.wave, "· scelte", p0, "→", c2.picks,
    ok(c1.state === "upgrade" && c1.gm && c1.n === 3 && !c1.reel && t.includes("Pacco regalo · Carte") && c2.state === "play" && c2.wave === w0 && c2.picks === p0 + 1 && !c2.gm && !c2.saved && c2.mem === c2.cards + 1));
  const gm = game({ tree: ALL });
  gm.ev(START("standard", 100) + READY("cards") + " GEAR.four = 1; refreshLeft = 2;");
  gm.ev("giftHit(1e9); update(0.02)"); const n4 = gm.ev("options.length"); const rf = gm.ev("refreshCards()"); const left = gm.ev("refreshLeft");
  gm.g.texts.length = 0; gm.g.frame(); const t2 = gm.g.texts.join("|");
  console.log("Carte con Modulo 22 e Rinnova: carte", n4, "· rinnovo", rf, "(rimasti", left + ") · tasto", t2.includes("Rinnova le carte"), ok(n4 === 4 && rf && left === 1 && t2.includes("Rinnova le carte")));
  g.frame(); done(g); done(gm.g);
}

// — Protezione planetaria —
{
  const { g, ev } = game({ tree: ALL });
  const k = J(ev, `(() => { ${SEED(37)} clearRun(); openPlanet(); startPlanet("fire"); const t = {}; let max = 0, two = 0, bad = 0;
    for (let i = 0; i < 20000; i++) { giftRoll(); max = Math.max(max, giftPlan.length); const c = {}; for (const p of giftPlan) { t[p.kind] = (t[p.kind] || 0) + 1; c[p.kind] = (c[p.kind] || 0) + 1; }
      if (Object.values(c).some((v) => v > 2)) bad++; if (Object.values(c).some((v) => v === 2)) two++; if (new Set(giftPlan.map((p) => p.wave)).size !== giftPlan.length) bad++; }
    return { t, max, two, bad }; })()`);
  console.log("Protezione: tipi", Object.keys(k.t).sort().join(","), "· al massimo", k.max, "pacchi · livelli con 2 dello stesso tipo", k.two, "· errori", k.bad,
    ok(Object.keys(k.t).sort().join(",") === "aid,cards" && k.max === 3 && k.two > 0 && !k.bad));
  // il pacco resta anche se parte l’ondata successiva; il secondo aspetta che il primo sia uscito
  ev(`giftPlan = [{ wave: 3, kind: "aid", done: false }, { wave: 4, kind: "cards", done: false }]; giftQ = []; gift = null; startWave(3); state = "play";`);
  ev("for (let i = 0; i < 175; i++) { update(0.02); domeHp = domeMax; }");   // 3,5 s: il primo pacco è in campo
  const a = J(ev, "({ g: gift && gift.kind, w: wave })");
  ev("planetWave(4); for (let i = 0; i < 200; i++) { update(0.02); domeHp = domeMax; }");   // parte l’ondata 4: il primo resta, il secondo aspetta
  const b = J(ev, "({ g: gift && gift.kind, w: wave, q: giftQ.map((q) => q.p.kind) })");
  ev("gift.t = 0.01; for (let i = 0; i < 260; i++) { update(0.02); domeHp = domeMax; }");   // il primo se ne va, poi compare il secondo
  const c = J(ev, "({ g: gift && gift.kind, q: giftQ.length, d: giftPlan.map((p) => p.done) })");
  console.log("Protezione: il pacco resta dopo l’inizio dell’ondata", b.w, ":", a.g, "→", b.g, ok(a.g === "aid" && b.g === "aid" && b.w === 4));
  console.log("Protezione: aspetta il precedente: in coda", b.q.join(","), "· uscito il primo →", c.g, "· risolti", c.d.join(","), ok(b.q.join(",") === "cards" && c.g === "cards" && c.d[0] && !c.d[1]));
  // Carte nella Protezione: in testa alla coda delle scelte
  ev("gift.phase = 'float'; gift.y = 400; giftHit(1e9); update(0.02);");
  const d = J(ev, "({ state, gm: giftMode, n: options.length })");
  ev("pick(0)"); const e = J(ev, "({ state, gm: giftMode })");
  console.log("Protezione: Carte → scelta", d.state, d.n, "carte · dopo", e.state, ok(d.state === "upgrade" && d.gm && d.n >= 3 && e.state === "play" && !e.gm));
  g.frame(); done(g);
}

// — Continua —
{
  // Soccorso preso e partita chiusa prima dell’autosalvataggio: il pacco ricompare
  const { ev } = game({ tree: ALL });
  ev(START("standard", 100) + ` giftPlan = [{ wave: 4, kind: "aid", done: false }]; startWave(4);`);
  const run0 = ev("localStorage.getItem(RUN_KEY)");
  ev(`queue = [{ t: 999, enemy: "drone", x: 10 }]; enemies = []; waveTime = 3.5; giftTick(0.01); gift.y = 400; gift.phase = "float"; domeHp = domeMax / 2; giftHit(1e9); update(0.02); giftReelTap(); giftReelTap();`);
  const mid = J(ev, "({ s: JSON.parse(localStorage.getItem(RUN_KEY)).gift, mem: giftPlan[0].done })");
  const a = game({ tree: ALL, storage: { "fortress-run-v1": ev("localStorage.getItem(RUN_KEY)") } });
  a.ev("continueRun(); state = 'play'; queue = [{ t: 999, enemy: 'drone', x: 10 }]; enemies = []; for (let i = 0; i < 260; i++) { update(0.02); }");
  const back = J(a.ev, "({ g: !!gift, w: wave, pow: giftPowT })");
  ev("queue = []; enemies = []; update(0.02); pick(0);");                  // ondata finita, carta presa: autosalvataggio all’ondata 5
  const sv = J(ev, "JSON.parse(localStorage.getItem(RUN_KEY))");
  const b = game({ tree: ALL, storage: { "fortress-run-v1": JSON.stringify(Object.assign(sv, { wave: 4 })) } });   // anche rigiocando la 4, il pacco non torna
  b.ev("continueRun(); state = 'play'; queue = [{ t: 999, enemy: 'drone', x: 10 }]; enemies = []; for (let i = 0; i < 260; i++) update(0.02);");
  console.log("Continua (Soccorso): in memoria risolto", mid.mem, "· salvato", mid.s[0].done, "· uscita e Continua → pacco", back.g ? "ricompare" : "assente", "all’ondata", back.w,
    "· dopo l’autosalvataggio:", sv.gift[0].done, "e non torna", !b.ev("!!gift"), ok(mid.mem && !mid.s[0].done && back.g && back.w === 4 && sv.gift[0].done && !b.ev("!!gift") && run0));
  // Carte: la carta presa e il pacco si salvano insieme
  const c = game({ tree: ALL });
  c.ev(START("standard", 100) + ` giftPlan = [{ wave: 4, kind: "cards", done: false }]; startWave(4); queue = [{ t: 999, enemy: "drone", x: 10 }]; enemies = []; waveTime = 3.5; giftTick(0.01); gift.y = 400; gift.phase = "float"; giftHit(1e9); update(0.02); pick(0);`);
  const cs = J(c.ev, "({ s: JSON.parse(localStorage.getItem(RUN_KEY)), n: runCards.length })");
  const c2 = game({ tree: ALL, storage: { "fortress-run-v1": JSON.stringify(cs.s) } });
  c2.ev("continueRun(); state = 'play'; queue = [{ t: 999, enemy: 'drone', x: 10 }]; enemies = []; for (let i = 0; i < 260; i++) update(0.02);");
  console.log("Continua (Carte): carta presa non salvata (carte salvate", cs.s.cards.length, "su", cs.n + ") · pacco salvato", cs.s.gift[0].done, "· Continua → pacco", c2.ev("!!gift") ? "ricompare" : "assente",
    ok(cs.s.cards.length === cs.n - 1 && !cs.s.gift[0].done && c2.ev("!!gift")));
  // Protezione: pacco non risolto di un’ondata già ripulita → ricompare 3 s dopo la ripresa
  const p = game({ tree: ALL });
  p.ev(`clearRun(); openPlanet(); startPlanet("fire"); giftPlan = [{ wave: 3, kind: "aid", done: false }]; pw.clr = [false, true, true, true, true]; saveRun();`);
  const ps = J(p.ev, "JSON.parse(localStorage.getItem(RUN_KEY))");
  const p2 = game({ tree: ALL, storage: { "fortress-run-v1": JSON.stringify(ps) } });
  p2.ev("continueRun(); state = 'play'; for (let i = 0; i < 260; i++) { update(0.02); domeHp = domeMax; }");
  const pr = J(p2.ev, "({ w: wave, g: gift && gift.kind })");
  console.log("Continua nella Protezione: ripresa all’ondata", pr.w, "· pacco dell’ondata 3 →", pr.g, ok(ps.wave === 5 && pr.w === 5 && pr.g === "aid"));
}

// — Disegno e partite vere —
{
  const names = [];
  for (const gfx of [null, "hd2d"]) {
    const { g, ev } = game({ tree: ALL, gfx });
    for (const k of ["frags", "arsenal", "seals", "aid", "cards"]) {
      ev(START("standard", 100) + READY(k)); g.frame(); ev("pauseGame(); pauseTab = 'enemies'"); g.texts.length = 0; g.frame(); names.push(g.texts.some((t) => t.includes(J(ev, `GIFT_NAME["${k}"]`)))); ev("state = 'play'");
      if (k !== "cards") { ev("giftHit(1e9); update(0.02)"); for (let i = 0; i < 20; i++) g.frame(); ev("giftReelTap()"); g.frame(); ev("giftReelTap()"); g.frame(); }
    }
    done(g);
  }
  console.log("disegno: cinque tipi in classica e HD-2D (battaglia, pausa con il nome del tipo, rullo):", names.filter(Boolean).length + "/" + names.length, ok(names.every(Boolean)));
  const errs = [];
  for (const [mode, lv, gfx] of [["standard", 100, null], ["epic", 70, "hd2d"]]) {
    const { g, ev } = game({ tree: ALL, gfx, seed: 9 });
    ev(`giftRand = () => 0.01; ${START(mode, lv)}`);
    for (let i = 0; i < 3000 && ev("state") !== "won" && ev("state") !== "lost"; i++) {
      ev("if (state === 'upgrade') pick(0); if (state === 'giftReel') giftReelTap(); domeHp = domeMax; if (gift) { pressing = true; press.x = gift.x; press.y = gift.y; player.targetX = gift.x; } else pressing = false; if (wave < 20 && state === 'play' && waveTime > 1 && !giftPlan.some((p) => p.wave === wave && !p.done)) { queue = []; for (const e of enemies) e.dead = true; }");
      g.frame();
    }
    errs.push(...g.errors.map((e) => mode + " " + lv + ": " + e));
    console.log("partita", mode, lv, "premendo sui pacchi:", ev("state"), "· pacchi", J(ev, "giftPlan.map((p) => p.kind + (p.done ? ' risolto' : ''))").join(", "));
  }
  errors.push(...errs);
}
console.log("partite con i pacchi, errori JS:", errors.length ? errors.join("; ") : "nessuno", ok(!errors.length));
