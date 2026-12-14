// 1.44.0 “Ramo Tipi rivisto” (DESIGN.md § 16): nodi per tipo con la resistenza ignorata (torrette e supporti sì, guardiano e conversione no,
// debolezze invariate, bruciature, resistenze proprie della Protezione planetaria, effetti che ignorano di più), Addestramento dei supporti
// (solo supporti, bloccato prima del 60), rimborso automatico dei nodi di prima (esatto, una volta sola, anche da salvataggio importato), totali dell’albero.
const { makeGame } = require("./bot.js");
const ok = (c) => c ? "✓" : "✗ ERRORE";
const patch = (h) => h.replace("requestAnimationFrame(frame);\n})();", "requestAnimationFrame(frame);\nwindow.__ev = (c) => eval(c);\n})();");
const ALL = ["alfa", "prometeo", "omega", "mnemosine", "sigma", "ceo", "gamma", "iperione", "epsilon", "atlante"];
const fresh = (cleared, extra, legacy) => {
  const g = makeGame({ patch, cleared, level: Math.min(cleared + 1, 400), legacy, storage: { "fortress-progress-v1": JSON.stringify(Object.assign({ cleared, seen: [] }, extra || {})) } }); g.frame();
  return { g, ev: g.win.__ev };
};
const J = (ev, c) => JSON.parse(ev("JSON.stringify(" + c + ")"));
const r3 = (x) => Math.round(x * 1000) / 1000;
// danno inflitto a un nemico nuovo di quel tipo (vita enorme, fermo): cmd usa “e”
const hitOn = (ev, enemy, cmd, extra) => +ev(`(() => { spawn({ enemy: "${enemy}", x: 180 }); const e = enemies[enemies.length - 1]; Object.assign(e, { y: 300, speed: 0, hp: 1e7, maxHp: 1e7 }); ${extra || ""}
  const h = e.hp; ${cmd}; return h - e.hp; })()`);

console.log("— Nodi e testi —");
{
  const { ev } = fresh(100, { seals: 1000, majors: 100 });
  const n = J(ev, "TREE_NODE['types:dmg:physical']"), tr = J(ev, "TREE_NODE['types:train']");
  const fx = J(ev, "[TREE_NODE['types:dmg:fire'].fx(1), TREE_NODE['types:dmg:fire'].fx(10), TREE_NODE['types:train'].fx(20)]");
  console.log("nodo per tipo:", n.name, "· livelli", n.max, "· costi", n.costs.join(""), "· maggiori", n.mcosts.join(""), "· testi:", fx[0], "/", fx[1],
    ok(n.name === "Resistenza Physical" && n.max === 10 && n.costs.reduce((a, b) => a + b) === 15 && n.mcosts.join("") === "1000010000"
      && fx[0] === "ignorata al 5%: ×0,53 invece di ×0,5" && fx[1] === "ignorata al 50%: ×0,75 invece di ×0,5"));
  console.log("Addestramento:", tr.name, "· livelli", tr.max, "· Sigilli", tr.costs.reduce((a, b) => a + b), "· maggiori", tr.mcosts.reduce((a, b) => a + b), "ai livelli",
    tr.mcosts.map((m, i) => m ? i + 1 : 0).filter(Boolean).join(","), "· testo al 20:", fx[2], "· ultimo della sezione:", ev("TREE.types[TREE.types.length - 1].id"),
    ok(tr.max === 20 && tr.costs.reduce((a, b) => a + b) === 50 && tr.mcosts.reduce((a, b) => a + b) === 4 && tr.mcosts.map((m, i) => m ? i + 1 : 0).filter(Boolean).join() === "1,6,11,16"
      && fx[2] === "danno dei supporti +120%" && ev("TREE.types[TREE.types.length - 1].id") === "types:train"));
  const t = J(ev, "[Object.values(TREE).flat().filter((n) => !n.gift).reduce((a, n) => a + n.costs.reduce((x, y) => x + y, 0), 0), Object.values(TREE).flat().filter((n) => !n.gift).reduce((a, n) => a + n.mcosts.reduce((x, y) => x + y, 0), 0), TREE.types.reduce((a, n) => a + n.costs.reduce((x, y) => x + y, 0), 0), TREE.types.reduce((a, n) => a + n.mcosts.reduce((x, y) => x + y, 0), 0)]");
  console.log("totali: ramo Tipi", t[2], "◆", t[3], "✦ · albero intero", t[0], "◆", t[1], "✦", ok(t[2] === 230 && t[3] === 23 && t[0] === 1832 && t[1] === 186));
}

console.log("— Addestramento bloccato prima del 90 (dalla 1.44.1; la Protezione planetaria resta al 60) —");
{
  const z = fresh(60, { seals: 100, majors: 10 }), a = fresh(89, { seals: 100, majors: 10 }), b = fresh(90, { seals: 100, majors: 10 });
  const s60 = z.ev("nodeState(TREE_NODE['types:train'])"), s89 = a.ev("nodeState(TREE_NODE['types:train'])"), s90 = b.ev("nodeState(TREE_NODE['types:train'])");
  a.ev("buyNode(TREE_NODE['types:train'])"); b.ev("buyNode(TREE_NODE['types:train'])");
  a.ev("treeTab = 'turrets'; treeSel = 'types'; openTree()"); a.g.texts.length = 0; a.g.frame(); const t = a.g.texts.join("|");
  console.log("60 completati:", s60, "· 89 completati:", s89, "· comprato", a.ev("treeLv('types:train')"), "· scritta “Dal livello 90 completato”", /Dal livello 90 completato/.test(t), "| 90 completati:", s90, "· comprato", b.ev("treeLv('types:train')"),
    "· intestazione", /torrette e supporti/.test(t),
    ok(s60 === "req" && s89 === "req" && a.ev("treeLv('types:train')") === 0 && /Dal livello 90 completato/.test(t) && s90 === "ready" && b.ev("treeLv('types:train')") === 1));
}

console.log("— Resistenza ignorata —");
{
  const { ev } = fresh(100, { tree: { "types:dmg:physical": 10, "types:dmg:fire": 4, "types:dmg:force": 2 } });
  ev("startRun('standard')");
  const tw = hitOn(ev, "shell", "damage(e, 100, 'physical', true, 'sky')"), rg = hitOn(ev, "shell", "damage(e, 100, 'physical', true, 'ranger')");
  const gd = hitOn(ev, "shell", "damage(e, 100, 'physical', true, 'player')"), wk = hitOn(ev, "shell", "damage(e, 100, 'energy', true, 'sky')"), nt = hitOn(ev, "shell", "damage(e, 100, 'fire', true, 'sky')");
  console.log("guscio physical, Resistenza Physical al 10: torretta", r3(tw), "· supporto", r3(rg), "· guardiano", r3(gd), "· debolezza energy", r3(wk), "· fire (neutro)", r3(nt),
    ok(r3(tw) === 75 && r3(rg) === 75 && r3(gd) === 50 && r3(wk) === 150 && r3(nt) === 100));
  const fb = hitOn(ev, "spitter", "burn(e, 3, 10); damage(e, 10, 'fire', true, 'burn')"), db = hitOn(ev, "spitter", "AB.burnT = 5; AB.burnDps = 10; domeHit(e); damage(e, 10, 'fire', true, 'burn')");
  const cb = hitOn(ev, "shell", "damage(e, 100, 'physical', true, 'rail')"), dome = hitOn(ev, "shell", "damage(e, 100, 'physical', true, 'counter')");
  console.log("meteora fire, Resistenza Fire al 4: bruciatura di una torretta", r3(fb), "(×0,6) · della Barriera ustionante", r3(db), "· combo tra torrette (Railgun) sul guscio", r3(cb), "· contrattacco", r3(dome),
    ok(r3(fb) === 6 && r3(db) === 6 && r3(cb) === 75 && r3(dome) === 75));
  const rf = hitOn(ev, "brute", "damage(e, 100, 'force', true, 'dome')");
  console.log("asteroide force, Resistenza Force al 2: Barriera riflettente", r3(rf), "(×0,55)", ok(r3(rf) === 55));
  const pl = hitOn(ev, "shell", "damage(e, 100, 'physical', true, 'sky')", "e.def = Object.assign({}, e.def, { selfRes: 0.4 });");
  const more = hitOn(ev, "shell", "damage(e, 100, 'physical', true, 'laser', 0.8)"), less = hitOn(ev, "shell", "damage(e, 100, 'physical', true, 'laser', 0.2)"), all = hitOn(ev, "shell", "damage(e, 100, 'physical', true, 'laser', true)");
  console.log("resistenza propria 40% (Protezione planetaria) →", r3(pl), "(×0,8) · altro effetto 80%:", r3(more), "· 20%:", r3(less), "(vale il 50%) · tutta:", r3(all),
    ok(r3(pl) === 80 && r3(more) === 90 && r3(less) === 75 && r3(all) === 100));
  const lz = +ev("makeShooter(TURRETS.laser, 0, 0).tb"), sk = +ev("makeShooter(TURRETS.sky, 0, 0).tb");
  console.log("danno delle torrette dai nodi per tipo: Laser ×" + lz + " · Sky Guard ×" + sk, ok(lz === 1 && sk === 1));
}
{
  // conversione: Prometeo al 10 (tutto fire) contro la meteora fire con Resistenza Fire al 10: resta ×0,5
  const frags = {}; for (const id of ALL) frags[id] = 200 * (1 + 0.5 * 9);
  const { ev } = fresh(100, { tree: { "types:dmg:fire": 10 }, planet: { lv: {}, frags, day: { d: "", n: 0 }, eq: ["prometeo"] } });
  ev("startRun('standard')");
  const cv = hitOn(ev, "spitter", "guardHit(e, 100, true)"), tw = hitOn(ev, "spitter", "damage(e, 100, 'fire', true, 'sky')");
  console.log("Prometeo al 10, meteora fire: colpo del guardiano convertito", r3(cv), "(×0,5) · torretta fire", r3(tw), "(×0,75)", ok(r3(cv) === 50 && r3(tw) === 75));
}
{
  const frags = {}; for (const id of ALL) frags[id] = 200;
  const { ev } = fresh(100, { tree: { "types:train": 5, "types:dmg:physical": 3 }, planet: { lv: {}, frags, day: { d: "", n: 0 }, eq: ["epsilon", "atlante"] } });
  ev("startRun('standard')");
  const b = J(ev, "[rangerBonus('physical'), rangerBonus('fire'), makeShooter(TURRETS.sky, 0, 0).tb, guardDmg(player) === guardDmg(player)]");
  console.log("Addestramento al 5: supporti ×" + r3(b[0]) + " (anche fire ×" + r3(b[1]) + ") · torrette ×" + b[2], ok(r3(b[0]) === 1.3 && r3(b[1]) === 1.3 && b[2] === 1));
}

console.log("— Rimborso dei nodi per tipo —");
{
  // fire al 20: 1×5 + 2×5 + 3×5 + 4×5 = 50 ◆, 4 ✦ · energy al 3: 3 ◆, 1 ✦ → 53 ◆ e 5 ✦
  const old = { cleared: 150, seen: [], seals: 1, majors: 0, r143: true, tree: { "types:dmg:fire": 20, "types:dmg:energy": 3, "types:all": 2, "types:status": 1 } };
  const { g, ev } = fresh(150, old, true);
  g.texts.length = 0; g.frame(); const t = g.texts.join("|");
  const st = J(ev, "[progress.seals, progress.majors, treeLv('types:dmg:fire'), treeLv('types:dmg:energy'), treeLv('types:all'), treeLv('types:status'), JSON.parse(localStorage.getItem('fortress-progress-v1')).r144]");
  console.log("progressi di prima (Fire 20, Energy 3): Sigilli 1 →", st[0], "· maggiori 0 →", st[1], "· nodi", st[2], st[3], "· invariati", st[4], st[5], "· salvato r144", st[6],
    "· avviso:", /Ramo Tipi rivisto/.test(t) && /53 ◆ e 5 ✦/.test(t),
    ok(st[0] === 54 && st[1] === 5 && st[2] === 0 && st[3] === 0 && st[4] === 2 && st[5] === 1 && st[6] === true && /Ramo Tipi rivisto/.test(t) && /53 ◆ e 5 ✦/.test(t)));
  ev("closeUnlocks(); buyNode(TREE_NODE['types:dmg:fire'])");
  const again = makeGame({ patch, cleared: 150, level: 151, legacy: true, storage: { "fortress-progress-v1": ev("localStorage.getItem('fortress-progress-v1')") } }); again.frame();
  const a2 = J(again.win.__ev, "[progress.seals, progress.majors, treeLv('types:dmg:fire'), unlockNotes.length]");
  console.log("riaperto dopo aver ricomprato Fire al 1: Sigilli", a2[0], "· maggiori", a2[1], "· nodo", a2[2], "· avvisi", a2[3], "(una volta sola)", ok(a2[0] === 53 && a2[1] === 4 && a2[2] === 1 && a2[3] === 0));
  const nw = fresh(150, { seals: 0, majors: 0, tree: { "types:dmg:force": 4 } });
  console.log("salvato dalla 1.44.0 (r144): nodo Force", nw.ev("treeLv('types:dmg:force')"), "· avvisi", nw.ev("unlockNotes.length"), ok(nw.ev("treeLv('types:dmg:force')") === 4 && !nw.ev("unlockNotes.length")));
}
{
  // importazione: versione 11 con Force al 12 (5 + 10 + 6 = 21 ◆; ✦ ai livelli 1, 6, 11 = 3); versione 10 anche col Danno maggiorato del guardiano; versione 12 niente
  const imp = fresh(80);
  const v11 = JSON.stringify({ game: "fortress-defense", version: 11, progress: { cleared: 120, seen: [], seals: 2, majors: 1, r143: true, tree: { "types:dmg:force": 12, "types:std:dmg": 3 } } });
  const d11 = J(imp.ev, "parseSave(" + JSON.stringify(v11) + ")");
  imp.ev("applySave(parseSave(" + JSON.stringify(v11) + "))"); imp.g.texts.length = 0; imp.g.frame(); const t = imp.g.texts.join("|");
  const exp = J(imp.ev, "makeSave()");
  const v12 = JSON.stringify(Object.assign({}, exp, { progress: Object.assign({}, exp.progress, { tree: { "types:dmg:force": 7 } }) }));
  const d12 = J(imp.ev, "parseSave(" + JSON.stringify(v12) + ")");
  console.log("importato versione 11 (Force al 12): Sigilli", d11.seals, "maggiori", d11.majors, "nodo", d11.tree["types:dmg:force"] || 0, "· Danno maggiorato delle torrette", d11.tree["types:std:dmg"], "· avviso", /21 ◆ e 3 ✦/.test(t),
    "| esportato: versione", exp.version, "r144", exp.progress.r144, "| versione 12: nodo", d12.tree["types:dmg:force"], "rimborso", d12.refund144,
    ok(d11.seals === 23 && d11.majors === 4 && !d11.tree["types:dmg:force"] && d11.tree["types:std:dmg"] === 3 && /21 ◆ e 3 ✦/.test(t) && exp.version === 12 && exp.progress.r144 === true && d12.tree["types:dmg:force"] === 7 && !d12.refund144));
  const v10 = JSON.stringify({ game: "fortress-defense", version: 10, progress: { cleared: 120, seen: [], seals: 0, majors: 0, tree: { "player:std:dmg": 6, "types:dmg:physical": 2 } } });
  imp.ev("closeUnlocks(); applySave(parseSave(" + JSON.stringify(v10) + "))"); imp.g.texts.length = 0; imp.g.frame(); const t10 = imp.g.texts.join("|");
  const p10 = J(imp.ev, "[progress.seals, progress.majors, unlockNotes.length]");
  // guardiano al 6: 7 ◆ e 2 ✦; Physical al 2: 2 ◆ e 1 ✦
  console.log("importato versione 10 (guardiano 6, Physical 2): Sigilli", p10[0], "maggiori", p10[1], "· avvisi", p10[2], "nello stesso riquadro:", /Danno maggiorato del guardiano/.test(t10) && /Ramo Tipi rivisto/.test(t10),
    ok(p10[0] === 9 && p10[1] === 3 && p10[2] === 2 && /Danno maggiorato del guardiano/.test(t10) && /Ramo Tipi rivisto/.test(t10)));
}
