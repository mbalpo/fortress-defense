// Stime della campagna a 400 livelli (DESIGN.md § 16 “Campagna a 400 livelli” e § 17 “Pacco regalo”, decisioni del 26/11/2026): conti attesi, nessuna partita.
// 1. Pacco regalo: Standard dal 61, Epica dal 31, una volta per livello al 60%; premio 50% frammenti (5 Standard, 10 Epica, prima di M) · 20% pezzo · 20% Modulo
//    · 8% 5 ◆ · 2% 1 ✦; ogni livello giocato una volta, pacco preso con probabilità PRESA.
// 2. ✦ attesi in Epica a 400 livelli: boss finale 1 a vittoria (40 boss), mini-boss 10% ciascuno con al massimo 1 per livello dai mini-boss (1 − 0,9³), più il pacco.
// 3. ◆ con la cupola al 100%, 75%, 50%: Standard dal 31 (1 al primo completamento + 1 con la cupola al 100%), Epica 2 + 2 per livello; confronto con l’albero (1907 ◆, 188 ✦).
// 1.46.0 (§ 17 “Pacco regalo esteso”): fino a 3 pacchi per livello, tipi diversi con i pesi; NODI=0 (default: tutti i nodi) → un pacco al 60%, solo frammenti.
// Uso: [NODI=0] node tests/tools/pacco-stima.js [livelli=400]
const MAXL = +(process.argv[2] || 400), NODI = process.env.NODI === undefined ? 1 : +process.env.NODI;
const TREE = { seals: 1907, majors: 188 };
const f1 = (x) => (Math.round(x * 10) / 10).toString().replace(".", ",");
const std = Math.max(0, MAXL - 60), epic = Math.max(0, MAXL - 30);   // livelli con il pacco: Standard 61..MAXL, Epica 31..MAXL
// pacchi attesi per tipo in un livello (conto esatto): primo al 90% (60% senza nodi), secondo e terzo al 30%, tipi estratti senza ripetere con i pesi
const GW = NODI ? { frags: 35, arsenal: 25, seals: 10, aid: 20, cards: 10 } : { frags: 1 };
function perLevel() {
  const E = Object.fromEntries(Object.keys(GW).map((k) => [k, 0]));
  const pN = NODI ? [0.9 * 0.7, 0.9 * 0.3 * 0.7, 0.9 * 0.09] : [0.6];   // esattamente 1, 2, 3 pacchi
  const walk = (pool, left, pr) => { if (!left) return; const tot = pool.reduce((a, k) => a + GW[k], 0);
    for (const k of pool) { const q = pr * GW[k] / tot; E[k] += q; walk(pool.filter((x) => x !== k), left - 1, q); } };
  pN.forEach((p, i) => walk(Object.keys(GW), i + 1, p));
  return E;
}
const E = perLevel(), N1 = Object.values(E).reduce((a, b) => a + b, 0);
console.log(`Pacco regalo su ${MAXL} livelli (Standard ${std} livelli dal 61, Epica ${epic} dal 31), ${NODI ? "tutti i nodi" : "senza nodi"}: ${f1(N1 * 100) } pacchi ogni 100 livelli · per tipo ogni 100 livelli: `
  + Object.entries(E).map(([k, v]) => k + " " + f1(v * 100)).join(" · "));
const gift = {};
for (const presa of [1, 0.5]) {
  const L = (std + epic) * presa, ar = (E.arsenal || 0) * L, se = (E.seals || 0) * L;
  gift[presa] = { n: N1 * L, pc: ar / 2, mod: ar / 2, seals: se * 0.8 * 5, majors: se * 0.2, fr: (std * 5 + epic * 10) * presa * E.frags, majorsEpic: epic * presa * (E.seals || 0) * 0.2,
    aid: (E.aid || 0) * L, cards: (E.cards || 0) * L };
  const g = gift[presa];
  console.log(`  presa ${presa * 100}%: pacchi ${f1(g.n)} · frammenti base ${f1(g.fr)} (prima di M) · pezzi ${f1(g.pc)} · Moduli ${f1(g.mod)} · ◆ ${f1(g.seals)} · ✦ ${f1(g.majors)} (in Epica ${f1(g.majorsEpic)})`
    + ` · Soccorso ${f1(g.aid)} · Carte ${f1(g.cards)}` + (NODI ? ` · nodi 90 ◆` : ""));
}
const bosses = Math.floor(MAXL / 10), mini = MAXL * (1 - 0.9 ** 3);
console.log(`✦ in Epica a ${MAXL} livelli, un passaggio: boss finali ${bosses} + mini-boss ${f1(mini)} = ${f1(bosses + mini)}; servono ${TREE.majors} (mancano ${f1(TREE.majors - bosses - mini)})`);
for (const presa of [1, 0.5]) {
  const t = bosses + mini + gift[presa].majors;
  console.log(`  con il pacco (Standard ed Epica) presa ${presa * 100}%: ${f1(t)} (mancano ${f1(Math.max(0, TREE.majors - t))}, circa ${Math.ceil(Math.max(0, TREE.majors - t) / (1 + (1 - 0.9 ** 3)))} rigiocate di un boss finale con i suoi mini-boss)`);
}
console.log(`◆ con la cupola al 100% / 75% / 50% (quota dei livelli chiusi con il premio della cupola), Standard 31-${MAXL} ed Epica 1-${MAXL}:`);
for (const k of [1, 0.75, 0.5]) {
  const s = (MAXL - 30) * (1 + k), e = MAXL * (2 + 2 * k);
  console.log(`  ${k * 100}%: Standard ${f1(s)} + Epica ${f1(e)} = ${f1(s + e)}; con il pacco preso al 100% ${f1(s + e + gift[1].seals)}, al 50% ${f1(s + e + gift[0.5].seals)}; albero ${TREE.seals}: margine senza pacco ${f1(s + e - TREE.seals)}`);
}
