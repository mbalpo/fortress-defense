const { makeGame, seeded } = require("./bot.js");
const P = (h, ...pairs) => pairs.reduce((a, [x, y]) => { if (!a.includes(x)) throw new Error("manca: " + x.slice(0, 60)); return a.replace(x, y); }, h);
const expose = (h) => P(h, ["requestAnimationFrame(frame);\n})();", "requestAnimationFrame(frame);\nwindow.__x = { hiveWave, spawn, enemies: () => enemies, ents: () => ents, slots: () => slots, HIVE_RANGE };\n})();"]);
const withHive = (ups) => (h) => P(expose(h),
  ["domeHp: 100,", "domeHp: 1000000,"], ["options = rollOptions();", "options = [];"],
  ["startTurrets: [],", 'startTurrets: ["hive"],'],
  ["META.startTurrets.slice(0, 4).forEach((id, i) => { slots[i] = makeShooter(TURRETS[id], SLOT_X[i], GROUND_Y - 14); });",
   `META.startTurrets.slice(0, 4).forEach((id, i) => { slots[i] = makeShooter(TURRETS[id], SLOT_X[i], GROUND_Y - 14); }); slots.forEach(s => { if (s) Object.assign(s.up, ${JSON.stringify(ups)}); });`],
  ["const first = this.shots === 0,", "window.__fd = Math.max(window.__fd || 0, dist(tg.x, tg.y, this.x, this.y)); window.__fired = (window.__fired || 0) + 1; const first = this.shots === 0,"],
  ["this.shots++; this.cd = 1.0;", "this.shots++; this.cd = 1.0; window.__ms = Math.max(window.__ms || 0, this.shots);"]);

// 1) cono dell'onda
{
  const g = makeGame({ seed: 1, patch: withHive({ wave1: 1, wave2: 1 }) }); g.key("Enter"); g.frame();
  const X = g.win.__x, s = X.slots()[0];
  const place = (x, y) => { X.spawn({ enemy: "brute", x }); const e = X.enemies().slice(-1)[0]; e.x = x; e.y = y; e.hp = e.maxHp = 1000; return e; };
  const drone = { x: 180, y: 300 }, up = -Math.PI / 2;
  const A = place(180, 240), D = place(205, 235), B = place(180, 360), C = place(250, 300), E = place(180, 100);
  const y0 = { A: A.y, B: B.y };
  X.hiveWave(s, drone, 100, up);
  const hit = (e) => e.hp < 1000;
  console.log("Onda verso l’alto da (180,300):");
  console.log("  davanti (60 px):", hit(A), "| quasi in asse:", hit(D), "| dietro:", hit(B), "| di lato (90°):", hit(C), "| troppo lontano (200 px):", hit(E));
  console.log("  spinta: davanti si è spostato verso l’alto:", A.y < y0.A, "| rallentato (wave2):", A.slowT > 0);
  const F = place(180, 360); const fy = F.y; X.hiveWave(s, { x: 180, y: 300 }, 100, Math.PI / 2);
  console.log("  onda verso il basso: colpisce ma non spinge verso la cupola:", F.hp < 1000, F.y <= fy);
}
// 2-3-4) partita con drone: portata, bersagli, colpi massimi
function run(label, ups, toggle, frames = 6000) {
  const g = makeGame({ seed: 5, patch: withHive(ups) }); g.key("Enter"); g.frame();
  const X = g.win.__x, r = seeded(8); let maxUnique = 0, minUniqueWhenMany = 99, frames2 = 0;
  if (toggle) g.click(100, 26);
  for (let f = 0; f < frames; f++) {
    if (f % 120 === 0) g.tap(30 + r() * 300, 300);
    g.frame(); g.texts.length = 0;
    const ds = X.ents().filter((o) => o.fire && o.t && !o.t.dead);
    if (ds.length >= 2 && X.enemies().filter((e) => !e.dead && e.y >= 0).length >= 2) {
      const u = new Set(ds.map((o) => o.t)).size; maxUnique = Math.max(maxUnique, u); minUniqueWhenMany = Math.min(minUniqueWhenMany, u); frames2++;
    }
  }
  const w = g.win;
  console.log(label.padEnd(28), "colpi sparati:", String(w.__fired || 0).padStart(4), "| distanza max di tiro:", Math.round(w.__fd || 0), "(limite " + X.HIVE_RANGE + ")",
    "| bersagli distinti max/min:", maxUnique + "/" + (minUniqueWhenMany === 99 ? "-" : minUniqueWhenMany), "| colpi max per drone:", w.__ms || 0, g.errors.length ? "ERRORI " + g.errors[0] : "");
}
console.log("\nPartita:");
run("regola 'più vicino'", {});
run("regola 'vita più alta'", {}, true);
run("più colpi ×3 (atteso 10)", { hits: 3 }, false, 12000);
run("più colpi ×1 (atteso 6)", { hits: 1 });

// 5) ricarica da quando finisce, droni bonus, bersagli su tutto lo schermo, Evoluzione II solo dopo Evoluzione I (DESIGN.md § 3 e § 10, 06/12/2026)
const ok = (c) => (c ? "✓" : "✗ ERRORE");
const evPatch = (h) => P(h, ["requestAnimationFrame(frame);\n})();", "requestAnimationFrame(frame);\nwindow.__ev = (c) => eval(c);\n})();"]);
const fresh = (extra) => { const g = makeGame({ seed: 3, patch: (h) => (extra ? P(evPatch(h), ...extra) : evPatch(h)) }); g.frame(); return g.win.__ev; };
// scena: Hive in campo da sola, un bruto immobile e immortale a (180, 300); passi da 0,05 s con torretta ed entità
const SCENE = `startRun('standard'); enemies = []; queue = []; ents = []; slots = [null, null, null, null];
  const h = slots[0] = makeShooter(TURRETS.hive, 180, 600); window.__h = h; h.cd = 0;
  spawn({ enemy: "brute", x: 180 }); Object.assign(enemies[0], { y: 300, speed: 0, hp: 1e9, maxHp: 1e9 });
  window.__own = () => ents.filter((o) => o.own && !o.dead).length;
  window.__bonus = () => ents.filter((o) => o.fire && !o.own && !o.dead).length;
  window.__step = (dt) => { clock += dt; runTurret0(h, dt); for (const o of ents.slice()) if (!o.dead) o.update(dt); ents = ents.filter((o) => !o.dead); };`;
// strumenti: lanci (con i droni del lancio ancora vivi), sparizione dell’ultimo drone, chiamate di busy sull’Hive
const PROBE = [
  ['const cnt = 3 + N(s, "drone");', 'window.__L = (window.__L || []); window.__L.push({ t: clock, alive: ents.filter((o) => o.own && !o.dead).length, gap: clock - (window.__lastDie ?? -99) }); const cnt = 3 + N(s, "drone");'],
  ["if (this.own) busy(s, -1);", "if (this.own) { busy(s, -1); if (s.busy === 0) window.__lastDie = clock; }"],
  ["function busy(s, d) {", "function busy(s, d) { if (s.id === 'hive') { window.__bc = window.__bc || { p: 0, m: 0 }; window.__bc[d > 0 ? 'p' : 'm']++; }"]];
function cycle(label, ups, extra, secs = 40, after) {
  const ev = fresh(PROBE.concat(extra || []));
  ev(SCENE + `Object.assign(__h.up, ${JSON.stringify(ups)});`);
  const r = ev(`(() => { let badBusy = 0, busyWhileOwn = 0, idleWithBonus = 0, kamiBusy = 0, stayBusy = 0, maxCd = 0;
    for (let i = 0; i < ${secs} * 20; i++) { __step(0.05);
      const own = __own(); if (__h.busy !== own) badBusy++;
      if (own > 0 && __h.busy > 0) busyWhileOwn++;
      if (own === 0 && __bonus() > 0 && __h.busy === 0) idleWithBonus++;
      if (ents.some((o) => o.own && !o.dead && o.kami > 0) && __h.busy > 0) kamiBusy++;
      if (ents.some((o) => o.own && !o.dead && o.stayed) && __h.busy > 0) stayBusy++;
      ${after || ""} }
    const L = window.__L || [], bc = window.__bc || { p: 0, m: 0 };
    return { n: L.length, aliveAtLaunch: Math.max(0, ...L.map((x) => x.alive)), gaps: L.slice(1).map((x) => +x.gap.toFixed(2)), badBusy, busyWhileOwn, idleWithBonus, kamiBusy, stayBusy, p: bc.p, m: bc.m, own: __own(), busy: __h.busy }; })()`);
  const gapsOk = r.gaps.length > 0 && r.gaps.every((x) => x >= 6.95 && x <= 7.1);
  console.log(label.padEnd(30), "lanci:", r.n, "| droni del lancio vivi a un nuovo lancio:", r.aliveAtLaunch, "| attesa dall’ultimo drone sparito:", r.gaps.join(", ") || "-", "s",
    "| busy ≠ droni vivi:", r.badBusy, "| busy +/−:", r.p + "/" + r.m, ok(r.n >= 2 && r.aliveAtLaunch === 0 && gapsOk && r.badBusy === 0 && r.p - r.m === r.own));
  return r;
}
console.log("\nRicarica dell’Hive da quando l’ultimo drone è sparito:");
cycle("base", {});
const rk = cycle("Droni kamikaze", { kami: 1 }, [["if (d <= this.t.def.r + 6 + mv || this.kami <= 0) return this.boom();", "if (this.kami <= 2) return this.boom();"]]);
console.log("  kamikaze in volo (1 s) con la torretta occupata:", rk.kamiBusy > 0, ok(rk.kamiBusy >= 15));
const rs = cycle("Resistenza (sempre)", { stay: 1 }, [['has(s, "stay") && !this.stayed && Math.random() < 0.3', 'has(s, "stay") && !this.stayed']], 60);
console.log("  colpi extra di Resistenza con la torretta occupata:", rs.stayBusy > 0, ok(rs.stayBusy >= 40));
const rw = cycle("Sciame (sempre)", { seed1: 1 }, [["this.gen === 0 && has(s, \"seed1\") && Math.random() < 0.35", "this.gen === 0 && has(s, \"seed1\")"]]);
console.log("  droni di Sciame vivi, droni del lancio spariti → torretta libera:", rw.idleWithBonus > 0, ok(rw.idleWithBonus >= 20));
{ // combo (Laser + Hive, Railgun + Hive): drone di kDrone che resta in campo a lungo; la torretta lancia lo stesso
  const ev = fresh(PROBE); ev(SCENE + `__h.cd = 1; const k = kDrone("laser:kHive", __h, 100, 400); k.cap = 999; window.__k = k;`);
  const r = ev(`(() => { const b0 = __h.busy; for (let i = 0; i < 400; i++) __step(0.05); return { b0, n: (window.__L || []).length, kAlive: !__k.dead, bc: window.__bc }; })()`);
  console.log("combo Laser + Hive".padEnd(30), "busy col solo drone della combo:", r.b0, "| lanci in 20 s con il drone della combo vivo:", r.n, ok(r.b0 === 0 && r.n >= 2 && r.kAlive));
}
{ // doppio rilascio: die() chiamato due volte, e fine ondata con droni in campo
  const ev = fresh(PROBE); ev(SCENE);
  const r = ev(`(() => { __step(0.05); const b1 = __h.busy, d = ents.find((o) => o.own); d.die(); d.die(); const b2 = __h.busy;
    startWave(2); const b3 = __h.busy, left = ents.filter((o) => o.own).length; return [b1, b2, b3, left]; })()`);
  console.log("nessun doppio rilascio".padEnd(30), "busy al lancio:", r[0], "| dopo die() due volte sullo stesso drone:", r[1], "| fine ondata: busy", r[2], "droni", r[3], ok(r[0] === 3 && r[1] === 2 && r[2] === 0 && r[3] === 0));
}

console.log("\nBersagli dei droni su tutto lo schermo:");
{
  const ev = fresh(); ev(SCENE + `__h.cd = 1e9; enemies[0].x = 320; enemies[0].y = 60;`);
  const r = ev(`(() => { hiveDrone(__h, 40, 580, 1, 0); const d = ents.find((o) => o.fire); const d0 = Math.round(dist(d.x, d.y, 320, 60));
    for (let i = 0; i < 100; i++) __step(0.05); return [d0, Math.round(dist(d.x, d.y, 320, 60)), d.shots]; })()`);
  console.log("nemico lontano (" + r[0] + " px dal drone)".padEnd(30), "distanza dopo 5 s:", r[1], "px | colpi sparati:", r[2], ok(r[0] > 500 && r[1] <= 62 && r[2] >= 1));
  const q = ev(`(() => { enemies[0].y = -40; ents = []; hiveDrone(__h, 40, 580, 1, 0); const d = ents.find((o) => o.fire);
    for (let i = 0; i < 60; i++) __step(0.05); const still = d.x === 40 && d.y === 580; enemies.length = 0; for (let i = 0; i < 60; i++) __step(0.05);
    return [still, d.x === 40 && d.y === 580, d.shots, d.dead]; })()`);
  console.log("nessun nemico sullo schermo".padEnd(30), "fermo con il nemico fuori dallo schermo:", q[0], "| fermo senza nemici:", q[1], "| colpi:", q[2], "| vivo:", !q[3], ok(q[0] && q[1] && q[2] === 0 && !q[3]));
}

console.log("\nEvoluzione II solo dopo Evoluzione I:");
{
  const ev = fresh(); ev(SCENE);
  const r = ev(`(() => { const lu = () => eligible(__h).map((u) => u.id);
    Object.assign(__h, { level: 2, used: 3, up: {} }); const a = lu();
    __h.up = { evo1: 1 }; const b = lu();
    let without = 0, withE = 0, offers = 0;
    for (let i = 0; i < 100; i++) {
      Object.assign(__h, { level: 2 + (i % 2), used: 3, done: false, up: i % 3 ? { push: 1 } : {} });
      for (const o of rollOptions(4)) if (o.kind === "up" && o.who === __h && o.up.id === "evo2") without++;
      offers++;
      Object.assign(__h, { up: { evo1: 1 } }); for (const o of rollOptions(4)) if (o.kind === "up" && o.who === __h && o.up.id === "evo2") withE++;
    }
    return { a, b, without, withE, offers }; })()`);
  console.log("level up del lv2 senza Evoluzione I:", r.a.join(", "), ok(!r.a.includes("evo2")), "| con Evoluzione I:", r.b.join(", "), ok(r.b.includes("evo2")));
  console.log("100 offerte casuali: Evoluzione II senza Evoluzione I", r.without, "volte", ok(r.without === 0), "| con Evoluzione I", r.withE, "volte", ok(r.withE > 0));
}
