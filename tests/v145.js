// 1.45.0 “Conversione dei Sigilli” (DESIGN.md § 16): con l’albero intero al massimo 5 ◆ oppure 1 ✦ danno un pezzo o un Modulo leggendario o ancestrale,
// con le probabilità della tabella dei drop ristretta a quelle due rarità (riga della difficoltà più alta completata); conversioni libere;
// scheda “Converti” nell’albero solo con l’albero completo; bloccata con una partita in sospeso.
const { makeGame } = require("./bot.js");
const ok = (c) => c ? "✓" : "✗ ERRORE";
const patch = (h) => h.replace("requestAnimationFrame(frame);\n})();", "requestAnimationFrame(frame);\nwindow.__ev = (c) => eval(c);\n})();");
const fresh = (cleared, extra, full) => {
  const g = makeGame({ patch, cleared, level: Math.min(cleared + 1, 400), storage: { "fortress-progress-v1": JSON.stringify(Object.assign({ cleared, seen: [] }, extra || {})) } }); g.frame();
  if (full) g.win.__ev("Object.values(TREE_NODE).forEach((n) => { progress.tree[n.id] = n.max; })");
  return { g, ev: g.win.__ev };
};
const J = (ev, c) => JSON.parse(ev("JSON.stringify(" + c + ")"));
const inv = (ev) => J(ev, "[Object.values(progress.gear.pcs).reduce((a, b) => a + b, 0), Object.values(progress.gear.mods).reduce((a, b) => a + b, 0)]");
const tabs = (g, ev) => { ev("openTree(); treeTab = 'turrets'"); g.texts.length = 0; g.frame(); return g.texts.join("|"); };

console.log("— Sblocco: solo con l’albero intero al massimo —");
{
  const a = fresh(260, { seals: 100, majors: 10 });
  a.ev("Object.values(TREE_NODE).forEach((n) => { progress.tree[n.id] = n.max; }); progress.tree['sky:final'] = 4");   // un livello in meno
  const t = tabs(a.g, a.ev), r = a.ev("convertSeals('pcs', 'seals')");
  const b = fresh(260, { seals: 100, majors: 10 }, true), tb = tabs(b.g, b.ev);
  console.log("manca un livello: albero completo", a.ev("treeFull()"), "· scheda Converti", /Converti/.test(t), "· conversione", r, "· Sigilli", a.ev("progress.seals"),
    "| albero completo:", b.ev("treeFull()"), "· scheda Converti", /Converti/.test(tb),
    ok(a.ev("treeFull()") === false && !/Converti/.test(t) && r === null && a.ev("progress.seals") === 100 && b.ev("treeFull()") === true && /Converti/.test(tb)));
}

console.log("— Prezzi: 5 ◆ oppure 1 ✦; pezzo o Modulo, sempre leggendario o ancestrale —");
{
  const { ev } = fresh(260, { seals: 12, majors: 2 }, true);
  const i0 = inv(ev), p = J(ev, "convertSeals('pcs', 'seals')"), m = J(ev, "convertSeals('mods', 'majors')"), i1 = inv(ev);
  const s = ev("progress.seals"), M = ev("progress.majors");
  const pool = J(ev, "PIECES[" + JSON.stringify(m.pc) + "].pool").includes(m.fx);
  console.log("pezzo con 5 ◆:", p.pc, "rarità", p.r, "· Modulo con 1 ✦:", m.pc, "rarità", m.r, "effetto", m.fx, "(nel pool del pezzo", pool + ") · ◆ 12 →", s, "· ✦ 2 →", M,
    "· inventario pezzi", i0[0], "→", i1[0], "Moduli", i0[1], "→", i1[1],
    ok(p.kind === "pcs" && p.r >= 3 && m.kind === "mods" && m.r >= 3 && pool && s === 7 && M === 1 && i1[0] === i0[0] + 1 && i1[1] === i0[1] + 1));
  const n2 = J(ev, "convertSeals('pcs', 'seals')"), n3 = ev("convertSeals('pcs', 'seals')"), n4 = J(ev, "convertSeals('mods', 'majors')"), n5 = ev("convertSeals('mods', 'majors')");
  console.log("con 7 ◆: una sì, poi con 2 ◆", n3, "· con 1 ✦: una sì, poi con 0 ✦", n5, "· ◆", ev("progress.seals"), "✦", ev("progress.majors"),
    ok(n2 && n3 === null && n4 && n5 === null && ev("progress.seals") === 2 && ev("progress.majors") === 0));
}

console.log("— Probabilità: tabella dei drop ristretta a leggendario e ancestrale —");
{
  const a = fresh(200, {}, true), b = fresh(260, { clearedEpic: 300 }, true), c = fresh(400, { clearedEpic: 400 }, true);
  const oa = J(a.ev, "[convDiff(), ...convOdds()]"), ob = J(b.ev, "[convDiff(), ...convOdds()]"), oc = J(c.ev, "[convDiff(), ...convOdds()]");
  const r = (x) => Math.round(x * 1000) / 10;
  console.log("200 completato: difficoltà", oa[0], "→", r(oa[1]), "/", r(oa[2]), "· Epica 300: difficoltà", ob[0], "→", r(ob[1]), "/", r(ob[2]), "· Epica 400: difficoltà", oc[0], "→", r(oc[1]), "/", r(oc[2]),
    ok(oa[0] === 200 && r(oa[1]) === 77.8 && r(oa[2]) === 22.2 && ob[0] === 330 && r(ob[1]) === 72.2 && r(ob[2]) === 27.8 && oc[0] === 430 && r(oc[1]) === 70.2 && r(oc[2]) === 29.8));
  c.ev("progress.seals = 5 * 3000");
  const n = J(c.ev, "(() => { let anc = 0, pc = {}; for (let i = 0; i < 3000; i++) { const it = convertSeals('pcs', 'seals'); if (it.r === 4) anc++; pc[it.pc] = (pc[it.pc] || 0) + 1; } return [anc, Object.keys(pc).length, Math.min(...Object.values(pc))]; })()");
  console.log("3000 conversioni (attesi 29,8% ancestrali):", r(n[0] / 3000) + "% · tipi di pezzo usciti", n[1], "· il meno frequente", n[2],
    ok(Math.abs(n[0] / 3000 - 0.298) < 0.035 && n[1] === 6 && n[2] > 400));
}

console.log("— Schermata: scheda Converti, tocchi, partita in sospeso, azzeramento —");
{
  const { g, ev } = fresh(260, { seals: 10, majors: 0 }, true);
  ev("openTree(); treeTab = 'convert'"); g.texts.length = 0; g.frame(); const t = g.texts.join("|");
  g.tap(100, 221); g.frame();                                   // “Spendi 5 ◆” del riquadro Pezzo
  const after = J(ev, "[progress.seals, convLast && convLast.kind]");
  g.tap(260, 221); g.frame();                                   // “Spendi 1 ✦” senza maggiori: niente
  const after2 = J(ev, "[progress.seals, progress.majors]");
  g.texts.length = 0; g.frame(); const t2 = g.texts.join("|");
  console.log("testi:", /Pezzo leggendario o ancestrale/.test(t), /Modulo leggendario o ancestrale/.test(t), /Spendi 5 ◆/.test(t), /Spendi 1 ✦/.test(t),
    "· tocco su 5 ◆ → ◆", after[0], after[1], "· tocco su 1 ✦ senza ✦ → ◆", after2[0], "✦", after2[1], "· “Ottenuto”", /Ottenuto/.test(t2),
    ok(/Pezzo leggendario o ancestrale/.test(t) && /Spendi 5 ◆/.test(t) && /Spendi 1 ✦/.test(t) && after[0] === 5 && after[1] === "pcs" && after2[0] === 5 && after2[1] === 0 && /Ottenuto/.test(t2)));
  ev("progress.seals = 10; convReel = null"); g.tap(100, 221);
  const spin = J(ev, "[convSpinning(), convReel.list.length, convReel.list[convReel.list.length - 1] === convLast, progress.seals, convReel.list.every((q) => q.r >= 3)]");
  g.tap(100, 221); const stop = J(ev, "[convSpinning(), progress.seals]");
  ev("progress.seals = 10"); g.tap(100, 221); ev("convReel.t0 = clock - CONV_SPIN - 1"); g.texts.length = 0; g.frame(); const t3 = g.texts.join("|");
  console.log("rullo: tocco → gira", spin[0], "·", spin[1], "righe, l’ultima è l’oggetto ottenuto", spin[2], "· già speso (◆ 10 →", spin[3] + ") · tutte leggendarie o ancestrali", spin[4],
    "· secondo tocco durante il giro: fermo", stop[0] === false, "e nessuna spesa (◆", stop[1] + ") · finito: “Ottenuto”", /Ottenuto/.test(t3),
    ok(spin[0] && spin[1] === 16 && spin[2] && spin[3] === 5 && spin[4] && stop[0] === false && stop[1] === 5 && /Ottenuto/.test(t3) && !/Estrazione/.test(t3)));
  // suoni (1.45.2): colpi di rullante mentre gira, “ta dan” all’arrivo (peso 2 se ancestrale), sonoro acceso nell’albero solo intorno al rullo
  ev("window.__snd = []; SOUND.play = (n, w) => { window.__snd.push(n + ':' + (w || 1)); return true; }");
  ev("progress.seals = 10; convReel = null"); const quiet = ev("convSound()"); g.tap(100, 221);
  ev("convReel.t0 = clock - 0.8; convBeat()"); const mid = J(ev, "window.__snd.slice()");
  ev("convLast.r = 4; convReel.t0 = clock - CONV_SPIN - 0.01; convBeat(); convBeat()"); const end = J(ev, "window.__snd.slice()");
  const loud = ev("convSound()"); ev("convReel.t0 = clock - CONV_SPIN - 2"); const aft = ev("convSound()");
  const rolls = mid.filter((x) => x.startsWith("converti.rullo")).length, tad = end.filter((x) => x.startsWith("converti.tadan"));
  console.log("suoni: a 0,8 s", rolls, "colpi di rullante (attesi 15) · crescendo", mid[0], "→", mid[mid.length - 1], "· all’arrivo", tad.join(), "(una volta) · sonoro acceso: prima", quiet, "durante", loud, "dopo", aft,
    ok(rolls === 15 && mid[0] === "converti.rullo:1" && mid[mid.length - 1] === "converti.rullo:2" && tad.length === 1 && tad[0] === "converti.tadan:2" && quiet === false && loud === true && aft === false));
  // campioni (1.45.3): rullo vero continuo (SOUND.hold "converti") mentre gira, nessun colpo sintetico; spento all’arrivo, poi la rivelazione
  ev("window.__snd = []; window.__hold = []; SOUND.hold = (n, on) => { window.__hold.push(n + ':' + on); return n === 'converti' && on; }");
  ev("progress.seals = 10; convReel = null"); g.tap(100, 221);
  ev("convReel.t0 = clock - 0.8; convBeat(); convReel.t0 = clock - CONV_SPIN - 0.01; convBeat()");
  const hs = J(ev, "window.__hold.slice()"), sn = J(ev, "window.__snd.slice()");
  console.log("campioni: rullo continuo", hs.join(" "), "· suoni", sn.join(" "),
    ok(hs.join() === "converti:true,converti:false" && sn.length === 1 && sn[0].startsWith("converti.tadan")));
  ev("suspended = { v: 1 }"); const sp = ev("convertSeals('pcs', 'seals')"); ev("suspended = null");
  ev("resetSection('barrier')"); g.frame();
  console.log("partita in sospeso:", sp, "· dopo “Azzera” della barriera: albero completo", ev("treeFull()"), "· scheda", ev("treeTab"), "· conversione", ev("convertSeals('pcs', 'seals')"),
    ok(sp === null && ev("treeFull()") === false && ev("treeTab") === "turrets" && ev("convertSeals('pcs', 'seals')") === null));
}
