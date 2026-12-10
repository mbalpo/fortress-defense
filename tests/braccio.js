// Braccio del guardiano (1.43.3, DESIGN.md § 10): il braccio del cannone ruota sulla spalla verso il bersaglio (al massimo ±70° circa dalla
// verticale, 14 rad/s), i colpi partono dalla bocca del cannone dove punta il braccio; premendo il braccio torna subito dritto;
// il bersaglio si sceglie come prima (dal cannone a braccio dritto); il Clone speculare spara dalla bocca specchiata.
const { makeGame } = require("./bot.js");
const P = (h, ...pairs) => pairs.reduce((a, [x, y]) => { if (!a.includes(x)) throw new Error("manca: " + x.slice(0, 60)); return a.replace(x, y); }, h);
const patch = (h) => P(h,
  ["domeHp: 100,", "domeHp: 1000000,"], ["options = rollOptions();", "options = [];"],
  ["function playerBullet(p, x, y, t, dmg, ang, o) {", "function playerBullet(p, x, y, t, dmg, ang, o) { window.__shots.push({ x, y, o: o || {}, m: muzzle(p) });"],
  ["requestAnimationFrame(frame);\n})();", `requestAnimationFrame(frame);
window.__x = { spawn, enemies: () => enemies, GROUND_Y, W, ARM, GUN, muzzle, player: () => player, press: (v) => { pressing = v; },
  makeShooter, TURRETS, SLOT_X, slots: () => slots,
  hold: () => { queue = []; enemies.length = 0; } };
})();`]);
const ok = (c) => c ? "✓" : "✗ ERRORE";
const deg = (a) => Math.round(a * 180 / Math.PI);

function setup() {
  const g = makeGame({ seed: 3, patch }); g.key("Enter"); g.frame(); const X = g.win.__x; X.hold(); g.win.__shots = [];
  const p = X.player(); p.x = p.targetX = 180;
  const mk = (x, y) => { X.spawn({ enemy: "brute", x }); const e = X.enemies().slice(-1)[0]; e.x = x; e.y = y; e.speed = 0; e.hp = e.maxHp = 1e9; return e; };
  const run = (sec) => { for (let i = 0; i < Math.round(sec * 60); i++) { p.x = p.targetX = 180; g.frame(); } };
  return { g, X, p, mk, run, shots: () => g.win.__shots };
}

console.log("— Braccio verso il bersaglio —");
const sh0 = (X) => ({ x: 180 + X.ARM.sx, y: X.GROUND_Y + X.ARM.sy });
{
  const { X, p, run } = setup();
  const m0 = X.muzzle({ x: 180, aim: -Math.PI / 2 });
  console.log(`a braccio dritto la bocca è GUN: (${m0.x.toFixed(1)}, ${m0.y.toFixed(1)}) ↔ (${180 + X.GUN.dx}, ${X.GROUND_Y + X.GUN.dy})`,
    ok(Math.abs(m0.x - 180 - X.GUN.dx) < 1e-9 && Math.abs(m0.y - X.GROUND_Y - X.GUN.dy) < 1e-9));
  run(0.5);
  console.log(`senza nemici il braccio resta dritto: ${deg(p.aim ?? -Math.PI / 2)}°`, ok(deg(p.aim ?? -Math.PI / 2) === -90));
}
for (const [name, ex, ey] of [["in alto a destra", 300, 250], ["in alto a sinistra", 60, 300], ["quasi orizzontale a destra (oltre il tetto)", 355, 560]]) {
  const { X, p, mk, run, shots } = setup(); const e = mk(ex, ey); run(1.5);
  const s = sh0(X), want = Math.max(-Math.PI / 2 - X.ARM.max, Math.min(-Math.PI / 2 + X.ARM.max, Math.atan2(e.y - s.y, e.x - s.x)));
  const L = shots().slice(-10), fromMuzzle = L.length && L.every((b) => Math.hypot(b.x - b.m.x, b.y - b.m.y) < 1e-9 || (b.o.first == null && Math.abs(b.y - b.m.y) < 1e-9));
  console.log(`${name.padEnd(44)} braccio ${deg(p.aim)}° (atteso ${deg(want)}°), colpi ${shots().length}, dalla bocca: ${!!fromMuzzle}`,
    ok(Math.abs(p.aim - want) < 0.02 && shots().length > 5 && fromMuzzle));
}
{
  const { X, p, mk, run, g } = setup(); mk(330, 300); run(1);
  const a1 = p.aim; X.press(true); g.frame(); const a2 = p.aim; X.press(false);
  console.log(`premendo il braccio torna subito dritto: ${deg(a1)}° → ${deg(a2)}°`, ok(deg(a1) > -80 && deg(a2) === -90));
}
{
  const { X, p, mk, run, g } = setup(); const e = mk(330, 300); run(1);
  e.x = 40; e.y = 300; const t0 = p.aim; g.frame(); const t1 = p.aim;   // il bersaglio salta dall’altra parte: in un fotogramma (16,7 ms nel test) al massimo 14 rad/s
  console.log(`rotazione per fotogramma: ${((t0 - t1) * 180 / Math.PI).toFixed(1)}° (al massimo ${(X.ARM.speed * 0.0167 * 180 / Math.PI).toFixed(1)}° in 16,7 ms)`,
    ok(t0 - t1 > 0.1 && t0 - t1 <= X.ARM.speed * 0.0167 + 1e-9));
}
console.log("— Clone speculare: colpi dalla bocca specchiata —");
{
  const { X, p, mk, run, shots } = setup(); Object.assign(p.up, { kHive: 1 }); p.level = 2;
  const hv = X.makeShooter(X.TURRETS.hive, X.SLOT_X[0], X.GROUND_Y - 14); hv.level = 2; hv.cd = 1e9; X.slots()[0] = hv;   // la combo vuole la Hive in campo
  mk(300, 260); run(1.5);
  const cl = shots().filter((b) => b.o.clone), own = shots().filter((b) => !b.o.clone && !b.o.fan);
  const mirrored = cl.length && cl.every((b) => Math.abs(b.y - b.m.y) < 1e-9 && Math.abs(b.x - (X.W - b.m.x)) < 1e-9);
  console.log(`colpi del clone ${cl.length}, partono dalla bocca specchiata: ${!!mirrored}; colpi del guardiano ${own.length}`, ok(own.length > 5 && cl.length > 5 && mirrored));
}
