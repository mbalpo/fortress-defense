// 1.41.0 (DESIGN.md § 4, § 17): carte dei mini-boss alla sconfitta anche nella campagna (Standard ed Epica), tasto “Anticipa” nella Protezione planetaria
// (ondata successiva subito, cooldown di 5 s di gioco, sparisce col boss in campo) e frammenti sulle ondate ripulite.
const { makeGame, play } = require("./bot.js");
const ok = (c) => c ? "✓" : "✗ ERRORE";
const rep = (h, a, b) => { if (!h.includes(a)) throw new Error("manca: " + a.slice(0, 60)); return h.replace(a, b); };
const patch = (h) => {
  h = rep(h, "requestAnimationFrame(frame);\n})();", "requestAnimationFrame(frame);\nwindow.__ev = (c) => eval(c);\n})();");
  // ogni ricompensa: ondata e scelte prese fino a lì
  return rep(h, "function giveBossRewards() {", "function giveBossRewards() { (window.__rw = window.__rw || []).push({ wave, picks: runPicks });");
};
const J = (ev, c) => JSON.parse(ev("JSON.stringify(" + c + ")"));
const errors = [];

console.log("— Campagna: carte dei mini-boss alla sconfitta, budget 19 + 9 —");
for (const [label, cleared, level, key, extra] of [["Standard 15", 14, 15, "Enter", {}], ["Standard 71 (maggiori)", 70, 71, "Enter", {}], ["Epica 11", 60, 61, "e", { clearedEpic: 10 }]]) {
  const storage = { "fortress-progress-v1": JSON.stringify(Object.assign({ cleared, seen: [] }, extra)) };
  const r = play({ seed: 3, patch, cleared, level, storage, start: (g) => { g.key(key); g.frame(); g.win.__ev("domeMax = domeHp = 1e9"); } }, "smart");
  const ev = r.g.win.__ev, rw = r.g.win.__rw || [];
  errors.push(...r.errors);
  console.log(label + ":", r.result, "· modalità", ev("mode"), "· ricompense alle ondate", rw.map((x) => x.wave).join(" "), "· scelte prese prima di ciascuna", rw.map((x) => x.picks).join(" "),
    "(4 12 20: prima della scelta della sua ondata; a fine ondata sarebbero 5 13 21) · scelte in tutto", ev("runPicks"), "(19 + 9)",
    ok(r.result === "VINTO" && rw.map((x) => x.wave).join(" ") === "5 10 15" && rw.map((x) => x.picks).join(" ") === "4 12 20" && ev("runPicks") === 28 && ev("runCards.length") >= 28));
}
{
  // il mini-boss ultimo nemico: ricompensa, poi la fine dell’ondata al passo dopo (carte normali); Modulo 12 le conta
  const g = makeGame({ patch, cleared: 14, level: 15 }); g.key("Enter"); g.frame(); const ev = g.win.__ev;
  const r = J(ev, `(() => { startWave(5); queue = []; enemies = [{ dead: true, boss: true, final: false, x: 180, y: 120, def: {} }]; waveTime = 1; const p0 = runPicks; update(0.02);
    const a = { st: state, rw: rewards && rewards.length, wave, p: runPicks - p0 }; pick(0); const b = state; update(0.02); return { a, b, c: state, cw: wave, opts: options.length, bonus: bonusMode }; })()`);
  console.log("mini-boss ultimo nemico dell’ondata 5: ricompensa", r.a.st, r.a.rw, "carte (Modulo 12 +" + r.a.p + ") → “Continua”", r.b, "→ passo dopo: carte dell’ondata", r.cw, r.c,
    ok(r.a.st === "upgrade" && r.a.rw === 3 && r.a.wave === 5 && r.a.p === 3 && r.b === "play" && r.c === "upgrade" && r.cw === 5 && r.opts > 0 && !r.bonus));
  errors.push(...g.errors);
}

console.log("— Campagna: partita sospesa con il mini-boss —");
for (const n of [5, 10, 15]) {
  const g = makeGame({ patch, cleared: 14, level: 15 }); g.key("Enter"); g.frame(); const ev = g.win.__ev;
  const a = J(ev, `(() => { for (let k = 0; k < ${n - 1}; k++) { const o = rollOptions()[0]; if (o) applyOption(o); } startWave(${n}); const c0 = runCards.length;
    const b = queue.find((q) => q.enemy === "boss"); waveTime = b.t; update(0.01); const B = enemies.find((e) => e.boss); damage(B, B.hp * 10, "fire", true); update(0.01);
    const saved = JSON.parse(localStorage.getItem(RUN_KEY)); return { c0, st: state, rw: rewards && rewards.length, cards: runCards.length, saved: saved.cards.length, sw: saved.wave }; })()`);
  const h = makeGame({ patch, cleared: 14, level: 15, storage: { "fortress-progress-v1": g.win.localStorage.getItem("fortress-progress-v1"), "fortress-run-v1": g.win.localStorage.getItem("fortress-run-v1") } });
  const e2 = h.win.__ev; e2("continueRun()"); h.frame();
  const b = J(e2, `(() => { const c1 = runCards.length, st = state, w = wave; resumeGame(); const q = queue.find((q) => q.enemy === "boss"); waveTime = q.t; update(0.01);
    const B = enemies.find((e) => e.boss); damage(B, B.hp * 10, "fire", true); update(0.01); return { c1, st, w, rw: rewards && rewards.length, c2: runCards.length }; })()`);
  console.log("ondata " + n + ": ricompensa a metà ondata", a.st, a.rw, "· carte prese", a.c0, "→", a.cards, "· salvate", a.saved, "(ondata", a.sw + ") · Continua:", b.st, "ondata", b.w, "carte", b.c1,
    "→ mini-boss di nuovo:", b.rw, "carte, in tutto", b.c2, ok(a.st === "upgrade" && a.rw === 3 && a.cards === a.c0 + 3 && a.saved === a.c0 && a.sw === n && b.st === "pause" && b.w === n && b.c1 === a.c0 && b.rw === 3 && b.c2 === a.c0 + 3));
  errors.push(...g.errors, ...h.errors);
}

console.log("— Protezione planetaria: tasto “Anticipa” —");
const fresh = () => {
  const g = makeGame({ patch, cleared: 60, level: 61, storage: { "fortress-progress-v1": JSON.stringify({ cleared: 60, seen: [], planet: { lv: {}, frags: {}, day: { d: "", n: 0 } } }) } });
  const ev = g.win.__ev; ev("planetNow = () => new Date(2026, 10, 19, 13); openPlanet(); startPlanet('fire')"); g.frame(); return { g, ev };
};
const BTN = [308, 97];
const frames = (g, n) => { for (let i = 0; i < n; i++) { g.frame(); g.texts.length = 0; } };
{
  const { g, ev } = fresh();
  frames(g, 150);                                   // circa 2,5 s: nemici dell’ondata 1 in campo
  g.texts.length = 0; g.frame();
  const shown = g.texts.includes("Anticipa"), before = J(ev, "({ w: wave, alive: queue.length + enemies.length, tx: player.targetX })");
  g.click(...BTN); g.up(...BTN);
  const after = J(ev, "({ w: wave, next: pw.next, t: waveTime, T: planetWaveT(2), call: pw.call, w1: queue.some((q) => q.w === 1) || enemies.some((e) => e.w === 1 && !e.dead), tx: player.targetX })");
  console.log("ondata", before.w, "con", before.alive, "nemici: tasto visibile", shown, "→ tocco → ondata", after.w, "subito · prossima tra", +(after.next - after.t).toFixed(2), "s (tempo dell’ondata 2:", after.T + ") · nemici dell’ondata 1 ancora in gioco", after.w1,
    ok(shown && before.w === 1 && before.alive > 0 && after.w === 2 && Math.abs(after.next - after.t - after.T) < 1e-9 && after.w1 && after.call === 5));
  console.log("il tocco non muove il guardiano:", after.tx === before.tx, ok(after.tx === before.tx && !ev("dragging")));
  g.texts.length = 0; g.frame();
  const cdTxt = g.texts.find((t) => /^Anticipa · \d s$/.test(t));
  g.click(...BTN); g.up(...BTN);
  console.log("in cooldown: “" + cdTxt + "”, un altro tocco non fa nulla → ondata", ev("wave"), ok(cdTxt === "Anticipa · 5 s" && ev("wave") === 2));
  const c0 = ev("pw.call"); ev("pauseGame()"); frames(g, 120); const cP = ev("pw.call");
  g.texts.length = 0; g.frame(); const inPause = g.texts.some((t) => /^Anticipa/.test(t)); ev("callWave()");
  console.log("in pausa (2 s): cooldown", +c0.toFixed(2), "→", +cP.toFixed(2), "· tasto nascosto", !inPause, "· callWave() non fa nulla → ondata", ev("wave"), ok(cP === c0 && !inPause && ev("wave") === 2));
  ev("resumeGame(); pw.choices.push('cards'); nextChoice()"); const st = ev("state"); frames(g, 120); const cU = ev("pw.call");
  g.texts.length = 0; g.frame(); const inCards = g.texts.some((t) => /^Anticipa/.test(t)); ev("callWave()");
  console.log("nelle carte (" + st + ", 2 s): cooldown fermo", +cU.toFixed(2), "· tasto nascosto", !inCards, "· ondata", ev("wave"), ok(st === "upgrade" && cU === c0 && !inCards && ev("wave") === 2));
  ev("pick(0)");
  const sp = (speed) => { ev(`settings.speed = ${speed}; pw.call = 5`); const a = ev("pw.call"); frames(g, 60); return +(a - ev("pw.call")).toFixed(2); };
  const d1 = sp(1), d2 = sp(2); ev("settings.speed = 1");
  console.log("cooldown in tempo di gioco: 60 fotogrammi a 1x −" + d1 + " s, a 2x −" + d2 + " s", ok(Math.abs(d1 - 1.0) < 0.05 && Math.abs(d2 - 2 * d1) < 0.05));
  frames(g, 300); const w0 = ev("wave"); g.click(...BTN); g.up(...BTN);
  console.log("finito il cooldown: di nuovo attivo → ondata", w0, "→", ev("wave"), ok(ev("wave") === w0 + 1));
  errors.push(...g.errors);
}
{
  const { g, ev } = fresh();
  ev("pw.call = 0; for (let k = 2; k <= 18; k++) planetWave(k)"); g.frame();
  const pre = J(ev, "({ w: wave, shown: callShown(), boss: pw.bossIn })");
  ev("waveTime = queue.find((q) => q.def && q.def.giant).t"); g.frame(); g.texts.length = 0; g.frame();
  const post = J(ev, "({ boss: enemies.some((e) => e.def.giant), shown: callShown(), call: pw.call })"), txtB = g.texts.some((t) => /^Anticipa/.test(t));
  ev("callWave()");
  console.log("ondata 18 prima del boss: tasto", pre.shown, "· boss entrato in campo:", post.boss, "→ tasto sparito", !post.shown && !txtB, "· callWave() → ondata", ev("wave"),
    ok(pre.w === 18 && pre.shown && !pre.boss && post.boss && !post.shown && !txtB && ev("wave") === 18));
  ev("planetWave(19); planetWave(20)");
  console.log("ondata 20: nessun tasto", !ev("callShown()"), ok(!ev("callShown()")));
  errors.push(...g.errors);
}
{
  // partita in sospeso: il cooldown si azzera alla ripresa; dopo l’ondata del boss il tasto non torna
  const res = (wave) => {
    const { g, ev } = fresh(); ev(`pw.call = 3; for (let k = 1; k < ${wave}; k++) pw.clr[k] = true; saveRun()`);
    const h = makeGame({ patch, cleared: 60, level: 61, storage: { "fortress-progress-v1": g.win.localStorage.getItem("fortress-progress-v1"), "fortress-run-v1": g.win.localStorage.getItem("fortress-run-v1") } });
    const e2 = h.win.__ev; e2("planetNow = () => new Date(2026, 10, 19, 13); continueRun()"); h.frame(); e2("resumeGame()");
    errors.push(...g.errors, ...h.errors);
    const r = J(e2, "({ w: wave, call: pw.call, boss: pw.bossIn, shown: callShown(), giant: queue.filter((q) => q.def && q.def.giant).length })");
    if (wave === 19) {                               // 1.41.1: il boss torna dall’alto; senza ucciderlo il livello non si vince
      e2("waveTime = queue.find((q) => q.def && q.def.giant).t"); h.frame();
      r.y = J(e2, "(() => { const b = enemies.find((e) => e.def.giant); return b ? Math.round(b.y + (b.def.box ? b.def.box[1] : b.def.r)) : null; })()");
      e2("queue = []; enemies = enemies.filter((e) => e.def.giant); planetWave(20); queue = []"); for (let i = 0; i < 5; i++) h.frame();
      r.st = e2("state");
    }
    return r;
  };
  const a = res(6), b = res(19);
  console.log("ripresa all’ondata", a.w + ": tasto", a.shown, "cooldown", a.call, "· ripresa all’ondata", b.w + ": tasto", b.shown, ok(a.w === 6 && a.shown && a.call === 0 && !a.boss && b.w === 19 && !b.shown && b.boss));
  console.log("ripresa all’ondata 19: boss in coda", b.giant, "· entra dall’alto (bordo inferiore a", b.y + ") · ondata 20 col boss vivo → stato", b.st, "(non vinto)", ok(a.giant === 0 && b.giant === 1 && b.y <= 4 && b.st !== "won"));
}

console.log("— Frammenti: ondate ripulite —");
{
  const gain = (code) => { const { g, ev } = fresh(); ev(code); g.frame(); errors.push(...g.errors); return J(ev, "planetGain"); };
  // ondate sovrapposte: 15 partite, 6 ripulite (non consecutive), nessun mini-boss; il giorno del test (giovedì) è electric, fire senza ×2
  const a = gain("queue = []; enemies = []; wave = 15; for (const k of [1, 2, 3, 5, 7, 9]) pw.clr[k] = true; domeHp = 0");
  console.log("persa all’ondata 15 con 6 ondate ripulite non consecutive: frammenti", a.n, "(10 × 0,7 × 6 ÷ 20 = 2,1 → 2; con le ondate partite 5)", ok(a.n === 2 && !a.won));
  const b = gain("queue = []; enemies = []; pw.mb = 3; for (let k = 1; k < 20; k++) pw.clr[k] = true; winLevel()");
  console.log("vinta: ondate ripulite = 20 →", b.n, "(10 × (0,7 + 0,3 + 0,5) = 15)", ok(b.n === 15 && b.won));
  const c = gain("pw.call = 0; callWave(); callWave(); pw.call = 0; callWave(); queue = []; enemies = []; domeHp = 0");
  console.log("ondate chiamate col tasto fino alla 3 e persa subito: frammenti", c.n, "(nessuna ondata ripulita)", ok(c.n === 0));
}

console.log("errori JS:", errors[0] || "nessuno");
