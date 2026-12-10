// 1.43.0 “Torrette essenziali” (DESIGN.md § 16): danno del guardiano 3,5, Danno maggiorato del guardiano a 0,1 per livello, Danno maggiorato delle torrette
// condiviso (sezione Tipi), statistiche in più dei pezzi e Nucleo con i valori dell’Arma, Moduli delle torrette ×2, Moduli 3, 9 e 12 anche per le torrette,
// crescita delle torrette (+8% a ondata in campo), anche dopo “Continua”.
const { makeGame } = require("./bot.js");
const ok = (c) => c ? "✓" : "✗ ERRORE";
const patch = (h) => h.replace("requestAnimationFrame(frame);\n})();", "requestAnimationFrame(frame);\nwindow.__ev = (c) => eval(c);\n})();");
const fresh = (cleared, extra) => {
  const g = makeGame({ patch, cleared, level: Math.min(cleared + 1, 400), storage: { "fortress-progress-v1": JSON.stringify(Object.assign({ cleared, seen: [] }, extra || {})) } }); g.frame();
  return { g, ev: g.win.__ev };
};
const J = (ev, c) => JSON.parse(ev("JSON.stringify(" + c + ")"));
const r3 = (x) => Math.round(x * 1000) / 1000;

console.log("— Guardiano —");
{
  const { ev } = fresh(100, { tree: { "player:std:dmg": 20, "sky:std:dmg": 20 } });
  const g = J(ev, "[PLAYER.dmg, TREE_NODE['player:std:dmg'].fx(20), TREE_NODE['sky:std:dmg'].fx(20), TREE_NODE['player:std:dmg'].fx(5)]");
  console.log("danno del guardiano", g[0], "· Danno maggiorato del guardiano al 20:", g[1], "· della Sky Guard al 20:", g[2], "· guardiano al 5:", g[3],
    ok(g[0] === 3.5 && g[1] === "+75% per pila" && g[2] === "+225% per pila" && g[3] === "+37,5% per pila"));
  ev("startRun('standard')");
  const e = J(ev, "[SB(player, 'dmg'), stdB(player, 'dmg', 0.25), SB(newTurret('sky', 0), 'dmg'), stdB(newTurret('sky', 0), 'dmg', 0.25)]");
  console.log("in partita: livello efficace del guardiano", e[0], "→ pila +" + e[1] * 100 + "% · Sky Guard", e[2], "→ pila +" + e[3] * 100 + "%",
    ok(e[0] === 5 && r3(e[1]) === 0.75 && e[2] === 20 && r3(e[3]) === 2.25));   // nodo al 20 → livello efficace 5 → 25% × (1 + 0,4 × 5)
}

console.log("— Danno maggiorato delle torrette (Tipi) —");
{
  const { ev } = fresh(100, { seals: 1000, majors: 100, tree: { "sky:std:dmg": 3 } });
  const n = J(ev, "TREE_NODE['types:std:dmg']");
  console.log("nodo:", n.name, "· sezione", n.who, "· livelli", n.max, "· costi", n.costs.join(""), "· maggiori", n.mcosts.join(""), "· testo al 10:", ev("TREE_NODE['types:std:dmg'].fx(10)"),
    ok(n.who === "types" && n.max === 20 && n.costs.join("") === "11111222223333344444" && n.mcosts.join("") === "10000100001000010000" && ev("TREE_NODE['types:std:dmg'].fx(10)") === "carta Danno maggiorato +100% per pila, tutte le torrette"));
  for (let i = 0; i < 10; i++) ev("buyNode(TREE_NODE['types:std:dmg'])");
  ev("startRun('standard')");
  const lv = J(ev, "[treeLv('types:std:dmg'), SB(newTurret('sky', 0), 'dmg'), SB(newTurret('laser', 1), 'dmg'), SB(player, 'dmg')]");
  // dalla decisione di Marco (10/12/2026) i livelli si sommano: Sky Guard 3 + 10
  console.log("condiviso al", lv[0], "· Sky Guard (nodo proprio 3) →", lv[1], "· Laser (nodo proprio 0) →", lv[2], "· guardiano (non conta) →", lv[3], ok(lv[0] === 10 && lv[1] === 13 && lv[2] === 10 && lv[3] === 0));
  const own = fresh(100, { tree: { "sky:std:dmg": 15, "types:std:dmg": 10 } }); own.ev("startRun('standard')");
  const pile = own.ev("stdB(newTurret('sky', 0), 'dmg', 0.25)");
  console.log("somma dei nodi (15 + 10): livello", own.ev("SB(newTurret('sky', 0), 'dmg')"), "→ pila +" + Math.round(pile * 100) + "%", ok(own.ev("SB(newTurret('sky', 0), 'dmg')") === 25 && Math.abs(pile - 2.75) < 1e-9));
}

console.log("— Pezzi e Moduli —");
{
  const eq = { arma: { r: 4, m: [] }, guanti: { r: 4, m: [] }, testa: { r: 4, m: [] }, armatura: { r: 4, m: [] }, stivali: { r: 0, m: [] }, nucleo: { r: 4, m: [] } };
  const { ev } = fresh(100, { gear: { pcs: {}, mods: {}, eq } });
  const s = J(ev, "gearStats(progress.gear)");
  console.log("set ancestrale (stivali comuni): guardiano +" + r3(s.pdmg), "· torrette +" + r3(s.tdmg), "· ricarica torrette −" + r3(s.trate), "· durata stati +" + r3(s.sdur), "· danno subito −" + r3(s.red), "· vita +" + r3(s.hp),
    ok(r3(s.pdmg) === 0.68 && r3(s.tdmg) === 0.56 && r3(s.trate) === 0.29 && r3(s.sdur) === 0.28 && r3(s.red) === 0.119 && r3(s.hp) === 0.34));
  const txt = J(ev, "[pieceStatsTxt('guanti', 15), pieceStatsTxt('armatura', 21, true), pieceStatsTxt('nucleo', 28, true)]");
  console.log("testi:", txt.join(" | "), ok(txt[0] === "danno del guardiano +15%, ricarica delle torrette −11,3%" && txt[1] === "vita +21%, danno subito −7,4%" && txt[2] === "torrette +28%, ricarica torrette −14%"));
  const cap = fresh(100, { gear: { pcs: {}, mods: {}, eq: { guanti: { r: 4, m: [], p: 10 }, nucleo: { r: 4, m: [], p: 10 } } } }).ev;
  console.log("tetto della ricarica (guanti e nucleo +10): −" + r3(J(cap, "gearStats(progress.gear)").trate), ok(r3(J(cap, "gearStats(progress.gear)").trate) === 0.5));
  const m = J(ev, "[MOD[23].v, MOD[28].v]");
  console.log("Moduli delle torrette: tipo", m[0].join("/"), "· tutte", m[1].join("/"), ok(m[0].join() === "12,22,34,48,64" && m[1].join() === "8,14,22,30,40"));
  // in partita: ricarica, durata degli stati, Moduli 3, 9, 12 anche sulle torrette
  const run = fresh(100, { gear: { pcs: {}, mods: {}, eq: { guanti: { r: 4, m: [] }, testa: { r: 0, m: [] }, nucleo: { r: 0, m: [[3, 4]] }, armatura: { r: 0, m: [[12, 4]] } } } }).ev;
  run("startRun('standard'); slots[0] = newTurret('rail', 0); slots[1] = newTurret('sky', 1); runPicks = 10;");
  const p = J(run, "[cdOf(slots[0]) / TURRETS.rail.reload, statDur, GEAR.perTower, GEAR.perCard, slots[0].tb, dmgM(slots[0])]");
  // ricarica: guanti 20 × 0,75 + nucleo 6 × 0,5 = 18% · stati 4 × 1,4 = 5,6% · tb = 1 + nucleo 6% + Modulo 12 +5% = 1,11 · dmgM = 1,11 + 2 torri × 7% + 10 carte × 1,2% = 1,37
  console.log("ricarica della Railgun ×" + r3(p[0]), "· durata degli stati ×" + r3(p[1]), "· per torre", p[2], "per carta", p[3], "· tb", r3(p[4]), "· dmgM", r3(p[5]),
    ok(r3(p[0]) === 0.82 && r3(p[1]) === 1.056 && r3(p[4]) === 1.11 && r3(p[5]) === 1.37));
}

console.log("— Crescita delle torrette —");
{
  const { ev } = fresh(100, { tree: { "sky:perm": 1, "sky:burn1": 1, "sky:burn2": 1, "sky:burn3": 1, "sky:splitB": 1, "sky:fire": 1, "sky:again": 1 }, loadout: ["sky"] });
  ev("startRun('standard')");
  const born = ev("slots[0].born"), m1 = ev("dmgM(slots[0])");
  ev("startWave(6)"); const m6 = ev("dmgM(slots[0])");
  ev("applyOption({ kind: 'new', id: 'rail' })"); const b2 = ev("slots[1].born"), r6 = ev("dmgM(slots[1])");
  ev("startWave(11)"); const m11 = ev("dmgM(slots[0])"), r11 = ev("dmgM(slots[1])"), pl = ev("turretGrow(player)");
  console.log("Sky Guard equipaggiata: entra all’ondata", born, "· danno ×" + r3(m1), "→ ondata 6 ×" + r3(m6), "→ ondata 11 ×" + r3(m11),
    "| Railgun presa all’ondata", b2, "×" + r3(r6), "→ ondata 11 ×" + r3(r11), "| guardiano ×" + pl,
    ok(born === 1 && r3(m1) === 1 && r3(m6) === 1.4 && r3(m11) === 1.8 && b2 === 6 && r3(r6) === 1 && r3(r11) === 1.4 && pl === 1));
  // partita in sospeso: l’ondata di entrata si salva e torna con “Continua”
  ev("saveRun()"); const saved = J(ev, "JSON.parse(localStorage.getItem(RUN_KEY)).born");
  ev("state = 'menu'; continueRun()");
  const back = J(ev, "slots.filter(Boolean).map((t) => t.id + ':' + t.born)");
  console.log("salvata:", JSON.stringify(saved), "· dopo Continua:", back.join(" "), "· ondata", ev("wave"), ok(saved.sky === 1 && saved.rail === 6 && back.includes("sky:1") && back.includes("rail:6") && ev("wave") === 11));
}

console.log("— Schermata dell’equipaggiamento —");
{
  const { g, ev } = fresh(100, { gear: { pcs: {}, mods: {}, eq: { guanti: { r: 2, m: [] } } } });
  ev("openGear(); gearPick('guanti')"); g.texts.length = 0; g.frame(); const t = g.texts.join("|");
  ev("gearPick('nucleo')"); g.texts.length = 0; g.frame(); const t2 = g.texts.join("|");
  console.log("guanti epici:", /guardiano \+11%, ricarica torrette −8,3%/.test(t), "· nucleo senza pezzo:", /Statistiche base: danno delle torrette e ricarica delle torrette\./.test(t2), "| errori JS:", g.errors.length ? g.errors[0] : "nessuno",
    ok(/guardiano \+11%, ricarica torrette −8,3%/.test(t) && /Statistiche base: danno delle torrette e ricarica delle torrette\./.test(t2) && !g.errors.length));
}

console.log("— Rimborso del Danno maggiorato del guardiano —");
{
  const old = { cleared: 80, seen: [], seals: 5, majors: 1, tree: { "player:std:dmg": 10, "player:start": 1, "sky:std:dmg": 4 } };
  const g = makeGame({ patch, cleared: 80, level: 81, legacy: true, storage: { "fortress-progress-v1": JSON.stringify(old) } }); g.frame(); const ev = g.win.__ev;
  g.texts.length = 0; g.frame(); const t = g.texts.join("|");
  const st = J(ev, "[progress.seals, progress.majors, progress.tree['player:std:dmg'] || 0, progress.tree['player:start'], progress.tree['sky:std:dmg'], JSON.parse(localStorage.getItem('fortress-progress-v1')).r143]");
  // livelli 1-10: costi 1×5 + 2×5 = 15 Sigilli, maggiori ai livelli 1 e 6 = 2
  console.log("progressi di prima (nodo al 10): Sigilli 5 →", st[0], "· maggiori 1 →", st[1], "· nodo", st[2], "· Carta iniziale", st[3], "· Sky Guard", st[4], "· salvato r143", st[5], "· avviso:", /Albero dei Sigilli/.test(t) && /livello 10/.test(t) && /15 ◆ e 2 ✦/.test(t),
    ok(st[0] === 20 && st[1] === 3 && st[2] === 0 && st[3] === 1 && st[4] === 4 && st[5] === true && /15 ◆ e 2 ✦/.test(t)));
  ev("closeUnlocks()"); g.texts.length = 0; g.frame();
  console.log("chiuso l’avviso: menu libero", !ev("unlockNotes.length") && ev("state") === "menu", ok(!ev("unlockNotes.length") && ev("state") === "menu"));
  // riapertura con i progressi salvati: nessun secondo rimborso
  ev("buyNode(TREE_NODE['player:std:dmg'])");
  const again = makeGame({ patch, cleared: 80, level: 81, legacy: true, storage: { "fortress-progress-v1": ev("localStorage.getItem('fortress-progress-v1')") } }); again.frame();
  const a2 = J(again.win.__ev, "[progress.seals, progress.tree['player:std:dmg'], unlockNotes.length]");
  console.log("riaperto dopo aver ricomprato il livello 1: Sigilli", a2[0], "· nodo", a2[1], "· avvisi", a2[2], ok(a2[0] === 19 && a2[1] === 1 && a2[2] === 0));
  // nuovo giocatore: niente da rimborsare, e il nodo comprato dopo resta
  const nw = makeGame({ patch, cleared: 80, level: 81, legacy: true, storage: {} }); nw.frame();
  const nev = nw.win.__ev; nev("progress.seals = 10; progress.majors = 2; buyNode(TREE_NODE['player:std:dmg'])");
  const nw2 = makeGame({ patch, cleared: 80, level: 81, legacy: true, storage: { "fortress-progress-v1": nev("localStorage.getItem('fortress-progress-v1')") } }); nw2.frame();
  console.log("nuovo giocatore che compra il nodo e riapre: nodo", nw2.win.__ev("progress.tree['player:std:dmg']"), ok(nw2.win.__ev("progress.tree['player:std:dmg']") === 1 && !nw2.win.__ev("unlockNotes.length")));
  // importazione: salvataggio versione 10 (rimborso) e versione 11 (niente)
  const imp = fresh(80);
  const v10 = JSON.stringify({ game: "fortress-defense", version: 10, progress: { cleared: 90, seen: [], seals: 0, majors: 0, tree: { "player:std:dmg": 6 } } });
  const d10 = J(imp.ev, "parseSave(" + JSON.stringify(v10) + ")");
  imp.ev("applySave(parseSave(" + JSON.stringify(v10) + "))");
  const exp = J(imp.ev, "makeSave()");
  const v11 = JSON.stringify(Object.assign({}, exp, { progress: Object.assign({}, exp.progress, { tree: { "player:std:dmg": 6 } }) }));
  const d11 = J(imp.ev, "parseSave(" + JSON.stringify(v11) + ")");
  // livelli 1-6: 1×5 + 2 = 7 Sigilli, maggiori ai livelli 1 e 6 = 2
  console.log("importato versione 10 (nodo al 6): Sigilli", d10.seals, "maggiori", d10.majors, "nodo", d10.tree["player:std:dmg"] || 0, "· avviso", imp.ev("unlockNotes.length"),
    "| esportato: versione", exp.version, "r143", exp.progress.r143, "| versione 11: nodo", d11.tree["player:std:dmg"], "rimborso", d11.refund143,
    ok(d10.seals === 7 && d10.majors === 2 && !d10.tree["player:std:dmg"] && imp.ev("unlockNotes.length") === 1 && exp.version === 11 && exp.progress.r143 === true && d11.tree["player:std:dmg"] === 6 && !d11.refund143));
}

console.log("— Crescita nella pausa —");
{
  const { g, ev } = fresh(100, { tree: { "sky:perm": 1 }, loadout: ["sky"] });
  ev("startRun('standard'); startWave(6); pauseGame(); pauseTab = 'build'"); g.texts.length = 0; g.frame(); const t = g.texts.join("|");
  console.log("pausa all’ondata 6, Sky Guard dall’ondata 1:", /crescita \+40%/.test(t), "· guardiano senza crescita:", !/Guardiano[^|]*crescita/.test(t), ok(/crescita \+40%/.test(t)));
}
