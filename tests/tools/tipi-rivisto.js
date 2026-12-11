// Ramo Tipi rivisto (11/12/2026, proposta di Claude): sostituzioni nel sorgente per misurarlo prima di costruirlo (il gioco non cambia).
// Attenzione: sostituiscono frammenti della 1.43.4; dalla 1.44.0 (ramo costruito) falliscono con “manca”. Restano per rifare la misura del § 5 su quella versione.
// - nodi per tipo: niente danno; resistenza ignorata +5% a livello, 10 livelli, per torrette e supporti (non il guardiano né la conversione);
//   conta il tipo del danno inflitto, anche dalle bruciature (sorgente "burn": qui comprende anche la Barriera ustionante); se un altro effetto ignora di più vale quello;
//   costo 15 ◆ e 2 ✦ (levelCost e MAJ_EVERY5 su 10 livelli);
// - Addestramento dei supporti (types:train): +6% di danno a livello ai supporti, 20 livelli, 50 ◆ e 4 ✦, dal livello 60 completato.
// Uso: node tests/tools/curva.js <livelli> <partite> <seme> 1.5 "$(node tests/tools/tipi-rivisto.js)"
//      REPL="$(node tests/tools/tipi-rivisto.js)" node tests/tools/planet.js …
const REPS = [
  ['TREE.types = [...TYPE_KEYS.map((t) => lvNode("types:dmg:" + t, "types", "Danno " + TYPES[t].name, 20, (L) => "danno +" + pctS(TREE_VAL.typeDmg * L), null, MAJ_EVERY5)),',
   'TREE.types = [...TYPE_KEYS.map((t) => lvNode("types:dmg:" + t, "types", "Resistenza " + TYPES[t].name, 10, (L) => "resistenza ignorata " + Math.round(5 * L) + "%", null, MAJ_EVERY5)),\n' +
   '  Object.assign(lvNode("types:train", "types", "Addestramento dei supporti", 20, (L) => "supporti: danno +" + pctS(0.06 * L), null, MAJ_EVERY5), { minLv: 60, reqMsg: "Dal livello 60 completato" }),'],
  ['const tb = def.id === "player" ? 1 : 1 + TREE_VAL.typeDmg * treeLv("types:dmg:" + def.type) + TREE_VAL.allDmg',
   'const tb = def.id === "player" ? 1 : 1 + TREE_VAL.allDmg'],
  ['const rangerBonus = (t) => 1 + TREE_VAL.typeDmg * treeLv("types:dmg:" + t) + (GEAR.type[t] || 0);',
   'const rangerBonus = (t) => 1 + 0.06 * treeLv("types:train") + (GEAR.type[t] || 0);'],
  ['  if (ignore && mult < 1) mult = ignore === true ? 1 : mult + (1 - mult) * ignore;',
   '  if ((TURRETS[src] || src === "ranger" || src === "burn") && ignore !== true) { const ti = 0.05 * treeLv("types:dmg:" + type); if (ti > (ignore || 0)) ignore = ti; }\n' +
   '  if (ignore && mult < 1) mult = ignore === true ? 1 : mult + (1 - mult) * ignore;'],
];
module.exports = REPS;
if (require.main === module) process.stdout.write(JSON.stringify(REPS));
