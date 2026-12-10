// Uso: node tests/tools/hive-cal.js <livello> <partite per bot> <primo seme>
// (1.42.0) Confronto prima → dopo: GAME_FILE=<index.html di prima> node tests/tools/hive-cal.js … ; misura usata in DESIGN.md § 5 con livelli 10, 20, 30, 40 e semi 1 e 31 (30 partite per bot ciascuno).
// Partite intere con l'Hive equipaggiata dall'inizio: vittorie, ondata media, danno dell'Hive per partita.
const path = "../bot.js";
const { play } = require(path);
const L = +process.argv[2], N = +process.argv[3], S0 = +(process.argv[4] || 1);
const patch = (h) => {
  const rep = [["startTurrets: [],", 'startTurrets: ["hive"],'],
    ["function damage(e, base, type, quiet, src, ignore) {", "function damage(e, base, type, quiet, src, ignore) { if (src === 'hive') window.__hd = (window.__hd || 0) + Math.min(base, Math.max(0, e.hp));"]];
  return rep.reduce((a, [x, y]) => { if (!a.includes(x)) throw new Error("manca " + x); return a.replace(x, y); }, h);
};
const out = {};
for (const pol of ["random", "smart"]) {
  let w = 0, s = 0, hd = 0, err = 0;
  for (let seed = S0; seed < S0 + N; seed++) {
    const r = play({ seed, patch, cleared: L - 1, level: L }, pol, "Enter");
    if (r.result === "VINTO") w++; s += r.wave; hd += r.g.win.__hd || 0; err += r.errors.length;
    r.g.win.close();
  }
  out[pol] = { w, N, wave: s / N, hd: hd / N, err };
}
console.log(JSON.stringify({ L, ...out }));
