// Uso: node tests/tools/kboom-cal.js <laser|thunder> <livello> <partite per bot> [primo seme] [prima]
// (1.59.0) Combo 9 (Laser + Railgun, Raggi esplosivi) e 30 (Thunderbolt + Railgun, Fulmini esplosivi): partite intere con la torretta e la Railgun
// equipaggiate dall’inizio e la combo già presa (chain Proiettile esplosivo della Railgun al livello 1); poi i bot scelgono le carte come sempre.
// Danno = vita tolta. Con “prima” le percentuali dell’esplosione tornano quelle della 1.58.19 (50 / 65 / 80%). Pool libero, senza albero né equipaggiamento.
const { play } = require("../bot.js");
const [, , T, L0, N0, S00, PRIMA] = process.argv, L = +L0, N = +N0, S0 = +(S00 || 1);
const sub = (h, x, y) => { if (!h.includes(x)) throw new Error("manca " + x); return h.replace(x, y); };
const patch = (h) => {
  if (PRIMA === "prima") h = sub(h, "const K_BOOM = { base: 0.35, boomD: 0.45, boom3: 0.55 };", "const K_BOOM = { base: 0.5, boomD: 0.65, boom3: 0.8 };");
  h = sub(h, "startTurrets: [],", `startTurrets: ["${T}", "rail"],`);
  h = sub(h, "META.startTurrets.slice(0, 4).forEach((id, i) => { slots[i] = makeShooter(TURRETS[id], SLOT_X[i], GROUND_Y - 14); });",
    "META.startTurrets.slice(0, 4).forEach((id, i) => { slots[i] = makeShooter(TURRETS[id], SLOT_X[i], GROUND_Y - 14); }); slots[0].up.kRail = 1; slots[1].up.boom1 = 1;");
  h = sub(h, "for (const e of living()) if (edist(e, x, y) <= rad + e.def.r) damage(e, d, \"physical\", false, \"rail\");",
    "window.__inK = true; for (const e of living()) if (edist(e, x, y) <= rad + e.def.r) damage(e, d, \"physical\", false, \"rail\"); window.__inK = false; window.__kn = (window.__kn || 0) + 1;");
  return sub(h, "function damage(e, base, type, quiet, src, ignore) {", "function damage(e, base, type, quiet, src, ignore) { const h0 = e.hp, r = damage__(e, base, type, quiet, src, ignore), v = Math.max(0, h0 - Math.max(0, e.hp));" +
    " const q = window.__q || (window.__q = { tot: 0, k: 0, main: 0, rail: 0, g: 0 }); q.tot += v; if (window.__inK) q.k += v; else if (src === \"rail\") q.rail += v; else if (src === \"" + T + "\") q.main += v; else if (src === \"player\" || src === \"counter\") q.g += v; return r; }\nfunction damage__(e, base, type, quiet, src, ignore) {");
};
let W = 0, S = 0, err = 0, n = 0; const Q = { tot: 0, k: 0, main: 0, rail: 0, g: 0 }; let kn = 0;
for (const pol of ["random", "smart"]) for (let seed = S0; seed < S0 + N; seed++) {
  const r = play({ seed, patch, cleared: L - 1, level: L }, pol, "Enter");
  if (r.result === "VINTO") W++; S += r.wave; err += r.errors.length; n++; kn += r.g.win.__kn || 0;
  for (const k in Q) Q[k] += (r.g.win.__q || {})[k] || 0; r.g.win.close();
}
const pc = (v) => (100 * v / Q.tot).toFixed(1) + "%";
console.log(JSON.stringify({ T, L, prima: PRIMA === "prima", n, vittorie: (100 * W / n).toFixed(1) + "%", ondata: (S / n).toFixed(1), esplosioni: Math.round(kn / n),
  combo: Math.round(Q.k / n), totale: Math.round(Q.tot / n), quotaCombo: pc(Q.k), quotaTorretta: pc(Q.main), quotaRailgun: pc(Q.rail), quotaGuardiano: pc(Q.g), err }));
