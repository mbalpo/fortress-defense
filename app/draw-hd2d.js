"use strict";
/* =====================================================================
   PLANET DEFENSE · GRAFICA HD-2D (1.13.0)
   Pixel art con luci moderne: sprite generati dal codice (griglie di caratteri o funzioni), ingranditi a 2 px logici senza smussare,
   luci additive raccolte durante il disegno della battaglia e stese alla fine, cielo stellato fino all’orizzonte, ombre a terra.
   Si sceglie nel menu principale (“Grafica: HD-2D”); la scelta vale dal caricamento successivo della pagina.

   Come si collega: questo file contiene SOLO le differenze rispetto a app/draw.js. FORTRESS_DRAW_HD non si chiama da sola:
   app/draw.js, alla fine di FORTRESS_DRAW, la valuta nel proprio ambito (eval) se la grafica scelta è HD-2D; così qui si possono
   sostituire le sue funzioni (assegnandole: disc = function disc…) e aggiungere voci a TURRET_ART e FX (Object.assign), e tutto il resto
   di draw.js (schermate, testi, carte, guida) resta uno solo per le due grafiche. I punti di aggancio di draw.js pensati per questo:
   drawSky, drawWorld, drawMenuBack, enemyBody, enemyBar, bossBar, frenzyBar, menuTitle, cardBadge. Solo disegno, nessuna regola di gioco.
   Catalogo: npm run catalog-hd2d → docs/catalogo-grafico-alternativo.html. Schermate di prova: node tests/tools/hd2d-shots.js.
   ===================================================================== */
function FORTRESS_DRAW_HD() {

/* ---------- costanti e tabelle ---------- */
const PX = 2;
const FXP = 1;   // griglia degli effetti (scintille, fiamme, linee, anelli, dischi) dalla 1.49.0 [Marco, 17/12/2026]; sprite, torrette, guardiano e fondo restano a PX
const HD = { lights: null, bg: null };
const OUTLINE = "#0a0716";
const METAL = { a: "#1b2036", b: "#2e3a58", c: "#475a80", d: "#7488ad", e: "#b4c4e0" };
const SPR = new Map();
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];            // retino ordinato 4×4 per sfumare tra due toni
const dith = (i, j, v, n) => Math.min(n - 1, Math.floor(v * n + (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5 + 0.5));
const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const HORIZON = 562;
// forza delle distorsioni del Disruption Drone (1.59.0) [Claude] [da provare sul telefono]: campo, Campo laser, Campo attrattivo, Campo amplificato
// ed esplosione finale, tutte insieme (Marco, dopo la prova: “un po’” meno intense). 1 = come dalla 1.58.0 alla 1.58.19
const DISR_WARP_K = 0.65;
const TURRET_GRID = {
  sky: [                         // lanciamissili: due tubi inclinati con le testate pronte, base con le prese d’aria accese
    "................",
    "...kk......kk...",
    "..k54k....k54k..",
    "..k43k....k43k..",
    "..kedk....kedk..",
    "..kdck....kdck..",
    ".kkcckk..kkcckk.",
    ".kdcbbk..kdcbbk.",
    ".kdcbbk..kdcbbk.",
    ".kdcbbkkkkdcbbk.",
    ".kkkkkcddckkkkk.",
    "..kdddccccbbbk..",
    ".kddcccccccbbbk.",
    ".kcbyk3kk3kybbk.",
    ".kbbbbbbbbbbaak.",
    "kkkkkkkkkkkkkkkk"],
  laser: [                       // emettitore: lente grande sopra un collo sottile, treppiede
    "......kkkk......",
    ".....k5w54k.....",
    "....k45w543k....",
    "....k345432k....",
    ".....k3432k.....",
    "......kddk......",
    ".....kkdckk.....",
    ".....kdccbk.....",
    "......kdbk......",
    "......kdbk......",
    ".....kkdbkk.....",
    "....kdcccbbk....",
    "...kdk.kk.kbk...",
    "..kdk..kk..kbk..",
    ".kdk..kddk..kbk.",
    "kkk...kkkk...kkk"],
  vortex: [                      // cannone ad anello: nel vuoto gira il nucleo
    "....kkkkkkkk....",
    "..kk34444443kk..",
    ".k34kkkkkkkk43k.",
    ".k3kvvvvvvvvk3k.",
    "k32kvvvvvvvvk23k",
    "k32kvvvvvvvvk23k",
    "k32kvvvvvvvvk23k",
    "k32kvvvvvvvvk23k",
    ".k2kvvvvvvvvk2k.",
    ".k22kkkkkkkk22k.",
    "..kk22222222kk..",
    "....kkkddkkk....",
    ".....kdccbk.....",
    "...kkdcccbbkk...",
    "..kdccccccbbbk..",
    "kkkkkkkkkkkkkkkk"],
  disr: [                        // piattaforma con l’antenna; i due droni a rombo si disegnano a parte e ondeggiano
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    ".......kk.......",
    "......k54k......",
    "......k32k......",
    ".......kdk......",
    "......kdcbk.....",
    "..kkkkkdcbkkkk..",
    ".kddccccccccbbk.",
    "kd3ccc3cc3ccc3ak",
    "kkkkkkkkkkkkkkkk"],
  aero: [                       // cannone: qui solo la base girevole; la canna (aeroBarrel) ruota verso il bersaglio
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "....kkkkkkkk....",
    "...kdddcccbbk...",
    "..kdeddccccbbk..",
    "..k3333333332k..",
    ".kddcyccccycbbk.",
    ".kbbbbbbbbbbbak.",
    "kkkkkkkkkkkkkkkk"],
  thunder: [                     // traliccio con le croci; la sfera in cima si disegna a parte e crepita
    "................",
    "................",
    "................",
    "................",
    "................",
    ".......kk.......",
    "......kdbk......",
    "......kdbk......",
    ".....kdkkbk.....",
    ".....kdbdbk.....",
    ".....kkdbkk.....",
    "....kdkbdkbk....",
    "....kdbkkdbk....",
    "...kdkdbbdkbk...",
    "..kdccbkkbbbak..",
    "kkkkkkkkkkkkkkkk"],
  beam: [                        // parabola con l’ago al centro
    "................",
    "................",
    "......kkk.......",
    "......k5k.......",
    "kk....k4k....kk.",
    "kek...kdk...kbk.",
    ".kek..kdk..kbk..",
    ".kddkkkdkkkcbk..",
    "..kddcccccccbk..",
    "...kkdcccbkkk...",
    ".....kkdbkk.....",
    "......kdbk......",
    "......kdbk......",
    "....kkdcbbkk....",
    "...kdccccbbak...",
    "kkkkkkkkkkkkkkkk"],
  wheel: [                       // fionda: forcella a Y con l’elastico; la palla di fuoco si disegna a parte
    "................",
    "................",
    "................",
    ".kk..........kk.",
    "kdck........kcbk",
    "kdck........kcbk",
    ".kdck......kcbk.",
    ".kdcnn....nncbk.",
    "..kdcknnnnkcbk..",
    "...kdcckkccbk...",
    "....kdccccbk....",
    ".....kdccbk.....",
    "......kdbk......",
    "....kkkdbkkk....",
    "...kdcccccbbk...",
    "kkkkkkkkkkkkkkkk"],
  hive: [                        // alveare a fasce, porta scura in basso; le api girano attorno
    "................",
    "................",
    "................",
    "................",
    "......kkkk......",
    ".....k3443k.....",
    "....kkkkkkkk....",
    "....kdccccbk....",
    "...kkkkkkkkkk...",
    "...k23344332k...",
    "..kkkkkkkkkkkk..",
    "..kdcccvvccbbk..",
    ".kkkkkvvvvkkkkk.",
    ".k2334vvvv4332k.",
    ".k223333333322k.",
    "kkkkkkkkkkkkkkkk"],
  rail: [                        // due rotaie alte con le bobine; tra le rotaie corre la carica
    "...kkk....kkk...",
    "...kek....kek...",
    "...kek....kek...",
    "...kdk....kdk...",
    "..kk3kk..kk3kk..",
    "..k343k..k343k..",
    "..kk3kk..kk3kk..",
    "...kdk....kdk...",
    "...kdk....kdk...",
    "..kk3kk..kk3kk..",
    "..k343k..k343k..",
    "..kkkkkkkkkkkk..",
    ".kdcc3cccc3cbbk.",
    ".kdccccccccccbk.",
    "kdccccccccccbbak",
    "kkkkkkkkkkkkkkkk"],
  tesla: [                       // bobina ad anelli con la sfera in cima
    "................",
    ".......kk.......",
    "......kwyk......",
    "......kyok......",
    ".......kk.......",
    ".....kkkkkk.....",
    "....k345543k....",
    ".....kkdbkk.....",
    "....kkkkkkkk....",
    "...k34555432k...",
    "....kkkdbkkk....",
    "..kkkkkkkkkkkk..",
    "..k3455555432k..",
    "...kkkkdbkkkk...",
    "...kdcccccbbak..",
    "kkkkkkkkkkkkkkkk"],
};
const DISR_DRONE = ["...k...", "..k5k..", ".k453k.", "k45332k", ".k322k.", "..k2k..", "...k..."];
// guardiano: dalla 1.55.0 disegnato a parti (guardBodySprite, guardCannonSprite più avanti); il braccio del cannone a passi di 6°
const GUARD_STEP = Math.PI / 30;
// 1.55.0: guardiano ridisegnato a pixel da 1 (Marco): di fronte quando è fermo, di profilo quando si sposta (cammina o corre di lato); visiera col
// riflesso leggero, pannelli e cuciture della tuta, stivali e ginocchiere, braccio del cannone in due pezzi (braccio e cannone, col gomito) e bocca
// accesa; in frenesia cambiano solo luci, visiera e strisce; respiro e rinculo. Disegno a parti con il contorno di ogni parte nel suo tono più
// scuro; il contorno esterno lo aggiunge procSprite. Misure dai piedi (y in su negativa): casco −48…−33, spalle a −30, cintura −20…−17 [Claude]
function guardFrontPal(f) {
  return {
    suit: ["#0f1630", "#1d2a52", "#2f4785", "#4565ad", "#6687cf"],          // tuta (la stessa in frenesia)
    plate: ["#3a4466", "#7d89aa", "#b4bed6", "#dde3ef", "#ffffff"],         // armatura chiara: casco, pettorale, spalline, ginocchiere
    met: ["#0b0f20", "#1c2238", "#2e3654", "#48537a", "#7482a8"],           // metallo scuro: stivali, collo, cintura, cannone
    vis: f ? ["#160707", "#3a1310", "#6a2818", "#9a4420", "#ffd6a0"] : ["#070b1a", "#0e1a3a", "#183466", "#25528f", "#bfe8ff"],   // visiera (in frenesia calda)
    acc: f ? "#ffb347" : "#7fe8ff", hot: f ? "#fff0b0" : "#e8fbff",         // luci: nucleo del petto, fibbia, bocca, riga della visiera
    str: f ? "#ff8a3d" : "#5f86d6",                                          // strisce di spalline, ginocchiere e casco
    tip: f ? "#ffd166" : "#ff7a3d",                                          // punta dell’antenna
  };
}
const gDark = (pal) => [pal[0], pal[0], pal[1], pal[2], pal[3]];              // la stessa tavolozza un tono più scura (parti dietro, di profilo)
// pittore a pixel: map(i, j) → coordinate logiche (centro del pixel); part riempie i pixel dentro inside() col tono di tone() (0…1, luce in alto
// a sinistra; o un colore fisso) e mette il tono più scuro sul bordo della parte; bb = [i0, j0, i1, j1] in pixel della tela
function guardPainter(w, h, map) {
  const buf = new Array(w * h).fill(null);
  const idx = (t) => (t < 0.3 ? 1 : t < 0.62 ? 2 : t < 0.88 ? 3 : 4);
  return {
    buf,
    part(inside, tone, pal, bb, edge) {
      const [i0, j0, i1, j1] = bb || [0, 0, w - 1, h - 1];
      for (let j = Math.max(0, j0); j <= Math.min(h - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(w - 1, i1); i++) {
        const [x, y] = map(i, j); if (!inside(x, y)) continue;
        let b = false;
        if (edge !== false) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const [x2, y2] = map(i + a, j + c); if (!inside(x2, y2)) { b = true; break; } }
        buf[j * w + i] = b ? (edge || pal[0]) : typeof tone === "string" ? tone : pal[idx(tone(x, y))];
      }
    },
  };
}
const GF = { w: 40, h: 58, ox: 20, oy: 54 };       // tela del corpo: origine ai piedi
const gE = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const gEs = (cx, cy, rx, ry) => (x, y) => 0.6 - 0.38 * ((x - cx) / rx * 0.6 + (y - cy) / ry * 0.8);
function gCap(ax, ay, bx, by, r) {                 // capsula (arto) da A a B, raggio r; tono: lato sinistro più chiaro
  const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
  const near = (x, y) => { const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1); return [ax + dx * t, ay + dy * t]; };
  return [(x, y) => { const [px, py] = near(x, y); return (x - px) ** 2 + (y - py) ** 2 <= r * r; },
          (x, y) => { const [px] = near(x, y); return 0.6 - 0.42 * (x - px) / r; }];
}
// corpo senza il braccio del cannone. Di fronte: pose.b = busto su di 1 px (respiro). Di profilo (pose.side, verso destra; a sinistra si specchia):
// gambe dall’angolo della coscia e dalla piega del ginocchio (pose.legs), il piede più basso tocca terra; busto inclinato di pose.lean px in cima
function guardBodySprite(f, pose) {
  const key = "guardBody3:" + (f ? 1 : 0) + ":" + (pose.side ? "s:" + pose.legs.map((v) => v.map((n) => n.toFixed(2)).join("/")).join(",") + ":" + pose.lean + ":" + pose.arm.toFixed(2) : "f:" + pose.b);
  return procSprite(key, GF.w, GF.h, (() => {
    const P = guardFrontPal(f), G = guardPainter(GF.w, GF.h, (i, j) => [i - GF.ox + 0.5, j - GF.oy + 0.5]);
    const B = (x0, y0, x1, y1) => [Math.floor(x0 + GF.ox) - 1, Math.floor(y0 + GF.oy) - 1, Math.ceil(x1 + GF.ox) + 1, Math.ceil(y1 + GF.oy) + 1];
    const ALL = [0, 0, GF.w - 1, GF.h - 1];
    if (!pose.side) guardFront(G, P, B, pose.b); else guardSide(G, P, B, ALL, pose);
    return (i, j) => G.buf[j * GF.w + i];
  })());
}
function guardKnee(G, P, B, kx, ky, pal) {         // ginocchiera con la striscia
  G.part(gE(kx, ky, 2.9, 2.2), gEs(kx, ky, 2.9, 2.2), pal || P.plate, B(kx - 4, ky - 3, kx + 4, ky + 3));
  G.part((x, y) => Math.abs(y - ky) < 0.5 && Math.abs(x - kx) < 1.5, P.str, P.plate, B(kx - 3, ky - 2, kx + 3, ky + 2), false);
}
function guardHelmet(G, P, B, hx0, hy0, side) {    // casco: calotta chiara con la cresta, visiera col riflesso e la riga accesa, moduli, antenna
  const rx = side ? 6.6 : 7, helm = gE(hx0, hy0, rx, 7.6);
  if (!side) for (const s of [-1, 1]) G.part((x, y) => Math.abs(x - hx0 - s * 7) < 1.5 && Math.abs(y - hy0) < 2.4, (x, y) => 0.6 - 0.15 * (y - hy0), P.met, B(hx0 - 10, hy0 - 4, hx0 + 10, hy0 + 4));
  G.part(helm, gEs(hx0, hy0, rx, 7.6), P.plate, B(hx0 - 9, hy0 - 9, hx0 + 9, hy0 + 9));
  G.part((x, y) => helm(x, y) && Math.abs(x - hx0 + (side ? 1 : 0)) < 0.5 && y < hy0 - 4.5, P.str, P.plate, B(hx0 - 3, hy0 - 9, hx0 + 2, hy0 - 3), false);
  const vis = side ? (x, y) => helm(x, y) && y > hy0 - 4 && y < hy0 + 3 && x > hx0 - 1 && x < hx0 + rx - 0.8
                   : (x, y) => y > hy0 - 4 && y < hy0 + 3 && Math.abs(x - hx0) < 5.3 - (y > hy0 + 1 ? (y - hy0 - 1) * 1.2 : 0);
  const vx = side ? hx0 + 3.5 : hx0;
  G.part(vis, (x, y) => 0.18 + 0.42 * (y - hy0 + 4) / 7 - 0.08 * (x - vx) / 5, P.vis, B(hx0 - 7, hy0 - 6, hx0 + 8, hy0 + 5));
  const rl = side ? -5.5 : -3.5;                 // riflesso in diagonale, leggero
  G.part((x, y) => vis(x, y) && Math.abs((x - hx0) + (y - hy0) - rl - (side ? 4 : 0)) < 0.6 && y < hy0 - 1, P.vis[3], P.vis, B(hx0 - 7, hy0 - 6, hx0 + 8, hy0), false);
  G.part((x, y) => vis(x, y) && Math.abs((x - hx0) + (y - hy0) - rl - (side ? 4 : 0)) < 0.6 && y < hy0 - 2.5, P.vis[4], P.vis, B(hx0 - 7, hy0 - 6, hx0 + 8, hy0), false);
  G.part((x, y) => vis(x, y) && Math.abs(y - hy0 - 1.8) < 0.5 && Math.abs(x - vx) < (side ? 2.6 : 3.4), P.acc, P.vis, B(hx0 - 5, hy0, hx0 + 8, hy0 + 4), false);   // riga accesa
  if (side) {                                    // modulo sul lato del casco con la luce
    G.part(gE(hx0 - 3, hy0 + 1, 1.6, 2.2), (x, y) => 0.6 - 0.2 * (y - hy0), P.met, B(hx0 - 6, hy0 - 3, hx0, hy0 + 4));
    G.part((x, y) => Math.abs(x - hx0 + 3) < 0.5 && Math.abs(y - hy0 - 1) < 0.5, P.str, P.met, B(hx0 - 5, hy0 - 1, hx0, hy0 + 3), false);
  }
  const ax = side ? hx0 - 4 : hx0 - 5.2, sl = side ? 0.6 : 0.45;   // antenna (dietro, di profilo)
  G.part((x, y) => { const v = hy0 - 5.2 - y; return v > 0 && v < 5 && Math.abs(x - (ax - v * sl)) < 0.6; }, P.met[3], P.met, B(hx0 - 10, hy0 - 12, hx0 - 2, hy0 - 4), false);
  G.part((x, y) => Math.abs(x - (ax - 5 * sl - 0.4)) < 1 && Math.abs(y - (hy0 - 10.6)) < 1, P.tip, P.met, B(hx0 - 11, hy0 - 13, hx0 - 3, hy0 - 8), false);
}
function guardFront(G, P, B, ty) {
  // gambe: anca → ginocchio → caviglia, parastinchi, stivale con la punta in fuori e il bordo chiaro, ginocchiera
  for (const s of [-1, 1]) {
    const hx = s * 3.6, hy = -17, kx = s * 4, ky = -9.5, fx = s * 4.3, fy = 0;
    const [ti, tt] = gCap(hx, hy, kx, ky, 2.5); G.part(ti, tt, P.suit, B(-10, -22, 10, 0));
    const [si, st] = gCap(kx, ky, fx, fy - 4.5, 2.2); G.part(si, st, P.suit, B(-10, -22, 10, 0));
    G.part((x, y) => Math.abs(x - fx) <= 1.4 && y > ky + 2 && y < fy - 5, (x) => 0.75 - 0.3 * (x - fx), P.plate, B(-10, -12, 10, 0));
    const bt = (x, y) => y > fy - 5 && y < fy && x > fx - 3.2 - (s < 0 && y > fy - 2 ? 1 : 0) && x < fx + 3.2 + (s > 0 && y > fy - 2 ? 1 : 0);
    G.part(bt, (x, y) => (y > fy - 1.2 ? 0.1 : y < fy - 3.8 ? 0.95 : 0.55 - 0.1 * (x - fx)), P.met, B(fx - 6, fy - 6, fx + 6, fy + 1));
    G.part((x, y) => y > fy - 5 && y < fy - 3.6 && Math.abs(x - fx) < 3, (x) => 0.7 - 0.12 * (x - fx), P.plate, B(fx - 5, fy - 6, fx + 5, fy - 2));
    guardKnee(G, P, B, kx, ky);
  }
  // cintura con la fibbia accesa
  G.part((x, y) => y > -20.5 + ty && y < -17.5 + ty && Math.abs(x - 0.5) < 6.9, (x) => 0.55 - 0.05 * x, P.met, B(-9, -22, 9, -16));
  G.part((x, y) => y > -20.5 + ty && y < -17.5 + ty && Math.abs(x - 0.5) < 2.1, (x, y) => (y < -19.5 + ty ? 0.95 : 0.7), P.plate, B(-4, -22, 4, -16));
  G.part((x, y) => Math.abs(y + 19 - ty) < 0.5 && Math.abs(x - 0.5) < 0.6, P.acc, P.plate, B(-2, -21, 2, -17), false);
  // busto: tuta con i pannelli e le cuciture (con i punti chiari)
  const hw = (y) => { const v = y - ty; return v < -29 ? 6 + (v + 32.5) * 0.4 : v < -25 ? 7.4 - (v + 29) * 0.15 : 6.8 - (v + 25) * 0.1; };
  const torso = (x, y) => y > -33 + ty && y < -19.5 + ty && Math.abs(x - 0.5) < hw(y);
  G.part(torso, (x, y) => 0.62 - 0.35 * x / 7, P.suit, B(-10, -36, 10, -18));
  const row = (y) => Math.abs(y + 24 - ty) < 0.5 || Math.abs(y + 21.5 - ty) < 0.5;
  const seam = (x, y) => torso(x, y) && (row(y) && Math.abs(x - 0.5) < hw(y) - 1.5 || (Math.abs(x - 0.5) < 0.5 || Math.abs(Math.abs(x - 0.5) - 4.5) < 0.5) && y > -25 + ty && y < -19.5 + ty);
  G.part(seam, P.suit[0], P.suit, B(-10, -27, 10, -18), false);
  G.part((x, y) => seam(x, y) && row(y) && (Math.floor(x) & 1), P.suit[3], P.suit, B(-10, -27, 10, -18), false);
  // braccio libero lungo il fianco (dalla parte opposta al cannone), leggermente piegato, pugno chiuso
  { const sx = -8.5, sy = -30 + ty, ex = sx - 2, ey = sy + 6, fx = sx - 1, fy = sy + 11.5;
    const [ui, ut] = gCap(sx, sy, ex, ey, 2.2); G.part(ui, ut, P.suit, B(-14, -34, -2, -14));
    const [li, lt] = gCap(ex, ey, fx, fy - 1, 2); G.part(li, lt, P.suit, B(-14, -34, -2, -14));
    G.part((x, y) => Math.abs(y - ey - 0.5) < 1.1 && Math.abs(x - ex) < 2.3, (x) => 0.75 - 0.2 * (x - ex), P.plate, B(-14, -28, -4, -20));
    G.part(gE(fx, fy, 2.2, 2), gEs(fx, fy, 2.2, 2), P.met, B(-14, -22, -4, -14)); }
  // pettorale con la cucitura in mezzo e il nucleo acceso a rombo
  const pw = (y) => 5.6 - (y - ty + 32) * 0.3, plate = (x, y) => y > -32.5 + ty && y < -25.5 + ty && Math.abs(x - 0.5) < pw(y);
  G.part(plate, (x, y) => 0.7 - 0.25 * x / 5 - 0.22 * (y - ty + 29) / 4, P.plate, B(-8, -35, 8, -24));
  G.part((x, y) => plate(x, y) && Math.abs(x - 0.5) < 0.5 && y > -31.5 + ty && y < -26.5 + ty, P.plate[1], P.plate, B(-2, -34, 3, -25), false);
  G.part((x, y) => Math.abs(x - 0.5) + Math.abs(y - ty + 29.5) <= 1.6, (x, y) => (Math.abs(x - 0.5) + Math.abs(y - ty + 29.5) < 0.6 ? 1 : 0.7), [P.acc, P.acc, P.acc, P.acc, P.hot], B(-3, -32, 4, -27), false);
  // collo e spalline con la striscia
  G.part((x, y) => y > -34.5 + ty && y < -32 + ty && Math.abs(x - 0.5) < 2.6, (x) => 0.45 - 0.08 * x, P.met, B(-4, -36, 5, -31));
  for (const s of [-1, 1]) {
    const cx = 0.5 + s * 8.5, cy = -30.5 + ty;
    G.part(gE(cx, cy, 4, 3.2), gEs(cx, cy, 4, 3.2), P.plate, B(cx - 5, cy - 4, cx + 5, cy + 4));
    G.part((x, y) => gE(cx, cy, 4, 3.2)(x, y) && Math.abs(y - cy - 1) < 0.5 && Math.abs(x - cx) < 3, P.str, P.plate, B(cx - 4, cy - 1, cx + 4, cy + 3), false);
  }
  guardHelmet(G, P, B, -0.5, -40.5 + ty, false);   // casco 1 px a sinistra: il cannone dritto (a 7 px) non copre la visiera
}
// di profilo, verso destra: gamba dietro (più scura), zaino, busto, cintura, gamba davanti, braccio libero che oscilla, spallina, casco con la visiera davanti
function guardSide(G, P, B, ALL, pose) {
  const leg = (th, fl) => { const kx = Math.sin(th) * 7.5, ky = Math.cos(th) * 7.5, sh = th - fl; return [kx, ky, kx + Math.sin(sh) * 6.5, ky + Math.cos(sh) * 6.5]; };
  const L = pose.legs.map(([th, fl]) => leg(th, fl)), hipY = -Math.max(...L.map((l) => l[3] + 4.5)), ty = hipY + 17;   // il piede più basso tocca terra
  const sh = (y) => pose.lean * clamp((hipY - y) / 15, 0, 1.4);   // inclinazione del busto (corsa)
  const U = (fn) => (x, y) => fn(x - sh(y), y);   // parti del busto e della testa: coordinate inclinate
  const drawLeg = ([kx, ky, ax, ay], back) => {
    const sp = back ? gDark(P.suit) : P.suit, pp = back ? gDark(P.plate) : P.plate, mp = back ? gDark(P.met) : P.met;
    const hx = 0, hy = hipY, KX = hx + kx, KY = hy + ky, AX = hx + ax, AY = hy + ay;
    const [ti, tt] = gCap(hx, hy, KX, KY, 2.5); G.part(ti, tt, sp, ALL);
    const [si, st] = gCap(KX, KY, AX, AY, 2.2); G.part(si, st, sp, ALL);
    G.part((x, y) => x > AX - 2.4 && x < AX + 3.8 && y > AY - 0.5 && y < AY + 4.5 && !(x > AX + 2.6 && y < AY + 1.5), (x, y) => (y > AY + 3.3 ? 0.1 : y < AY + 0.8 ? 0.95 : 0.55), mp, ALL);   // stivale, punta avanti
    G.part(gE(KX + 0.6, KY, 2.4, 2.4), gEs(KX + 0.6, KY, 2.4, 2.4), pp, ALL);   // ginocchiera
    if (!back) G.part((x, y) => Math.abs(y - KY) < 0.5 && Math.abs(x - KX - 0.8) < 1.3, P.str, P.plate, ALL, false);
  };
  drawLeg(L[1], true);
  G.part(U((x, y) => x > -6.8 && x < -3.6 && y > -31 + ty && y < -23 + ty), U((x, y) => 0.5 - 0.1 * (y - ty + 27)), P.met, ALL);   // zaino con la luce
  G.part(U((x, y) => Math.abs(x + 5.6) < 0.6 && Math.abs(y - ty + 27.5) < 1), P.acc, P.met, ALL, false);
  const bw = (y) => (y - ty < -26 ? 5 : 4.6);
  const torso = U((x, y) => y > -33 + ty && y < -19.5 + ty && x > -4.4 && x < bw(y));
  G.part(torso, U((x) => 0.62 - 0.3 * x / 5), P.suit, ALL);
  G.part(U((x, y) => torso(x, y) && (Math.abs(y + 24 - ty) < 0.5 && x > -3.4 && x < 3.6 || Math.abs(x + 0.5) < 0.5 && y > -25 + ty)), P.suit[0], P.suit, ALL, false);   // cuciture
  G.part(U((x, y) => torso(x, y) && Math.abs(y + 24 - ty) < 0.5 && x > -3.4 && x < 3.6 && (Math.floor(x) & 1)), P.suit[3], P.suit, ALL, false);
  G.part(U((x, y) => y > -32.5 + ty && y < -25.5 + ty && x > 0.5 && x < bw(y) + 0.6 - (y - ty + 32) * 0.15), U((x, y) => 0.75 - 0.2 * (y - ty + 29) / 4), P.plate, ALL);   // pettorale
  G.part(U((x, y) => Math.abs(x - 3.5) + Math.abs(y - ty + 29.5) <= 1.1), P.acc, P.plate, ALL, false);   // nucleo, di lato
  G.part(U((x, y) => y > -20.5 + ty && y < -17.5 + ty && x > -4.6 && x < 5), U((x) => 0.55 - 0.05 * x), P.met, ALL);   // cintura
  G.part(U((x, y) => y > -20.5 + ty && y < -17.5 + ty && x > 3.4 && x < 5.4), P.plate[2], P.plate, ALL);
  drawLeg(L[0], false);
  // braccio libero (davanti): oscilla al contrario della gamba davanti; avambraccio piegato in avanti
  { const sa = pose.arm, sx = 0.5, sy = -30 + ty, ex = sx + Math.sin(sa) * 6, ey = sy + Math.cos(sa) * 6;
    const fa = sa + (pose.run ? 0.9 : 0.4), fx = ex + Math.sin(fa) * 4.5, fy = ey + Math.cos(fa) * 4.5;
    const [ui, ut] = gCap(sx + sh(sy), sy, ex + sh(sy), ey, 1.9); G.part(ui, ut, P.suit, ALL);
    const [li, lt] = gCap(ex + sh(sy), ey, fx + sh(sy), fy, 1.8); G.part(li, lt, P.suit, ALL);
    G.part(gE(ex + sh(sy), ey, 1.8, 1.8), gEs(ex + sh(sy), ey, 1.8, 1.8), P.plate, ALL);
    G.part(gE(fx + sh(sy), fy, 2.1, 2), gEs(fx + sh(sy), fy, 2.1, 2), P.met, ALL); }
  G.part(U((x, y) => y > -34.5 + ty && y < -32 + ty && Math.abs(x - 0.5) < 2.4), P.met[2], P.met, ALL);   // collo
  const cy = -30.5 + ty;                          // spallina
  G.part(U(gE(0.5, cy, 3.6, 3.2)), U(gEs(0.5, cy, 3.6, 3.2)), P.plate, ALL);
  G.part(U((x, y) => gE(0.5, cy, 3.6, 3.2)(x, y) && Math.abs(y - cy - 1) < 0.5 && Math.abs(x - 0.5) < 2.7), P.str, P.plate, ALL, false);
  const hy0 = -40.5 + ty; guardHelmet({ part: (a, b, c, d, e) => G.part(U(a), typeof b === "function" ? U(b) : b, c, d, e) }, P, B, 0.5, hy0, true);
}
// braccio del cannone a passi di 6° (q), visto dalla spalla: braccio fino al gomito (inclinato di ARM.up), gomitiera, poi il cannone che punta
// dove mira: avambraccio, polsino chiaro, corpo scuro con le prese d’aria e la linea di energia, canna corta, bocca accesa; r = rinculo (0…2 px)
function guardCannonSprite(f, q, r, side) {
  return procSprite("guardCannon3:" + (f ? 1 : 0) + ":" + q + ":" + r + ":" + side, 64, 64, (() => {
    const P = guardFrontPal(f), aim = q * GUARD_STEP - Math.PI / 2, J = armJoints(aim, side), ex = J.ex - J.sx, ey = J.ey - ARM.sy;
    const c = Math.cos(aim), sn = Math.sin(aim);
    const G = guardPainter(64, 64, (i, j) => [i - 32 + 0.5, j - 32 + 0.5]);
    const UV = (fn) => (x, y) => { const t = (x - ex) * c + (y - ey) * sn, u = -(x - ex) * sn + (y - ey) * c; return fn(u, -t); };   // v negativo verso la bocca
    const box = (u0, u1, v0, v1) => UV((u, v) => u > u0 && u < u1 && v > v0 && v < v1);
    const [ai, at] = gCap(0, 0, ex, ey, 2.3); G.part(ai, at, P.suit);                                        // braccio
    G.part(gE(ex, ey, 2.4, 2.4), gEs(ex, ey, 2.4, 2.4), P.plate);                                           // gomitiera
    const R = r, ut = (k) => UV((u) => k - 0.3 * u / 2.6);
    G.part(box(-2.2, 2.2, -4.2 + R, 1.2), ut(0.62), P.suit);                                                // avambraccio
    G.part(box(-2.7, 2.7, -5.8 + R, -3.8 + R), ut(0.72), P.plate);                                         // polsino
    G.part(box(-2.9, 2.9, -11.2 + R, -5.4 + R), ut(0.55), P.met);                                          // corpo del cannone
    G.part(UV((u, v) => Math.abs(Math.abs(u) - 2) < 0.5 && (Math.abs(v + 9.5 - R) < 0.5 || Math.abs(v + 7.3 - R) < 0.5)), P.met[0], P.met, null, false);   // prese d’aria
    G.part(UV((u, v) => Math.abs(u + 0.4) < 0.5 && v > -10.6 + R && v < -6 + R), P.acc, P.met, null, false);   // linea di energia
    G.part(box(-1.9, 1.9, -14 + R, -11 + R), ut(0.75), P.met);                                             // canna corta
    G.part(box(-1.3, 1.3, -15.6 + R, -13.6 + R), UV((u) => (Math.abs(u) < 0.6 ? 1 : 0.7)), [P.met[0], P.acc, P.acc, P.acc, P.hot]);   // bocca accesa
    return (i, j) => G.buf[j * 64 + i];
  })());
}
// stato dell’animazione del guardiano (solo disegno): velocità dal movimento tra un fotogramma e l’altro, fase del passo, ultimo colpo (rinculo);
// di profilo quando la logica dice che si sposta (player.movedT), verso player.face; passo sotto i 200 px/s, corsa sopra
const GANIM = { x: null, t: 0, v: 0, ph: 0, cd: 0, rec: -9 };
function guardPose(x) {
  const dt = clock - GANIM.t;
  if (GANIM.x == null || dt < 0 || dt > 0.25) GANIM.v = 0;
  else if (dt > 0) { const vx = (x - GANIM.x) / dt; GANIM.v = GANIM.v * 0.6 + vx * 0.4; GANIM.ph += Math.abs(x - GANIM.x) / (Math.abs(GANIM.v) > 200 ? 34 : 22); }
  if (dt !== 0) { GANIM.x = x; GANIM.t = clock; }
  if (player.cd > GANIM.cd + 0.02) GANIM.rec = clock;   // il tempo di ricarica è risalito: ha appena sparato
  GANIM.cd = player.cd;
  const rt = clock - GANIM.rec, r = rt >= 0 && rt < 0.05 ? 2 : rt >= 0 && rt < 0.1 ? 1 : 0, dir = player.face || 1;
  if (!(player.movedT > 0)) return { side: false, b: Math.sin(clock * 2.4) > 0.2 ? -1 : 0, r, mode: 0, dir };   // respiro: busto su di 1 px
  const run = Math.abs(GANIM.v) > 200, k = Math.floor((GANIM.ph % 1) * 8), A = run ? 0.75 : 0.42, K = run ? 1.5 : 0.7;
  const legs = [0, Math.PI].map((o) => { const ph = k / 8 * 6.2832 + o; return [A * Math.sin(ph), 0.15 + K * Math.max(0, Math.cos(ph))]; });
  return { side: true, legs, arm: -A * 0.9 * Math.sin(k / 8 * 6.2832), lean: run ? 2 : 1, run, r, mode: run ? 2 : 1, k, dir };
}
// HD-2D: icone a pixel 7×7 su un tondo scuro col contorno; distruzione: una riga ondulata per pila (fino a 5)
const STATUS_GRID = {
  slow: [".......", "w.....w", ".w...w.", "..w.w..", "w..w..w", ".w...w.", "..w.w.."],
  para: ["....ww.", "...ww..", "..ww...", ".wwwww.", "...ww..", "..ww...", ".ww...."],
  weak: ["..www..", ".w...w.", "w.....w", "w.www.w", "w.....w", ".w...w.", "..www.."],
  vuln: ["...w...", "..www..", ".w.w.w.", "wwwwwww", ".w.w.w.", "..www..", "...w..."],
  burn: ["...w...", "..ww...", "..ww.w.", ".wwwww.", ".wwYww.", ".wYYYw.", "..www.."],
};
// 1.52.0: le stesse icone a pixel da 1, 14×14, tratti di 1-2 px; W = colore schiarito per il rilievo [Claude]
const STATUS_FINE = {
  slow: ["..............", ".Ww........Ww.", "..Ww......Ww..", "...Ww....Ww...", "....Ww..Ww....", ".....WwWw.....", "......ww......",
         ".Ww........Ww.", "..Ww......Ww..", "...Ww....Ww...", "....Ww..Ww....", ".....WwWw.....", "......ww......", ".............."],
  para: [".........WWw..", "........Www...", ".......Www....", "......Www.....", ".....Www......", "....WWWWWWWw..", "...wwwwwwwww..",
         ".......Www....", "......Www.....", ".....Www......", "....Www.......", "...Ww.........", "..Ww..........", ".............."],
  weak: [".....WWWW.....", "...WW....ww...", "..W........w..", ".W..........w.", ".W..........w.", "W............w", "W..WWWWWWWW..w",
         "W..wwwwwwww..w", "W............w", ".W..........w.", ".w..........w.", "..w........w..", "...ww....ww...", ".....wwww....."],
  vuln: ["......WW......", ".....WwwW.....", "....W.Ww.w....", "...W..Ww..w...", "..W...Ww...w..", ".W....Ww....w.", "WWWWWWWWWWWWWW",
         "wwwwwwwwwwwwww", ".W....Ww....w.", "..W...Ww...w..", "...w..Ww..w...", "....w.Ww.w....", ".....wwww.....", "......ww......"],
  burn: ["......W.......", "......WW......", ".....WWw......", ".....Www..W...", "....WWww..Ww..", "....Wwwww.Ww..", "...Wwwwwwwww..",
         "...WwwwYwwwww.", "..WwwwYYwwwww.", "..WwwYYYYwwww.", "..WwwYYYYYwww.", "..wwYYYYYYwww.", "...wwYYYYwww..", "....wwwwwww..."],
};
// HD-2D: simboli dei tipi per il segno delle combo (1.25.1), 7×7 come STATUS_GRID: c colore del tipo, d più scuro, h più chiaro, y cuore della fiamma
const TYPE_GRID = {
  physical: [".hhhc..", "hhhccc.", "hhcccdd", "hcccddd", ".ccdddd", ".cdddd.", "...dd.."],     // roccia sfaccettata e spigolosa: luce in alto a sinistra, ombra in basso a destra
  fire:     ["...c...", "..cc...", "..cc.c.", ".ccycc.", ".cyyyc.", ".cyyyc.", "..ccc.."],     // fiamma col cuore chiaro
  electric: ["....cc.", "...cc..", "..cc...", ".ccccc.", "...cc..", "..cc...", ".cc...."],     // fulmine
  energy:   ["...c...", "..ccd..", ".cccdd.", ".cccdd.", ".cccdd.", "..ccd..", "...c..."],     // cristallo: due facce, la destra più scura
  force:    [".cccc..", "c....c.", "c.cc..c", "c.c.c.c", "c.c..c.", "c..cc..", ".c....."],     // spirale: un tratto, circa 1,6 giri dal centro verso fuori
};
// HD-2D: identificativo della forma delle rocce, per la cache delle 16 pose (hdFoe)
const HD_SHAPE_ID = new WeakMap();

/* ---------- funzioni nuove: motore (sprite, luci, fondo), sprite di torrette, guardiano e nemici, effetti a pixel ---------- */
function mkCanvas(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return h.length === 4 ? [((n >> 8) & 15) * 17, ((n >> 4) & 15) * 17, (n & 15) * 17] : [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); }
function rgba(h, a) { const c = hexRgb(h); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
// rampa di 6 toni dal colore base: ombre fredde (blu-viola), luci calde (crema), come nelle scene HD-2D
function ramp(c) { return [mix(c, "#0c0820", 0.78), mix(c, "#171338", 0.52), mix(c, "#262052", 0.24), c, mix(c, "#fff1d0", 0.38), mix(c, "#fffbea", 0.72)]; }
// griglia → canvas; pal: carattere → colore ("." trasparente); le righe corte si allungano con "."
function gridSprite(key, rows, pal) {
  let c = SPR.get(key); if (c) return c;
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length; c = mkCanvas(w, h); const g = c.getContext("2d");
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const col = pal[r[i]]; if (col) { g.fillStyle = col; g.fillRect(i, j, 1, 1); } } });
  SPR.set(key, c); return c;
}
// funzione → canvas, con il contorno scuro aggiunto da solo attorno ai pixel pieni
function procSprite(key, w, h, fn, outline) {
  let c = SPR.get(key); if (c) return c;
  const px = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px.push(fn(i, j));
  c = mkCanvas(w + 2, h + 2); const g = c.getContext("2d");
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? null : px[j * w + i]);
  if (outline !== false) { g.fillStyle = OUTLINE;
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (!at(i, j) && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) g.fillRect(i + 1, j + 1, 1, 1); }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const col = at(i, j); if (col) { g.fillStyle = col; g.fillRect(i + 1, j + 1, 1, 1); } }
  SPR.set(key, c); return c;
}
// sprite con il punto (ox, oy) del canvas piccolo in (x, y); i pixel si allineano alla griglia di PX
function blit(c, x, y, ox, oy, flip, grid) {   // grid: lato del pixel (di base PX)
  const G = grid || PX; ctx.imageSmoothingEnabled = false;
  const X = Math.round(x / G) * G, Y = Math.round(y / G) * G;
  if (flip) { ctx.save(); ctx.translate(X, Y); ctx.scale(-1, 1); ctx.drawImage(c, -ox * G, -oy * G, c.width * G, c.height * G); ctx.restore(); }
  else ctx.drawImage(c, X - ox * G, Y - oy * G, c.width * G, c.height * G);
  ctx.imageSmoothingEnabled = true;
}
// luce: alone additivo (nucleo, corona, coda morbida)
let LXF = null;                                  // 1.58.16: rotazione in corso (testa di una torretta che mira): le luci la seguono
function light(x, y, r, color, a) {
  if (LXF) { const dx = x - LXF.cx, dy = y - LXF.cy; x = LXF.cx + dx * LXF.ca - dy * LXF.sa + LXF.ox; y = LXF.cy + dx * LXF.sa + dy * LXF.ca + LXF.oy; }
  const L = { x, y, r, color, a: a == null ? 1 : a };
  if (HD.lights) HD.lights.push(L); else drawLights([L]);
}
function drawLights(list) {
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (const L of list) {
    if (L.a <= 0.01 || L.r <= 0) continue;
    const g = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
    g.addColorStop(0, rgba(L.color, 0.5 * L.a)); g.addColorStop(0.25, rgba(L.color, 0.24 * L.a)); g.addColorStop(0.6, rgba(L.color, 0.07 * L.a)); g.addColorStop(1, rgba(L.color, 0));
    ctx.fillStyle = g; ctx.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
  }
  ctx.restore();
}
// ombra a terra di chi poggia sulla piattaforma (torrette, guardiano)
function groundShadow(x, y, rx, a) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#05030f";
  ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.36, 0, 0, 6.2832); ctx.fill(); ctx.restore();
}
// tela a pixel da 1 scritta in un ImageData (1.53.0: il fondo a risoluzione piena; fillRect per pixel sarebbe lento)
function pixCanvas(w, h) {
  const c = mkCanvas(w, h), g = c.getContext("2d"), img = g.createImageData(c.width, c.height), d = img.data, RGB = new Map();
  const put = (i, j, col) => { if (i < 0 || j < 0 || i >= w || j >= h) return; let v = RGB.get(col); if (!v) RGB.set(col, v = hexRgb(col));
    const o = (j * w + i) * 4; d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255; };
  const blend = (i, j, v, a) => { if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return; const o = (j * w + i) * 4; a = Math.min(1, a);   // 1.58.18: colore sopra quello che c’è, con trasparenza
    d[o] += (v[0] - d[o]) * a; d[o + 1] += (v[1] - d[o + 1]) * a; d[o + 2] += (v[2] - d[o + 2]) * a; d[o + 3] = 255; };
  return { c, put, blend, done: () => { g.putImageData(img, 0, 0); return c; } };
}
// fondo HD-2D: dalla 1.53.0 a pixel da 1 (prima 2), stesse forme; u, v = coordinate della griglia di prima (pixel da 2)
// gruppo F (1.58.18) [Claude, dallo spunto di Marco: una nebulosa a nuvole con una cavità e un ammasso di stelle giovani, “senza linee nette”]:
// nuvole morbide a sfumature continue (rumore frattale), lilla e rosa, più dense lungo un arco aperto in basso a destra intorno a una cavità azzurrina;
// bordi di polvere arancio bruciato dove la nuvola si assottiglia, qualche vena scura; un ammasso di stelle azzurre con le punte e qualche bolla magenta
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi + s, yi), b = hash2(xi + 1 + s, yi), c = hash2(xi + s, yi + 1), d = hash2(xi + 1 + s, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, s) { let t = 0, a = 0.5, f = 1; for (let o = 0; o < 5; o++) { t += a * vnoise(x * f, y * f, s + o * 17); f *= 2.03; a *= 0.5; } return t; }
function bgCloudNebula(put, blend, w, hz) {
  const cx = 182, cy = 228, mx = (a, b, t) => a.map((x, k) => x + (b[k] - x) * Math.max(0, Math.min(1, t)));
  const CORE = [226, 210, 244], LIL = [192, 150, 222], MAG = [160, 70, 170], DEEP = [70, 30, 90], ORA = [230, 150, 90], RUST = [90, 40, 40], POCK = [70, 84, 140];
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let j = 0; j < hz - 30; j++) for (let i = 0; i < w; i++) {
    const n = fbm(i / 90, j / 90, 3), n2 = fbm(i / 34 + 5, j / 34, 41), n3 = fbm(i / 14, j / 14, 77);
    const u = (i - cx) / 175, v = (j - cy) / 165, rr = Math.hypot(u, v) * (0.7 + n * 0.75);   // forma irregolare
    const glow = sm(1.05, 0.15, rr);                                        // regione chiara al centro
    const outer = sm(1.7, 0.9, rr) * (0.35 + n2 * 0.9);                   // nubi magenta fuori, a ciuffi
    let col = mx(mx(DEEP, MAG, outer * 1.4), mx(LIL, CORE, sm(0.55, 0.1, rr) * (0.6 + n3 * 0.5)), glow * 1.2);
    let a = Math.max(glow * 0.85, outer * 0.6) * (0.75 + n3 * 0.4);
    const ridge = Math.exp(-Math.pow((rr - 0.95 + (n2 - 0.5) * 0.3) / 0.07, 2)) * sm(0.45, 0.7, n2);   // bordo arancio dove la nube chiara finisce
    col = mx(col, ORA, ridge * 1.1); a = Math.max(a, ridge * 0.8);
    const shade = Math.exp(-Math.pow((rr - 1.08 + (n2 - 0.5) * 0.3) / 0.08, 2)) * sm(0.45, 0.7, n2);  // ombra di polvere subito fuori dal bordo
    col = mx(col, RUST, shade * 0.9);
    const pk = Math.hypot((i - cx - 18) / 58, (j - cy + 46) / 40) * (0.8 + n * 0.5);   // tasca più scura in alto, come nella foto
    col = mx(col, POCK, sm(1, 0.3, pk) * 0.7);
    if (a > 0.02) blend(i, j, col, Math.min(0.72, a * 0.8));   // più tenue: sopra passano i nemici
  }
  const star = (x, y, L, c) => { blend(x, y, [255, 255, 255], 1); for (let q = 1; q <= L; q++) { const a = (1 - q / (L + 1)) * 0.9; blend(x + q, y, c, a); blend(x - q, y, c, a); blend(x, y + q, c, a); blend(x, y - q, c, a); } for (const [p, r] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) blend(x + p, y + r, c, 0.35); };
  for (let k = 0; k < 26; k++) {                  // ammasso di stelle giovani, in basso a destra della cavità
    const a = hash2(k, 81) * 6.283, d = Math.pow(hash2(k, 82), 1.6) * 34;
    star(Math.round(cx + 34 + Math.cos(a) * d), Math.round(cy + 50 + Math.sin(a) * d * 0.8), hash2(k, 83) > 0.75 ? 5 : hash2(k, 83) > 0.4 ? 3 : 1, [170, 200, 255]);
  }
  for (const [x, y, L] of [[110, 150, 6], [262, 110, 4], [84, 300, 3], [300, 290, 5], [150, 205, 7]]) star(x, y, L, [190, 215, 255]);   // stelle brillanti in primo piano
  for (const [x, y] of [[140, 268], [262, 316], [98, 210]]) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) blend(x + a, y + b, [235, 90, 220], Math.max(0, 1 - Math.hypot(a, b) / 3.4) * 0.8);   // bolle magenta
}
// stelle lontane della Protezione planetaria: pulviscolo fitto in ammassi e qualche stella colorata
function bgFarStars(put, w, hz) {
  for (let k = 0; k < 900; k++) {
    const cl = Math.floor(hash2(k, 61) * 5), cx = hash2(cl, 62) * w, cy = hash2(cl, 63) * (hz - 140), sp = hash2(k, 64) < 0.55 ? 40 : 400;
    const i = Math.round(sp < 100 ? cx + (hash2(k, 65) - 0.5) * sp * 2 : hash2(k, 65) * w), j = Math.round(sp < 100 ? cy + (hash2(k, 66) - 0.5) * sp * 1.4 : Math.pow(hash2(k, 66), 1.1) * (hz - 40));
    if (j < 0 || j >= hz - 30) continue;
    const r = hash2(k, 67); put(i, j, r > 0.97 ? "#ffd8b0" : r > 0.94 ? "#b8d0ff" : r > 0.7 ? "#6e6ca8" : "#3a3874");
  }
}
// montagne della Protezione planetaria [Claude] (Marco: “di forma più triangolare, come il Monviso o l’Everest”, “con detriti di navicelle distrutte”):
// piramidi con i versanti quasi dritti e piccole dentellature, faccia sinistra in luce e destra in ombra divise dalla cresta, polvere chiara in cima con il bordo
// frastagliato, canaloni; due catene, la lontana più chiara. Sul piano vicino i relitti di tre navi (scafo inclinato piantato nel suolo, ala spezzata che punta
// in alto, oblò spenti e qualche brace) e rottami sparsi
function bgSpires(put, w, hz) {
  const RANGES = [
    { P: [[18, 58, 0.9, 1.0], [70, 74, 1.1, 0.8], [128, 52, 0.9, 1.1], [182, 88, 1.0, 0.85], [240, 60, 0.9, 1.0], [300, 80, 1.05, 0.9], [352, 56, 1.0, 1.0]],
      L: ["#a896c4", "#8c78aa", "#6e5c90"], D: ["#7a6698", "#5e4c7e", "#4a3c6a"], S: "#d8d0ec" },
    { P: [[-10, 34, 1.2, 1.1], [44, 50, 1.25, 1.05], [110, 30, 1.3, 1.3], [158, 42, 1.2, 1.15], [226, 36, 1.3, 1.2], [284, 54, 1.15, 1.05], [346, 38, 1.2, 1.2]],
      L: ["#6a5a96", "#54467e", "#40366a"], D: ["#3e3468", "#30285a", "#262048"], S: "#a89cc8" },
  ];
  for (const G of RANGES) for (let i = 0; i < w; i++) {
    let top = hz, own = null;
    for (const p of G.P) {
      const [c, hh, sl, sr] = p, dx = i - c, jag = (hash2(i, hh) - 0.5) * 1.6 + Math.sin(i * 0.7 + hh) * 0.8;
      const y = hz - hh + Math.abs(dx) * (dx < 0 ? sl : sr) + jag; if (y < top) { top = y; own = p; }
    }
    top = Math.round(top); if (!own) continue;
    const [c, hh] = own, lit = i <= c, P = lit ? G.L : G.D, snow = hz - hh + hh * 0.22 + Math.sin(i * 1.3 + hh) * 2 + hash2(i, 9) * 2;
    for (let j = top; j < hz; j++) {
      const depth = (j - top) / Math.max(1, hz - top), gully = Math.sin((i - c) * 0.9 + j * 0.35 * (lit ? 1 : -1)) > 0.86 && depth > 0.15;   // canaloni
      put(i, j, j < snow ? (lit ? G.S : P[0]) : gully ? P[2] : P[depth < 0.35 ? 0 : depth < 0.7 ? 1 : 2]);
    }
  }
  const metal = ["#a8acc4", "#7c80a0", "#54587a", "#363a58"];
  const wreck = (x, y, L, H, ang, k) => {           // scafo: un fuso inclinato, il muso piantato a terra, con la linea degli oblò e la poppa spezzata
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let a = -L; a <= L; a++) for (let b = -H; b <= H; b++) {
      const t = (a + L) / (2 * L), hh = H * (0.35 + 0.65 * Math.sin(t * 3.1416)); if (Math.abs(b) > hh) continue;
      if (t > 0.86 && hash2(a, b + k) < (t - 0.86) * 9) continue;   // poppa spezzata
      const X = Math.round(x + a * ca - b * sa), Y = Math.round(y + a * sa + b * ca); if (Y >= hz + 2) continue;
      const sh = b / hh, col = sh < -0.55 ? metal[0] : sh < 0 ? metal[1] : sh < 0.6 ? metal[2] : metal[3];
      put(X, Y, Math.abs(b) <= 0.5 && a % 4 === 0 && t > 0.2 && t < 0.8 ? (hash2(a, k) > 0.8 ? "#ff9a50" : "#1a1830") : col);
    }
  };
  const fin = (x, y, len, ang) => { for (let q = 0; q < len; q++) for (let d = 0; d < Math.max(1, 3 - q * 3 / len); d++) put(Math.round(x + Math.cos(ang) * q + d), Math.round(y + Math.sin(ang) * q), d === 0 ? metal[0] : metal[2]); };
  wreck(62, hz - 6, 22, 6, 0.32, 1); fin(70, hz - 12, 20, -1.9);
  wreck(196, hz - 4, 14, 4, -0.42, 2); fin(186, hz - 8, 13, -1.25);
  wreck(318, hz - 8, 26, 7, -0.22, 3); fin(330, hz - 14, 18, -1.7); fin(300, hz - 10, 10, -2.4);
  for (let k = 0; k < 40; k++) {                  // rottami sparsi e qualche brace
    const x = Math.round(hash2(k, 501) * w), y = hz - 1 - Math.round(hash2(k, 502) * 4), r = hash2(k, 503);
    put(x, y, r > 0.9 ? "#ff8a40" : metal[1 + Math.floor(r * 3)]); if (r > 0.5) put(x + 1, y, metal[2]); if (r > 0.75) put(x, y - 1, metal[0]);
  }
}
// rovine di una città moderna al posto delle creste: grattacieli spezzati su due piani (lontano più chiaro), travi scoperte, finestre buie e qualche brace
function bgRuins(put, w, hz, F) {
  for (const far of [true, false]) {
    let i = far ? -6 : -3, k = far ? 100 : 200;
    while (i < w) {
      k++; const bw = Math.round((far ? 10 : 14) + hash2(k, 1) * (far ? 16 : 22)), bh = Math.round((far ? 34 : 14) + Math.pow(hash2(k, 2), 1.3) * (far ? 64 : 40));
      const top = hz - bh, cut = hash2(k, 3), dir = hash2(k, 4) < 0.5 ? -1 : 1, gap = hash2(k, 5) < 0.25;
      const body = far ? "#4e3a70" : "#241f4a", edge = far ? "#9a78b0" : "#6a5a98", side = far ? "#3e2e5e" : "#1a1638";
      for (let x = 0; x < bw; x++) {
        const X = i + x; if (X < 0 || X >= w) continue;
        let y0 = top;                              // cima spezzata: taglio storto e frastagliato
        if (cut < 0.55) y0 += Math.round((dir > 0 ? x : bw - x) * (0.25 + cut) + hash2(X, k) * 3);
        else if (cut < 0.8) y0 += Math.round(Math.abs(Math.sin(x * 0.9 + k)) * 6 + hash2(X, k) * 2);
        for (let y = y0; y < hz; y++) put(X, y, y === y0 ? edge : x >= bw - 2 ? side : body);
        if (cut < 0.8 && x % 4 === 1 && hash2(X, k + 9) < 0.5) for (let y = y0 - 1 - Math.round(hash2(X, k + 7) * 5); y < y0; y++) put(X, y, edge);   // travi scoperte
      }
      for (let y = top + 6; y < hz - 3; y += 4) for (let x = 2; x < bw - 3; x += 3) {   // finestre: buie, qualche brace arancio
        const X = i + x, hsh = hash2(X, y); if (X < 0 || X >= w || hsh < 0.25) continue;
        put(X, y, hsh > 0.985 ? "#ff9a50" : hsh > 0.97 ? "#c06040" : far ? "#3e2c5c" : "#17142e");
      }
      i += bw + (gap ? Math.round(4 + hash2(k, 6) * 10) : far ? 0 : 1);
    }
  }
  for (let i = 0; i < w; i += 1) if (hash2(i, 77) < 0.5) for (let y = hz - 3 - Math.round(hash2(i, 78) * 3); y < hz; y++) put(i, y, "#3e3468");   // macerie alla base
}
// 1.58.18: uno sfondo per modalità (gruppo F, Marco): Standard come prima; Epica con la nebulosa e le rovine di una città moderna al posto delle creste;
// Protezione planetaria con le stelle lontane più fitte al posto della via lattea e la Luna (disegnata a parte, in drawSky, con la fase del calendario)
const SKY_SEED = { std: 0, epic: 1000, planet: 2000 };
const skySeed = () => SKY_SEED[mode === "epic" ? "epic" : mode === "planet" ? "planet" : "std"];
function hdBackground() {
  const V = mode === "epic" ? "epic" : mode === "planet" ? "planet" : "std", B = HD.bgs || (HD.bgs = {});
  if (B[V]) return B[V];
  const w = W, h = H, hz = HORIZON, F = 2, { put, blend, done } = pixCanvas(w, h), SK = SKY_SEED[V];   // cieli diversi: stelle in altri posti (Marco)
  // cielo: dal blu notte in alto al viola caldo dell’orizzonte, a retino (niente sfumature continue: è pixel art)
  const sky = ["#05041a", "#080724", "#0c0a2e", "#110e38", "#181242", "#21174c", "#2c1d55", "#3a235c", "#4c2c62", "#5e3566"];
  for (let j = 0; j < hz; j++) for (let i = 0; i < w; i++) put(i, j, sky[Math.max(0, dith(i, j, Math.pow(j / hz, 1.6), sky.length))]);
  // via lattea: fascia diagonale di nebulosa a retino fine, con grumi più chiari (solo in Standard)
  if (V === "std") for (let j = 0; j < hz - 20 * F; j++) for (let i = 0; i < w; i++) {
    const u = i / F, v0 = j / F, d = Math.abs((v0 - 40) - (u - 20) * 1.15) / 26, n = Math.sin(u * 0.21 + v0 * 0.13) * 0.3 + Math.sin(u * 0.07 - v0 * 0.11 + 2) * 0.3 + hash2(i, j) * 0.5;
    const v = 1 - d + n * 0.5;
    if (v > 1.15 && (i + j) % 2 === 0) put(i, j, "#5c4c9c"); else if (v > 0.95 && (i + j) % 2 === 0) put(i, j, "#4a3a86");
    else if (v > 0.7 && (i + j) % 2 === 0) put(i, j, "#2e2468"); else if (v > 0.45 && (i * 3 + j) % 4 === 0) put(i, j, "#231c58");
  }
  // stelle: le stesse di prima (1 px), le più luminose con la croce; in più un pulviscolo di stelline fioche [Claude]
  for (let k = 0; k < 230; k++) {
    const q = k + SK, i = Math.floor(hash2(q, 1) * w / F) * F, j = Math.floor(Math.pow(hash2(q, 2), 1.25) * (hz / F - 14)) * F, r = hash2(q, 3);
    put(i, j, r > 0.8 ? "#e6ecff" : r > 0.45 ? "#9a9ad0" : "#5c5a98");
    if (r > 0.8) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(i + a, j + b, r > 0.96 ? "#a8b0e8" : "#4e4c88");
    if (r > 0.96) for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) put(i + a, j + b, "#6a70b0");
  }
  if (V === "epic") bgCloudNebula(put, blend, w, hz);
  if (V === "planet") bgFarStars(put, w, hz);
  for (let k = SK; k < SK + 260; k++) put(Math.floor(hash2(k, 31) * w), Math.floor(Math.pow(hash2(k, 32), 1.2) * (hz - 30)), hash2(k, 33) > 0.5 ? "#3e3c78" : "#4c4a88");
  // pianeta ad anelli (alto a destra, sotto l’HUD) e una luna piccola a sinistra: ombreggiatura a 5 fasce, anello con quattro righe
  const planet = (pcx, pcy, pr, cols, ring) => {
    pcx *= F; pcy *= F; pr *= F;
    for (let j = -pr; j <= pr; j++) for (let i = -pr; i <= pr; i++) {
      const d = Math.hypot(i + 0.5, j + 0.5); if (d > pr) continue;
      const l = (-(i + 0.5) * 0.6 - (j + 0.5) * 0.5) / pr + 0.35 * Math.sqrt(1 - (d / pr) ** 2);
      put(pcx + i, pcy + j, cols[l > 0.72 ? 0 : l > 0.5 ? 1 : l > 0.22 ? 2 : l > -0.02 ? 3 : 4]);   // fasce nette, senza retino (a 1 px il retino sembrava rumore)
      if (ring && Math.abs((j + 0.5) / F + (i + 0.5) / F * 0.1 - 2) < 0.45 && l > 0) put(pcx + i, pcy + j, cols[2]);
    }
    if (ring) for (let i = -pr - 7 * F; i <= pr + 7 * F; i++) { const j = Math.round(i * -0.28);
      if (Math.hypot(i, j) > pr - 1 || j > 0) { put(pcx + i, pcy + j, "#ecdcbc"); put(pcx + i, pcy + j + 1, "#d9c3a0"); if (Math.abs(i) < pr + 5 * F) { put(pcx + i, pcy + j + 2, "#b09880"); put(pcx + i, pcy + j + 3, "#8f7a6a"); } } }
  };
  if (V !== "planet") {                           // nella Protezione planetaria c’è la Luna
    if (V === "std") planet(138, 72, 11, ["#f2cfa2", "#e9b98a", "#c98a62", "#8d5a4e", "#4a2c3e"], true);   // in Epica il posto è della nebulosa
    if (V === "std") planet(26, 150, 4, ["#eef0fa", "#d6dcf0", "#a3a9c8", "#6d6f98", "#3a3a66"], false);   // in Epica niente pianeti: sono dello sfondo classico (Marco)
  }
  // creste lontane all’orizzonte, due piani velati dalla foschia (più chiaro = più lontano), con la cresta di 1 px
  if (V === "epic") bgRuins(put, w, hz, F);
  else if (V === "planet") bgSpires(put, w, hz);
  else for (let i = 0; i < w; i++) {
    const u = i / F;
    const m1 = Math.round(F * (hz / F - 6 - 8 * Math.abs(Math.sin(u * 0.035 + 0.4)) - 4 * hash2(Math.floor(u / 3), 9)));
    const m2 = Math.round(F * (hz / F - 2 - 4 * Math.abs(Math.sin(u * 0.09 + 2)) - hash2(Math.floor(u / 2), 4) * 2));
    for (let j = m1; j < hz; j++) put(i, j, j === m1 ? "#8a6a9c" : j === m1 + 1 ? "#7a5a8c" : "#5d4479");
    for (let j = m2; j < hz; j++) put(i, j, j === m2 ? "#6a5a94" : j === m2 + 1 ? "#5a4a84" : "#3e3468");
  }
  // bagliore dell’orizzonte e piana vicina (sotto la cupola, fino alla piattaforma)
  for (let i = 0; i < w; i++) { put(i, hz - 1, "#8c5f80"); if (i % 2 === 0) put(i, hz - 2, "#6e4a72"); }
  const land = ["#3a3166", "#2e2858", "#25214a", "#1d1a3e"];
  for (let j = hz; j < h; j++) for (let i = 0; i < w; i++) put(i, j, land[Math.max(0, dith(i, j, (j - hz) / Math.max(1, GROUND_Y - hz), land.length))]);
  for (let j = hz; j < h; j++) for (let i = 0; i < w; i++) if (hash2(i, j) > 0.985) put(i, j, "#4a4280");
  B[V] = done(); return B[V];
}
// atmosfera: velo freddo in alto, calore in basso, angoli più scuri
function grade() {
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(40,30,110,0.22)"); g.addColorStop(0.45, "rgba(20,16,60,0)"); g.addColorStop(0.85, "rgba(255,150,80,0.05)"); g.addColorStop(1, "rgba(255,170,90,0.10)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.3, W / 2, H * 0.55, H * 0.75);
  g.addColorStop(0, "rgba(5,3,15,0)"); g.addColorStop(1, "rgba(5,3,15,0.55)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// pulviscolo: granelli che salgono piano e qualche grosso cerchio sfocato in primo piano (bokeh)
function motes() {
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 26; k++) {
    const x = (hash2(k, 5) * W + clock * (4 + 6 * hash2(k, 6))) % W, y = H - ((hash2(k, 7) * H + clock * (6 + 8 * hash2(k, 8))) % H);
    ctx.fillStyle = rgba(k % 3 ? "#ffd9a0" : "#9fe0ff", 0.25 + 0.25 * Math.sin(clock * 2 + k));
    ctx.fillRect(Math.round(x / FXP) * FXP, Math.round(y / FXP) * FXP, FXP, FXP);
  }
  for (let k = 0; k < 5; k++) {
    const x = (hash2(k, 11) * W + clock * 3) % (W + 80) - 40, y = 470 + hash2(k, 12) * 150, r = 14 + 16 * hash2(k, 13);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,200,140,0.05)"); g.addColorStop(0.8, "rgba(255,200,140,0.035)"); g.addColorStop(1, "rgba(255,200,140,0)");
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}
// roccia girata di rot, luce fissa in alto a sinistra: si vede ruotare il volume, non l’immagine
// lettere: k contorno · a-e metallo dal più scuro · 1-5 colore del tipo (rampa, 3 = base) · w bianco caldo · y luce gialla · v vuoto · o arancione · n elastico
function turretPal(c) { const P = ramp(c); return Object.assign({ k: OUTLINE, w: "#fffbea", y: "#ffd27a", v: "#0a0418", o: "#ff9a4a", n: "#c9b28a" }, METAL, { 1: P[1], 2: P[2], 3: P[3], 4: P[4], 5: P[5] }); }
// griglia doppia (1.50.0): ogni pixel diventa 2×2; contorno sottile da 1 px (resta solo il lato verso il fuori, le righe interne
// tengono il lato in alto e a sinistra) e rilievo lungo il contorno (luce in alto a sinistra, ombra in basso a destra) [Claude]
const FINE_UP = { a: "b", b: "c", c: "d", d: "e", 1: "2", 2: "3", 3: "4", 4: "5" }, FINE_DN = { b: "a", c: "b", d: "c", e: "d", 2: "1", 3: "2", 4: "3", 5: "4" };
const FINE = new Map();
function fineGrid(rows) {
  let out = FINE.get(rows); if (out) return out;
  const h = rows.length, w = Math.max(...rows.map((r) => r.length)), at = (i, j) => (i < 0 || j < 0 || j >= h || i >= w ? "." : rows[j][i] || ".");
  const o = Array.from({ length: h * 2 }, () => new Array(w * 2).fill("."));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const ch = at(i, j); if (ch === ".") continue;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => at(i + u, j + v) === ".");
    for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
      const sx = di ? 1 : -1, sy = dj ? 1 : -1, H = at(i + sx, j), V = at(i, j + sy), D = at(i + sx, j + sy);
      let c = ch;
      if (ch === "k") {
        if (edge) c = H === "." || V === "." || D === "." ? "k" : H !== "k" ? H : V !== "k" ? V : "k";
        else c = di && H !== "k" ? H : dj && V !== "k" ? V : "k";
      } else {                                    // rilievo solo lungo il contorno: lato in alto o a sinistra più chiaro, in basso o a destra più scuro
        const eH = H === "k" || H === ".", eV = V === "k" || V === ".";
        if (((!di && eH) || (!dj && eV)) && FINE_UP[ch]) c = FINE_UP[ch];
        else if (((di && eH) || (dj && eV)) && FINE_DN[ch]) c = FINE_DN[ch];
      }
      o[j * 2 + dj][i * 2 + di] = c;
    }
  }
  out = o.map((r) => r.join("")); FINE.set(rows, out); return out;
}
// sprite di una griglia raddoppiata (pixel da 1): si disegna con blit(..., grid 1) e con l’origine raddoppiata
function fineSprite(key, rows, pal) { return SPR.get(key + ":f") || gridSprite(key + ":f", fineGrid(rows), pal); }
function turretSprite(id, c) { return gridSprite("t2:" + id + ":" + c, fineGrid(TURRET_GRID[id]), turretPal(c)); }
// gruppo D (1.58.16) [Claude], solo disegno: la testa delle torrette mira al bersaglio (lo stesso del prossimo colpo, come l’Aeroblast) e rincula quando spara.
// Perno e rotazione massima da MOUNT (index.html), gli stessi da cui partono i colpi. P: riga dello sprite (pixel da 1, 0-32) dove la testa si stacca dalla base;
// hb: di quanto la testa sta sopra il perno; ball: raggio dello snodo a semisfera (Marco: Railgun, Sky Guard e Teslacoil “montate su una semisfera che ruota
// sulla base”, la Teslacoil come un cannone). La testa si ridisegna a pixel per ogni angolo (headSprite), non si ruota come immagine: niente deformazioni.
const TURRET_AIM = {
  sky: { P: 20, hb: 4, ball: 7, rec: 3, col: "#ffb070" },
  rail: { P: 24, hb: 4, ball: 7, rec: 4, col: "#bfe6ff" },
  tesla: { P: 26, hb: 3, ball: 6, rec: 2 },
  beam: { P: 21, hb: 0, rec: 1 },
  wheel: { P: 26, hb: 0, rec: 2 },
  vortex: { P: 24, hb: 0, rec: 1 },
  hive: { P: 32, hb: 0, rec: 0, hive: true },
};
const FLASH = { sky: true, rail: true };          // lampo alla bocca
const rotPt = (x, y) => { const dx = x - LXF.cx, dy = y - LXF.cy; return { x: LXF.cx + dx * LXF.ca - dy * LXF.sa + LXF.ox, y: LXF.cy + dx * LXF.sa + dy * LXF.ca + LXF.oy }; };
const AIM_STEP = 0.05;
function headSprite(id, c, fr) {                  // testa girata di fr × AIM_STEP: ogni pixel preso dalla griglia (vicino più prossimo), perno in (37, 41)
  const A = TURRET_AIM[id], a = fr * AIM_STEP, ca = Math.cos(a), sa = Math.sin(a), rows = fineGrid(TURRET_GRID[id]), pal = turretPal(c);
  return procSprite("head:" + id + ":" + c + ":" + fr, 72, 52, (i, j) => {
    const u = i - 36 + 0.5, v = j - 40 + 0.5, su = u * ca + v * sa, sv = -u * sa + v * ca;
    const col = Math.floor(su + 16), row = Math.floor(sv + A.P + A.hb);
    if (row < 0 || row >= A.P || col < 0 || col >= 32) return null;
    return pal[rows[row][col]] || null;
  }, false);
}
function mountBall(R) {                           // semisfera di metallo, luce in alto a sinistra, orlo scuro
  return procSprite("ball:" + R, R * 2 + 1, R + 2, (i, j) => {
    const u = i - R, v = j - R - 0.5; if (v > 1.5) return null; const d = Math.hypot(u, Math.min(v, 0)); if (d > R + 0.3) return null;
    if (v > 0) return METAL.a;                                                         // collare sulla base
    const nx = u / R, ny = Math.min(v, 0) / R, lam = -(nx * 0.6 + ny * 0.8);
    return lam > 0.75 ? METAL.e : lam > 0.4 ? METAL.d : lam > 0 ? METAL.c : lam > -0.35 ? METAL.b : METAL.a;
  });
}
function turretAimState(s, id, x, py) {          // mira e rinculo, aggiornati a ogni disegno (tempo del gioco)
  const A = TURRET_AIM[id], dt = s.__t == null ? 0 : clamp(clock - s.__t, 0, 0.1); s.__t = clock;
  const want = A.hive || state !== "play" ? 0 : mountAng(s, mountTarget(s)), has = !A.hive && state === "play" && !!mountTarget(s);
  s.__aim = s.__aim == null ? want : s.__aim + (want - s.__aim) * Math.min(1, dt * (has ? 8 : 2));
  if (s.__cd != null && s.cd > s.__cd + 0.2) { s.__rec = 1; s.__fl = (s.__fl || 0) + 1; }   // il tempo di ricarica è risalito: ha appena sparato
  s.__cd = s.cd; s.__rec = Math.max(0, (s.__rec || 0) - dt * (A.hive ? 1.6 : 3.5));
}
function turretAimDraw(id, x, g, c, s) {
  const A = TURRET_AIM[id], M = MOUNT[id], spr = turretSprite(id, c), P = A.P, X = Math.round(x), Y = Math.round(g), py = Y - M.py;
  turretAimState(s, id, X, py);
  const rec = s.__rec, a = ctx.globalAlpha;
  ctx.imageSmoothingEnabled = false;
  if (A.hive) { hiveOpen(spr, X, Y, c, rec, a); ctx.imageSmoothingEnabled = true; return; }
  ctx.drawImage(spr, 0, P, 32, 32 - P, X - 16, Y - 32 + P, 32, 32 - P);                       // base ferma
  ctx.imageSmoothingEnabled = true;
  const fr = Math.round(s.__aim / AIM_STEP), ang = fr * AIM_STEP, ca = Math.cos(ang), sa = Math.sin(ang), back = Math.round(rec * A.rec);
  blit(headSprite(id, c, fr), X - Math.round(sa * back), py + Math.round(ca * back), 37, 41, false, 1);   // testa girata e arretrata
  if (A.ball) { blit(mountBall(A.ball), X, py, A.ball + 1.5, A.ball + 1.5, false, 1);              // snodo a semisfera davanti all’attacco della testa
    pxDot(X + sa * A.ball * 0.55, py - 1 - ca * A.ball * 0.55, "#ffd27a", a, 1); ctx.globalAlpha = a; }   // spia che gira con lo snodo
  const v0 = back - A.hb;                                            // le parti animate e le luci seguono la testa
  LXF = { cx: X, cy: py, ca, sa, ox: -sa * v0, oy: ca * v0 };
  ctx.save(); ctx.translate(X, py); ctx.rotate(ang); ctx.translate(0, v0); ctx.translate(-X, -py);
  try {
    if (id === "sky") { light(x - 5, g - 27, 12, "#ffb070", 0.7 * a); light(x + 5, g - 27, 12, "#ffb070", 0.7 * a); }
    else if (id === "vortex") {
      for (let k = 0; k < 10; k++) { const t = (clock * 0.9 + k / 10) % 1, an = clock * 4 + k * 2.4 + t * 5, rr = 7 * (1 - t);
        ctx.fillStyle = k % 3 ? c : "#ffe0ff"; ctx.globalAlpha = a * (0.3 + 0.7 * t); ctx.fillRect(Math.round(x + Math.cos(an) * rr) - 1, Math.round(g - 19 + Math.sin(an) * rr * 0.9) - 1, 1, 1); }
      ctx.globalAlpha = a; light(x, g - 19, 26, c, 0.7 * a);
    } else hdTurretExtra(id, x, g, c, a, s);
  } finally { ctx.restore(); LXF = null; ctx.globalAlpha = a; }
  if (id === "sky") light(x, g - 5, 16, "#ffd27a", 0.45 * a);
  if (FLASH[id] && rec > 0.35) for (const m of M.m) {                // lampo alle bocche (le stesse da cui partono i colpi; il Sky Guard spara dai due tubi)
    const k = (rec - 0.35) / 0.65, fx = sa, fy = -ca;
    const mx = X + m[0] * ca - (m[1] + back) * sa, my = py + m[0] * sa + (m[1] + back) * ca;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const d = Math.abs(i) + Math.abs(j); if (d <= 3) pxDot(mx + i, my + j, d <= 1 ? "#ffffff" : d <= 2 ? "#fff6b0" : A.col, a * k); }   // vampa a rombo
    for (let i = 1; i <= 6; i++) pxDot(mx + fx * (3 + i * 2), my + fy * (3 + i * 2), i < 3 ? "#ffffff" : A.col, a * k * (1 - i / 7), 2);   // fiammata in avanti
    for (const d of [-1, 1]) for (let i = 1; i <= 3; i++) pxDot(mx - fy * d * (3 + i * 2) + fx * i, my + fx * d * (3 + i * 2) + fy * i, A.col, a * k * (1 - i / 4), 1);   // sbuffi ai lati
    ctx.globalAlpha = 1; light(mx + fx * 3, my + fy * 3, 36, A.col, 1.3 * k * a); light(mx, my, 12, "#ffffff", 0.9 * k * a);
  }
  ctx.globalAlpha = a;
}
function hiveOpen(spr, X, Y, c, rec, a) {         // Hive: quando lancia i droni si apre in tre sezioni, due ai lati e il tetto dietro; dentro la luce del nido
  const o = rec > 0.7 ? (1 - rec) / 0.3 : rec / 0.7, k = Math.min(1, o) ;       // si apre in fretta e si richiude piano
  if (k > 0.02) { ctx.globalAlpha = a * k; ctx.fillStyle = "#1a0d2a"; ctx.fillRect(X - 9, Y - 22, 18, 20); for (let i = 0; i < 6; i++) pxDot(X - 6 + (i % 3) * 6, Y - 18 + Math.floor(i / 3) * 7, i % 2 ? c : "#ffe0ff", a * k * (0.5 + 0.5 * Math.sin(clock * 20 + i))); ctx.globalAlpha = 1; light(X, Y - 12, 26, c, 0.9 * k * a); ctx.globalAlpha = a; }
  ctx.drawImage(spr, 0, 28, 32, 4, X - 16, Y - 4, 32, 4);                                       // zoccolo
  const side = (sx, sw, dir) => { ctx.save(); ctx.translate(X + dir * 14, Y - 4); ctx.rotate(dir * 0.55 * k); ctx.translate(dir * 2 * k, 0);
    ctx.drawImage(spr, sx, 14, sw, 14, X + (sx - 16) - (X + dir * 14), -14, sw, 14); ctx.restore(); };
  side(0, 16, -1); side(16, 16, 1);
  ctx.drawImage(spr, 0, 0, 32, 14, X - 16, Y - 32 - 5 * k, 32, 14);                             // tetto che si alza
  ctx.globalAlpha = a; for (let k2 = 0; k2 < 3; k2++) { const an = clock * (2 + k2 * 0.4) + k2 * 2.1; pxDot(X + Math.cos(an) * (12 + k2 * 2), Y - 16 + Math.sin(an) * 6, k2 % 2 ? c : "#ffe0ff", a); }
  ctx.globalAlpha = a; light(X, Y - 8, 14, c, 0.5 * a);
}
function hdTurret(id, x, g, c, s) {
  groundShadow(x + 3, g - 1, 15, 0.45);
  if (s && TURRET_AIM[id] && typeof turretAimDraw === "function") { turretAimDraw(id, x, g, c, s); return; }   // 1.58.16: in battaglia la testa mira
  blit(turretSprite(id, c), x, g, 16, 32, false, 1);
  const a = ctx.globalAlpha;
  if (id === "sky") { light(x - 5, g - 27, 12, "#ffb070", 0.7 * a); light(x + 5, g - 27, 12, "#ffb070", 0.7 * a); light(x, g - 5, 16, "#ffd27a", 0.45 * a); }
  else if (id === "laser") { const f = 0.85 + 0.15 * Math.sin(clock * 5); light(x, g - 26, 34, c, 0.9 * f * a); light(x, g - 27, 9, "#ffffff", 0.6 * a); }
  else if (id === "vortex") {                    // nucleo che gira: pixel che spiraleggiano verso il centro
    for (let k = 0; k < 10; k++) {
      const t = (clock * 0.9 + k / 10) % 1, ang = clock * 4 + k * 2.4 + t * 5, rr = 7 * (1 - t);
      ctx.fillStyle = k % 3 ? c : "#ffe0ff"; ctx.globalAlpha = a * (0.3 + 0.7 * t);
      ctx.fillRect(Math.round((x + Math.cos(ang) * rr) / FXP) * FXP - 1, Math.round((g - 19 + Math.sin(ang) * rr * 0.9) / FXP) * FXP - 1, FXP, FXP);
    }
    ctx.globalAlpha = a; light(x, g - 19, 26, c, 0.7 * a);
  } else hdTurretExtra(id, x, g, c, a, s);
}
// HD-2D: colpo del guardiano nel tipo della conversione (1.51.0), a pixel da 1; stesse forme della classica (typedBullet in draw.js) [Claude] [da rivedere]
function hdTypedBullet(o, kind, c, s, a, lit) {
  const t = typeof clock === "number" ? clock : 0, seed = (o.x * 0.37 + o.y * 0.11) | 0, ux = o.vx, uy = o.vy;
  const dot = (u, v, col, al) => pxDot(o.x + ux * u * s - uy * v * s, o.y + uy * u * s + ux * v * s, col, a * (al == null ? 1 : al));
  if (kind === "fire") {                         // goccia di fiamma: cuore chiaro, bordo del tipo, braci dietro
    const f = 1 + 0.15 * Math.sin(t * 40 + seed);
    for (let u = -9; u <= 3; u++) {
      const w = u > 0 ? (3 - u) * 0.75 : 2.3 * f * (1 + u / 10); 
      for (let v = -3; v <= 3; v++) if (Math.abs(v) <= w) dot(u, v, Math.abs(v) <= w * 0.4 && u > -4 ? "#fff0b0" : Math.abs(v) <= w * 0.7 && u > -6 ? "#ffd27a" : c);
    }
    for (let i = 0; i < 2; i++) dot(-11 - i * 4 - ((t * 30 + i * 3) % 4), Math.round(Math.sin(t * 25 + i * 2 + seed) * 1.6), i ? c : "#ffd27a", 0.7 - i * 0.25);
    if (lit) light(o.x, o.y, 14, "#ff9a4a", 0.6 * a);
  } else if (kind === "electric") {              // saetta che cambia forma
    const ph = Math.floor(t * 20 + seed), P = [[3, 0]];
    for (let i = 1; i <= 4; i++) P.push([3 - i * 3.2, (i % 2 ? 1 : -1) * (1.2 + ((ph + i) % 3) * 0.8)]);
    const at = (u, v) => [o.x + ux * u * s - uy * v * s, o.y + uy * u * s + ux * v * s];
    for (let i = 1; i < P.length; i++) {
      const [x1, y1] = at(...P[i - 1]), [x2, y2] = at(...P[i]);
      pxLine(x1 - uy, y1 + ux, x2 - uy, y2 + ux, c, 0.45 * a); pxLine(x1, y1, x2, y2, "#fffbe0", a);
    }
    if (lit) light(o.x, o.y, 14, c, 0.6 * a);
  } else if (kind === "energy") {                // pallino di plasma con la scia
    for (let u = -13; u <= -3; u++) { const q = (u + 13) / 10; dot(u, 0, c, 0.15 + 0.6 * q); if (u > -7) { dot(u, -1, c, 0.35 * q); dot(u, 1, c, 0.35 * q); } }
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const d = Math.hypot(i, j); if (d > 3.7) continue;
      dot(i, j, d <= 1.3 ? "#f4ffff" : c, d <= 2.7 ? 1 : 0.3);
    }
    if (lit) light(o.x, o.y, 16, c, 0.65 * a);
  } else {                                       // force: sferetta scura col bordo del tipo e un anello che gira
    for (let u = -10; u <= -4; u++) dot(u, 0, c, 0.5 * (u + 11) / 7);
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const d = Math.hypot(i, j); if (d <= 2.9) dot(i, j, d <= 2 ? "#2a1450" : c); }
    const r = t * 9 + seed;
    for (let i = 0; i < 18; i++) { const q = i / 18 * 6.2832, eu = Math.cos(q) * 4.6, ev = Math.sin(q) * 2.2;   // anello intero, la metà dietro più tenue
      dot(eu * Math.cos(r) - ev * Math.sin(r), eu * Math.sin(r) + ev * Math.cos(r), "#ffd6ff", Math.sin(q) > 0 ? 0.95 : 0.35); }
    if (lit) light(o.x, o.y, 14, c, 0.6 * a);
  }
  ctx.globalAlpha = 1;
}
// HD-2D: quadratino allineato alla griglia dei pixel
function pxDot(x, y, col, a, g) { g = g || FXP; if (a != null) ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(Math.round(x / g) * g, Math.round(y / g) * g, g, g); }   // g: lato (di base la griglia degli effetti)
// sfera di energia a pixel (raggio R in pixel dello sprite) che crepita: bordo che cambia 15 volte al secondo, qualche scintilla fuori
function pixelOrb(x, y, R, col, t) {   // R in pixel da PX, come prima; disegnata sulla griglia degli effetti
  R = Math.round(R * PX / FXP);
  const t0 = Math.floor(t * 15), a = ctx.globalAlpha, bx = Math.round(x / FXP) * FXP, by = Math.round(y / FXP) * FXP;
  for (let j = -R - 1; j <= R + 1; j++) for (let i = -R - 1; i <= R + 1; i++) {
    const d = Math.hypot(i, j); if (d > R + 0.4) continue;
    if (d > R - 0.6 && hash2(i + t0, j - t0) > 0.6) continue;
    ctx.fillStyle = d < R * 0.4 ? "#ffffff" : d < R * 0.75 ? "#fff6b0" : col; ctx.fillRect(bx + i * FXP, by + j * FXP, FXP, FXP);
  }
  for (let k = 0; k < 3; k++) { const an = hash2(k, t0) * 6.2832, d = (R + 1.5 + hash2(k + 5, t0)) * FXP; pxDot(x + Math.cos(an) * d, y + Math.sin(an) * d, "#fff6b0", a * 0.8); }
  ctx.globalAlpha = a;
}
// canna dell’Aeroblast in N direzioni, ridisegnata a pixel per ognuna (non ruotata come immagine): culatta, canna, freno di bocca nel colore del tipo;
// la luce resta fissa in alto a sinistra mentre la canna gira
function aeroBarrel(c, fr, N) {
  const a = fr / N * 6.2832, ca = Math.cos(a), sa = Math.sin(a), P = ramp(c), M = [METAL.a, METAL.b, METAL.c, METAL.d, METAL.e];
  return procSprite("aeroBarrel2:" + c + ":" + fr + ":" + N, 70, 70, (i, j) => {   // dalla 1.50.0 a risoluzione doppia (pixel da 1)
    const dx = (i - 34.5) / 2, dy = (j - 34.5) / 2, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
    const hw = u < -3.5 || u > 14.2 ? 0 : u < 1.5 ? 3.4 : u < 11 ? 2.4 : 3.1;
    if (Math.abs(v) > hw) return null;
    if (u > 13.3 && Math.abs(v) < 1.3) return "#0a0418";                         // bocca
    const nx = -sa * v / hw, ny = ca * v / hw, lam = -(nx * 0.6 + ny * 0.8) * 0.75 + 0.15 + (u < 1.2 ? -0.15 : 0);
    const k = lam > 0.55 ? 4 : lam > 0.2 ? 3 : lam > -0.15 ? 2 : lam > -0.5 ? 1 : 0;
    if (u > 11 && u < 12.4) return P[Math.min(5, k + 1)];                          // fascia del freno di bocca
    if (u > 5 && u < 5.8) return M[Math.max(0, k - 1)];                            // anello a metà canna
    return M[k];
  });
}
// parti animate delle torrette della fase 2 (droni, sfere, fiamme, api, cariche) e le loro luci
function hdTurretExtra(id, x, g, c, a, s) {
  if (id === "disr") {
    for (const s of [-1, 1]) {
      const dy = Math.sin(clock * 2.6 + s) * 1.6;
      blit(gridSprite("disrDrone2:" + c, fineGrid(DISR_DRONE), turretPal(c)), x + s * 8, g - 21 + dy, 7, 7, false, 1);
      light(x + s * 8, g - 21 + dy, 14, c, 0.6 * a);
    }
    light(x, g - 15, 10, c, 0.5 * a);
  } else if (id === "aero") {                  // canna che ruota verso il bersaglio e rincula quando spara
    let ang = -Math.PI / 2 + 0.6 * Math.sin(clock * 0.9), rec = 0;   // nelle tessere del catalogo (senza torretta) la canna oscilla
    if (s) {
      const dt = s.__t == null ? 0 : clamp(clock - s.__t, 0, 0.1); s.__t = clock;
      const t = pickTargets({ x: s.x, y: s.y - 8 }, rangeOf(s), 1)[0];   // lo stesso nemico che il prossimo colpo prende di mira
      const want = t ? clamp(Math.atan2(t.y - (g - 12), t.x - x), -Math.PI + 0.35, -0.35) : s.__aim == null ? -Math.PI / 2 : s.__aim;
      s.__aim = s.__aim == null ? want : s.__aim + (want - s.__aim) * Math.min(1, dt * 8);
      if (s.__cd != null && s.cd > s.__cd + 0.2) s.__rec = 1;            // il tempo di ricarica è risalito: ha appena sparato
      s.__cd = s.cd; s.__rec = Math.max(0, (s.__rec || 0) - dt * 5);
      ang = s.__aim; rec = s.__rec;
    }
    const N = 48, fr = ((Math.round(ang / 6.2832 * N) % N) + N) % N, back = rec * 3;
    blit(aeroBarrel(c, fr, N), x - Math.cos(ang) * back, g - 12 - Math.sin(ang) * back, 35.5, 35.5, false, 1);
    blit(procSprite("aeroCap2", 10, 10, (i, j) => { const u = (i - 4.5) / 2, v = (j - 4.5) / 2, d = Math.hypot(u, v); return d > 2.4 ? null : u + v < -1 ? METAL.e : u + v < 1 ? METAL.d : METAL.b; }), x, g - 12, 6, 6, false, 1);
    if (rec > 0.3) { const mx = x + Math.cos(ang) * 30, my = g - 12 + Math.sin(ang) * 30; pixelOrb(mx, my, 2, "#fff6b0", clock); light(mx, my, 26, "#ffd27a", rec); }
    light(x - 9, g - 5, 8, "#ffd27a", 0.6 * a); light(x + 9, g - 5, 8, "#ffd27a", 0.6 * a);
  }
  else if (id === "thunder") { pixelOrb(x, g - 25, 3, c, clock); light(x, g - 25, 30 + 4 * Math.sin(clock * 23), c, 0.85 * a); }
  else if (id === "beam") { const f = 0.7 + 0.3 * Math.sin(clock * 6); pxDot(x - 1, g - 27, "#ffffff", a); ctx.globalAlpha = a; light(x - 1, g - 26, 22 * f, c, 0.9 * a); }
  else if (id === "wheel") {
    pixelOrb(x, g - 15, 2, "#ff8a3d", clock);
    const F = fireGL();                          // 1.57.3 [Claude]: la fiamma sempre accesa sulla forcella in shader (una lingua sola); senza WebGL a pixel
    if (F) { const q = LXF ? rotPt(x, g - 15) : { x, y: g - 15 }; F.add(q.x, q.y, 4.5, a * (3.4 + 0.6 * Math.sin(clock * 9)), LXF ? LXF.sa : 0, LXF ? -LXF.ca : -1); }
    else pixelFlame(x, g - 17, 8 + 3 * Math.sin(clock * 9), 3, a, 7);
    light(x, g - 17, 26, "#ff8a3d", 0.8 * a);
  } else if (id === "hive") {
    for (let k = 0; k < 3; k++) {                // api che girano attorno all’alveare
      const an = clock * (2 + k * 0.4) + k * 2.1, bx = x + Math.cos(an) * (12 + k * 2), by = g - 16 + Math.sin(an) * 6;
      pxDot(bx, by, k % 2 ? c : "#ffe0ff", a);
    }
    ctx.globalAlpha = a; light(x, g - 8, 14, c, 0.5 * a);
  } else if (id === "rail") {                    // carica che sale tra le rotaie
    const t0 = Math.floor(clock * 18);
    for (let k = 0; k < 6; k++) { const yy = g - 8 - ((clock * 40 + k * 4) % 22); if (hash2(k, t0) > 0.25) pxDot(x + (hash2(k + 9, t0) > 0.5 ? 0 : -FXP), yy, k % 2 ? "#ffffff" : c, a); }
    ctx.globalAlpha = a; light(x, g - 20, 20, "#bfe6ff", 0.55 * a);
  } else if (id === "tesla") {
    const t0 = Math.floor(clock * 12);
    for (let k = 0; k < 2; k++) { const an = hash2(k, t0) * 6.2832; pxDot(x + Math.cos(an) * 7, g - 27 + Math.sin(an) * 5, "#fff6b0", a); }
    ctx.globalAlpha = a; light(x, g - 27, 20, "#ffe14d", 0.8 * a); light(x, g - 14, 14, c, 0.35 * a);
  }
}
// HD-2D: barra a pixel (contorno scuro, fondo, riempimento con la riga chiara in alto, tacche ogni 10%)
// dalla 1.52.0 a pixel da 1: contorno di 2 px come prima, una riga chiara e una scura di 1 px, l’orlo del riempimento più chiaro [Claude]
function pxBar(x, y, w, h, k, col, notch) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.max(4, Math.round(h));
  const fw = Math.round(w * clamp(k, 0, 1));
  ctx.fillStyle = OUTLINE; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = "#231c46"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#171334"; ctx.fillRect(x, y, w, 1);   // fondo con l’ombra in alto
  ctx.fillStyle = mix(col, "#171338", 0.3); ctx.fillRect(x, y, fw, h);
  ctx.fillStyle = col; ctx.fillRect(x, y, fw, h - 2);
  ctx.fillStyle = mix(col, "#fffbea", 0.45); ctx.fillRect(x, y + 1, fw, 1);
  ctx.fillStyle = mix(col, "#ffffff", 0.7); ctx.fillRect(x, y, fw, 1);
  if (fw > 1 && fw < w) { ctx.fillStyle = mix(col, "#ffffff", 0.55); ctx.fillRect(x + fw - 1, y, 1, h - 1); }
  if (notch) { ctx.fillStyle = "rgba(10,7,22,0.5)"; for (let i = 1; i < 10; i++) ctx.fillRect(x + Math.round(w * i / 10), y, 1, h); }
}
// HD-2D: fascio di luce, alone largo additivo, nucleo bianco, scintille a pixel lungo il raggio, luce all’impatto
function beamHeat(g, w, k) {                    // calore lungo un raggio (1.58.9): mezza larghezza ≈ due volte il raggio, almeno 6 px
  if (typeof bloomSeg === "function") bloomSeg(g.x1, g.y1, g.x2, g.y2, Math.max(6, w * 2), k);
}
function hdBeam(x1, y1, x2, y2, color, w, a) {
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.strokeStyle = color;
  for (const [lw, al] of [[w * 5, 0.07], [w * 2.6, 0.16], [w * 1.3, 0.5]]) { ctx.globalAlpha = al * a; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  ctx.restore();
  ctx.globalAlpha = a; ctx.strokeStyle = "#f4ffff"; ctx.lineWidth = Math.max(1, w * 0.45); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  const len = Math.hypot(x2 - x1, y2 - y1), n = Math.floor(len / 14), t0 = Math.floor(clock * 20);
  for (let i = 0; i < n; i++) {
    if (hash2(i, t0) < 0.55) continue;
    const q = (i + hash2(i, t0 + 1)) / Math.max(1, n), off = (hash2(i, t0 + 2) - 0.5) * w * 3;
    const px = x1 + (x2 - x1) * q - (y2 - y1) / (len || 1) * off, py = y1 + (y2 - y1) * q + (x2 - x1) / (len || 1) * off;
    ctx.fillStyle = hash2(i, t0 + 3) > 0.5 ? "#ffffff" : color; ctx.fillRect(Math.round(px / FXP) * FXP, Math.round(py / FXP) * FXP, FXP, FXP);
  }
  ctx.globalAlpha = 1;
  light(x2, y2, w * 7, color, 0.7 * a); light(x1, y1, w * 5, color, 0.5 * a);
}
// HD-2D: lingua di fuoco a pixel (base in x, y; alta h; larga 2w), forma che cambia 12 volte al secondo
function pixelFlame(x, y, h, w, a, seed) {
  const n = Math.max(2, Math.round(h / FXP)), t0 = Math.floor(clock * 12), bx = Math.round(x / FXP) * FXP, by = Math.round(y / FXP) * FXP;
  for (let k = 0; k < n; k++) {
    const q = k / n, wd = Math.max(0, Math.round(w / FXP * (1 - q) ** 0.8)), sway = Math.round(Math.sin(clock * 7 + seed + q * 3) * q * 1.5);
    for (let i = -wd; i <= wd; i++) {
      const h2 = hash2(i + seed * 13 + t0, k + t0); if (q > 0.55 && h2 > 0.75) continue;
      const z = q * 0.8 + Math.abs(i) / (wd + 1) * 0.45;
      ctx.fillStyle = z < 0.28 ? "#fff6d0" : z < 0.5 ? "#ffd166" : z < 0.75 ? "#ff8a3d" : "#d8443a";
      ctx.globalAlpha = a * (q > 0.8 ? 0.6 : 1);
      ctx.fillRect(bx + (i + sway) * FXP, by - k * FXP, FXP, FXP);
    }
  }
  ctx.globalAlpha = 1;
}
// fulmine globulare: alone tremolante, nucleo chiaro e piccoli archi che si staccano dalla superficie (niente Math.random: solo funzione del tempo)
// HD-2D: linea e cerchio fatti di quadratini sulla griglia dei pixel
function pxLine(x1, y1, x2, y2, col, a) {
  const n = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) / FXP));
  if (a != null) ctx.globalAlpha = a; ctx.fillStyle = col;
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round((x1 + (x2 - x1) * i / n) / FXP) * FXP, Math.round((y1 + (y2 - y1) * i / n) / FXP) * FXP, FXP, FXP);
}
function pxEllipse(x, y, rx, ry, col, a, a0, a1, gap) {
  const n = Math.max(8, Math.round((a1 == null ? 6.2832 : a1 - a0) * Math.max(rx, ry) / FXP)), s0 = a0 || 0, span = a1 == null ? 6.2832 : a1 - a0;
  if (a != null) ctx.globalAlpha = a; ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { if (gap && i % gap === 0) continue; const t = s0 + span * i / n; ctx.fillRect(Math.round((x + Math.cos(t) * rx) / FXP) * FXP, Math.round((y + Math.sin(t) * ry) / FXP) * FXP, FXP, FXP); }
}
// alone additivo lungo una spezzata (fulmini, raggi del Beam)
function glowPath(pts, color, w, a) {
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = color;
  for (const [lw, al] of [[w * 4, 0.08], [w * 2, 0.2]]) { ctx.globalAlpha = al * a; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }
  ctx.restore();
}

/* ---------- funzioni di draw.js sostituite ---------- */
// HD-2D: dischi a pixel (cerchio pieno disegnato una volta per raggio e colore) sulla griglia degli effetti, sotto 1 px un quadratino
disc = function disc(x, y, r, color, a) {
  ctx.globalAlpha = a == null ? 1 : a;
  if (r < FXP) { ctx.fillStyle = color; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  else { const n = Math.max(1, Math.round(r / FXP)); blit(procSprite("disc:" + n + ":" + color, n * 2 + 1, n * 2 + 1, (i, j) => (Math.hypot(i - n, j - n) <= n + 0.35 ? color : null), false), x, y, n + 1.5, n + 1.5, false, FXP); }
  ctx.globalAlpha = 1;
};
// HD-2D: rettangoli con gli angoli a gradini (due scalini) invece che arrotondati; sotto i 3 px di raggio, angoli vivi
rr = function rr(x, y, w, h, r) {
  ctx.beginPath();
  if (r < 3 || w < 12 || h < 12) { ctx.rect(x, y, w, h); return; }
  const c = r >= 6 ? 3 : 2;
  ctx.moveTo(x + 2 * c, y); ctx.lineTo(x + w - 2 * c, y); ctx.lineTo(x + w - 2 * c, y + c); ctx.lineTo(x + w - c, y + c); ctx.lineTo(x + w - c, y + 2 * c); ctx.lineTo(x + w, y + 2 * c);
  ctx.lineTo(x + w, y + h - 2 * c); ctx.lineTo(x + w - c, y + h - 2 * c); ctx.lineTo(x + w - c, y + h - c); ctx.lineTo(x + w - 2 * c, y + h - c); ctx.lineTo(x + w - 2 * c, y + h);
  ctx.lineTo(x + 2 * c, y + h); ctx.lineTo(x + 2 * c, y + h - c); ctx.lineTo(x + c, y + h - c); ctx.lineTo(x + c, y + h - 2 * c); ctx.lineTo(x, y + h - 2 * c);
  ctx.lineTo(x, y + 2 * c); ctx.lineTo(x + c, y + 2 * c); ctx.lineTo(x + c, y + c); ctx.lineTo(x + 2 * c, y + c); ctx.closePath();
};
// HD-2D: stesso carattere del gioco (leggibile a 360 px), con un’ombra scura di 1 px; i titoli (da 20 px) hanno anche il contorno
txt = function txt(s, x, y, size, color, align, weight) {
  ctx.font = (weight || "600") + " " + size + "px system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
  ctx.textAlign = align || "left"; ctx.textBaseline = "middle";
  const a = ctx.globalAlpha;
  keepText(s, x, y, size, size >= 20 ? 2 : 0);   // 1.59.0: le scritte in battaglia non si deformano (zone protette, draw.js)
  if (size >= 20) { ctx.lineJoin = "round"; ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.strokeText(s, x, y + 1); }
  if (size >= 24 && color && color[0] === "#") {   // titoli grandi: alone del loro colore
    const w = ctx.measureText(s).width, cx = ctx.textAlign === "center" ? x : ctx.textAlign === "right" ? x - w / 2 : x + w / 2;
    light(cx, y, w * 0.7, color, 0.3 * a);
  }
  ctx.globalAlpha = a * 0.75; ctx.fillStyle = OUTLINE; ctx.fillText(s, x, y + 1); ctx.globalAlpha = a;
  ctx.fillStyle = color || "#e8eefc"; ctx.fillText(s, x, y);
};
button = function button(x, y, w, h, label, onTap, opts) {
  opts = opts || {};
  if (typeof bloomKeepRect === "function") bloomKeepRect(x - 1, y - 1, w + 2, h + 2);   // 1.59.0: pulsanti dell’HUD (in battaglia) fuori dalle distorsioni
  buttons.push({ x, y, w, h, onTap, release: !!opts.release });   // release: si attiva al rilascio sullo stesso pulsante (carte)
  // HD-2D: pannello con il contorno scuro, bordo colorato, smusso chiaro in alto e ombra in basso; dalla 1.53.0 righe di 1 px (bordo di 1 px
  // del colore e uno più scuro dentro, due righe di luce e due d’ombra) [Claude]
  const sc = opts.stroke && opts.stroke[0] === "#" && opts.stroke.length === 7 ? opts.stroke : "#3a3a78";
  rr(x - 1, y - 1, w + 2, h + 2, 8); ctx.fillStyle = OUTLINE; ctx.fill();
  rr(x, y, w, h, 8); ctx.fillStyle = opts.fill || "rgba(24,20,56,0.95)"; ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fillRect(x + 6, y + 2, w - 12, 1); ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.fillRect(x + 6, y + 3, w - 12, 1);
  ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(x + 6, y + h - 4, w - 12, 1); ctx.fillStyle = "rgba(0,0,0,0.32)"; ctx.fillRect(x + 6, y + h - 3, w - 12, 1);
  rr(x + 0.5, y + 0.5, w - 1, h - 1, 8); ctx.lineWidth = 1; ctx.strokeStyle = opts.stroke || "#3a3a78"; ctx.stroke();
  rr(x + 1.5, y + 1.5, w - 3, h - 3, 7); ctx.strokeStyle = mix(sc, "#0a0716", 0.45); ctx.stroke();
  if (label) txt(label, x + w / 2, y + h / 2 + 1, opts.size || 13, opts.color || "#e8eefc", "center");
};
dim = function dim(a) { ctx.fillStyle = "rgba(10,7,28," + a + ")"; ctx.fillRect(0, 0, W, H); }   // HD-2D: velo viola notte;
drawGround = function drawGround() {                          // HD-2D: piattaforma di lastre metalliche con rivetti e lampade
  if (!HD.ground) {
    // 1.53.0: a pixel da 1; lastre di 40×16 con lo smusso chiaro in alto a sinistra e la fuga scura in basso a destra, rivetti 2×2 [Claude]
    const w = W, h = GROUND_H, { put, done } = pixCanvas(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const pi = i % 40, pj = j % 16;
      let col = j === 0 ? "#8a9cc8" : j <= 2 ? "#6c7fb0" : j <= 3 ? "#3d4b78" : pj === 15 || pi === 39 ? "#121733" : pj === 14 || pi === 38 ? "#1c2343"
        : pi === 0 || pj === 0 ? "#44517f" : pi === 1 || pj === 1 ? "#343f6a" : hash2(i, j) > 0.95 ? "#2c365c" : "#262f52";
      if (j > 3 && (pi === 4 || pi === 5 || pi === 34 || pi === 35) && (pj === 4 || pj === 5)) col = pi % 2 === 0 && pj === 4 ? "#b4c2e6" : pi % 2 === 1 && pj === 5 ? "#55628e" : "#7d8cb8";
      put(i, j, col);
    }
    HD.ground = done();
  }
  blit(HD.ground, 0, GROUND_Y, 0, 0, false, 1);
  for (let i = 0; i < 4; i++) {
    if (slots[i] || !MENU_STATES.includes(state)) continue;       // in battaglia dalla 1.58.16 al posto del riquadro c’è la botola (hatch)
    ctx.fillStyle = "rgba(10,7,22,0.5)"; ctx.fillRect(SLOT_X[i] - 10, GROUND_Y - 4, 20, 4);
    ctx.setLineDash([2, 2]); ctx.lineWidth = 1; ctx.strokeStyle = "#5a6aa0"; ctx.strokeRect(SLOT_X[i] - 10, GROUND_Y - 8, 20, 8); ctx.setLineDash([]);
  }
  for (const x of [8, W - 8]) light(x, GROUND_Y + 4, 26, "#ffb070", 0.5);
};
drawDomeFill = function drawDomeFill() {
  const frac = clamp(domeHp / domeMax, 0, 1);
  const g = ctx.createRadialGradient(DOME.cx, DOME.cy, 20, DOME.cx, DOME.cy, DOME.ry);
  g.addColorStop(0, "rgba(63,224,255,0.02)");
  g.addColorStop(1, "rgba(63,224,255," + (0.05 + 0.13 * frac + domeFlash * 0.5) + ")");
  ctx.beginPath(); ctx.ellipse(DOME.cx, DOME.cy, DOME.rx, DOME.ry, 0, Math.PI, Math.PI * 2); ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
  // HD-2D: celle esagonali appena accennate che si accendono a turno, come una rete di energia
  const t0 = Math.floor(clock * 3), col = frac > 0.35 ? "#7fe8ff" : "#ff8080";
  for (let k = 0; k < 40; k++) {
    const an = Math.PI + hash2(k, 51) * Math.PI, d = 0.35 + 0.6 * hash2(k, 52), on = hash2(k, t0) > 0.82;
    if (!on) continue;
    const hx = DOME.cx + Math.cos(an) * DOME.rx * d, hy = DOME.cy + Math.sin(an) * DOME.ry * d;
    pxEllipse(hx, hy, 4, 3.5, col, 0.07 + 0.08 * frac, 0, null);
  }
  ctx.globalAlpha = 1;
};
drawDomeEdge = function drawDomeEdge() {                         // HD-2D: bordo a pixel doppio, un lampo che lo percorre, luci lungo il bordo
  const frac = clamp(domeHp / domeMax, 0, 1), col = frac > 0.35 ? "#7fe8ff" : "#ff6e6e";
  pxEllipse(DOME.cx, DOME.cy, DOME.rx, DOME.ry, col, Math.min(1, 0.45 + 0.4 * frac + domeFlash), Math.PI, Math.PI * 2);
  pxEllipse(DOME.cx, DOME.cy, DOME.rx - 2, DOME.ry - 2, col, Math.min(1, 0.15 + 0.15 * frac + domeFlash), Math.PI, Math.PI * 2, 2);
  const sweep = Math.PI + ((clock * 0.18) % 1) * Math.PI;
  pxEllipse(DOME.cx, DOME.cy, DOME.rx, DOME.ry, "#ffffff", 0.9, sweep, sweep + 0.12);
  ctx.globalAlpha = 1;
  light(DOME.cx + Math.cos(sweep) * DOME.rx, DOME.cy + Math.sin(sweep) * DOME.ry, 22, col, 0.6);
  for (let i = 1; i < 6; i++) { const t = Math.PI + i * Math.PI / 6; light(DOME.cx + Math.cos(t) * DOME.rx, DOME.cy + Math.sin(t) * DOME.ry, 16 + domeFlash * 40, col, 0.25 + domeFlash); }
  if (AB.gasT > 0) FX.domeGas(AB.gasH, AB.gasT);
  // abilità attive: bordo colorato (riflettente argento, ustionante arancione, potenziante oro, rigenerazione verde)
  const tint = AB.reflectT > 0 ? "#e8eefc" : AB.burnT > 0 ? "#ff8a3d" : AB.powerT > 0 ? "#ffd166" : AB.regenT > 0 ? "#3fe0a0" : null;
  if (tint) FX.domeAura(tint);
};
// guardiano: soldato futuristico visto di spalle (guarda i nemici), elmetto integrale e tuta spaziale; braccio destro alzato e teso
// che finisce in un cannone cibernetico (la bocca è GUN, da lì partono i colpi), il sinistro piegato che lo afferra. mirror: clone specchiato
guardianShape = function guardianShape(x, mirror) {               // HD-2D, dalla 1.55.0 di fronte o di profilo, a pixel da 1 (guardBodySprite, guardCannonSprite)
  const f = frenzyOn(player), a = ctx.globalAlpha, d = mirror ? -1 : 1, P = guardFrontPal(f);
  const po = mirror ? GANIM.pose || guardPose(W - x) : (GANIM.pose = guardPose(x));
  if (!mirror) groundShadow(x, GROUND_Y - 1, 12, 0.45 * a);
  const aim = armAim(player), q = Math.round((aim + Math.PI / 2) / GUARD_STEP);   // cannone verso la mira (1.43.3), a passi di 6°
  const flip = po.side ? (mirror ? po.dir > 0 : po.dir < 0) : mirror;   // di profilo guarda dove va (il clone va dall’altra parte)
  blit(guardBodySprite(f, po), x, GROUND_Y, GF.ox + 1, GF.oy + 1, flip, 1);
  const side = po.side ? po.dir : 0, J = armJoints(aim, side), lean = po.side ? (flip ? -1 : 1) * Math.round(po.lean * 0.85) : 0;
  const by = po.side ? 0 : po.b, sx = x + d * J.sx + lean, sy = GROUND_Y + ARM.sy + by;   // spalla (di profilo al centro; il busto sale e scende col passo)
  const leg = po.side ? -Math.max(...po.legs.map(([th, fl]) => Math.cos(th) * 7.5 + Math.cos(th - fl) * 6.5 + 4.5)) + 17 : 0;
  blit(guardCannonSprite(f, q, po.r, side), sx, sy + Math.round(leg), 33, 33, mirror, 1);
  if (po.mode === 2 && !mirror) {                // corsa: sbuffi di polvere dietro i piedi
    const t0 = (GANIM.ph * 8) % 1;
    for (let k = 0; k < 3; k++) pxDot(x - po.dir * (7 + k * 3 + t0 * 4), GROUND_Y - 1 - k % 2 - t0 * 2, "#8c94b0", (1 - t0) * 0.6 * a);
    ctx.globalAlpha = a;
  }
  const m = muzzle({ x: 0, aim, movedT: po.side ? 1 : 0, face: po.dir }), mx = x + d * m.x + lean, my = m.y + by + Math.round(leg);   // luce sulla bocca (più forte nel rinculo)
  light(mx, my + 1, 13 + 3 * Math.sin(clock * 9) + po.r * 5, P.acc, (0.7 + po.r * 0.15) * a);
  if (po.r === 2) { ctx.globalAlpha = a; pxDot(mx + Math.cos(aim) * 2 * d, my + Math.sin(aim) * 2, P.hot, a); }
  light(x + (po.side ? 0 : 0.5), GROUND_Y - 29 + by, 8, P.acc, 0.4 * a);
  if (f && !mirror && typeof bloomSeg === "function") bloomSeg(x, GROUND_Y - 4, x, GROUND_Y - 46, 14, 0.7);   // 1.58.10 [Claude]: in frenesia l’aria tremola attorno al guardiano
  ctx.globalAlpha = a;
};
statusIcon = function statusIcon(kind, x, y, c, e) {   // dalla 1.52.0 a pixel da 1: tondo col bordo del colore, disegni di STATUS_FINE (14×14) [Claude]
  const D = kind === "destr", R = D ? 10.5 : 8.5, n = Math.ceil(R * 2);
  blit(procSprite("statusBadge2:" + (D ? 1 : 0) + ":" + c, n, n, (i, j) => { const d = Math.hypot(i + 0.5 - R, j + 0.5 - R);
    return d > R ? null : d > R - 1 ? mix(c, "#0b0820", 0.55) : "#0b0820"; }), x, y, n / 2 + 1, n / 2 + 1, false, 1);
  if (D) {                                       // distruzione: una riga ondulata continua per pila (fino a 5)
    const k = Math.min(5, e.destrN), y0 = Math.round(y - (k - 1) * 2 - 1), W2 = [0, -1, -1, 0, 1, 1];   // onda di periodo 6, tratto alto 2
    for (let i = 0; i < k; i++) for (let u = -7; u <= 7; u++) { const v = y0 + i * 4 + W2[(u + 7) % 6];
      ctx.fillStyle = c; ctx.fillRect(Math.round(x) + u, v, 1, 2); ctx.fillStyle = mix(c, "#ffffff", 0.5); ctx.fillRect(Math.round(x) + u, v, 1, 1); }
    return;
  }
  blit(gridSprite("status2:" + kind + ":" + c, STATUS_FINE[kind], { w: c, W: mix(c, "#ffffff", 0.55), Y: "#fff6b0" }), x, y, 7, 7, false, 1);
};
// segno sopra il pallino della carta (1.12.5): chain = catene verticali affiancate (una per livello della chain),
// level up = frecce ^ una sotto l’altra (una per livello); HD-2D: a pixel, con la luce del tipo
// simbolo del tipo a pixel (base in (x, bot)), col contorno scuro come le altre figure HD-2D
typeSymbol = function typeSymbol(type, x, bot, c) {
  const pal = { c, d: mix(c, "#171338", 0.45), h: mix(c, "#fffbea", 0.5), y: "#fff6b0" };
  blit(procSprite("typeSym2:" + type + ":" + c, 14, 14, (i, j) => pal[TYPE_GRID[type][j >> 1][i >> 1]] || null), x, bot - 1, 8, 15, false, 1);   // raddoppiato, contorno da 1 (1.52.0)
};
// segni delle carte a pixel da 1 (1.54.0): griglia raddoppiata col contorno scuro da 1 px, come i simboli dei tipi
function markSprite(key, rows, pal) { return procSprite(key + ":2", rows[0].length * 2, rows.length * 2, (i, j) => pal[rows[j >> 1][i >> 1]] || null); }
// combo (1.25.1): coppia di simboli, a sinistra la principale (o il guardiano) e a destra la secondaria, con le due luci dei tipi
cardMark = function cardMark(o, cx, bot, c) {
  if (o.cat === "combo" && o.type2) {
    const c2 = TYPES[o.type2].color;
    typeSymbol(o.type, cx - 8, bot - 2, c); typeSymbol(o.type2, cx + 8, bot - 2, c2);
    light(cx - 8, bot - 9, 14, c, 0.3); light(cx + 8, bot - 9, 14, c2, 0.3); return;
  }
  const n = o.lv || 0; if (!n || (o.cat !== "chain" && o.cat !== "lu")) return;
  const pal = { c, h: mix(c, "#fffbea", 0.5), d: mix(c, "#171338", 0.45) };
  bot -= 3;
  if (o.cat === "chain") {                        // due anelli di fronte e uno di taglio in mezzo
    const sp = markSprite("markChain:" + c, [".ccc.", "c...d", ".cdd.", "..h..", "..h..", ".ccc.", "c...d", ".cdd."], pal);
    for (let i = 0; i < n; i++) blit(sp, cx + (i - (n - 1) / 2) * 12, bot, 6, 17, false, 1);
  } else {                                        // frecce ^ una sotto l’altra
    const sp = markSprite("markUp:" + c, ["...h...", "..ccc..", ".cc.cc.", "cd...dc"], pal);
    for (let i = 0; i < n; i++) blit(sp, cx, bot - i * 7, 8, 9, false, 1);
  }
  ctx.globalAlpha = 1; light(cx, bot - 10, 18, c, 0.35);
};
drawFortress = function drawFortress() {
  const y = H - FORT_H;
  ctx.fillStyle = "#120f2a"; ctx.fillRect(0, y, W, FORT_H); ctx.fillStyle = "#3a3468"; ctx.fillRect(0, y, W, 1); ctx.fillStyle = "#2a2650"; ctx.fillRect(0, y + 1, W, 1);   // HD-2D: zoccolo scuro, barra a pixel con le tacche
  const frac = clamp(domeHp / domeMax, 0, 1);
  pxBar(10, y + 8, W - 20, 10, frac, frac > 0.35 ? "#3fe0a0" : "#ff5a5a", true);
  // scritta bianca col contorno scuro: si legge anche sulla barra verde (1.12.5)
  ctx.font = "800 10px system-ui, -apple-system, Segoe UI, Roboto, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineJoin = "round"; ctx.lineWidth = 3; ctx.strokeStyle = "#070b16"; ctx.strokeText("Cupola " + Math.ceil(domeHp) + "/" + domeMax, W / 2, y + 13);
  ctx.fillStyle = "#ffffff"; ctx.fillText("Cupola " + Math.ceil(domeHp) + "/" + domeMax, W / 2, y + 13);
  if (domeShield > 0) FX.shieldCount(W - 30, y + 13, domeShield);                // immunità accumulate (Impenetrabile)
};
drawFloater = function drawFloater(f) {                       // numero del danno che sale e svanisce (il colore lo sceglie popup() nella logica)
  ctx.globalAlpha = clamp(f.life / (f.max || 0.7), 0, 1);                       // HD-2D: cifre col contorno scuro, come nei giochi di ruolo
  ctx.font = "800 " + (f.size || 12) + "px system-ui, -apple-system, Segoe UI, Roboto, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  keepText(f.txt, f.x, f.y, f.size || 12, 1.5);                                 // 1.59.0: zona protetta (contorno di 3 px)
  ctx.lineJoin = "round"; ctx.lineWidth = 3; ctx.strokeStyle = OUTLINE; ctx.strokeText(f.txt, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.txt, f.x, f.y);
};
drawCrosshair = function drawCrosshair(x, y, locked) {         // mirino sulla colonna del tiro; giallo quando nella colonna c’è un nemico o il pacco
  const c = locked ? "#ffd166" : "#e8eefc", sp = locked ? 0 : Math.sin(clock * 6);   // HD-2D: anello e tacche a pixel; agganciato si stringe e illumina
  pxEllipse(x, y, 12 - (locked ? 2 : 0), 12 - (locked ? 2 : 0), c, 0.9, clock * (locked ? 2 : 0.5), clock * (locked ? 2 : 0.5) + 6.2832, 4);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pxLine(x + dx * (17 + sp), y + dy * (17 + sp), x + dx * 7, y + dy * 7, c, 0.9);
  ctx.globalAlpha = 1; if (locked) light(x, y, 20, c, 0.5);
};
// fulmine globulare a pixel (Teslacoil: proiettile, carica sulla bobina): sfera che crepita e archi a zig-zag che si staccano
ballLightning = function ballLightning(x, y, r, age) {
  const R = Math.max(1, Math.round(r / PX)), a = ctx.globalAlpha, t0 = Math.floor(age * 18);
  pixelOrb(x, y, R, TYPES.electric.color, age);
  for (let k = 0; k < 3; k++) {
    if (hash2(k, t0) < 0.35) continue;
    const an = hash2(k + 4, t0) * 6.2832, l = r * (1.6 + hash2(k + 8, t0)), mx = x + Math.cos(an + 0.4) * l * 0.55, my = y + Math.sin(an + 0.4) * l * 0.55;
    pxLine(x + Math.cos(an) * r, y + Math.sin(an) * r, mx, my, "#fff6b0", a); pxLine(mx, my, x + Math.cos(an) * l, y + Math.sin(an) * l, "#ffe14d", a);
  }
  ctx.globalAlpha = a; light(x, y, r * 4, TYPES.electric.color, 0.8 * a);
};
thunderDraw = function thunderDraw(s) {                         // Thunderbolt · sfere sulla barriera
  for (const o of s.st.sph || []) { pixelOrb(o.x, o.y, 3, TYPES.electric.color, clock + o.x); light(o.x, o.y, 26, TYPES.electric.color, 0.7); }
};
// Teslacoil · sfera di carica (1.59.0): sulla punta della bobina, girata con la testa (angolo e rinculo del disegno, bocca di MOUNT.tesla, la stessa
// da cui parte il colpo). Prima restava quella della grafica classica, ferma in alto al centro: il colpo sembrava partire da lì (Marco, prova sul telefono)
// aimTip (1.59.1): la bocca k come la disegna turretAimDraw (angolo a scatti di AIM_STEP, rinculo arrotondato): usata dalla Teslacoil e dai raggi del Beam
function aimTip(s, k) {
  const M = MOUNT[s.id], A = TURRET_AIM[s.id], ang = Math.round((s.__aim || 0) / AIM_STEP) * AIM_STEP, back = Math.round((s.__rec || 0) * A.rec);
  const [dx, dy] = M.m[(k || 0) % M.m.length], X = Math.round(s.x), py = Math.round(GROUND_Y) - M.py, c = Math.cos(ang), n = Math.sin(ang);
  return { x: X + dx * c - (dy + back) * n, y: py + dx * n + (dy + back) * c };
}
const teslaTip = (s) => aimTip(s, 0);
teslaDraw = function teslaDraw(s) {
  if (!(s.st.charge > 0)) return;
  const k = 1 - s.st.charge / (s.st.chargeT || 0.7), q = teslaTip(s);
  ballLightning(q.x, q.y, 2 + 4 * k, s.st.charge * 3);
};

GFX_INFO = { cacheSize: () => SPR.size, cacheMax: 1500 };   // per i test (tests/grafica.js)

// anello di luce delle esplosioni (1.58.19) [Claude]: due pixel di spessore, bordo esterno chiaro e interno nel colore, con qualche buco; luce tenue sopra
function shockRing(x, y, R, a, col) {
  if (a <= 0.01 || R < 2) return;
  const M = Math.ceil(6.2832 * R / 1.5);
  for (let i = 0; i < M; i++) {
    if (hash2(i, Math.round(R)) < 0.12) continue;
    const t = i / M * 6.2832, c = Math.cos(t), s = Math.sin(t);
    pxDot(x + c * R, y + s * R, "#ffffff", a, 1); pxDot(x + c * (R - 1), y + s * (R - 1), col, a * 0.8, 1); pxDot(x + c * (R - 2), y + s * (R - 2), col, a * 0.35, 1);
  }
  ctx.globalAlpha = 1; light(x, y, R * 1.2, col, 0.25 * a);
}
/* ---------- punti di aggancio di draw.js ---------- */
// cielo: lo stesso fondo per la battaglia e per i menu, con le stelle che brillano; la cache degli sprite non cresce senza limite
// gruppo F (1.58.18) [Claude]: fase della Luna dal calendario: età dalla luna nuova del 6/1/2000 18:14 UTC, mese sinodico 29,530589 giorni (0 nuova, 0,5 piena).
// Vista dall’emisfero nord: crescente illuminata a destra. La parte in ombra si intravede (luce cinerea); mari scuri e crateri fissi
const moonPhase = (t) => { const p = ((t - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530589) % 1; return p < 0 ? p + 1 : p; };
function drawMoon(x, y, R) {
  const p = Math.round(moonPhase(Date.now()) * 120) / 120, k = Math.cos(p * 6.2832);
  const sp = procSprite("moon:" + R + ":" + p, 2 * R, 2 * R, (i, j) => {
    const u = (i + 0.5 - R) / R, v = (j + 0.5 - R) / R, d = u * u + v * v; if (d > 1) return null;
    const s = Math.sqrt(1 - v * v), lit = p < 0.5 ? u > k * s : u < -k * s;
    const wob = Math.sin(u * 9 + v * 4) * 0.05 + Math.sin(v * 11 - u * 3) * 0.04;   // bordi dei mari irregolari
    const mare = [[-0.3, -0.25, 0.3, 1.4], [0.15, -0.4, 0.2, 0.8], [0.05, 0.12, 0.24, 1.6], [-0.4, 0.28, 0.17, 1], [0.48, 0.05, 0.13, 0.7]].some(([a, b, r, e]) => Math.hypot((u - a) / e, v - b) + wob < r);
    const crat = [[0.3, 0.55, 0.07], [-0.55, -0.05, 0.06], [0.6, -0.4, 0.05], [-0.1, 0.62, 0.05]].some(([a, b, r]) => Math.abs(Math.hypot(u - a, v - b) - r) < 0.035);
    const lim = Math.sqrt(d);                      // bordo un po’ più scuro (oscuramento al lembo)
    if (!lit) return lim > 0.94 ? "#2a2c4a" : mare ? "#1c1e38" : "#24263f";
    const P = mare ? ["#b4b6c4", "#a0a2b4", "#8a8ca2"] : ["#f2f0e6", "#dcdacc", "#c4c2b4"];
    return crat ? P[2] : P[lim > 0.9 ? 2 : lim > 0.65 ? 1 : 0];
  }, false);
  blit(sp, x, y, R + 1, R + 1, false, 1);
  light(x, y, R * 3.2, "#dfe6ff", 0.12 + 0.15 * (1 - k));   // alone più forte vicino alla luna piena
}
// stelle cadenti e comete (gruppo F, 1.58.18) [Claude]: dal clock, senza Math.random; una stella cadente ogni 7 s circa (0,7 s), una cometa ogni 45 s (9 s)
function skyStreaks() {
  const n = Math.floor(clock / 7), t = clock - n * 7 - hash2(n, 91) * 3;
  if (t > 0 && t < 0.7 && hash2(n, 92) < 0.75) {
    const x0 = 30 + hash2(n, 93) * 300, y0 = 40 + hash2(n, 94) * 220, dx = hash2(n, 95) < 0.5 ? -1 : 1, L = 26, u = t / 0.7, hx = x0 + dx * u * 140, hy = y0 + u * 70;
    for (let i = 0; i < L; i++) { const q = i / L; pxDot(hx - dx * q * 46, hy - q * 23, q < 0.1 ? "#ffffff" : "#bcd0ff", (1 - q) * Math.sin(u * 3.1416), 1); }
    light(hx, hy, 10, "#cfe0ff", 0.5 * Math.sin(u * 3.1416));
  }
  const m = Math.floor(clock / 45), c = clock - m * 45 - 6;
  if (c > 0 && c < 9) {
    const u = c / 9, dx = hash2(m, 96) < 0.5 ? -1 : 1, x = (dx > 0 ? -20 : W + 20) + dx * u * (W + 40), y = 60 + hash2(m, 97) * 140 + u * 40, al = Math.min(1, Math.sin(u * 3.1416) * 2);
    for (let i = 0; i < 90; i++) {                  // coda: lunga, si allarga e sfuma, con due colori (polvere e gas)
      const q = i / 90, sp = q * 9, tx = x - dx * q * 110, ty = y - q * 30;
      for (const o of [-1, 0, 1]) if (hash2(i, o + 5 + Math.floor(clock * 8)) < 0.8 - q * 0.6) pxDot(tx + o * 0, ty + o * sp * 0.6 + (hash2(i, o) - 0.5) * sp, o ? "#7fd8ff" : "#e8f4ff", al * (1 - q) * 0.7, 1);
    }
    pxDot(x - 1, y - 1, "#ffffff", al, 3); light(x, y, 22, "#a8e4ff", 0.8 * al);
  }
  ctx.globalAlpha = 1;
}
drawSky = function drawSky() {
  if (SPR.size > 1500) SPR.clear();               // sprite che non servono più (rocce dei nemici morti, colori iridescenti): si rifanno quando servono
  blit(hdBackground(), 0, 0, 0, 0, false, 1);
  if (mode === "planet") drawMoon(268, 158, 39);   // +50% (Marco)   // 1.58.18: la Luna con la fase di oggi
  skyStreaks();
  for (let k = 0; k < 30; k++) {                  // stelle che brillano: pixel da 1 con una croce tenue al massimo (1.53.0)
    const q = k + skySeed(), tw = Math.sin(clock * (1.5 + hash2(q, 21) * 2) + k * 1.7); if (tw < 0.4) continue;
    const x = Math.round(hash2(q, 22) * W), y = Math.round(hash2(q, 23) * (HORIZON - 60));
    ctx.fillStyle = rgba("#e8f0ff", (tw - 0.4) * 1.6); ctx.fillRect(x, y, 1, 1);
    if (tw > 0.8) { ctx.fillStyle = rgba("#b8c4ff", (tw - 0.8) * 2); ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
  }
};
// battaglia: terreno, effetti a terra, cupola, sprite; luci tutte insieme sopra una leggera penombra; atmosfera; zoccolo
drawWorld = function drawWorld() {
  HD.lights = [];
  fireOpen = true; const F = fireGL(); if (F) F.reset();   // fuoco in shader (1.57.0): sorgenti di questo fotogramma
  drawGround();
  for (const o of ents) if (o.under) o.draw();   // aree a terra (Area infuocata, varchi) sotto i nemici
  drawDomeFill();
  slots.forEach((s) => { if (s) drawTurret(s); });
  drawPlayer();
  for (const r of RG.list) FX.ranger(r);           // ranger (1.17.0; in HD-2D dalla 1.18.0)
  if (pressing && state === "play") drawCrosshair(player.x + GUN.dx, press.y, !!colTarget());   // mirino sulla colonna del cannone, giallo se c’è qualcosa da colpire (1.24.1)
  for (const h of shells) FX.husk(h);             // gusci (speciale physical), sotto i nemici
  enemies.forEach(drawEnemy);
  if (gift) drawEnemy(gift);                       // pacco regalo (1.21.0)
  for (const o of ents) if (!o.under) o.draw();
  drawDomeEdge();
  ctx.fillStyle = "rgba(12,8,34,0.16)"; ctx.fillRect(0, 0, W, GROUND_Y + GROUND_H);   // penombra: le luci risaltano
  fireFlush();                                     // fuoco in shader (1.57.0): tutte le fiamme insieme, sopra le entità e sotto le luci e l’HUD
  const L = HD.lights; HD.lights = null; drawLights(L);
  grade(); motes();
  drawFortress();
};
drawMenuBack = function drawMenuBack() { drawGround(); grade(); motes(); };   // i menu sul cielo, con la piattaforma
// nemici: tutti e sette gli aspetti come sprite; un aspetto nuovo senza sprite usa il disegno classico
const baseEnemyBody = enemyBody;
// continenti (1.19.1): globo a pixel con il retino, mare scuro, continente nella rampa del tipo, luce dall’alto a sinistra, atmosfera a pixel
landIcon = function landIcon(t, x, y, r, dimmed) {
  const c = TYPES[t].color, P = ramp(c), n = Math.round(r * 2 / PX), h = n / 2;
  const sp = procSprite("land:" + t + ":" + n, n, n, (i, j) => {
    const u = (i + 0.5 - h) / h, v = (j + 0.5 - h) / h, d = u * u + v * v; if (d > 1) return null;
    const lit = -u * 0.45 - v * 0.55 + Math.sqrt(1 - d) * 0.75, b = dith(i, j, clamp((lit + 0.25) / 1.25, 0, 0.999), 4);
    return LANDS[t].some((p) => inPoly(p, u, v)) ? P[b + 1] : ["#070c1c", "#0c1630", "#132250", "#1c3170"][b];
  });
  ctx.globalAlpha = dimmed ? 0.5 : 1; blit(sp, x, y, h + 1, h + 1);
  pxEllipse(x, y, r + 1, r + 1, c, dimmed ? 0.35 : 0.85); ctx.globalAlpha = 1;
  if (!dimmed) light(x, y, r * 1.4, c, 0.22);
};
// sagome a strati (1.19.1): uno sprite a pixel per sagoma, colore e misura; luce dall’alto a sinistra, ogni strato con il bordo in rilievo
// (chiaro in alto a sinistra, scuro in basso a destra); gli strati trasparenti si mescolano con quello sotto
function layerBox(layers) {
  if (layers.bb) return layers.bb;
  let u0 = 9, v0 = 9, u1 = -9, v1 = -9;
  for (const L of layers) for (const [u, v] of L.e ? [[L.e[0] - L.e[2], L.e[1] - L.e[3]], [L.e[0] + L.e[2], L.e[1] + L.e[3]]] : L.p) { u0 = Math.min(u0, u); v0 = Math.min(v0, v); u1 = Math.max(u1, u); v1 = Math.max(v1, v); }
  return (layers.bb = [u0, v0, u1, v1]);
}
layerBody = function layerBody(key, layers, x, y, sx, sy, c, lw, grid) {
  const G = grid || PX;   // grid: lato del pixel dello sprite (1 per i nemici dalla 1.48.0, 2 per il resto)
  const [u0, v0, u1, v1] = layerBox(layers), nx = Math.max(2, Math.round((u1 - u0) * sx / G)), ny = Math.max(2, Math.round((v1 - v0) * sy / G));
  const fl = c === "#ffffff", du = (u1 - u0) / nx, dv = (v1 - v0) / ny, cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, hu = (u1 - u0) / 2, hv = (v1 - v0) / 2;
  const sp = procSprite("lay:" + key + ":" + c + ":" + nx + "x" + ny + ":" + G, nx, ny, (i, j) => {
    const u = u0 + (i + 0.5) * du, v = v0 + (j + 0.5) * dv;
    const topAt = (uu, vv, below) => { for (let k = (below == null ? layers.length : below) - 1; k >= 0; k--) if (inLayer(layers[k], uu, vv)) return k; return -1; };
    const colorOf = (k) => {
      const L = layers[k], P = ramp(fl ? "#eef2ff" : roleCol(L.r, c));
      let z = ((u - cu) / hu + (v - cv) / hv) * 0.5 + (L.d || 0) * 1.4;
      if (L.s !== 0) { if (topAt(u - du, v - dv) < k) z -= 0.7; if (topAt(u + du, v + dv) < k) z += 0.7; }
      const col = P[Math.min(L.r === "gd" || L.r === "k" ? 3 : 5, z < -0.45 ? 5 : z < -0.1 ? 4 : z < 0.3 ? 3 : z < 0.6 ? 2 : 1)];   // vetro scuro e nero non schiariscono
      if (L.a == null || L.a >= 1) return col;
      const b = topAt(u, v, k); return b < 0 ? (L.a >= 0.5 ? col : null) : mix(colorOf(b), col, L.a);
    };
    const k = topAt(u, v); return k < 0 ? null : colorOf(k);
  });
  if (G !== PX) { ctx.imageSmoothingEnabled = false;   // griglia fine: allineata ai pixel di G
    ctx.drawImage(sp, Math.round((x + u0 * sx) / G) * G - G, Math.round((y + v0 * sy) / G) * G - G, sp.width * G, sp.height * G); ctx.imageSmoothingEnabled = true; return; }
  blit(sp, x + u0 * sx, y + v0 * sy, 1, 1);
};
// rocce della campagna (1.48.0): 16 pose della rotazione, sagome a strati in cache per forma e posa
const HD_ROCK = new Map();
const FOE_PX = 1;   // nemici (non i giganti) su una griglia di 1 px: più dettaglio, alla pari dei mini-boss [Marco, 17/12/2026]
function hdFoe(e, c, look) {
  const r = e.def.r, a = ctx.globalAlpha, x = e.x;
  if (look === "bomb") for (const d of [-0.3, 0.3]) pixelFlame(x + d * r, e.y - r * 0.7, 8 + 3 * Math.sin(clock * 11 + d * 7), 3, a, d > 0 ? 5 : 2);
  if (look === "spark") for (let k = 1; k <= 3; k++) pxDot(x + (k % 2 ? 2 : -2), e.y - r - k * 5, "#fff6b0", 0.6 * a / k);
  if (look === "mshard") for (let k = 1; k <= 4; k++) pxDot(x + (k % 2 ? FXP : -FXP), e.y - r - k * 6, c, 0.55 * a / k);   // scia del Cristallo maggiore
  if (look === "shard") {                          // cristallo-cometa: coda di scintille sopra (scende)
    const t0 = Math.floor(clock * 14);
    for (let k = 0; k < 9; k++) { const q = k / 9; if (hash2(k, t0) < q * 0.8) continue;
      pxDot(x + (hash2(k + 3, t0) - 0.5) * r * (0.5 + q), e.y - r * 1.1 - k * FXP * 1.5, q < 0.3 ? "#ffffff" : "#7ff6ff", a * (1 - q * 0.8)); }
  }
  if (look === "meteor") {                         // coda di fiamme sopra: quadratini dal giallo al rosso che tremolano
    const n = Math.round(r * 2.4 / FXP), t0 = Math.floor(clock * 14), y = e.y;
    for (let k = 0; k < n; k++) {
      const q = k / n, wd = Math.max(1, Math.round((r * 0.85 / FXP) * (1 - q * 0.8))), yy = y - r * 0.5 - k * FXP;
      for (let i = -wd; i <= wd; i++) {
        const h = hash2(i + t0, k + t0 * 0.37); if (h > 1 - q * 0.9 + 0.15 || Math.abs(i) > wd * (0.6 + 0.4 * h)) continue;
        const z = q + Math.abs(i) / (wd + 1) * 0.5 + h * 0.2;
        ctx.fillStyle = z < 0.35 ? "#fff3b0" : z < 0.6 ? "#ffc155" : z < 0.85 ? "#ff7a3d" : "#b8384a";
        ctx.globalAlpha = a * (1 - q * 0.7);
        ctx.fillRect(Math.round(x / FXP) * FXP + i * FXP, Math.round(yy / FXP) * FXP, FXP, FXP);
      }
    }
  }
  const ship = look === "ship" || look === "mothership";
  if (ship) for (const d of SHIP_ENGINES[look]) pixelFlame(x + d * r, e.y - r * 0.98, (look === "mothership" ? 14 : 10) + 4 * Math.sin(clock * 11 + d * 7), look === "mothership" ? 4.5 : 3.5, a, d > 0 ? 3 : 9);
  ctx.globalAlpha = a;
  const y0 = e.y; if (look === "saucer") e.y += Math.sin(clock * 3 + x) * 1.5;   // la navicella ondeggia (solo disegno)
  if (CAMP_ROCKS.includes(look)) {
    if (!HD_SHAPE_ID.has(e.shape)) HD_SHAPE_ID.set(e.shape, (HD.ids = (HD.ids || 0) + 1));
    const fr = Math.floor((((e.rot % 6.2832) + 6.2832) % 6.2832) / 6.2832 * 16) % 16, key = "rock:" + look + ":" + HD_SHAPE_ID.get(e.shape) + ":" + fr;
    let L = HD_ROCK.get(key); if (!L) { L = rockLayers(e, look, fr / 16 * 6.2832); HD_ROCK.set(key, L); }
    layerBody(key, L, x, e.y, r, r, c, 0, FOE_PX);
  } else layerBody(look, FOE_LAYERS[look], x, e.y, r, r, c, 0, FOE_PX);
  ctx.globalAlpha = a;
  foeDetails(e, c, look);
  if (look === "meteor") light(x, e.y - r * 0.3, r * 3.2, "#ff8a3d", 0.8 * a);
  else if (CAMP_ROCKS.includes(look)) { light(x - r * 0.4, e.y - r * 0.5, r * 1.2, "#fff1d0", 0.12 * a); light(x, e.y, r * 1.6, c, 0.25 * a); }   // luce ambiente e riflesso delle venature
  else if (ship) { light(x, e.y + r * 0.12, r * 1.3, "#fff6b0", 0.5 * a); light(x, e.y, r * 2.6, c, 0.4 * a); for (const d of SHIP_ENGINES[look]) light(x + d * r, e.y - r * 0.95, r * 0.9, "#ffb070", 0.6 * a); }
  else if (look === "saucer") { light(x, e.y + 6, r * 2.4, c, 0.55 * a); light(x, e.y + 2, r * 0.9, "#fff6b0", 0.35 * a); }
  else if (look === "shard") { light(x, e.y - 2, r * 2.6, c, 0.6 * a); light(x, e.y - 4, r * 0.8, "#ffffff", 0.3 * a); }
  else light(x, e.y, r * 2.2, c, 0.45 * a);
  e.y = y0;
}
// boss giganti (1.19.0; a strati dalla 1.19.1): sprite a pixel della sagoma, il meteorite con il rumore della roccia; dettagli e luci sopra
const hdRockR = (a) => 0.9 + 0.08 * Math.sin(a * 5) + 0.04 * Math.sin(a * 11);
giantRockPath = function giantRockPath(e) {
  ctx.beginPath(); for (let k = 0; k <= 48; k++) { const a = k / 48 * 6.2832, q = e.def.r * hdRockR(a); if (k) ctx.lineTo(e.x + Math.cos(a) * q, e.y + Math.sin(a) * q); else ctx.moveTo(e.x + q, e.y); } ctx.closePath();
};
function hdGiant(e, c, look) {
  giantBehind(e, c, look);
  if (look === "bigrock") {
    const P2 = ramp(c), n = Math.ceil(e.def.r * 2);   // pixel da 1 (1.54.0)
    const sp = procSprite("giant:bigrock2:" + c + ":" + n, n, n, (i, j) => {
      const u = (i + 0.5) / n * 2 - 1, v = (j + 0.5) / n * 2 - 1, a = Math.atan2(v, u);
      if (u * u + v * v > hdRockR(a) ** 2) return null;
      const z = (u + v) * 0.5 + (hash2(i >> 1, j >> 1) - 0.5) * 0.18 + (hash2(i, j) - 0.5) * 0.08;
      return z < -0.5 ? P2[5] : z < -0.15 ? P2[4] : z < 0.25 ? P2[3] : z < 0.6 ? P2[2] : P2[1];
    });
    blit(sp, e.x, e.y, n / 2 + 1, n / 2 + 1, false, 1);
    // bordo arroventato (1.58.10, Marco): sotto le fiamme, una fascia di 20 px lungo il contorno alto passa dal giallo al rosso verso l’interno; pulsa piano
    const rim = procSprite("giant:bigrockRim:" + n, n, n, (i, j) => {
      const u = (i + 0.5) / n * 2 - 1, v = (j + 0.5) / n * 2 - 1, R = hdRockR(Math.atan2(v, u)), d = (R - Math.hypot(u, v)) * n / 2;
      if (d < 0 || d > 20 || v > 0.2 || (v > -0.1 && hash2(i, j) < (v + 0.1) / 0.3)) return null;   // sfuma sui lati
      const z = d + (hash2(i >> 1, j >> 1) - 0.5) * 5;
      return z < 3 ? "#fff0b0" : z < 7 ? "#ffb347" : z < 11 ? "#ff7a2d" : z < 15 ? "#d4502a" : z < 18 || hash2(j, i) < 0.45 ? "#8a2a22" : null;
    });
    const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * (0.88 + 0.12 * Math.sin(clock * 6)); blit(rim, e.x, e.y, n / 2 + 1, n / 2 + 1, false, 1); ctx.globalAlpha = a0;
  } else layerBody("giant:" + look, GIANT_LAYERS[look], e.x, e.y, e.def.box[0], e.def.box[1], c, 0, 1);   // giganti a 1 px (1.54.0), come gli altri nemici
  giantDetails(e, c, look);
  const box = e.def.box || [e.def.r, e.def.r];
  light(e.x, e.y, Math.max(box[0], box[1]) * 1.3, c, 0.35 * ctx.globalAlpha);
  if (look === "bigrock") light(e.x, e.y + e.def.r * 0.8, e.def.r * 0.9, "#ff8a3d", 0.5);
}
const baseGiantBehind = giantBehind;
giantBehind = function giantBehind(e, c, look) {   // HD-2D: scia del meteorite (in shader con WebGL, a pixel senza: lingue di fuoco e luce calda), il resto come la classica
  if (look !== "bigrock") { baseGiantBehind(e, c, look); return; }
  const r = e.def.r, a = ctx.globalAlpha, F = fireGL();
  if (F) {                                       // 1.58.10 [Claude]: con WebGL la scia è in shader: una corona di lingue sul bordo alto, due file sfalsate,
    for (let k = 0; k < 21; k++) {               // più alte al centro e piegate verso l’esterno sui lati; l’aria sopra il meteorite tremola di calore
      const an = Math.PI + 0.15 + k / 20 * (Math.PI - 0.3), s = Math.abs(Math.sin(an)), f = 0.8 + 0.25 * Math.sin(clock * 11 + k * 1.9);
      const q = r * hdRockR(an) * 1.01;            // sul contorno vero della roccia (Marco: le fiamme devono seguirlo)
      if (hdCut && !hdCut(e.x + Math.cos(an) * q * 0.97, e.y + Math.sin(an) * q * 0.97)) continue;   // pezzo della scissione: solo il suo tratto di bordo
      F.add(e.x + Math.cos(an) * q, e.y + Math.sin(an) * q, r * (0.07 + 0.04 * s), (2.6 + 1.3 * s) * f * a, Math.cos(an) * 0.35, -1);
    }
    for (let k = 0; k < 9; k++) {
      const an = Math.PI * 1.5 + (k / 8 - 0.5) * 1.6, g = 0.75 + 0.3 * Math.sin(clock * 7 + k * 2.3);
      const q = r * hdRockR(an) * 1.03;
      if (hdCut && !hdCut(e.x + Math.cos(an) * q * 0.95, e.y + Math.sin(an) * q * 0.95)) continue;
      F.add(e.x + Math.cos(an) * q, e.y + Math.sin(an) * q, r * 0.09, 3.6 * g * a, Math.cos(an) * 0.25, -1);
    }
    if (typeof bloomSeg === "function" && !hdCut) bloomSeg(e.x, e.y - r * 0.9, e.x, e.y - r * 3.4, r * 0.75, 0.9 * a);   // sui pezzi niente calore (sarebbe fuori posto)
    ctx.globalAlpha = a; light(e.x, e.y - r, r * 1.5, "#ff8a3d", 0.7); return;
  }
  for (let k = 0; k < 11; k++) {
    const an = Math.PI + 0.25 + k / 10 * (Math.PI - 0.5), f = 0.75 + 0.35 * Math.sin(clock * 13 + k * 1.7);
    pixelFlame(e.x + Math.cos(an) * r * 0.82, e.y + Math.sin(an) * r * 0.82, r * (0.35 + 0.3 * Math.abs(Math.sin(an))) * f, r * 0.08, a, k);
  }
  ctx.globalAlpha = a; light(e.x, e.y - r, r * 1.3, "#ff8a3d", 0.6);
};
orbitRing = function orbitRing(x, y, rx, ry, c, t) {   // HD-2D: anello a pixel, metà dietro tenue, luci che girano
  pxEllipse(x, y, rx, ry, c, 0.35, Math.PI, 6.2832); pxEllipse(x, y, rx, ry, c, 0.9, 0, Math.PI);
  for (let k = 0; k < 3; k++) { const an = t * 2.2 + k * 2.0944, s = Math.sin(an); pxDot(x + Math.cos(an) * rx, y + s * ry, s > 0 ? "#ffffff" : c, s > 0 ? 1 : 0.5); }
  ctx.globalAlpha = 1; light(x, y, rx * 0.6, c, 0.25);
};
// disegna fn con tutta l’opacità moltiplicata per K (1.58.14, immagini fantasma della Saetta); senza un contesto vero (test) non disegna
function withAlpha(K, fn) {
  const D = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ctx), "globalAlpha"); if (!D || !D.set) return;
  const a0 = D.get.call(ctx);
  Object.defineProperty(ctx, "globalAlpha", { configurable: true, get() { return D.get.call(ctx) / K; }, set(v) { D.set.call(ctx, v * K); } });
  D.set.call(ctx, a0 * K);
  try { fn(); } finally { delete ctx.globalAlpha; D.set.call(ctx, a0); }
}
enemyBody = function enemyBody(e, c, look) {
  if (e.tpHide > 0) return;                      // 1.58.3: in viaggio come pixel (FX.teleport)
  if (e.dashT > 0 && !e.def.giant) {             // 1.58.14 [Claude]: Saetta, durante lo scatto tre immagini fantasma sopra di lei e strisce di velocità
    const y0 = e.y, r = e.def.r, tc = TYPES[e.def.type].color;
    for (let k = 3; k >= 1; k--) { e.y = y0 - k * r * 0.9; try { withAlpha(0.7 - k * 0.17, () => enemyBody0(e, c, look)); } finally { e.y = y0; } }
    for (let i = -2; i <= 2; i++) { const x = e.x + i * r * 0.35, L = r * (1.6 + hash2(i + 5, Math.floor(clock * 20)) * 1.2); pxLine(x, y0 - r * 0.5, x, y0 - r * 0.5 - L, i ? tc : "#ffffff", 0.7 - Math.abs(i) * 0.15); }
    ctx.globalAlpha = 1;
  }
  if (e.slide && typeof clock === "number" && clock - e.slide.at < (e.slide.d || 0.3)) {   // 1.58.11: pezzo della scissione o alato che scivola al suo posto (solo disegno, 0,3 s o d)
    const k = 1 - (clock - e.slide.at) / (e.slide.d || 0.3), x0 = e.x, y0 = e.y; e.x += e.slide.dx * k * k; e.y += (e.slide.dy || 0) * k * k;
    try { enemyBody0(e, c, look); } finally { e.x = x0; e.y = y0; } return;
  }
  enemyBody0(e, c, look);
};
function enemyBody0(e, c, look) {
  if (e.def.giant && e.cuts && look === "bigrock") { cutRock(e, c, look); return; }   // 1.58.11: pezzo della scissione = metà (quarto…) del meteorite
  if (e.def.giant) { hdGiant(e, c, look); if (e.burnT > 0 && !tpGrab) foeFlames(e); if (!tpGrab) foeStatus(e); return; }
  if (FOE_LAYERS[look] || CAMP_ROCKS.includes(look)) hdFoe(e, c, look); else baseEnemyBody(e, c, look);   // dalla 1.48.0 anche i nemici della campagna sono a strati
  if (e.burnT > 0 && !tpGrab) foeFlames(e);
  if (!tpGrab) foeStatus(e);
  if (!tpGrab) foeExtra(e);
}
// 1.58.14 [Claude], solo disegno: Spettro invisibile = lente che piega lo sfondo dove passa (con WebGL); Kamikaze vicino alla cupola = lampeggia
// di rosso, sempre più veloce man mano che si avvicina (contorno a pixel e luce)
function foeExtra(e) {
  const r = e.def.r, t = typeof clock === "number" ? clock : 0;
  if (e.invis && typeof bloomWarp === "function") bloomWarp(e.x, e.y, r * 1.7, 0.6, 0.18 * Math.sin(t * 2.2 + (e.phase || 0)), 0.3);
  if (e.def.special === "kami" && typeof DOME === "object") {
    const k = Math.hypot((e.x - DOME.cx) / (DOME.rx + r), (e.y - DOME.cy) / (DOME.ry + r)), q = clamp((2.6 - k) / 1.6, 0, 1);
    if (q > 0) {
      e.fxBl = (e.fxBl || 0) + (1 / 60) * (2 + q * 12);   // fase del lampeggio: accelera vicino alla cupola
      const on = (e.fxBl % 1) < 0.45;
      if (on) {
        const N = Math.round(r * 7); for (let i = 0; i < N; i++) { const an = i / N * 6.283; pxDot(e.x + Math.cos(an) * (r + 1), e.y + Math.sin(an) * (r + 1), i % 3 ? "#ff3b3b" : "#ffd0d0", 0.95); }
        ctx.globalAlpha = 1; light(e.x, e.y, r * (1.6 + q), "#ff3b3b", 0.3 + 0.3 * q);
      }
      ctx.globalAlpha = 1;
    }
  }
}
// stati sul corpo dei nemici (1.58.13) [Claude], solo disegno, oltre alle icone: rallentamento = brina color lavanda (il viola dello stato) sul bordo
// e un alito freddo che scende; paralisi = scintille gialle a zigzag che saltano sul corpo; vulnerabilità e indebolimento = contorno tratteggiato
// del colore dello stato che pulsa e gira (rosso e grigio-azzurro). Pochi pixel per nemico: posizioni fisse per nemico, nessun oggetto nuovo
function foeStatus(e) {
  const r = e.def.giant && e.def.box ? Math.sqrt(e.def.box[0] * e.def.box[1]) : e.def.r, t = typeof clock === "number" ? clock : 0, sd = (e.x * 0.13 + (e.id || 0) * 1.7) % 6.283;
  if (e.slowT > 0) {                             // brina: 6-12 cristalli a croce sul bordo, che scintillano a turno
    const a = Math.min(1, e.slowT / 0.3), n = Math.min(12, 5 + Math.round(r / 4));
    for (let k = 0; k < n; k++) {
      const an = sd + k / n * 6.283 + hash2(k, 7) * 0.4, R = r * (0.82 + hash2(k, 9) * 0.2), x = e.x + Math.cos(an) * R, y = e.y + Math.sin(an) * R * 0.9;
      const tw = 0.7 + 0.3 * Math.sin(t * 5 + k * 1.9), big = hash2(k, 11) > 0.4;
      pxDot(x, y, "#ffffff", a);
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pxDot(x + u, y + v, "#ece2ff", a * tw);
      if (big) { for (const [u, v] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) pxDot(x + u, y + v, "#c9a8ff", a * tw); for (const [u, v] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) pxDot(x + u, y + v, "#b07cff", a * tw * 0.7); }
    }
    for (let k = 0; k < 4; k++) {                 // alito freddo: pixel che scendono e svaniscono
      const f = (t * 0.9 + k / 4 + sd) % 1, x = e.x + (hash2(k, 13) - 0.5) * r * 1.4, y = e.y + r * 0.6 + f * r * 0.9;
      pxDot(x, y, "#ece2ff", a * 0.8 * (1 - f), 2);
    }
    ctx.globalAlpha = 1; light(e.x, e.y, r * 1.5, "#b07cff", 0.45 * a);
  }
  if (e.paraT > 0) {                             // paralisi: 2-3 scintille a zigzag, nuove 10 volte al secondo
    const tick = Math.floor(t * 10), m = r >= 14 ? 3 : 2;
    for (let k = 0; k < m; k++) {
      const h = (q) => hash2(tick * 7 + k, q), an = h(1) * 6.283, x0 = e.x + Math.cos(an) * r * 0.9, y0 = e.y + Math.sin(an) * r * 0.9;
      let x = x0, y = y0; const da = an + Math.PI + (h(2) - 0.5) * 1.2, L = r * (0.6 + h(3) * 0.6);
      for (let j = 1; j <= 3; j++) {
        const nx = x0 + Math.cos(da) * L * j / 3 + (h(4 + j) - 0.5) * r * 0.5, ny = y0 + Math.sin(da) * L * j / 3 + (h(8 + j) - 0.5) * r * 0.5;
        pxLine(x, y, nx, ny, "#ffe14d", 1); pxLine(x + 1, y, nx + 1, ny, j === 2 ? "#ffffff" : "#fff3a0", 1); x = nx; y = ny;
      }
      pxDot(x0, y0, "#ffffff", 1);
    }
    ctx.globalAlpha = 1; light(e.x, e.y, r * 1.3, "#ffe14d", 0.3 + 0.2 * hash2(tick, 3));
  }
  const ring = (col, R, ph, sp) => {             // contorno tratteggiato che pulsa e gira
    const N = Math.max(20, Math.round(R * 2.2)), al = 0.7 + 0.3 * Math.sin(t * 6 + ph), hi = mix(col, "#ffffff", 0.45);
    for (let i = 0; i < N; i++) { if ((i + Math.floor(t * sp)) % 5 >= 3) continue; const an = i / N * 6.283 + t * 0.8 * (sp > 0 ? 1 : -1), cx = Math.cos(an), sy = Math.sin(an) * 0.92;
      pxDot(e.x + cx * R, e.y + sy * R, hi, al); pxDot(e.x + cx * (R + 1), e.y + sy * (R + 1), col, al * 0.8); }
    ctx.globalAlpha = 1; light(e.x, e.y, R * 1.2, col, 0.2 * al);
  };
  if (e.vulnT > 0) ring("#ff4d6d", r + 3, 0, 8);
  if (e.weakT > 0) ring("#9fb6e0", r + (e.vulnT > 0 ? 7 : 3), 2, -6);
  ctx.globalAlpha = 1;
}
// pezzi del meteorite (1.58.11, Marco: “le spaccature ne riproducano le due metà, e così via”): solo disegno, in HD-2D. Ogni pezzo ricorda i tagli
// (cuts: asse e lato tenuto; prima verticale, poi orizzontale, a turno) e si disegna come il meteorite intero, ingrandito e spostato, ritagliato lungo
// tagli frastagliati; le fiamme in shader restano solo dentro il pezzo. In scala: il pezzo occupa circa 2,3 volte il suo raggio
let hdCut = null;                                  // mentre si disegna un pezzo: (x, y) → vero se il punto è dal lato tenuto di tutti i tagli
const cutJag = (w, k) => 0.05 * Math.sin(w * 9 + k * 2.3) + 0.025 * Math.sin(w * 23 + k);
function cutInfo(e) {
  if (e.cutBox) return e.cutBox;
  let ax = [-1, 1], ay = [-1, 1]; const L = [];
  e.cuts.forEach((q, k) => { const iv = q.ax === "x" ? ax : ay, m = (iv[0] + iv[1]) / 2; L.push({ ax: q.ax, m, keep: q.keep, k }); if (q.keep < 0) iv[1] = m; else iv[0] = m; });
  const keep = (u, v) => L.every((q) => q.ax === "x" ? (u - q.m - cutJag(v, q.k)) * q.keep >= 0 : (v - q.m - cutJag(u, q.k)) * q.keep >= 0);
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (let j = 0; j <= 40; j++) for (let i = 0; i <= 40; i++) {
    const u = i / 20 - 1, v = j / 20 - 1;
    if (u * u + v * v <= hdRockR(Math.atan2(v, u)) ** 2 && keep(u, v)) { x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
  }
  return (e.cutBox = { L, keep, cu: (x0 + x1) / 2, cv: (y0 + y1) / 2, hs: Math.max(x1 - x0, y1 - y0) / 2 });
}
function cutRock(e, c, look) {
  const I = cutInfo(e), Rv = e.def.r * 1.15 / I.hs, cx = e.x - I.cu * Rv, cy = e.y - I.cv * Rv;
  ctx.save(); ctx.beginPath();                    // ritaglio: un poligono frastagliato per ogni taglio (le clip si intersecano)
  for (const q of I.L) {
    ctx.beginPath(); const pts = [];
    for (let w = -1.3; w <= 1.31; w += 0.05) { const b = q.m + cutJag(w, q.k); pts.push(q.ax === "x" ? [b, w] : [w, b]); }
    const far = 3 * q.keep; pts.push(q.ax === "x" ? [far, 1.3] : [1.3, far], q.ax === "x" ? [far, -1.3] : [-1.3, far]);
    pts.forEach(([u, v], i) => { const X = cx + u * Rv, Y = cy + v * Rv; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
    ctx.closePath(); ctx.clip();
  }
  const x0 = e.x, y0 = e.y, d0 = e.def; e.x = cx; e.y = cy; e.def = Object.assign({}, d0, { r: Rv }); hdCut = (x, y) => I.keep((x - cx) / Rv, (y - cy) / Rv);
  try { hdGiant(e, c, look); } finally { e.x = x0; e.y = y0; e.def = d0; hdCut = null; ctx.restore(); }
  for (const q of I.L) for (let w = -1; w <= 1; w += 0.04) {   // faccia della spaccatura: roccia viva più scura, con braci, lungo ogni taglio
    const b = q.m + cutJag(w, q.k), u = q.ax === "x" ? b : w, v = q.ax === "x" ? w : b;
    if (u * u + v * v > hdRockR(Math.atan2(v, u)) ** 2 * 0.97 || !I.keep(u + (q.ax === "x" ? q.keep * 0.02 : 0), v + (q.ax === "y" ? q.keep * 0.02 : 0))) continue;
    const X = cx + u * Rv + (q.ax === "x" ? q.keep * 1.5 : 0), Y = cy + v * Rv + (q.ax === "y" ? q.keep * 1.5 : 0);
    pxDot(X, Y, hash2(Math.round(w * 50), q.k) < 0.25 ? "#ff8a3d" : "#4a5068", 1); pxDot(X + (q.ax === "x" ? q.keep : 0), Y + (q.ax === "y" ? q.keep : 0), "#6b7390", 1);
  }
  ctx.globalAlpha = 1;
  if (e.burnT > 0 && !tpGrab) foeFlames(e);
}
// Hive · scia dei Droni kamikaze (1.58.11) [Claude]: mentre il drone si lancia, dietro di lui una lingua di fuoco (in shader, con WebGL)
// e una scia di braci che diventano fumo. Solo disegno: le ultime posizioni stanno in o.fxTr (campo del disegno, la logica non lo legge)
function kamiTrail(o, n) {
  const T = o.fxTr || (o.fxTr = []), L = T[0];
  if (!L || Math.hypot(o.x - L.x, o.y - L.y) >= 2) T.unshift({ x: o.x, y: o.y, at: clock });
  while (T.length > 30 || (T.length && clock - T[T.length - 1].at > 0.4)) T.pop();
  for (let i = 1; i < T.length; i++) {               // dal drone indietro: bianco-giallo, arancio, rosso, poi fumo; più stretta in fondo
    const p = T[i], q = T[i - 1], f = (clock - p.at) / 0.4, w = Math.max(1, Math.round((1 - f * 0.7) * n * 0.9));
    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const col = f < 0.2 ? "#fff1b0" : f < 0.45 ? "#ffb347" : f < 0.7 ? "#ff6a2b" : "#6a5468";
    for (let m = 0; m < d; m++) for (let k = -w; k <= w; k++) {   // riempita anche tra un campione e l’altro (un pixel alla volta)
      if (Math.abs(k) > w * 0.5 && hash2(i * 7 + m, k + 20 + Math.floor(p.at * 50)) < 0.5) continue;   // bordo sfrangiato
      pxDot(p.x + dx / d * m + nx * k, p.y + dy / d * m + ny * k, Math.abs(k) < w * 0.35 && f < 0.45 ? "#ffffff" : col, (1 - f) * (f < 0.7 ? 1 : 0.6));
    }
    if (hash2(i, Math.floor(p.at * 50)) < 0.25) pxDot(p.x + nx * (w + 2) * (hash2(i + 3, 5) - 0.5) * 2, p.y + ny * (w + 2) * (hash2(i + 5, 3) - 0.5) * 2 + f * 6, "#ffd166", 1 - f);   // braci
  }
  ctx.globalAlpha = 1;
  if (T.length > 2) {
    const dx = o.x - T[2].x, dy = o.y - T[2].y, d = Math.hypot(dx, dy) || 1, F = fireGL();
    if (F) F.add(o.x - dx / d * n * 1.5, o.y - dy / d * n * 1.5, Math.max(3, n), 3.2, -dx / d, -dy / d);   // senza WebGL bastano le braci
    light(o.x - dx / d * n * 2, o.y - dy / d * n * 2, 14 + n * 2, "#ff7a3d", 0.6);
  }
}
// aura dei ranger (1.58.12) [Claude], solo disegno: attorno alla sfera (conversione) tre scintille del tipo girano su un’orbita inclinata con la scia,
// davanti e dietro la sfera; sul cubo (supporto) la lettera pulsa, e il cubo dondola (in FX.ranger)
function rangerAura(r, x, y, c, orb) {
  const t = typeof clock === "number" ? clock : 0, P = ramp(c), ph = (r.x * 0.37) % 6.283;
  if (orb) {
    for (let k = 0; k < 3; k++) for (let j = 0; j < 7; j++) {
      const a = t * 2.6 + ph + k * 2.094 - j * 0.1, sx = x + Math.cos(a) * 14, sy = y + Math.sin(a) * 5 - 1;
      if (Math.sin(a) < 0 && Math.abs(Math.cos(a)) < 0.5) continue;   // proprio dietro la sfera: nascosta
      if (j === 0) { pxDot(sx - 1, sy - 1, "#ffffff", 1, 2); ctx.globalAlpha = 1; light(sx, sy, 6, c, 0.6); }
      else pxDot(sx, sy, j < 3 ? P[5] : P[4], 1 - j / 7);
    }
  } else {
    ctx.globalAlpha = 1; light(x, y, 14, c, 0.25 + 0.2 * Math.sin((t + ph) * 3.9));   // la lettera pulsa (il quadrato che si allargava è stato tolto, Marco)
  }
  ctx.globalAlpha = 1;
}
// nemici in fiamme (1.58.9) [Claude]: finché brucia, lingue di fuoco salgono dal corpo (in shader con WebGL, a pixel senza); tutto in proporzione al raggio,
// con la base dentro il corpo, così sui nemici piccoli restano piccole; sui giganti (Marco: “anche sui giganti”) cinque lingue sparse sulla metà alta;
// si spengono negli ultimi 0,4 s della bruciatura
let tpGrab = false;                              // vero mentre FX.teleport legge i pixel del nemico: lì niente fiamme
function foeFlames(e) {
  const r = e.def.r, a = Math.min(1, e.burnT / 0.4), big = !!e.def.giant, n = big ? 5 : r >= 14 ? 3 : 2, F = fireGL(), t = typeof clock === "number" ? clock : 0;
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) - 0.5 : 0, f = 0.75 + 0.25 * Math.sin(t * 13 + i * 2.1 + e.x);
    const x = e.x + u * r * (big ? 1.1 : 0.6), y = e.y - r * (big ? 0.35 + 0.25 * Math.cos(u * Math.PI) : 0.45 + (Math.abs(u) < 0.1 ? 0.15 : 0));   // base dentro il corpo
    if (F) F.add(x, y, big ? r * 0.12 : Math.max(2.5, r * 0.28), a * (big ? 3.4 : 1.6 + r * 0.05) * f, 0, -1);   // una lingua per sorgente, più corta sui piccoli
    else pixelFlame(x, y, (r * (big ? 0.35 : 0.6) + 2 * Math.sin(t * 9 + i)) * a, Math.max(2, r * (big ? 0.1 : 0.22)), a, 11 + i);
  }
  ctx.globalAlpha = 1; light(e.x, e.y - r * 0.3, r * 2.2, "#ff8a3d", 0.6 * a);
}
// barra della vita a pixel con il contorno, il fondo scuro e la riga chiara in alto
enemyBar = function enemyBar(e, look) {
  if (e.tpHide > 0) return;
  const r = e.def.r, x = e.x, w = r * 2, by = e.y - r * (look === "shard" ? 1.05 : 1) - 8;
  const bx = Math.round(x - r), bw = Math.round(w), bY = Math.round(by), fw = Math.round(bw * clamp(e.hp / e.maxHp, 0, 1)), tc = TYPES[e.def.type].color;
  ctx.fillStyle = OUTLINE; ctx.fillRect(bx - 1, bY - 1, bw + 2, 6);   // pixel da 1 (1.52.0): alta 4 come prima, tre toni
  ctx.fillStyle = "#2a2040"; ctx.fillRect(bx, bY, bw, 4);
  ctx.fillStyle = mix(tc, "#171338", 0.4); ctx.fillRect(bx, bY, fw, 4);
  ctx.fillStyle = tc; ctx.fillRect(bx, bY, fw, 3);
  ctx.fillStyle = mix(tc, "#fffbea", 0.5); ctx.fillRect(bx, bY, fw, 1);
};
// HUD: cornice dorata e barra a pixel con le tacche per il boss finale; barra della frenesia a pixel che si illumina quando è pronta o attiva
bossBar = function bossBar(k, col) { ctx.fillStyle = "#ffd166"; ctx.fillRect(28, 98, 304, 16); pxBar(32, 102, 296, 8, k, col, true); };
frenzyBar = function frenzyBar(k, f) {
  pxBar(10, 76, 110, 6, k, f ? "#ff9a5a" : "#7fa0e0");
  if (f || k >= 1) light(10 + 110 * k, 79, 14, f ? "#ff9a5a" : "#7fa0e0", 0.5 + 0.3 * Math.sin(clock * 8));
};
// menu: velo più leggero (il cielo si vede) e titolo dorato col contorno e la luce
menuTitle = function menuTitle() {
  dim(0.62);
  ctx.font = "800 28px system-ui, -apple-system, Segoe UI, Roboto, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineJoin = "round"; ctx.lineWidth = 6; ctx.strokeStyle = OUTLINE; ctx.strokeText("PLANET DEFENSE", W / 2, 72);
  const tg = ctx.createLinearGradient(0, 58, 0, 84); tg.addColorStop(0, "#fff6d6"); tg.addColorStop(0.5, "#ffd166"); tg.addColorStop(1, "#e08a3a");
  ctx.fillStyle = tg; ctx.fillText("PLANET DEFENSE", W / 2, 70);
  light(W / 2, 70, 120, "#ffb347", 0.35);
};
// carte: il pallino del tipo illumina la carta
const baseCardBadge = cardBadge;
cardBadge = function cardBadge(o, cx, cy, c, label) { light(cx, cy, 40, c, 0.45); baseCardBadge(o, cx, cy, c, label); };

// TURRET_ART: voci della grafica HD-2D (11)
Object.assign(TURRET_ART, {
  sky(x, g, c, s) { hdTurret("sky", x, g, c, s); },   // HD-2D: sprite in TURRET_GRID
  laser(x, g, c) { hdTurret("laser", x, g, c); },   // HD-2D: sprite in TURRET_GRID
  disr(x, g, c) { hdTurret("disr", x, g, c); },   // HD-2D: sprite in TURRET_GRID
  aero(x, g, c, s) { hdTurret("aero", x, g, c, s); },   // s: la torretta, per la direzione della canna (assente nelle tessere)   // HD-2D: sprite in TURRET_GRID
  thunder(x, g, c) { hdTurret("thunder", x, g, c); },   // HD-2D: sprite in TURRET_GRID
  beam(x, g, c, s) { hdTurret("beam", x, g, c, s); },   // HD-2D: sprite in TURRET_GRID
  wheel(x, g, c, s) { hdTurret("wheel", x, g, c, s); },   // HD-2D: sprite in TURRET_GRID
  hive(x, g, c, s) { hdTurret("hive", x, g, c, s); },   // HD-2D: sprite in TURRET_GRID
  rail(x, g, c, s) { hdTurret("rail", x, g, c, s); },   // HD-2D: sprite in TURRET_GRID
  tesla(x, g, c, s) { hdTurret("tesla", x, g, c, s); },   // HD-2D: sprite in TURRET_GRID
  vortex(x, g, c, s) { hdTurret("vortex", x, g, c, s); },   // HD-2D: sprite in TURRET_GRID
});

// FX: voci della grafica HD-2D (32)
// carichi del pacco regalo a pixel (1.46.0; 1.46.1: griglia doppia 24 × 28, pixel da 1 invece di 2, per più dettaglio [deciso, Marco]).
// Ogni funzione riceve (u, v): il centro del pixel in unità della griglia di prima (12 × 14, le prime righe sopra il carico) e c, il colore del tipo; null = vuoto [disegno Claude]
const GIFT_PIX = {
  frags(u, v, c) {                               // tessera di puzzle col nastro: incastro tondo sopra e a destra, rientro a sinistra
    const knobT = (u - 6) ** 2 + (v - 2.3) ** 2 <= 1.4, knobR = (u - 11.3) ** 2 + (v - 8) ** 2 <= 1.3, notch = (u - 0.9) ** 2 + (v - 8) ** 2 <= 1.4;
    const body = u >= 1 && u <= 11 && v >= 3 && v <= 13 && !notch;
    if (!body && !knobT && !knobR) return null;
    if (body && (Math.abs(u - 6) < 0.8 || Math.abs(v - 8) < 0.8)) return Math.abs(u - 6) > 0.5 && Math.abs(v - 8) > 0.5 ? "#c99a2e" : "#ffd166";   // nastro con i bordi
    if ((u - 3) ** 2 + (v - 5) ** 2 < 0.7) return "#ffe3f0";   // riflesso
    return v < 3.6 || u < 1.6 || (knobT && v < 1.8) ? "#ff9cca" : v > 12.4 || u > 10.4 ? "#a8306e" : c;
  },
  arsenal(u, v, c) {                             // cassa di assi con il chip e i suoi piedini
    if (v < 3 || v > 13 || u < 0 || u > 12) return null;
    if (u >= 4 && u <= 8 && v >= 6 && v <= 10) {   // chip
      if (u >= 5 && u <= 7 && v >= 7 && v <= 9) return (u - 6) ** 2 + (v - 8) ** 2 < 0.35 ? "#d9fff0" : "#3fe0a0";
      return u < 4.5 || v < 6.5 ? "#33416a" : "#141c34";
    }
    if ((u > 3 && u < 4 || u > 8 && u < 9) && [6.8, 8, 9.2].some((k) => Math.abs(v - k) < 0.3)) return "#e8eefc";   // piedini
    if (v < 3.6 || u < 0.6) return "#cfdcff";
    if (v > 12.4 || u > 11.4) return "#3c5590";
    if (Math.abs(v - 5.9) < 0.3 || Math.abs(v - 10.1) < 0.3) return "#5a73b0";   // giunture delle assi
    if ((u < 1.2 || u > 10.8) && [4.3, 11.7].some((k) => Math.abs(v - k) < 0.35)) return "#e8eefc";   // chiodi
    return c;
  },
  seals(u, v, c) {                               // cofanetto a rombo a facce, chiusura dorata con la gemma
    const du = u - 6, dv = v - 8, d = Math.abs(du) + Math.abs(dv); if (d > 6.3) return null;
    if (Math.abs(dv) < 0.65) { if (du * du + dv * dv < 1.1) return du * du + dv * dv < 0.3 ? "#ffffff" : "#ff5fa8"; return d > 5.6 ? "#a87a1e" : "#ffd166"; }
    if (d > 5.6) return dv < 0 ? "#e8d8ff" : "#4a2a80";
    return dv < 0 ? (du < 0 ? "#efe2ff" : c) : (du < 0 ? "#8f6ad0" : "#6a44a8");
  },
  aid(u, v, c) {                                 // capsula medica con la croce bianca e la cupola di vetro dello scudo
    if (v >= 8.3 && v <= 13 && u >= 0.4 && u <= 11.6) {   // capsula ad angoli tondi
      const cx = Math.min(Math.max(u, 1.9), 10.1), cy = Math.min(Math.max(v, 9.8), 11.5); if ((u - cx) ** 2 + (v - cy) ** 2 > 2.25) return null;
      if ((Math.abs(u - 6) < 0.85 && v > 8.9 && v < 12.4) || (Math.abs(v - 10.65) < 0.85 && Math.abs(u - 6) < 2.4)) return "#ffffff";
      return v < 9 ? "#b6f7dc" : v > 12.3 ? "#1f8a62" : c;
    }
    const r2 = (u - 6) ** 2 + (v - 8.3) ** 2;
    if (v < 8.3 && r2 <= 5.6 * 5.6) {           // cupola: bordo luminoso, vetro scuro, riflesso in alto a sinistra
      if (r2 >= 4.8 * 4.8) return "#7ff6c8";
      if (r2 >= 3.3 * 3.3 && r2 <= 4 * 4 && u < 5 && v < 6.5) return "#e8fff6";
      return "#2a6e5c";
    }
    return null;
  },
  cards(u, v, c) {                               // tre carte a ventaglio: davanti quella al centro (faccia con il seme), ai lati i dorsi del colore del tipo
    for (const a of [0, -0.62, 0.62]) {
      const dx = u - 6, dy = v - 13.5, x = dx * Math.cos(a) + dy * Math.sin(a), y = -dx * Math.sin(a) + dy * Math.cos(a);
      if (Math.abs(x) > 2.9 || y < -12 || y > -1.8) continue;
      const edge = Math.abs(x) > 2.4 || y < -11.5 || y > -2.3;
      if (a) return edge ? "#8a6216" : Math.abs(x) > 1.6 || y < -10.6 || y > -3.2 ? "#ffe9a8" : c;   // dorso: cornice chiara e centro colorato
      if (edge) return "#a87a1e";
      if (Math.abs(x) + Math.abs(y + 7) * 0.7 < 1.5) return "#e0405a";   // seme a rombo al centro
      if ((x + 1.5) ** 2 + (y + 10.3) ** 2 < 0.25 || (x - 1.5) ** 2 + (y + 3.7) ** 2 < 0.25) return "#e0405a";   // semi piccoli negli angoli
      return "#fff8e6";
    }
    return null;
  },
};
// fuoco in shader (1.57.0, DESIGN.md § 6 “Fuoco in shader”, app/bloom.js): con WebGL le fiamme non si disegnano subito, si raccolgono come sorgenti
// di calore durante il mondo e si incollano tutte insieme (fireFlush, una volta per fotogramma, sopra le entità e sotto l’HUD); senza WebGL
// fireGL() è null e si disegnano le fiamme a pixel di prima. Dove si aggiunge altro fuoco (ranger, combo): F.add(x, y, raggio, calore, dx, dy),
// con le sorgenti distanti circa metà del raggio e calore fino a 1 (più fitte il cuore satura in bianco); una sorgente da sola (una lingua) vuole calore 2–4.
// 1.57.3: solo mentre si disegna il mondo (fireOpen); fuori (icone delle torrette nelle carte, menu) le fiamme restano a pixel
let fireOpen = false;
const fireGL = () => (fireOpen && typeof FIRE !== "undefined" && FIRE && FIRE.ok ? FIRE : null);
function fireFlush() {
  const F = fireGL(); fireOpen = false; if (!F || !F.count()) return;
  const b = F.render(typeof clock === "number" ? clock : 0); if (!b) return;
  ctx.imageSmoothingEnabled = false; ctx.drawImage(F.canvas, b.x, b.y, b.w, b.h, b.x, b.y, b.w, b.h); ctx.imageSmoothingEnabled = true;
}
// scia a pixel (1.54.0): il ripiego senza WebGL
function fireTrailPx(pts, trailT) {
  // una colonna di pixel da 1 per ogni pixel di strada: altezza dall’età della scia (q) e da un rumore che scorre; colori dal cuore chiaro alla punta rossa;
  // i rettangoli si raccolgono per colore e opacità e si riempiono insieme (pochi fill anche con scie lunghe)
  const B = new Map(), add = (col, a, x, y, h) => { if (h <= 0) return; const k = col + "|" + Math.round(a * 4); let r = B.get(k); if (!r) B.set(k, r = []); r.push(x, y, h); };
  const t = clock, t0 = Math.floor(clock * 10);
  const column = (x, y, q) => {
    const X = Math.round(x), Y = Math.round(y + 5);
    // lingue a punta: un’onda che si piega (tongue) più un tremito veloce, elevate a potenza per avere punte strette e valli basse
    const tongue = 0.5 + 0.5 * Math.sin(X * 0.42 + Y * 0.2 + t * 9 + Math.sin(X * 0.13 - t * 2.1) * 3), jit = 0.5 + 0.5 * Math.sin(X * 1.3 - t * 14 + Y);
    const nz = clamp(tongue * 0.8 + jit * 0.25, 0, 1), H = Math.round((4 + 17 * q) * (0.22 + 1.05 * Math.pow(nz, 1.7))), a = Math.min(1, q * 1.6);
    const jb = (hash2(X, t0) - 0.5) * 0.14, cut = (f) => Math.round(H * clamp(f + jb, 0, 1));   // confini dei colori irregolari
    add("#5a1a1a", a * 0.8, X, Y, 1);                                   // brace alla base
    add(q > 0.45 ? "#fff6d0" : "#ffd166", a, X, Y - cut(0.22), cut(0.22));
    add("#ffd166", a, X, Y - cut(0.45), cut(0.45) - cut(0.22));
    add("#ff8a3d", a, X, Y - cut(0.7), cut(0.7) - cut(0.45));
    add("#d8443a", a, X, Y - cut(0.9), cut(0.9) - cut(0.7));
    add("#8a2a30", a * 0.6, X, Y - H, H - cut(0.9));
    if (hash2(X, t0) > 0.93) add("#ff8a3d", a * 0.7, X, Y - H - 2 - Math.floor(hash2(t0, X) * 3), 1);   // lingua staccata che vola via
  };
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = clamp(p.t / trailT, 0, 1), n2 = pts[i + 1];
    if (n2 && Math.hypot(n2.x - p.x, n2.y - p.y) <= 40) {           // tratto continuo fino al punto dopo (q sfuma tra i due)
      const q2 = clamp(n2.t / trailT, 0, 1), n = Math.max(1, Math.round(Math.max(Math.abs(n2.x - p.x), Math.abs(n2.y - p.y))));
      for (let k = 0; k < n; k++) column(p.x + (n2.x - p.x) * k / n, p.y + (n2.y - p.y) * k / n, q + (q2 - q) * k / n);
    } else for (let k = -6; k <= 6; k++) column(p.x + k, p.y, q * (1 - Math.abs(k) / 9));   // punto da solo (o l’ultimo): una fiammata larga
    const s0 = Math.floor(p.x * 7 + p.y * 3);
    for (let k = 0; k < 2; k++) {              // faville che salgono e si spengono
      const h = ((t * 22 + hash2(s0, k + 9) * 40) % 22), sx = p.x + (hash2(k, s0 + 3) - 0.5) * 12 + Math.sin(t * 5 + k) * 1.5;
      pxDot(sx, p.y - 10 - h, h < 11 ? "#fff0b0" : "#ffb347", q * (1 - h / 22));
    }
    light(p.x, p.y, 20 * q + 4, "#ff7a3d", 0.45 * q);
  }
  for (const [k, r] of B) {
    const [col, a] = k.split("|"); ctx.globalAlpha = a / 4; ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < r.length; i += 3) ctx.rect(r[i], r[i + 1], 1, r[i + 2]);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
const baseRangerFlame = FX.rangerFlame;
// teletrasporto a pixel (1.58.3) [Claude]: i pixel veri del disegno del nemico, presi una volta disegnandolo in un riquadro pulito del Canvas
// e rimettendo subito lo sfondo; un pixel del gioco per particella (al massimo ~700)
function tpPixels(e, x0, y0, c, look) {
  if (typeof ctx.getTransform !== "function" || typeof ctx.getImageData !== "function") return null;
  const m = ctx.getTransform(), R = Math.ceil(e.def.r * 1.6) + 3;
  if (!m || !m.a || m.b || m.c) return null;
  const bx = Math.max(0, Math.floor(m.a * (x0 - R) + m.e)), by = Math.max(0, Math.floor(m.d * (y0 - R) + m.f));
  const bw = Math.min(cv.width - bx, Math.ceil(m.a * R * 2)), bh = Math.min(cv.height - by, Math.ceil(m.d * R * 2));
  if (bw <= 0 || bh <= 0) return null;
  let img;
  try {
    const save = ctx.getImageData(bx, by, bw, bh);
    ctx.save(); ctx.globalAlpha = 1; ctx.clearRect(x0 - R, y0 - R, R * 2, R * 2);
    const ox = e.x, oy = e.y, hid = e.tpHide; e.x = x0; e.y = y0; e.tpHide = 0;
    tpGrab = true; try { enemyBody(e, c, look); } finally { tpGrab = false; }
    e.x = ox; e.y = oy; e.tpHide = hid; ctx.restore();
    img = ctx.getImageData(bx, by, bw, bh); ctx.putImageData(save, bx, by);
  } catch (err) { return null; }
  if (!img || !img.data) return null;
  const out = [];
  for (let gy = -R; gy < R; gy++) for (let gx = -R; gx < R; gx++) {
    const px = Math.floor(m.a * (x0 + gx + 0.5) + m.e) - bx, py = Math.floor(m.d * (y0 + gy + 0.5) + m.f) - by;
    if (px < 0 || py < 0 || px >= bw || py >= bh) continue;
    const i = (py * bw + px) * 4; if (img.data[i + 3] < 120) continue;
    out.push({ u: gx, v: gy, c: "rgb(" + img.data[i] + "," + img.data[i + 1] + "," + img.data[i + 2] + ")", h: hash2(gx + 50, gy + 50) });
  }
  if (out.length > 700) { const k = Math.ceil(out.length / 700); return out.filter((p, i) => i % k === 0); }
  return out;
}
Object.assign(FX, {
  // Disruption Drone · Scarica distruttiva (1.58.4) [Claude]: con la composizione WebGL lo spazio implode sul nemico (0,1 s) e poi esplode
  // in un’onda che si allarga e si spegne; senza WebGL resta solo l’anello
  discharge(o) {
    const T = 0.4 - o.t, r = o.r + 10;
    if (o.big) {                                 // Doppia scarica (1.58.8) [Claude]: la seconda è più forte: lampo, onda a pixel che si allarga, spazio scosso di più
      const fc = TYPES.force.color, q = T / 0.4, R = r * (1 + 2.4 * q);
      if (T < 0.12) { const a = 1 - T / 0.12; ctx.globalAlpha = a; ctx.fillStyle = "#ffffff"; const h = Math.round(r * 0.5);
        ctx.fillRect(Math.round(o.x) - h, Math.round(o.y) - 1, h * 2 + 1, 3); ctx.fillRect(Math.round(o.x) - 1, Math.round(o.y) - h, 3, h * 2 + 1); }
      const n = 28;
      for (let i = 0; i < n; i++) { const an = i / n * 6.283 + hash2(i, 7) * 0.2, rr = R * (0.92 + 0.08 * hash2(i, 9));
        ctx.globalAlpha = 0.9 * (1 - q); ctx.fillStyle = i % 3 ? fc : "#ffffff"; ctx.fillRect(Math.round(o.x + Math.cos(an) * rr), Math.round(o.y + Math.sin(an) * rr), 2, 2); }
      ctx.globalAlpha = 1; light(o.x, o.y, R * 1.4, fc, 0.9 * (1 - q));
    }
    // 1.58.19 [deciso] (Marco: la distorsione delle esplosioni sul telefono non gli piace): niente deformazione, un anello di luce sottile che si allarga
    if (T > 0.06) { const q = Math.min(1, (T - 0.06) / 0.34); shockRing(o.x, o.y, r * (o.big ? 1.6 + 3.2 * q : 1.2 + 2.2 * q), (o.big ? 0.9 : 0.7) * (1 - q), "#e8f4ff"); }
  },
  // esplosioni (1.58.8) [Claude]: onda d’urto che si allarga e spinge via lo spazio (solo con WebGL; l’anello resta)
  shock(o) {                                     // 1.58.19 [deciso] (Marco): niente deformazione; anello di luce sottile, a pixel, anche senza WebGL
    const q = 1 - o.t / 0.35, e = q * (2 - q);
    shockRing(o.x, o.y, o.r * (0.6 + 1.1 * e), Math.min(1, 0.85 * o.k) * (1 - q), "#fff0d8");
  },
  // morte di boss e mini-boss (1.58.11) [Claude]: per un attimo il corpo resta, trema e si crepa di raggi di luce con piccoli scoppi; poi lo scoppio
  // finale: lampo, palla di fuoco a pixel che si allarga e si spegne, schegge del colore del tipo che volano via e, con WebGL, lingue di fuoco
  // in shader verso fuori (l’onda d’urto parte dalla logica, con later). o.pre = durata della prima parte, o.T = durata totale
  bossBoom(o) {
    const e = o.e, age = o.T - o.t, c = o.c, P = ramp(c), bx = e.def.box ? e.def.box[0] : o.r, by = e.def.box ? e.def.box[1] : o.r;
    const r = Math.sqrt(bx * by);                   // sui giganti piatti (box: disco, nave) crepe e scoppio seguono la forma, non il raggio
    if (age < o.pre) {                              // 1: il corpo si crepa
      const q = age / o.pre, sh = Math.round((1 + q * 3) * (hash2(Math.floor(age * 30), 7) - 0.5) * 2);
      const x0 = e.x; e.x = o.x + sh; e.flash = 0;
      try { enemyBody(e, TYPES[e.adT || e.def.type].color, e.def.look || "rock"); } finally { e.x = x0; }
      for (let k = 0; k < 7; k++) {                 // crepe di luce dal centro, sempre più lunghe
        const an = hash2(k, o.seed) * 6.283, L = 0.9 * bx * by / Math.hypot(by * Math.cos(an), bx * Math.sin(an)) * Math.min(1, q * 1.4 + hash2(k + 9, o.seed) * 0.2);
        for (let d = 0; d < L; d += 2) {
          const w = Math.sin(d * 0.3 + k) * 2, px = o.x + sh + Math.cos(an) * d - Math.sin(an) * w, py = o.y + Math.sin(an) * d + Math.cos(an) * w;
          pxDot(px - Math.sin(an) * 2, py + Math.cos(an) * 2, "#ff9a3d", 0.9); pxDot(px + Math.sin(an) * 2, py - Math.cos(an) * 2, "#ff9a3d", 0.9);
          pxDot(px, py, d < L * 0.7 ? "#ffffff" : "#ffe08a", 1);
        }
        ctx.globalAlpha = 1; light(o.x + sh + Math.cos(an) * L, o.y + Math.sin(an) * L, 8 + r * 0.15, "#ffb347", 0.6);
      }
      for (let k = 0; k < 4; k++) {                 // piccoli scoppi sul corpo, uno dopo l’altro
        const t0 = k / 5, u = (q - t0) * 4; if (u < 0 || u > 1) continue;
        const px = o.x + (hash2(k + 21, o.seed) - 0.5) * bx * 1.2, py = o.y + (hash2(k + 33, o.seed) - 0.5) * by * 1.2, R = Math.max(3, (4 + r * 0.25) * Math.sin(u * Math.PI));
        for (let v = -R; v <= R; v += 2) for (let h = -R; h <= R; h += 2) if (h * h + v * v <= R * R) pxDot(px + h, py + v, h * h + v * v < R * R * 0.3 ? "#ffffff" : "#ffd27a", 1 - u * 0.5, 2);
        ctx.globalAlpha = 1; light(px, py, R * 3, "#ffd27a", 0.7 * (1 - u));
      }
      ctx.globalAlpha = 1; light(o.x, o.y, r * 1.4, c, 0.25 + 0.5 * q);
      return;
    }
    const q = (age - o.pre) / (o.T - o.pre), R = r * (0.6 + 1.1 * q * (2 - q));   // 2: lo scoppio
    for (let v = -R; v <= R; v += 3) for (let h = -R; h <= R; h += 3) {
      const d2 = (h * h + v * v) / (R * R); if (d2 > 1) continue;
      const n = hash2(Math.round(h / 3) + 50, Math.round(v / 3) + 50 + o.seed);
      if (n < q * 1.1 + d2 * 0.4) continue;         // la palla si sfilaccia dal bordo e si spegne
      pxDot(o.x + h, o.y + v, d2 < 0.25 * (1 - q) ? "#ffffff" : d2 < 0.55 ? "#ffd27a" : n > 0.8 ? c : "#ff8a3d", 1 - q * 0.6, 3);
    }
    for (let k = 0; k < 28; k++) {                  // schegge
      const an = hash2(k + 70, o.seed) * 6.283, sp = (0.6 + hash2(k + 90, o.seed)) * (r + 60), d = r * 0.3 + sp * q * (1.6 - q * 0.6), n = 2 + Math.floor(hash2(k + 110, o.seed) * (r > 60 ? 5 : 3));
      const x = Math.round(o.x + Math.cos(an) * d), y = Math.round(o.y + Math.sin(an) * d + 40 * q * q);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pxDot(x + i, y + j, j === 0 ? P[4] : P[2], 1 - q);
    }
    const F = fireGL();
    if (F && q < 0.6) for (let k = 0; k < (r > 60 ? 10 : 6); k++) { const an = k / (r > 60 ? 10 : 6) * 6.283 + o.seed; F.add(o.x + Math.cos(an) * R * 0.7, o.y + Math.sin(an) * R * 0.7, Math.max(3, r * 0.12), 3 * (1 - q / 0.6), Math.cos(an), Math.sin(an)); }
    ctx.globalAlpha = 1; light(o.x, o.y, R * 1.3, "#ffd27a", 0.6 * (1 - q) * (1 - q));
  },
  // Meteorite e Asteroide maggiore · scissione (1.58.11) [Claude]: crepa verticale di luce che si assottiglia e svanisce, 22 schegge di roccia (blocchi
  // di 2–5 px, 6–13 sul meteorite, scuri col bordo acceso, braci sul meteorite) che volano ai lati e ricadono. Niente distorsioni dello spazio (Marco: una roccia che si spacca è un’altra cosa)
  splitBurst(o) {
    const q = 1 - o.t / 0.7, r = o.r;
    const hw = Math.max(1, Math.round((1 - q) * r * 0.06));       // crepa: bianca al centro, del tipo ai lati, sempre più sottile
    for (let y = -r * 0.9; y <= r * 0.9; y += 2) {
      const jx = Math.round(Math.sin(y * 0.21 + o.seed) * r * 0.04);
      for (let i = -hw; i <= hw; i++) pxDot(o.x + jx + i, o.y + y, Math.abs(i) < hw * 0.5 ? "#ffffff" : o.c, (1 - q) * (1 - Math.abs(y) / r));
    }
    ctx.globalAlpha = 1; light(o.x, o.y, r * 0.9, o.c, 0.8 * (1 - q));   // luce prima delle schegge, così non le sbiadisce
    const P = ramp("#5c6378");
    for (let k = 0; k < 22; k++) {
      const sd = k % 2 ? 1 : -1, h1 = hash2(k, o.seed | 0), h2 = hash2(k + 31, o.seed | 0), h3 = hash2(k + 57, o.seed | 0);
      // partono dalla metà alta della crepa, saltano verso l’alto e ricadono, così si vedono contro il cielo e non sulla roccia chiara
      const d = (0.35 + 0.65 * h1) * (r * 0.6 + 70), x = Math.round(o.x + sd * (4 + d * q)), y = Math.round(o.y - r * (0.15 + 0.6 * h2) - (50 + 70 * h3) * q + 170 * q * q);
      const n = (o.giant ? 6 : 2) + Math.floor(h3 * (o.giant ? 8 : 4)), a = q < 0.75 ? 1 : (1 - q) * 4;
      for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) {
        if ((u === 0 || u === n - 1) && (v === 0 || v === n - 1) && n > 2) continue;   // spigoli smussati
        const edge = v === 0 || u === (sd > 0 ? 0 : n - 1);       // bordo verso la crepa: acceso (brace sul meteorite)
        pxDot(x + u, y + v, edge ? (o.giant ? "#ff8a3d" : P[1]) : v === n - 1 ? P[4] : P[3], a);
      }
    }
    ctx.globalAlpha = 1;
  },
  // speciale energy · colpo annullato dall’immunità (1.58.10) [Claude]: con WebGL un’increspatura parte dal punto sull’esagono e si allarga
  immuneRipple(o) {
    const q = 1 - o.t / 0.3;
    if (typeof bloomWarp === "function") bloomWarp(o.x, o.y, 6 + 14 * q, 0.6 * (1 - q), 0, -0.5);
    pxDot(o.x, o.y, "#ffffff", 1 - q); ctx.globalAlpha = 1;
  },
  // Disco volante · assorbimento (1.58.10) [Claude]: 6 scintille elettriche cadono a spirale nel punto; con WebGL un piccolo risucchio locale
  absorbPull(o) {
    const q = 1 - o.t / 0.3, c = TYPES.electric.color;
    for (let i = 0; i < 6; i++) {
      const an = o.seed + i * 1.047 + q * 2.2, d = 22 * (1 - q) + 2;
      pxDot(o.x + Math.cos(an) * d, o.y + Math.sin(an) * d * 0.6, i % 2 ? "#fffbea" : c, 1 - q * 0.5);
    }
    ctx.globalAlpha = 1; light(o.x, o.y, 14, c, 0.6 * (1 - q));
    // risucchio solo locale (Marco: la forma della navicella non deve cambiare): raggio piccolo che si chiude, nessuna torsione
    if (typeof bloomWarp === "function") bloomWarp(o.x, o.y, 11 - 5 * q, 0.7 * Math.sin(Math.PI * Math.min(1, q * 1.4)), 0, 0.55);
  },
  // Hive · Colpi di forza (1.58.8) [Claude]: urto sul colpito, archetto di pixel verso l’alto (la spinta) e, con WebGL, spazio spinto via
  forcePush(o) {
    const q = 1 - o.t / 0.25, fc = TYPES.force.color, r = o.r * 0.7 + 8 * q, yy = o.y - 6 * q;
    for (let i = 0; i < 2; i++) pxEllipse(o.x, yy - i * 3, r - i * 2, (r - i * 2) * 0.45, i ? fc : q < 0.35 ? "#ffffff" : "#e6d4ff", (1 - q) * (1 - i * 0.3), Math.PI * 1.1, Math.PI * 1.9);
    for (let i = 0; i < 5; i++) { const an = Math.PI * (1.2 + 0.15 * i); pxDot(o.x + Math.cos(an) * (r + 4 * q), yy + Math.sin(an) * (r + 4 * q) * 0.9 - 3, i % 2 ? fc : "#ffffff", 1 - q); }
    ctx.globalAlpha = 1; light(o.x, yy - 3, o.r + 10, fc, 0.8 * (1 - q));
    if (typeof bloomWarp === "function") bloomWarp(o.x, o.y - o.r * 0.3, o.r + 8 + 10 * q, 0.9 * (1 - q), 0, -0.7);
  },
  // Disruption Drone · Salva di schegge (1.58.7) [Claude]: il drone spara con un colpo che deforma lo spazio verso l’interno (lampo, scintille, onda)
  salvoShock(o) {
    const T = 0.3 - o.t, q = T / 0.3, fc = TYPES.force.color;
    if (q < 0.4) { ctx.globalAlpha = 1 - q / 0.4; ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(o.x) - 2, Math.round(o.y) - 3, 5, 7); }
    for (let i = 0; i < 6; i++) {
      const an = (o.dir > 0 ? 0 : Math.PI) + (hash2(i, 3) - 0.5) * 1.6, d = 4 + q * 18 * (0.6 + 0.4 * hash2(i, 5));
      ctx.globalAlpha = 1 - q; ctx.fillStyle = i % 2 ? "#ffffff" : fc; ctx.fillRect(Math.round(o.x + Math.cos(an) * d), Math.round(o.y + Math.sin(an) * d), 1, 1);
    }
    ctx.globalAlpha = 1; light(o.x + o.dir * 6, o.y, 22, fc, 0.8 * (1 - q));
    if (typeof bloomWarp === "function") bloomWarp(o.x + o.dir * (6 + 26 * q), o.y, 12 + 20 * q, 0.8 * (1 - q), 0, -0.6);
  },
  // Teletrasporto (Disruption Drone e combo, varchi del wormhole; 1.58.3) [Claude]: il nemico si disgrega a righe dall’alto, i pixel si sparpagliano
  // un poco, volano all’arrivo e lo ricompongono; il nemico vero si vede di nuovo quando l’ultimo pixel è arrivato (0,4 s)
  teleport(o) {
    const e = o.e, T = 0.4 - o.t, look = e.def.look || "rock", c = TYPES[e.adT || e.def.type].color, fc = TYPES.force.color;
    if (!o.px) { o.px = tpPixels(e, o.x0, o.y0, c, look) || []; o.R = Math.ceil(e.def.r * 1.6) + 3; }
    e.tpHide = o.t > 0.02 && o.px.length && !e.dead ? 1 : 0;
    if (!o.px.length || e.dead) return;
    const R = o.R;
    for (const p of o.px) {
      const dl = (p.v + R) / (2 * R) * 0.12 + p.h * 0.04, tl = clamp((T - dl) / 0.24, 0, 1);
      const s = clamp(tl / 0.35, 0, 1), q = clamp((tl - 0.25) / 0.65, 0, 1), ez = q * q * (3 - 2 * q);
      const jx = (p.h - 0.5) * 8 * s * (1 - ez), jy = (hash2(p.u, p.v + 7) - 0.5) * 6 * s * (1 - ez) - 3 * s * (1 - ez);
      const x = o.x0 + p.u + (e.x - o.x0) * ez + jx, y = o.y0 + p.v + (e.y - o.y0) * ez + jy;
      ctx.globalAlpha = 1; ctx.fillStyle = q > 0.1 && q < 0.9 && p.h > 0.6 ? (p.h > 0.85 ? "#ffffff" : fc) : p.c;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    ctx.globalAlpha = 1;
    light(o.x0, o.y0, e.def.r * 2.2, fc, 0.6 * clamp(1 - T / 0.2, 0, 1));
    light(e.x, e.y, e.def.r * 2.2, fc, 0.6 * clamp((T - 0.2) / 0.2, 0, 1));
  },
  ring(o, x, y, r1, color, life) {               // anello che si stringe e svanisce (esplosioni, impatti); HD-2D: lampo e schegge a pixel
    const k = clamp(o.t / life, 0, 1), rr = r1 * (1 - k * 0.9);
    pxEllipse(x, y, rr, rr, color, k); if (rr > 6) pxEllipse(x, y, rr - FXP, rr - FXP, "#fff3c0", k * 0.5, 0, null, 2);
    ctx.globalAlpha = k;
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + x * 0.1, d = r1 * (0.3 + (1 - k) * 0.9);
      ctx.fillStyle = i % 2 ? color : "#fff3c0"; ctx.fillRect(Math.round((x + Math.cos(a) * d) / FXP) * FXP, Math.round((y + Math.sin(a) * d) / FXP) * FXP, FXP, FXP);
    }
    ctx.globalAlpha = 1; light(x, y, r1 * 1.8, color, k * k);
  },
  bolt(o, pts, color, life, w) {                 // fulmine a zig-zag; HD-2D: alone additivo, tratto a pixel con il nucleo chiaro, lampo alle estremità
    const a = clamp(o.t / life, 0, 1);
    glowPath(pts, color, (w || 2) * 1.6, a);
    for (let i = 1; i < pts.length; i++) pxLine(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, i % 2 ? "#ffffff" : color, a);
    ctx.globalAlpha = 1; light(pts[pts.length - 1].x, pts[pts.length - 1].y, 22, color, a); light(pts[0].x, pts[0].y, 14, color, 0.5 * a);
    if (typeof bloomWarp === "function" && pts.length > 1) {   // 1.58.8 [Claude]: con WebGL l’aria trema lungo il ramo e l’impatto dà un colpo che spinge via lo spazio
      const e = pts[pts.length - 1], q = 1 - a, n = Math.min(3, pts.length - 2);
      bloomWarp(e.x, e.y, 14 + 18 * q, 0.9 * a, 0, -0.7);
      for (let i = 1; i <= n; i++) { const p = pts[Math.round(i * (pts.length - 1) / (n + 1))]; bloomWarp(p.x, p.y, 9, 0.35 * a, 0.6 * Math.sin(o.t * 60 + i), 0.1); }
    }
  },
  teslaOrb(o) {                                  // Teslacoil · Sfera statica: area elettrica trasparente (non copre i nemici); HD-2D: bordo a pixel che pulsa, archi a pixel, nucleo
    const k = Math.min(1, o.t / 0.5), age = o.age, r = o.r, x = o.x, y = o.y, c = TYPES.electric.color, t0 = Math.floor(age * 16);
    const fl = 0.75 + 0.25 * Math.sin(age * 43) * Math.sin(age * 17 + 1);
    disc(x, y, r, c, 0.05 * fl * k);             // dalla 1.54.0 senza il cerchio a pixel sul bordo (Marco): restano velo, archi e nucleo
    for (let j = 0; j < 5; j++) {                // archi dal nucleo verso il bordo, che cambiano forma 16 volte al secondo
      const a0 = age * (j % 2 ? 3 : -2.5) + j * 1.257; let px = x + Math.cos(a0) * 4, py = y + Math.sin(a0) * 4;
      for (let i = 1; i <= 4; i++) {
        const rr = 4 + (r * 0.85 - 4) * i / 4, aa = a0 + (hash2(i + j * 5, t0) - 0.5) * 0.6, nx = x + Math.cos(aa) * rr, ny = y + Math.sin(aa) * rr;
        pxLine(px, py, nx, ny, i < 3 ? "#fff6b0" : c, (0.4 + 0.5 * hash2(j, t0)) * k); px = nx; py = ny;
      }
    }
    ctx.globalAlpha = 1; pixelOrb(x, y, 1, "#fff6b0", age);
    light(x, y, r * 1.6, c, 0.45 * k * fl);
    if (typeof bloomWarp === "function") bloomWarp(x, y, r * 0.9, 0.3 * k * fl, 0.5 * Math.sin(age * 37) * Math.sin(age * 13), 0.08 * Math.sin(age * 29));   // 1.58.9 [Claude]: l’aria crepita
  },
  fireField(o) {                                 // Sky Guard · Area infuocata; HD-2D: brace a terra (ovale in prospettiva), lingue di fuoco a pixel, scintille, luce calda;
    // dalla 1.57.1 le fiamme in shader [Claude]: una sorgente di calore per ogni lingua del disegno a pixel (sul bordo dell’ovale
    // e cinque più grandi al centro), che pulsa, fiamme verso l’alto;
    // la brace a terra e la luce restano del Canvas. Senza WebGL le lingue a pixel di prima
    const fade = Math.min(1, o.t / 0.5, o.age / 0.15), r = o.r, x = o.x, y = o.y, ry = r * 0.62, F = fireGL();
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(120,30,30,0.55)"); g.addColorStop(0.7, "rgba(70,18,40,0.4)"); g.addColorStop(1, "rgba(40,10,30,0)");
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(x, y); ctx.scale(1, ry / r); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.fill(); ctx.restore();
    const t0 = Math.floor(o.age * 8);
    for (let k = 0; k < 18; k++) {                // braci che pulsano
      const a = hash2(k, 31) * 6.2832, d = Math.sqrt(hash2(k, 32)) * 0.9, on = hash2(k, t0) > 0.35;
      ctx.globalAlpha = fade * (on ? 1 : 0.5); ctx.fillStyle = on ? "#ffb347" : "#c2433a";
      ctx.fillRect(Math.round((x + Math.cos(a) * d * r) / FXP) * FXP, Math.round((y + Math.sin(a) * d * ry) / FXP) * FXP, FXP, FXP);
    }
    ctx.globalAlpha = 1;
    if (F) {
      const n = Math.max(7, Math.round(r / 4.5));
      for (let k = 0; k < n; k++) {               // fuochi sul bordo dell’ovale, uno per lingua come nel disegno a pixel
        const an = Math.PI + k * 6.2832 / n, f = 0.5 + 0.5 * Math.sin(o.age * 9 + k * 1.7);
        F.add(x + Math.cos(an) * r * 0.8, y + Math.sin(an) * ry * 0.8 + 2, 5, fade * (2 + 1.2 * f), 0, -1);   // da sola: calore oltre 1
      }
      for (let k = 0; k < 5; k++) {                // fuochi più grandi al centro
        const an = k * 1.9 + 0.6, d = 0.12 + 0.12 * k, f = 0.5 + 0.5 * Math.sin(o.age * 11 + k * 2.3);
        F.add(x + Math.cos(an) * d * r, y + Math.sin(an) * d * ry + 2, 6, fade * (2.8 + 1.2 * f), 0, -1);
      }
      const fl = 0.85 + 0.15 * Math.sin(o.age * 13) * Math.sin(o.age * 7 + 1);
      light(x, y - 4, r * 2.4 * fl, "#ff7a3d", 0.75 * fade); light(x, y - 6, r * 1.1, "#ffd27a", 0.5 * fade * fl);
      return;
    }
    const n = Math.max(7, Math.round(r / 4.5));
    for (let k = 0; k < n; k++) {                 // lingue sul bordo dell’ovale (prima quelle dietro)
      const a = Math.PI + k * 6.2832 / n, f = 0.5 + 0.5 * Math.sin(o.age * 9 + k * 1.7);
      pixelFlame(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * ry * 0.82, 8 + 8 * f, 3.5, fade, k);
    }
    for (let k = 0; k < 4; k++) {                 // lingue alte al centro
      const a = k * 1.9 + 0.6, d = 0.15 + 0.12 * k, f = 0.5 + 0.5 * Math.sin(o.age * 11 + k * 2.3);
      pixelFlame(x + Math.cos(a) * d * r, y + Math.sin(a) * d * ry, 14 + 10 * f, 5, fade, k + 20);
    }
    for (let k = 0; k < 7; k++) {                 // scintille che salgono
      const sy = (o.age * 30 + k * 11) % 34, sx = x + (hash2(k, 41) - 0.5) * r * 1.4 + Math.sin(o.age * 3 + k) * 3;
      ctx.globalAlpha = fade * (1 - sy / 34); ctx.fillStyle = "#ffe8b0"; ctx.fillRect(Math.round(sx / FXP) * FXP, Math.round((y - 6 - sy) / FXP) * FXP, FXP, FXP);
    }
    ctx.globalAlpha = 1;
    const fl = 0.85 + 0.15 * Math.sin(o.age * 13) * Math.sin(o.age * 7 + 1);
    light(x, y - 4, r * 2.4 * fl, "#ff7a3d", 0.75 * fade); light(x, y - 6, r * 1.1, "#ffd27a", 0.5 * fade * fl);
  },
  hiveShot(o) {                                  // Hive · colpo del drone: lv1 punto viola, lv2 rombo più grande e chiaro, lv3 stella rosa; HD-2D: a pixel con la scia e la luce
    const c = ["#b07cff", "#d9a4ff", "#ff9be6"][o.lvl - 1];
    pxLine(o.px, o.py, o.x, o.y, c, 0.5); ctx.globalAlpha = 1;
    const G = [["kk", "kk"], [".k.", "kwk", ".k."], ["..k..", ".kwk.", "kwwwk", ".kwk.", "..k.."]][o.lvl - 1];
    const sp = fineSprite("hiveShot:" + o.lvl, G, { k: c, w: "#ffffff" });   // pixel da 1 (1.51.0)
    blit(sp, o.x, o.y, sp.width / 2, sp.height / 2, false, 1);
    light(o.x, o.y, 8 + o.lvl * 4, c, 0.8);
    // 1.58.12 [Claude]: scia a cometa (ultime posizioni del disegno, o.fxTr) e lampo sul drone alla partenza
    const T = o.fxTr || (o.fxTr = []); T.unshift({ x: o.x, y: o.y }); if (T.length > 5) T.pop();
    for (let i = 1; i < T.length; i++) { const f = i / T.length; pxLine(T[i - 1].x, T[i - 1].y, T[i].x, T[i].y, i === 1 ? "#ffffff" : c, 0.8 * (1 - f)); }
    if (o.t < 0.05) { const k = 1 - o.t / 0.05, x0 = T[T.length - 1].x, y0 = T[T.length - 1].y;
      for (let d = 1; d <= 2 + o.lvl; d++) for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pxDot(x0 + ux * d, y0 + uy * d, d < 2 ? "#ffffff" : c, k);
      ctx.globalAlpha = 1; light(x0, y0, 10 + o.lvl * 3, c, 0.7 * k); }
    ctx.globalAlpha = 1;
  },
  // ingresso dei boss (1.58.14) [Claude]: i giganti escono dall’iperspazio sotto l’HUD (stelle che si stirano verso il punto d’arrivo, lampo e lente,
  // poi strisce di velocità sopra lo scafo mentre entra); gli altri boss e i mini-boss, quando si affacciano, si materializzano: scintille del tipo che convergono sul corpo e lampo
  warpIn(o) {
    const e = o.e, t = o.t, x = e.x, c = TYPES[e.adT || e.def.type].color, P = ramp(c), Y0 = 84;   // sotto l’HUD: è lì che i nemici diventano visibili
    if (o.giant) {
      const w = e.def.box ? e.def.box[0] : e.def.r, h = e.def.box ? e.def.box[1] : e.def.r;
      if (t < 0.4) {                               // stelle stirate che convergono
        const q = t / 0.4;
        for (let k = 0; k < 18; k++) { const an = hash2(k, 3) * 6.283, R0 = 60 + hash2(k, 5) * 120, R = R0 * (1 - q), L = 6 + q * 30;
          pxLine(x + Math.cos(an) * R, Y0 + Math.sin(an) * R * 0.6, x + Math.cos(an) * (R + L), Y0 + Math.sin(an) * (R + L) * 0.6, k % 3 ? "#bcd6ff" : "#ffffff", 0.4 + 0.6 * q); }
      } else if (t < 0.75) {                       // lampo: riga di luce larga e lente
        const q = 1 - (t - 0.4) / 0.35, L = w * 2.2 * (1.2 - q * 0.4);
        for (let i = -L; i <= L; i += 2) pxDot(x + i, Y0, Math.abs(i) < L * 0.3 ? "#ffffff" : "#bcd6ff", q * (1 - Math.abs(i) / L), 2);
        for (let i = -L * 0.25; i <= L * 0.25; i += 2) pxDot(x, Y0 + i * 0.5, "#ffffff", q * (1 - Math.abs(i) / (L * 0.25)), 2);
        ctx.globalAlpha = 1; light(x, Y0, w * 1.6, "#bcd6ff", 0.9 * q);
        if (typeof bloomWarp === "function") bloomWarp(x, Y0, w * 1.3, 0.8 * q, 0, -0.6 * q);
      }
      if (t > 0.4) {                               // strisce di velocità sopra lo scafo finché entra
        const q = Math.min(1, (t - 0.4) / 0.2) * Math.max(0, 1 - (t - 1.6) / 0.6), top = e.y - h;
        for (let k = 0; k < 12; k++) { const u = (hash2(k, 9) - 0.5) * 2 * w * 0.9, L = 20 + hash2(k, Math.floor(t * 14)) * 50;
          pxLine(x + u, top - 2, x + u, Math.max(70, top - 2 - L), k % 4 ? P[5] : "#ffffff", 0.7 * q); }
      }
    } else {                                       // boss e mini-boss: quando si affaccia sotto l’HUD, scintille che convergono e lampo
      if (o.t0 == null) { if (e.y + e.def.r * 0.3 < Y0 - 12) return; o.t0 = t; }
      const s = t - o.t0, r = e.def.r; if (s > 0.9) return;
      const q = s / 0.9, R = r * (2.6 - 1.4 * q), y = e.y;   // senza anello (Marco: “togli i cerchi”): scintille del tipo che convergono a scie sul corpo
      for (let k = 0; k < 16; k++) { const f = (s * 2 + hash2(k, 8)) % 1, an = hash2(k, 4) * 6.283, d = R * (0.6 + hash2(k, 5) * 0.8) * (1 - f), L = 3 + 5 * (1 - f);
        const px = x + Math.cos(an) * d, py = y + Math.sin(an) * d; pxLine(px, py, px + Math.cos(an) * L, py + Math.sin(an) * L, k % 3 ? P[5] : "#ffffff", (1 - q) * (0.4 + 0.6 * f)); }
      if (q > 0.75) { const k = (q - 0.75) / 0.25; ctx.globalAlpha = 1; light(x, y, r * 2.5, "#ffffff", 0.7 * (1 - k)); }
      ctx.globalAlpha = 1; light(x, y, r * 2, c, 0.6 * (1 - q));
    }
    ctx.globalAlpha = 1;
  },
  // morte dei nemici normali, versione leggera (1.58.14, Marco l’aveva esclusa per le prestazioni, poi “B tutti”): lampo bianco e 6 pixel del tipo, 0,28 s
  foePop(o) {
    const q = 1 - o.t / 0.28, r = o.r;
    if (q < 0.35) { const k = 1 - q / 0.35, R = 3 + q * r * 2.4; for (let u = -R; u <= R; u += 2) for (let v = -R; v <= R; v += 2) if (u * u + v * v <= R * R) pxDot(o.x + u, o.y + v, "#ffffff", k * 0.85, 2); }
    for (let k = 0; k < 6; k++) { const an = k / 6 * 6.283 + (hash2(k, Math.round(o.x)) - 0.5) * 1.2, d = r * 0.5 + q * r * (1 + hash2(k, Math.round(o.y)) * 1.6); pxDot(o.x + Math.cos(an) * d, o.y + Math.sin(an) * d + q * q * 6, k % 2 ? o.c : "#ffffff", 1 - q, 2); }
    ctx.globalAlpha = 1; light(o.x, o.y, r * 2.2, o.c, 0.6 * (1 - q));
  },
  // Cristallo maggiore (1.58.14): cambiando resistenza la vecchia pelle si spezza in 22 schegge sparse del colore di prima che volano via e cadono
  adaptShed(o) {
    const q = 1 - o.t / 0.7, r = o.r, x = o.e ? o.e.x : o.x, y = o.e ? o.e.y : o.y, P = ramp(o.c);
    for (let k = 0; k < 22; k++) {
      const an = hash2(k, 2) * 6.283, sp = r * (0.4 + hash2(k, 6) * 1.8), d = r * (0.15 + hash2(k, 3) * 0.8) + q * sp, yy = y + Math.sin(an) * d + q * q * r * 1.2;
      const xx = x + Math.cos(an) * d, col = k % 3 === 0 ? "#ffffff" : k % 2 ? P[5] : P[3];
      pxDot(xx, yy, col, Math.min(1, 1.4 * (1 - q)), 2); pxDot(xx - Math.cos(an) * 2, yy - Math.sin(an) * 2, P[4], (1 - q) * 0.9, 2);
    }
    ctx.globalAlpha = 1; light(x, y, r * 2, o.c, 0.6 * (1 - q));
  },
  // Ammiraglia (1.58.14): scia degli intercettori (ultime posizioni nel disegno, o.fxTr) e scoppio dell’intercettazione
  interceptTrail(o) {
    const T = o.fxTr || (o.fxTr = []); T.unshift({ x: o.x, y: o.y }); if (T.length > 9) T.pop();
    for (let i = 1; i < T.length; i++) { const f = i / T.length; pxLine(T[i - 1].x, T[i - 1].y, T[i].x, T[i].y, i < 3 ? "#ffd0d6" : i < 5 ? "#ff4d6a" : "#6a6a80", 0.85 * (1 - f)); }
    ctx.globalAlpha = 1;
  },
  interceptHit(o) {
    const q = 1 - o.t / 0.3;
    for (let k = 0; k < 8; k++) { const an = k / 8 * 6.283 + (hash2(k, 1) - 0.5) * 0.8, d = 2 + q * (6 + hash2(k, 2) * 10); pxDot(o.x + Math.cos(an) * d, o.y + Math.sin(an) * d, k % 2 ? "#ffffff" : "#ff4d6a", 1 - q, 2); }
    if (q < 0.4) { const k = 1 - q / 0.4; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) pxDot(o.x + u * 2, o.y + v * 2, "#ffffff", k * (u && v ? 0.5 : 1), 2); }
    ctx.globalAlpha = 1; light(o.x, o.y, 18, "#ff4d6a", 0.8 * (1 - q));
  },
  // Hive · scintilla dove arriva il colpo (1.58.12) [Claude]: quattro-otto scintille a pixel che rimbalzano indietro, un anellino e la luce del livello
  hiveHit(o) {
    const c = ["#b07cff", "#d9a4ff", "#ff9be6"][o.lvl - 1], q = 1 - o.t / 0.2, n = 2 + o.lvl * 2;
    for (let k = 0; k < n; k++) {
      const an = o.a + Math.PI + (k / (n - 1) - 0.5) * 2.4, d = 2 + q * (6 + o.lvl * 3);
      pxDot(o.x + Math.cos(an) * d, o.y + Math.sin(an) * d, k % 2 ? "#ffffff" : c, 1 - q * 0.7, 2);
      pxDot(o.x + Math.cos(an) * (d - 3), o.y + Math.sin(an) * (d - 3), c, (1 - q) * 0.8);
    }
    if (q < 0.3) { const k = 1 - q / 0.3; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) pxDot(o.x + u * 2, o.y + v * 2, "#ffffff", k * (u && v ? 0.5 : 1), 2); }   // lampo
    const R = 3 + q * (5 + o.lvl * 2); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; pxDot(o.x + Math.cos(a) * R, o.y + Math.sin(a) * R, i % 2 ? "#ffffff" : c, (1 - q) * 0.9); }
    ctx.globalAlpha = 1; light(o.x, o.y, 8 + o.lvl * 4, c, 0.8 * (1 - q));
  },
  zone(o, color) {                               // area che dura; HD-2D: velo a retino e bordo a pixel che gira
    const a = Math.min(1, o.t / 0.5);
    if (o.fireField && typeof bloomWarp === "function" && typeof clock === "number")   // 1.58.8 [Claude]: area in fiamme della Sky Guard, l’aria tremola di calore
      bloomWarp(o.x, o.y - 2, o.r * 1.05, 0.35 * a, 0.12 * Math.sin(clock * 7.3 + o.x), 0.06 * Math.sin(clock * 11.1 + o.y));
    disc(o.x, o.y, o.r, color, 0.12 * a);         // dalla 1.54.0 senza il bordo a pixel che girava (Marco)
    ctx.globalAlpha = 1; light(o.x, o.y, o.r * 1.3, color, 0.35 * a);
  },
  missile(o, mini) {                             // Sky Guard · missile; HD-2D: sprite a pixel, scia di fumo, fiamma in coda che illumina (Missili sovraccarichi: luce elettrica)
    const ca = Math.cos(o.a), sa = Math.sin(o.a), L = mini ? 5 : 8;
    if (o.charged) { light(o.x, o.y, 20, TYPES.electric.color, 0.7 + 0.3 * Math.sin(o.age * 40)); pxEllipse(o.x, o.y, 8, 8, TYPES.electric.color, 0.6, o.age * 9, o.age * 9 + 4); ctx.globalAlpha = 1; }
    if (typeof clock === "number" && o.update) {   // scia: posizioni passate tenute nell’entità (solo per il disegno)
      const tr = o.__tr || (o.__tr = []), last = tr[tr.length - 1];
      if (!last || Math.hypot(last.x - o.x, last.y - o.y) > 4) { tr.push({ x: o.x - ca * L, y: o.y - sa * L, t: clock }); if (tr.length > 12) tr.shift(); }
      for (const p of tr) {
        const age = clock - p.t, k = clamp(1 - age / 0.55, 0, 1); if (k <= 0) continue;
        const z = PX * (age < 0.1 ? 1 : age < 0.3 ? 2 : 3);
        ctx.fillStyle = age < 0.08 ? rgba("#ffd27a", 0.8 * k) : rgba("#9a93c4", 0.45 * k);
        ctx.fillRect(Math.round(p.x / FXP) * FXP - z / 2, Math.round(p.y / FXP) * FXP - z / 2, z, z);
      }
    }
    const tc = o.tint || TYPES.fire.color, sp = fineSprite("missile:" + tc, [".kk.......", "kdckkkkkk.", "kddeeeee4k", "kdckkkkkk.", ".kk......."], turretPal(tc));   // tint: missili del ranger Epsilon
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.a); ctx.imageSmoothingEnabled = false;
    const z = (mini ? 1.3 : PX) / 2; ctx.drawImage(sp, -12 * z, -5 * z, sp.width * z, sp.height * z); ctx.imageSmoothingEnabled = true; ctx.restore();   // sprite a griglia doppia (1.51.0)
    const f = 0.8 + 0.2 * Math.sin((typeof clock === "number" ? clock : 0) * 40 + o.x), F = fireGL();
    if (F) {                                       // 1.57.2 [Claude]: fiamma del propulsore in shader, un getto corto all’indietro che si allarga e si spegne
      const len = mini ? 6 : 10;                   // corta e chiara alla bocca (Marco): calore alto subito, poi cala in fretta
      for (let i = 0; i <= len;) {
        const k = i / len, rr = (mini ? 1.5 : 2) + (mini ? 1 : 1.6) * k;
        F.add(o.x - ca * (L + 2 + i), o.y - sa * (L + 2 + i), rr, f * (2.4 - 2 * k), -ca, -sa);
        i += Math.max(1.2, rr * 0.45);
      }
    } else { ctx.fillStyle = "#fff3b0"; ctx.fillRect(Math.round((o.x - ca * (L + 3)) / FXP) * FXP, Math.round((o.y - sa * (L + 3)) / FXP) * FXP, FXP, FXP); }
    light(o.x - ca * (L + 2), o.y - sa * (L + 2), (mini ? 14 : 22) * f, "#ff9a4a", 0.9);
  },
  // 1.58.9 [Claude]: con WebGL l’aria tremola di calore lungo i raggi di Laser e Beam (beamHeat); il Campo laser ha già il suo
  laserRays(rays) {                              // Laser · raggio principale e mini-raggi (con i rimbalzi sui bordi); HD-2D: fascio con alone e scintille
    for (const r of rays) for (const g of r.segs) { hdBeam(g.x1, g.y1, g.x2, g.y2, TYPES.energy.color, r.w * 0.45, 1); if (!r.field) beamHeat(g, r.w, 1); }
  },
  laserSweep(o, w) {                             // Laser · spazzata
    for (const g of o.segs) { hdBeam(g.x1, g.y1, g.x2, g.y2, "#7ff6ff", w * 0.4, 0.9); beamHeat(g, w, 0.9); }
  },
  laserSpin(o, rays) {                           // combo Laser del guardiano · laser rotante
    for (const r of rays) for (const g of o.segs(r)) { hdBeam(g.x1, g.y1, g.x2, g.y2, TYPES.energy.color, r.w * 0.45, 1); beamHeat(g, r.w, 0.8); }
  },
  // dalla 1.58.5 (Marco): niente bordo tratteggiato; arrivati ai lati i droni si aprono in altezza fino a coprire il campo, con un emettitore tra le due metà [Claude]
  disrField(o, x0, y0, hh) {                     // Disruption Drone · due droni volano ai lati e tra loro si forma il campo; HD-2D: fascia a righe che scorrono
    const k = clamp(o.age / 0.4, 0, 1), a = clamp(o.t / 0.6, 0, 1), c = TYPES.force.color;
    if (k >= 1) {
      const f = clamp((o.age - 0.4) / 0.2, 0, 1) * a, off = Math.floor(o.age * 30) % 6;
      ctx.globalAlpha = 0.12 * f; ctx.fillStyle = c; ctx.fillRect(0, o.y - hh, W, hh * 2);
      ctx.globalAlpha = 0.22 * f;
      for (let yy = o.y - hh + off; yy < o.y + hh; yy += 6) ctx.fillRect(0, Math.round(yy / FXP) * FXP, W, FXP);   // righe che scorrono
      ctx.globalAlpha = 1;
      for (let xx = 30; xx < W; xx += 75) light(xx, o.y, hh * 2.2, c, 0.35 * f);
      const amp = o.amp || 1;                    // Campo amplificato (combo Beam, 1.58.6) [Claude]: più il danno sale, più il campo vibra e pulsa
      if (amp > 1.01) {
        const q = clamp((amp - 1) / 3, 0, 1), ec = TYPES.energy.color, sp = 90 + 60 * amp;
        ctx.globalAlpha = (0.06 + 0.1 * q) * f; ctx.fillStyle = ec; ctx.fillRect(0, o.y - hh, W, hh * 2);
        for (let i = 0; i < 2 + Math.floor(amp); i++) {   // impulsi che partono dai droni e si incontrano al centro
          const u = ((o.age * sp / (W / 2 - 14)) + i / (2 + Math.floor(amp))) % 1, dx = 14 + u * (W / 2 - 14);
          for (const xx of [dx, W - dx]) {
            ctx.globalAlpha = f * (0.35 + 0.5 * q) * (1 - u * 0.6); ctx.fillStyle = ec; ctx.fillRect(Math.round(xx) - 1, Math.round(o.y - hh + 2), 2, Math.round(hh * 2 - 4));
            ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(xx), Math.round(o.y - hh * 0.6), 1, Math.round(hh * 1.2));
          }
        }
        ctx.globalAlpha = 1; light(W / 2, o.y, hh * 2.5, ec, 0.3 * q * f);
      }
      if (typeof bloomBand === "function") bloomBand(o.y, hh, DISR_WARP_K * f * Math.min(2, 1 + 0.4 * (amp - 1)));   // 1.58.0 [Claude]: con la composizione WebGL l’immagine ondeggia dentro il campo (1.58.6: più forte amplificato)
      if (o.grip) {                              // Campo attrattivo (1.58.8) [Claude]: pixel che corrono dai margini alla riga centrale; con WebGL lo spazio si stringe
        for (let i = 0; i < 40; i++) {
          const u = (o.age * 1.1 + hash2(i, 11)) % 1, sg = i % 2 ? 1 : -1, xx = Math.round(26 + hash2(i, 13) * (W - 52)), yy = Math.round(o.y + sg * (hh - 2) * (1 - u * u));
          const al = f * Math.min(1, 2.5 * Math.sin(u * Math.PI)); ctx.fillStyle = i % 3 ? "#e6d4ff" : "#ffffff";
          for (let j = 0; j < 4; j++) { ctx.globalAlpha = al * (1 - j / 4); ctx.fillRect(xx, yy + j * sg, 1, 1); }   // scia verso il margine da cui arriva
        }
        ctx.globalAlpha = 0.35 * f; ctx.fillStyle = "#ffffff"; ctx.fillRect(26, Math.round(o.y), W - 52, 1); ctx.globalAlpha = 1;
        light(W / 2, o.y, hh * 2, TYPES.force.color, 0.25 * f);
        if (typeof bloomGrip === "function") bloomGrip(o.y, hh, DISR_WARP_K * f);
      }
      if (o.lz && typeof bloomHaze === "function") bloomHaze(o.y, hh, DISR_WARP_K * f);   // 1.58.5 [Claude]: Campo laser, l’aria tremola forte attorno al raggio e sfuma verso i lati del campo
    }
    const op = k >= 1 ? Math.min(clamp((o.age - 0.4) / 0.2, 0, 1), clamp(o.t / 0.3, 0, 1)) : 0, ez = op * op * (3 - 2 * op);
    const d = Math.round(ez * Math.max(0, hh - 3)), spr = gridSprite("disrDrone2:" + c, fineGrid(DISR_DRONE), turretPal(c));
    for (const tx of [14, W - 14]) {
      const px = Math.round(x0 + (tx - x0) * k), py = Math.round(y0 + (o.y - y0) * k), al = k >= 1 ? a : 1;
      if (d > 0) {                               // emettitore tra le due metà: colonna a pixel che scorre, cuore bianco
        const t0 = Math.floor(o.age * 24);
        for (let yy = py - d + 1; yy < py + d; yy++) {
          ctx.globalAlpha = al * (0.55 + 0.45 * hash2(yy, t0)); ctx.fillStyle = (yy + t0) % 3 ? c : "#e6d4ff"; ctx.fillRect(px - 2, yy, 4, 1);
          ctx.globalAlpha = al; ctx.fillStyle = "#ffffff"; ctx.fillRect(px - 1, yy, 1, 1);
        }
      }
      ctx.globalAlpha = al;
      for (const [s, cy] of [[-1, py - d], [1, py + d]]) {   // metà di sopra e di sotto del rombo
        ctx.save(); ctx.beginPath(); ctx.rect(px - 9, s < 0 ? cy - 9 : cy, 18, 9); ctx.clip();
        blit(spr, px, cy, 7, 7, false, 1); ctx.restore();
      }
      ctx.globalAlpha = 1; light(px, py, 16 + d, c, 0.7 * al);
    }
  },
  disrBlast(o, y, hh) {                          // Disruption Drone · Esplosione finale: lampo su tutto il campo; HD-2D: lampo, schegge a pixel e luce
    const a = clamp(o.t / 0.35, 0, 1);
    ctx.globalAlpha = 0.35 * a; ctx.fillStyle = "#e6d4ff"; ctx.fillRect(0, y - hh, W, hh * 2);
    for (let i = 0; i < 30; i++) pxDot(hash2(i, 1) * W, y + (hash2(i, 2) - 0.5) * hh * 2 * (1.6 - a), i % 3 ? "#ffffff" : TYPES.force.color, a);
    ctx.globalAlpha = 1; for (let xx = 40; xx < W; xx += 70) light(xx, y, hh * 3, "#e6d4ff", a);
    if (typeof bloomBand === "function") bloomBand(y, hh * (1 + 0.9 * (1 - a)), DISR_WARP_K * 1.6 * a);   // 1.58.1 [Claude]: con WebGL l’esplosione scuote lo spazio e si allarga
  },
  aeroBomb(o) {                                  // Aeroblast · bomba; HD-2D: sprite a pixel con la miccia che sfavilla
    blit(procSprite("aeroBomb2", 14, 14, (i, j) => { const dx = (i - 6.5) / 2, dy = (j - 6.5) / 2; if (Math.hypot(dx, dy) > 3.3) return null; if (dy > 0.6 && dy < 1.4) return "#3a4a78";   // pixel da 1 (1.51.0)
      const l = -dx * 0.5 - dy * 0.6; return l > 1.2 ? METAL.e : l > 0 ? METAL.d : l > -1.4 ? METAL.c : METAL.b; }), o.x, o.y, 7.5, 7.5, false, 1);
    const F = fireGL();                          // 1.58.9 [Claude]: la miccia sfavilla in shader (una lingua piccola), a pixel senza WebGL
    if (F) F.add(o.x, o.y - 8, 2, 2.4 + 0.6 * Math.sin(clock * 37 + o.x), 0, -1);
    else pxDot(o.x, o.y - 8, Math.floor(clock * 20) % 2 ? "#ffd166" : "#ffffff", 1);
    ctx.globalAlpha = 1; light(o.x, o.y - 8, 12, "#ffb347", 0.8);
  },
  aeroShard(o) {                                 // Aeroblast · scheggia della salva; HD-2D: triangolino a pixel
    if (o.force) {                               // 1.58.7: schegge dei droni del Disruption Drone (Marco: “dei proiettili… una versione più piccola di quello di aeroblast”)
      const ca = Math.cos(o.a), sa = Math.sin(o.a), fc = TYPES.force.color, n = 12;   // lunga scia viola a pixel [Claude]
      for (let i = 2; i <= n + 1; i++) {
        ctx.globalAlpha = 0.85 * (1 - (i - 1) / (n + 1)); ctx.fillStyle = i < 3 ? "#ffffff" : i < 6 ? "#e6d4ff" : fc;
        const x = Math.round(o.x - ca * i * 1.6), y = Math.round(o.y - sa * i * 1.6); ctx.fillRect(x, y, 1, 1);
        if (i < 6) ctx.fillRect(x - Math.round(sa), y + Math.round(ca), 1, 1);   // più spessa vicino al proiettile
      }
      ctx.globalAlpha = 1;
      blit(procSprite("aeroMini", 7, 7, (i, j) => { const dx = (i - 3) / 2, dy = (j - 3) / 2; if (Math.hypot(dx, dy) > 1.7) return null; if (dy > 0.2 && dy < 0.8) return "#6a3fa0";   // bomba dell’Aeroblast in piccolo, fascia viola
        const l = -dx * 0.5 - dy * 0.6; return l > 0.8 ? METAL.e : l > 0 ? METAL.d : l > -1 ? METAL.c : METAL.b; }), o.x, o.y, 3.5, 3.5, false, 1);
      pxDot(o.x + ca * 2.5, o.y + sa * 2.5 - 1, Math.floor(clock * 20) % 2 ? "#e6d4ff" : "#ffffff", 1); ctx.globalAlpha = 1;   // spia che sfavilla davanti
      return;
    }
    blit(fineSprite("aeroShard", [".k.", "kwk", "kwk"], { k: OUTLINE, w: TYPES.physical.color }), o.x, o.y, 3, 3, false, 1);
  },
  aeroMine(o) {                                  // Aeroblast · mina con le punte (doppia dalla 1.12.0); HD-2D: sprite con la spia che lampeggia
    blit(fineSprite("aeroMine", [
      ".....e.....", ".e...c...e.", "..c.kkk.c..", "...kedck...", "..kedddcbk.", "eckddwdcbce", "..kcdddbbk.", "...kccbbk..", "..c.kkk.b..", ".e...b...b.", ".....b....."],
      Object.assign(turretPal(TYPES.physical.color), { w: "#26345c" })), o.x, o.y, 11, 11, false, 1);
    const on = Math.sin(o.age * 6) > 0;
    pxDot(o.x, o.y, on ? "#ff5a5a" : "#5a2030", 1); ctx.globalAlpha = 1; if (on) light(o.x, o.y, 14, "#ff5a5a", 0.7);
    if (o.age < 0.4 && typeof bloomWarp === "function") { const q = o.age / 0.4; bloomWarp(o.x, o.y, 6 + 18 * q, 0.6 * (1 - q), 0, -0.6); }   // 1.58.10 [Claude]: armandosi, un’increspatura
  },
  fieldOrb(o) {                                  // Thunderbolt · sfera del campo elettrico; HD-2D: sfera a pixel che crepita
    pixelOrb(o.x, o.y, 3, TYPES.electric.color, clock + o.x * 0.1); light(o.x, o.y, 22, TYPES.electric.color, 0.7);
    if (typeof bloomWarp === "function") { const t = clock + o.x; bloomWarp(o.x, o.y, 12, 0.4, 0.6 * Math.sin(t * 41) * Math.sin(t * 11), 0.1 * Math.sin(t * 23)); }   // 1.58.9 [Claude]: l’aria crepita
  },
  beamLinks(o, pos) {                            // Beam · raggio continuo e ramificazioni; HD-2D: fascio con alone e scintille
    const am = o.amp && o.amp.length ? Math.max(...o.amp) : 1;   // 1.58.9: il calore cresce col Raggio amplificato
    const tip = o.src && o.mz && o.src.__aim != null ? aimTip(o.src, 0) : null;   // 1.59.1: i raggi partono dall’ago disegnato
    for (let [a, b] of o.links) { if (tip && a === o.mz) a = tip; hdBeam(a.x, a.y, b.x, b.y, TYPES.energy.color, 2.2, 1); beamHeat({ x1: a.x, y1: a.y, x2: b.x, y2: b.y }, 5, Math.min(1.4, 0.7 + 0.25 * (am - 1))); }
  },
  fireTrail(pts, trailT) {                       // Firewheel Drone · scia di fuoco (anche delle combo Droni incendiari e Fulmini di fuoco); HD-2D:
    // dalla 1.57.0 in shader [Claude]: una sorgente di calore ogni 2 px di strada, raggio e calore dall’età della scia (q), fiamme verso l’alto;
    // tra due punti lontani più di 40 px la scia si interrompe; luce morbida su ogni punto. Senza WebGL la scia a pixel della 1.54.0
    const F = fireGL(); if (!F) return fireTrailPx(pts, trailT);
    const heat = (q) => Math.min(1, q * 1.6) * (0.55 + 0.45 * q);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = clamp(p.t / trailT, 0, 1), n2 = pts[i + 1];
      if (n2 && Math.hypot(n2.x - p.x, n2.y - p.y) <= 40) {
        const q2 = clamp(n2.t / trailT, 0, 1), n = Math.max(1, Math.round(Math.hypot(n2.x - p.x, n2.y - p.y) / 2));
        for (let k = 0; k < n; k++) { const qk = q + (q2 - q) * k / n; F.add(p.x + (n2.x - p.x) * k / n, p.y + (n2.y - p.y) * k / n + 5, 3 + 2 * qk, heat(qk), 0, -1); }
      } else for (let k = -6; k <= 6; k += 2) F.add(p.x + k, p.y + 5, 4, heat(q) * (1 - Math.abs(k) / 9), 0, -1);   // punto da solo (o l’ultimo): fiammata larga
      light(p.x, p.y, 20 * q + 4, "#ff7a3d", 0.45 * q);
    }
  },
  rangerFlame(o, r) {                            // ranger Alfa · fiammata; HD-2D dalla 1.57.0 in shader [Claude]: getto di lanciafiamme verso il bersaglio,
    // stretto e chiaro alla bocca, più largo, rosso e sfrangiato in punta, con le lingue che vanno avanti; senza WebGL la fiammata di prima
    const F = fireGL(); if (!F) return baseRangerFlame(o, r);
    const q = clamp(o.t / 0.4, 0, 1) * clamp((o.life - o.t) / 0.15, 0, 1), ca = Math.cos(o.ang), sa = Math.sin(o.ang);
    for (let i = 4; i <= o.len;) {
      const k = i / Math.max(o.len, 1), rr = 3 + 12 * k;
      F.add(r.x + ca * i, r.y + sa * i, rr, q * (1 - 0.55 * k), ca, sa);
      i += Math.max(2, rr * 0.45);
    }
    light(r.x + ca * o.len * 0.3, r.y + sa * o.len * 0.3, 22, "#ffb347", 0.5 * q); light(r.x + ca * o.len * 0.75, r.y + sa * o.len * 0.75, 34, "#ff7a3d", 0.45 * q);
  },
  wheelDrone(o, opt, trailT) {                   // Firewheel Drone, rework 1.54.0 [Claude]: ruota di fuoco compatta (cerchione rovente con i punti caldi che girano,
    // sei raggi di metallo, mozzo acceso, lingue di fuoco verso fuori) e l’area mostrata da sfere di fuoco con la coda che le girano attorno, senza cerchio
    FX.fireTrail(o.trail, trailT);
    const x = Math.round(o.x), y = Math.round(o.y), R = opt.rad, w = opt.mini ? 7 : 11, rot = o.rot, t0 = Math.floor(clock * 14);
    disc(x, y, R, TYPES.fire.color, 0.05);
    const nb = opt.mini ? 2 : 3 + (opt.radN || 0);   // 1.58.8 (Marco): una sfera di fuoco in più sul bordo per ogni pila di Fiamme più ampie (fino a 6)
    for (let k = 0; k < nb; k++) {               // sfere di fuoco sul bordo dell’area, con la coda
      const a0 = rot * 0.45 + k * 6.2832 / nb;
      const L = opt.mini ? 16 : 26;               // coda continua lunga L pixel lungo il bordo, più spessa vicino alla sfera
      for (let i = L; i >= 0; i--) {
        const an = a0 - i / R, px = x + Math.cos(an) * R, py = y + Math.sin(an) * R, q = i / L, col = q < 0.15 ? "#fff0b0" : q < 0.4 ? "#ffd166" : q < 0.7 ? "#ff8a3d" : "#d8443a";
        pxDot(px, py, col, 1 - q * 0.8);
        if (q < 0.45) { pxDot(px - Math.cos(an), py - Math.sin(an), col, 0.85 - q); pxDot(px + Math.cos(an), py + Math.sin(an), "#ff8a3d", 0.7 - q); }
      }
      const hx = Math.round(x + Math.cos(a0) * R), hy = Math.round(y + Math.sin(a0) * R);   // sfera: 3×3 col centro bianco
      const F = fireGL();                        // 1.58.9 [Claude]: con WebGL la sfera è una fiammella in shader che guizza all’indietro, lungo la coda
      if (F) F.add(hx, hy, opt.mini ? 2.5 : 3, 2.6 + 0.5 * Math.sin(clock * 17 + k * 2), Math.sin(a0), -Math.cos(a0));
      else for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pxDot(hx + i, hy + j, i || j ? (Math.abs(i) + Math.abs(j) > 1 ? "#ffb347" : "#fff0b0") : "#ffffff", 1);
      light(hx, hy, 14, "#ff8a3d", 0.6);
    }
    for (let i = 0; i < 8; i++) {                // lingue di fuoco che escono dal cerchione e tremano
      const an = rot + i * 0.7854, len = 2 + Math.round(4 * hash2(i, t0)), ca = Math.cos(an), sa = Math.sin(an);
      for (let k = 0; k < len; k++) pxDot(x + ca * (w + 1 + k), y + sa * (w + 1 + k), k < len * 0.4 ? "#ffd166" : k < len * 0.75 ? "#ff8a3d" : "#d8443a", 0.95 - k / (len + 2));
    }
    const n = Math.round(6.2832 * w * 1.4);
    for (let i = 0; i < n; i++) {                // cerchione: due righe, punti caldi che girano
      const an = i / n * 6.2832, h = 0.5 + 0.5 * Math.sin(3 * (an - rot * 1.3));
      pxDot(x + Math.cos(an) * w, y + Math.sin(an) * w, h > 0.75 ? "#fff0b0" : h > 0.4 ? "#ffb347" : "#ff6a2a", 1);
      pxDot(x + Math.cos(an) * (w - 1), y + Math.sin(an) * (w - 1), h > 0.6 ? "#ff8a3d" : "#a8342e", 1);
    }
    for (let k = 0; k < 6; k++) { const an = rot + k * 1.0472;   // raggi di metallo, uno sì e uno no più chiari
      pxLine(x + Math.cos(an) * 2, y + Math.sin(an) * 2, x + Math.cos(an) * (w - 2), y + Math.sin(an) * (w - 2), k % 2 ? METAL.d : METAL.e, 1); }
    ctx.globalAlpha = 1; pixelOrb(x, y, opt.mini ? 0.75 : 1.25, "#ffb347", clock);
    light(x, y, w * 3.2, "#ff8a3d", 0.8); light(x, y, R * 1.2, "#ff7a3d", 0.25);
  },
  hiveWave(o, x, y, ang, len, half) {            // Hive · onda d’urto a ventaglio (anche il ranger Omega); HD-2D: archi di pixel che si allargano
    const k = 1 - clamp(o.t / 0.35, 0, 1); half = half || HIVE_HALF;
    for (let i = 0; i < 3; i++) {
      const r = len * clamp(k * 1.2 - i * 0.12, 0, 1); if (r <= 0) continue;
      pxEllipse(x, y, r, r, i ? TYPES.force.color : "#ffe0ff", (1 - k) * (1 - i * 0.25), ang - half, ang + half);
    }
    ctx.globalAlpha = 1; light(x + Math.cos(ang) * len * k, y + Math.sin(ang) * len * k, len * 0.6, TYPES.force.color, (1 - k) * 0.6);
    if (typeof bloomWarp === "function") {        // 1.58.8 [Claude]: con WebGL il fronte dell’onda spinge lo spazio in avanti mentre avanza
      const r = len * clamp(k * 1.2, 0, 1);
      if (r > 6) for (const da of [-0.6, 0, 0.6]) { const an = ang + da * half; bloomWarp(x + Math.cos(an) * r, y + Math.sin(an) * r, 14 + len * 0.12, 0.8 * (1 - k), 0, -0.55); }
    }
  },
  prismRay(o) {                                  // Prisma gigante · raggio verticale; HD-2D: avviso a pixel tratteggiato, poi fascio con alone e luce
    if (o.y0 === undefined) return;
    const col = TYPES[o.boss ? o.boss.def.type : "energy"].color, w = !o.boss || o.boss.def.giant ? 9 : 6;   // Prisma maggiore (1.23.0): nel colore del suo tipo, più sottile
    if (o.t < BOSS_L.rayWarn) { for (let y = o.y0; y < o.y1; y += FXP * 4) pxDot(o.x, y, col, 0.4 + 0.4 * Math.sin(o.t * 30)); ctx.globalAlpha = 1; }
    else {
      const k = clamp(1 - (o.t - BOSS_L.rayWarn) / 0.4, 0, 1); hdBeam(o.x, o.y0, o.x, o.y1, col, w, k); light(o.x, o.y1, 40, col, k);
      // 1.58.10 [Claude]: con WebGL l’aria brucia lungo il raggio (largo, più del Laser) e dove tocca parte un’onda d’urto, una volta per raggio
      if (typeof bloomSeg === "function") bloomSeg(o.x, o.y0, o.x, o.y1, w * 2.6, 1.3 * k);
      if (!o.fxShock && typeof shockFx === "function") { o.fxShock = true; shockFx(o.x, o.y1, w > 6 ? 46 : 34, w > 6 ? 1 : 0.8); }
    }
  },
  regenCables(e) {                               // Artiglio maggiore (1.23.0); HD-2D: cavi a pixel con una scintilla che scorre e luce sul bersaglio
    const c = TYPES[e.def.type].color;
    for (const o of e.rgTg) {
      const pts = cablePts(e, o, clock);
      for (let i = 1; i < pts.length; i++) pxLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, 0.75);
      const q = pts[Math.floor((clock * 1.5 % 1) * (pts.length - 1))]; pxDot(q[0], q[1], "#ffffff", 0.9);
      if (typeof bloomSeg === "function") bloomSeg(e.x, e.y, o.x, o.y, 5, 0.5);   // 1.58.10 [Claude]: con WebGL l’aria tremola lungo il cavo
    }
    ctx.globalAlpha = 1;
  },
  // bagliore della rigenerazione (Artiglio maggiore); 1.58.12 [Claude]: un anello a pixel che si stringe sul corpo (l’energia che entra) e croci “+”
  // del colore del tipo che salgono e svaniscono, sei per ogni rigenerazione
  healGlow(e) {
    const k = clamp(e.healT, 0, 1), q = 1 - k, r = e.def.r, P = ramp(e.healC);
    light(e.x, e.y, r * 2, e.healC, 0.7 * k);
    if (q < 0.45) {
      const R = r * (1.7 - q / 0.45 * 0.7), n = Math.max(16, Math.round(R * 0.8));
      for (let i = 0; i < n; i++) { const a = i / n * 6.283; pxDot(e.x + Math.cos(a) * R, e.y + Math.sin(a) * R, i % 3 ? P[5] : "#ffffff", 1 - q / 0.45 * 0.4, 2); }
    }
    for (let j = 0; j < 6; j++) {
      const t0 = j * 0.08, u = (q - t0) / 0.6; if (u < 0 || u > 1) continue;
      const x = Math.round(e.x + (hash2(j, 17) - 0.5) * r * 1.6), y = Math.round(e.y + (hash2(j + 7, 17) - 0.3) * r - u * (r * 0.8 + 14)), al = u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8;
      for (let d = -2; d <= 2; d++) { pxDot(x + d * 2, y, Math.abs(d) < 2 ? "#ffffff" : P[5], al, 2); if (d) pxDot(x, y + d * 2, Math.abs(d) < 2 ? "#ffffff" : P[5], al, 2); }
      ctx.globalAlpha = 1; light(x, y, 10, e.healC, 0.5 * al);
    }
    ctx.globalAlpha = 1;
  },
  deflectOrb(o) {                                // Riflesso maggiore (1.23.0); HD-2D: sfera a pixel con luce
    for (const [dx, dy] of [[0, 0], [FXP, 0], [0, FXP], [FXP, FXP], [-FXP, 0], [0, -FXP]]) pxDot(o.x + dx, o.y + dy, dx || dy ? o.color : "#ffffff", 1);
    ctx.globalAlpha = 1; light(o.x, o.y, 16, o.color, 0.7);
    if (typeof bloomWarp === "function") bloomWarp(o.x, o.y, 9, 0.6, 0, 0.45);   // 1.58.10 [Claude]: con WebGL la sfera fa da lente
  },
  immune(e) {                                    // speciale energy · scudo dell’immunità; HD-2D: esagono a pixel che pulsa e luce
    const r = e.def.r * 1.45, k = 0.6 + 0.3 * Math.sin(clock * 12);
    for (let i = 0; i < 6; i++) pxLine(e.x + Math.cos(i * 1.0472) * r, e.y + Math.sin(i * 1.0472) * r, e.x + Math.cos((i + 1) * 1.0472) * r, e.y + Math.sin((i + 1) * 1.0472) * r, "#7ff6ff", k);
    light(e.x, e.y, r * 1.6, "#7ff6ff", 0.4 * k); ctx.globalAlpha = 1;
  },
  gift(g) {                                      // pacco regalo (1.21.0; carichi dalla 1.46.0); HD-2D: carico a pixel, eliche a pixel che girano, anello del timer a pixel, luce
    const age = g.age !== undefined ? g.age : clock, x = Math.round(g.x / PX) * PX, y = Math.round((g.y + Math.sin(age * 3) * 2) / PX) * PX, r = GIFT.r, n = 12, m = n / 2;
    const kind = g.kind || (g.def && g.def.kind) || "frags", col = GIFT_COLORS[kind], fl = g.flash > 0;
    // 1.58.17 [Claude]: quando se ne va le eliche accelerano (fino a 3 volte) e dietro resta una scia di fumo che si allarga e sfuma
    const out = g.phase === "out" && g.maxHp != null; if (out && g.__out == null) g.__out = age; const oT = out ? age - g.__out : 0, spin = age * 38 + (out ? oT * oT * 45 : 0);
    if (out) {
      const tr = g.__tr || (g.__tr = []); if (!tr.length || Math.abs(tr[tr.length - 1].y - g.y) > 3) tr.push({ x: g.x, y: g.y + r * 0.2, a: age });
      for (const q of tr) { const u = clamp((age - q.a) / 0.7, 0, 1); if (u >= 1) continue;   // sbuffi che si allargano ai lati e svaniscono in 0,7 s
        for (let k = 0; k < 6; k++) { const an = hash2(Math.round(q.y), k) * 6.283, d = 2 + u * 12 * (0.5 + hash2(k, Math.round(q.y)) * 0.8); pxDot(q.x + Math.cos(an) * d * 1.3, q.y + 6 + Math.sin(an) * d * 0.5 + u * 4, k % 2 ? "#8a94ad" : "#c9d0e0", 0.6 * (1 - u) * (1 - u), 2); } }
      ctx.globalAlpha = 1;
    }
    // 1.46.1: sprite a pixel da 1 (griglia doppia), più dettagliato degli altri sprite da PX
    const sp = procSprite("gift2:" + kind + ":" + (fl ? 1 : 0), 2 * n, 2 * n + 4, (i, j) => { const c = GIFT_PIX[kind]((i + 0.5) / 2, (j + 0.5) / 2, col); return c && fl ? "#ffffff" : c; });
    ctx.imageSmoothingEnabled = false; ctx.drawImage(sp, x - (2 * m + 1), y - (2 * m + 3)); ctx.imageSmoothingEnabled = true;
    for (const sg of [-1, 1]) {                    // bracci e eliche
      const ax = x + sg * r * 0.95, ay = y - r * 0.95, w = r * 0.62 * (Math.abs(Math.sin(spin + sg)) * 0.85 + 0.15);
      pxLine(x + sg * 7, y - 9, ax, ay, "#8a94ad", 1);
      // 1.58.12 [Claude]: disco sfocato dell’elica (ellisse a retino), due pale che girano in scorcio e, sotto, l’aria spinta in basso a sbuffi
      const RW = Math.round(r * 0.62);
      for (let u = -RW; u <= RW; u++) for (const v of [-1, 0, 1]) if ((u + v + Math.floor(spin * 0.8)) % 2 === 0 && u * u / (RW * RW) + v * v / 2.2 <= 1) pxDot(ax + u, ay + v, Math.abs(u) >= RW - 1 ? "#ffffff" : "#cfe0ff", Math.abs(u) >= RW - 1 ? 0.6 : 0.3);
      for (const ph of [0, Math.PI]) { const c2 = Math.cos(spin * sg + ph + sg); pxLine(ax, ay, ax + c2 * RW, ay + Math.sin(spin * sg + ph) * 1.2, "#ffffff", 1); }
      if (out) for (let k = 0; k < 4; k++) { const f = (age * 4 + k / 4 + (sg > 0 ? 0.13 : 0)) % 1; pxDot(ax + (hash2(k, sg + 9) - 0.5) * RW * 1.6, ay + 3 + f * 22, "#ffffff", 0.7 * (1 - f) * Math.min(1, oT * 3)); }   // aria spinta forte
      pxDot(ax, ay, "#ffffff", 1);
      if (g.phase !== "out") for (let k = 0; k < 4; k++) {
        const f = (age * 2.2 + k / 4 + (sg > 0 ? 0.13 : 0)) % 1, px = ax + (hash2(k, sg + 3) - 0.5) * RW * 1.4 * (1 + f * 0.6), py = ay + 3 + f * 16;
        pxDot(px, py, "#cfdaf5", 0.6 * (1 - f));
      }
    }
    if (g.t !== undefined && g.phase !== "out") {   // anello del timer a pixel: si svuota, verde → giallo → rosso
      const k = clamp(g.t / GIFT.time, 0, 1), c = k > 0.5 ? "#3fe0a0" : k > 0.25 ? "#ffd166" : "#ff5a5a", N = 40, a = k < 0.25 ? 0.6 + 0.4 * Math.sin(age * 14) : 1;
      // 1.54.0: anello più visibile (Marco): fascia di 3 px con il bordo scuro dentro e fuori, parte piena col bordo chiaro in alto [Claude]
      const R0 = r + 6, M = Math.ceil(6.2832 * (R0 + 2) * 1.5);
      for (let i = 0; i < M; i++) {
        const t = -Math.PI / 2 + i / M * 6.2832, ct = Math.cos(t), st = Math.sin(t), on = i / M < k;
        pxDot(x + ct * (R0 - 2), y + st * (R0 - 2), OUTLINE, 0.7); pxDot(x + ct * (R0 + 2), y + st * (R0 + 2), OUTLINE, 0.7);
        for (const d of [-1, 0, 1]) pxDot(x + ct * (R0 + d), y + st * (R0 + d), on ? (d < 0 ? mix(c, "#ffffff", 0.45) : d > 0 ? mix(c, "#0a0716", 0.3) : c) : "#46506e", on ? a : 0.75);
      }
      light(x, y - r - 6, 10, c, 0.5 * a); light(x, y, r + 14, c, 0.25 * a);
    }
    if (g.maxHp && g.hp < g.maxHp) { const w = Math.round(2 * r / PX) * PX; ctx.fillStyle = "rgba(7,11,22,0.8)"; ctx.fillRect(x - r, y + r + 10, w, PX); ctx.fillStyle = col; ctx.fillRect(x - r, y + r + 10, Math.round(w * clamp(g.hp / g.maxHp, 0, 1) / PX) * PX, PX); }
    ctx.globalAlpha = 1; light(x, y, 30, col, 0.45);
  },
  giftPop(o) {                                   // 1.58.17 [Claude]: pacco sconfitto. Lampo, le due code del nastro si sciolgono e volano via ondeggiando, coriandoli
    if (o.start) { GPOP.cur = { x: o.x, y: o.y, c: o.c, t0: clock }; return; }   // dalla logica: parte ora; lo disegnano le schermate (gruppo E in fondo al file)
    const t = o.t, c = o.c, C = [c, "#ffd166", "#ff9be6", "#7fe8ff", "#3fe0a0", "#ffffff"];
    if (t < 0.18) { ctx.globalAlpha = 1; light(o.x, o.y, 60, c, 1.2 * (1 - t / 0.18)); disc(o.x, o.y, 14 * (1 - t / 0.18), "#ffffff"); }
    for (const sg of [-1, 1]) {                    // nastro: una striscia che si srotola e ondeggia, poi cade
      const u = Math.min(1, t / 0.5), L = 6 + u * 18, fall = Math.max(0, t - 0.4) * Math.max(0, t - 0.4) * 60, al = Math.max(0, 1 - Math.max(0, t - 0.9) / 0.7);
      let px = o.x, py = o.y - 4;
      for (let i = 1; i <= L; i++) { const q = i / 24, x = o.x + sg * i * 1.1 + Math.sin(t * 9 + i * 0.5) * (2 + q * 4), y = o.y - 4 - Math.sin(q * 3.1) * 8 * u + q * 10 + fall;
        pxLine(px, py, x, y, i % 6 < 3 ? c : mix(c, "#ffffff", 0.4), al); px = x; py = y; }
    }
    for (let k = 0; k < 44; k++) {                 // coriandoli: partono in alto a ventaglio, rallentano, cadono girando
      const an = -Math.PI / 2 + (hash2(k, 7) - 0.5) * 2.6, sp = 70 + hash2(k, 8) * 110, dr = Math.min(t, 0.35), tt = t;
      const x = o.x + Math.cos(an) * sp * dr + Math.sin(tt * 6 + k) * 4 * Math.max(0, tt - 0.35) * 3, y = o.y + Math.sin(an) * sp * dr + Math.max(0, tt - 0.35) * 40 + Math.max(0, tt - 0.35) ** 2 * 30;
      const al = Math.max(0, 1 - Math.max(0, tt - 1.0) / 0.6), flip = Math.floor(tt * 10 + k) % 2, col = C[k % C.length];
      pxDot(x, y, col, al, 1); pxDot(x + (flip ? 1 : 0), y + (flip ? 0 : 1), col, al, 1); if (k % 3 === 0) pxDot(x + (flip ? 2 : 0), y + (flip ? 0 : 2), mix(col, "#0a0716", 0.25), al, 1);
    }
    ctx.globalAlpha = 1;
  },
  husk(h) {                                      // speciale physical · guscio vuoto, ribaltato con le zampe in alto; HD-2D: carapace a pixel grigio con la crepa
    const a = Math.min(1, h.t / 0.6), n = Math.ceil(h.r * 2.3), m = n / 2, sh = FOE_LAYERS.crab[0].p;   // pixel da 1 (1.54.0)
    const sp = procSprite("husk2:" + h.r, n, n, (i, j) => {
      const u = (i + 0.5 - m) / m * 1.15, v = (j + 0.5 - m) / m * 1.15;
      if (!inPoly(sh, u, -v)) return null;
      return Math.abs(u + 0.1 + v * 0.3) < 0.09 ? "#2a3048" : (u + v) < -0.3 ? "#c9d2e6" : (u + v) < 0.4 ? "#8d96ad" : "#5d6478";
    });
    ctx.globalAlpha = a; blit(sp, h.x, h.y, m + 1, m + 1, false, 1);
    for (const sg of [-1, 1]) for (const k of [0, 1]) pxLine(h.x + sg * h.r * (0.5 + k * 0.25), h.y - h.r * 0.4, h.x + sg * h.r * (0.8 + k * 0.3), h.y - h.r * 0.85, "#9aa3b8", a);
    // 1.58.12 [Claude]: finché dura, un riflesso metallico passa sul guscio ogni 1,4 s (è invincibile); negli ultimi 0,6 s si sbriciola: frammenti che cadono e polvere
    const age = h.max - h.t, sw = (age % 1.4) / 0.5;
    if (sw < 1 && a >= 1) for (let j = -m; j < m; j++) {
      const i = Math.round((sw * 2.6 - 1.3) * m - j * 0.6);
      for (let k = 0; k < 3; k++) { const u = (i + k + 0.5) / m * 1.15, v = (j + 0.5) / m * 1.15; if (inPoly(sh, u, -v)) pxDot(h.x + i + k, h.y + j, "#ffffff", k === 1 ? 0.75 : 0.35); }
    }
    if (a < 1) {
      const q = 1 - a, P = ["#c9d2e6", "#8d96ad", "#5d6478"];
      for (let k = 0; k < 16; k++) {
        const hx = hash2(k, h.r | 0), hy = hash2(k + 40, h.r | 0), sz = 1 + Math.floor(hash2(k + 80, 3) * 3);
        const x = Math.round(h.x + (hx - 0.5) * h.r * 1.6 + (hx - 0.5) * 14 * q), y = Math.round(h.y + (hy - 0.5) * h.r * 1.2 + 34 * q * q);
        for (let v = 0; v < sz; v++) for (let u = 0; u < sz; u++) pxDot(x + u, y + v, P[(k + v) % 3], 1 - q * 0.8);
      }
      for (let k = 0; k < 10; k++) {               // polvere che sale e si allarga
        const an = hash2(k + 9, 7) * 6.283, d = h.r * (0.5 + q * 0.9);
        pxDot(h.x + Math.cos(an) * d, h.y + Math.sin(an) * d * 0.5 - q * 8, "#7a8196", (1 - q) * 0.5);
      }
    }
    ctx.globalAlpha = 1;
  },
  ranger(r) {                                    // ranger: sfera metallica (conversione) o cubo metallico con la lettera greca (supporto); HD-2D: a pixel, con luce del tipo
    const c = TYPES[r.type].color, x = r.x, y = r.y + Math.round(Math.sin(r.bob * 2.4) * 2.5);   // dalla 1.54.0 a pixel da 1, stesse misure
    groundShadow(x, r.y + 15, 8, 0.35);
    if (r.d.role === "conv") {
      light(x, y, 22, c, 0.5);
      const sp = procSprite("rangerOrb:" + c, 14, 14, (i, j) => {            // sfera: 5 toni, riflesso in alto a sinistra, ombra in basso a destra, bordo dell’ombra
        const u = (i - 6.5) / 7, v = (j - 6.5) / 7, d = Math.hypot(u, v); if (d > 1) return null;
        const l = -(u * 0.6 + v * 0.7) + 0.45 * Math.sqrt(1 - d * d);
        if (Math.hypot(u + 0.32, v + 0.4) < 0.16) return "#ffffff";
        return l > 0.55 ? mix(c, "#ffffff", 0.55) : l > 0.25 ? mix(c, "#ffffff", 0.25) : l > -0.1 ? c : l > -0.45 ? mix(c, "#141030", 0.35) : mix(c, "#141030", 0.6);
      });
      blit(sp, x, y, 8, 8, false, 1);
      rangerAura(r, x, y, c, true);
    } else {
      // 1.58.12 (Marco: “un effetto di dondolio”): il cubo dondola piano attorno al suo centro (±8°), come appeso; ognuno col suo ritmo
      const sw = Math.sin((typeof clock === "number" ? clock : 0) * 2.1 + (r.x * 0.37) % 6.283) * 0.14;
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(sw); ctx.translate(-Math.round(x), -Math.round(y));
      const bx = Math.round(x), by = Math.round(y), n = 8, [ct, cf, cs] = RANGER_CUBE[r.d.letter] || RANGER_CUBE.α;   // cubo: faccia davanti 16 × 16 pixel da 1, sopra e lato nel colore del ranger (1.19.1)
      ctx.fillStyle = OUTLINE; ctx.fillRect(bx - n - 1, by - n - 3, 2 * n + 4, 2 * n + 4);
      ctx.fillStyle = cf; ctx.fillRect(bx - n, by - n, 2 * n, 2 * n);
      ctx.fillStyle = ct; ctx.fillRect(bx - n, by - n, 2 * n, 1); ctx.fillRect(bx - n, by - n, 1, 2 * n);   // spigoli chiari della faccia
      ctx.fillStyle = mix(cf, "#0a0716", 0.3); ctx.fillRect(bx - n + 1, by + n - 1, 2 * n - 1, 1);
      ctx.fillStyle = mix(ct, "#ffffff", 0.25); ctx.fillRect(bx - n + 1, by - n - 2, 2 * n, 2);                 // faccia di sopra (2 righe)
      ctx.fillStyle = mix(ct, "#ffffff", 0.5); ctx.fillRect(bx - n + 2, by - n - 2, 2 * n - 2, 1);
      ctx.fillStyle = cs; ctx.fillRect(bx + n, by - n - 1, 2, 2 * n + 1);                                        // fianco (2 colonne)
      light(x, y, 16, c, 0.35);
      glyph(r.d.letter, bx, by, 13, c);              // lettera al centro della faccia davanti
      ctx.restore();
      rangerAura(r, x, y, c, false);
    }
  },
  bubble(o) {                                    // ranger Gamma · bolla di sapone; HD-2D: cerchio a pixel iridescente, riflesso e luce energy
    const k = Math.min(1, o.age / 0.3, (RV.gammaLife - o.age) / 0.6), r = 9 + Math.sin(o.age * 3 + o.seed) * 0.8, y = o.y + Math.sin(o.age * 1.7 + o.seed) * 2;
    light(o.x, y, 18, TYPES.energy.color, 0.35 * k);
    const cols = ["#7ff6ff", "#ff9be6", "#ffe14d"];
    for (let i = 0; i < 3; i++) pxEllipse(o.x, y, r, r, cols[i], 0.8 * k, o.age + i * 2.1, o.age + i * 2.1 + 2.1);
    pxDot(o.x - r * 0.4, y - r * 0.45, "#ffffff", 0.9 * k); ctx.globalAlpha = 1;
    if (typeof bloomWarp === "function") bloomWarp(o.x, y, r * 1.1, 0.7 * k, 0.25 * Math.sin(o.age * 2.3 + o.seed), 0.5);   // 1.58.9 [Claude]: lo sfondo visto dentro la bolla si ingrandisce e ondeggia
  },
  hiveDrone(o) {                                 // Hive · drone esagonale (arancione quando è kamikaze); HD-2D: sprite che cresce col livello, ali che sbattono
    const c = o.kami > 0 ? "#ff7a3d" : TYPES.force.color, P = ramp(c), n = 3 + o.lvl;
    const sp = procSprite("hiveDrone2:" + c + ":" + o.lvl, n * 4 + 2, n * 4 + 2, (i, j) => {   // pixel da 1 (1.51.0)
      const dx = (i - 2 * n - 0.5) / 2, dy = (j - 2 * n - 0.5) / 2; if (Math.abs(dx) + Math.abs(dy) * 0.6 > n || Math.abs(dy) > n * 0.9) return null;
      if (Math.abs(dx) <= 0.5 && Math.abs(dy) <= 0.5) return "#120c26";
      return dx + dy < -n * 0.4 ? P[5] : dx + dy < 0 ? P[4] : dx + dy < n * 0.5 ? P[3] : P[2];
    });
    if (o.kami > 0) kamiTrail(o, n); else o.fxTr = null;
    if (typeof bloomKeepCircle === "function") bloomKeepCircle(o.x, o.y, 2 * n + 1);   // 1.59.0: il drone non si deforma (zona protetta: corpo largo 2n px per lato, contorno 1)
    if (Math.floor(clock * 20) % 2) { pxDot(o.x - n * FXP - FXP, o.y - FXP, "#e8e0ff", 0.8); pxDot(o.x + n * FXP + FXP, o.y - FXP, "#e8e0ff", 0.8); ctx.globalAlpha = 1; }
    blit(sp, o.x, o.y, 2 * n + 2, 2 * n + 2, false, 1);
    light(o.x, o.y, 12 + o.lvl * 3, c, 0.55);
  },
  hiveBeam(o, e) {                               // combo Droni a raggio · raggio nel colore del livello del drone; HD-2D: fascio con alone
    const c = ["#b07cff", "#d9a4ff", "#ff9be6"][o.lvl - 1], k = clamp(o.ray.t / 0.3, 0, 1);
    hdBeam(o.x, o.y, e.x, e.y, c, 1.4 + o.lvl * 0.5, k); light(e.x, e.y, 14 + o.lvl * 3, c, 0.6 * k);
    beamHeat({ x1: o.x, y1: o.y, x2: e.x, y2: e.y }, 4 + o.lvl, 0.6 * k * Math.min(2, o.amp || 1));
  },
  hiveSparks(o) {                                // combo Droni statici · scintille elettriche; HD-2D: pixel gialli che saltano attorno al drone
    const t = clock, r = 8 + o.lvl;
    for (let j = 0; j < 5; j++) {
      const a = t * (j % 2 ? 7 : -6) + j * 1.26, d = r + 4 * Math.abs(Math.sin(t * 29 + j * 2));
      pxDot(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d, j % 2 ? "#fff6b0" : TYPES.electric.color, 0.5 + 0.5 * Math.abs(Math.sin(t * 23 + j)));
    }
    ctx.globalAlpha = 1; light(o.x, o.y, r * 2, TYPES.electric.color, 0.35);
    if (typeof bloomWarp === "function") bloomWarp(o.x, o.y, r + 4, 0.3, 0.5 * Math.sin(t * 37 + o.x) * Math.sin(t * 13), 0.08 * Math.sin(t * 29));   // 1.58.10 [Claude]: l’aria crepita
  },
  railShot(o, a) {                               // Railgun · proiettile a punta con una scia corta; HD-2D: sprite ruotato, scia a pixel, luce fredda
    const ca = Math.cos(a), sa = Math.sin(a), x = o.x, y = o.y;
    for (let i = 1; i <= 4; i++) pxDot(x - ca * (4 + i * 4), y - sa * (4 + i * 4), i < 2 ? "#ffffff" : TYPES.physical.color, 0.7 - i * 0.15);
    ctx.globalAlpha = 1;
    const sp = fineSprite("railShot", ["kkkk...", "kdeeewk", "kkkk..."], turretPal(TYPES.physical.color));   // pixel da 1 (1.51.0)
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.imageSmoothingEnabled = false; ctx.drawImage(sp, -10, -3, sp.width, sp.height); ctx.imageSmoothingEnabled = true; ctx.restore();
    light(x, y, 18, "#bfe6ff", 0.7);
    if (typeof bloomWarp === "function") {        // 1.58.8 [Claude]: con WebGL il proiettile taglia lo spazio: aria spostata davanti e scia che si richiude dietro
      bloomWarp(x + ca * 4, y + sa * 4, 9, 0.6, 0, -0.5);
      for (let i = 1; i <= 3; i++) bloomWarp(x - ca * i * 11, y - sa * i * 11, 8 + i * 2, 0.4 * (1 - i / 4), 0.5 * (i % 2 ? 1 : -1), 0.25);
    }
  },
  teslaBall(o) {                                  // 1.58.10 [Claude]: con WebGL l’aria crepita attorno alla sfera in volo
    ballLightning(o.x, o.y, 6, o.age);
    if (typeof bloomWarp === "function") bloomWarp(o.x, o.y, 13, 0.4, 0.6 * Math.sin(o.age * 41) * Math.sin(o.age * 11), 0.1 * Math.sin(o.age * 23));
  },   // Teslacoil · fulmine globulare in volo (HD-2D: a pixel)
  vortex(o, R) {                                 // Gravity Vortex Gun · buco nero; HD-2D: nucleo nero, anello di materia a pixel che spiraleggia dentro, luce viola;
    // dalla 1.58.0 con la composizione WebGL distorce lo spazio attorno e lungo la scia
    const c = TYPES.force.color;
    disc(o.x, o.y, R, "#1a0b3a", 0.3);
    for (let k = 0; k < 26; k++) {
      const t = ((o.spin * 0.12 + k / 26) % 1 + 1) % 1, an = o.spin * (1 + t) + k * 2.4, rr = R * (1 - t * 0.85);
      pxDot(o.x + Math.cos(an) * rr, o.y + Math.sin(an) * rr * 0.9, t > 0.7 ? "#ffffff" : k % 3 ? c : "#ff9be6", 0.35 + 0.65 * t);
    }
    pxEllipse(o.x, o.y, R * 0.42, R * 0.42, "#ffe0ff", 0.8, o.spin * 2, o.spin * 2 + 4.5);
    ctx.globalAlpha = 1;
    const g = o.g || 1;                          // Collasso crescente (1.58.8) [Claude]: fino a ×2, anello esterno, luce e torsione che crescono col percorso
    if (g > 1.05) pxEllipse(o.x, o.y, R * 0.75, R * 0.68, "#ff9be6", 0.7 * (g - 1), -o.spin * 1.5, -o.spin * 1.5 + 5);
    ctx.globalAlpha = 1;
    blit(procSprite("vortexCore2", 14, 14, (i, j) => (Math.hypot(i - 6.5, j - 6.5) <= 6.6 ? "#000000" : null), false), o.x, o.y, 7, 7, false, 1);
    light(o.x, o.y, R * 2 * (1 + 0.25 * (g - 1)), c, 0.7 + 0.25 * (g - 1));
    if (typeof bloomWarp === "function" && typeof clock === "number") {   // 1.58.0 [Claude]: lo spazio si torce attorno al buco nero e dietro si richiude
      bloomWarp(o.x, o.y, R * 1.5 * (1 + 0.35 * (g - 1)), 0.5 + 0.3 * (g - 1), 0.8 * g);
      const wk = o.__wk || (o.__wk = []), lw = wk[wk.length - 1];          // scia: posizioni passate (solo per il disegno)
      if (!lw || Math.hypot(lw.x - o.x, lw.y - o.y) > 10) { wk.push({ x: o.x, y: o.y, t: clock }); if (wk.length > 6) wk.shift(); }
      for (const p of wk) { const age = clock - p.t, q = 1 - age / 0.6; if (q > 0 && age > 0.05) bloomWarp(p.x, p.y, R * (1 + 0.4 * age), 0.28 * q, -0.5); }
    }
  },
  portals(o, A, rA, B) {                         // Gravity Vortex Gun · varchi ovali: ingresso azzurro (buco nel pavimento), uscita rosa (buco nel soffitto)
    const a = clamp(o.t / 0.6, 0, 1);
    for (const [p, r, c, dir] of [[A, rA, "#7fe8ff", 1], [B, 18, "#ff9bf0", -1]]) {
      const ry = r * PORTAL_FLAT;
      const g = ctx.createRadialGradient(p.x, p.y + dir * ry * 0.3, 0, p.x, p.y, r);   // fondo scuro spostato verso la parete lontana: profondità
      g.addColorStop(0, "#000000"); g.addColorStop(0.7, "#0a0f22"); g.addColorStop(1, c);
      ctx.globalAlpha = 0.85 * a; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, ry, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {             // anelli interni che scendono nel buco (salgono per l’uscita) e ruotano
        const k = 1 - i * 0.22, ph = (clock * 0.8 + i * 0.33) % 1;
        ctx.globalAlpha = 0.5 * a * (1 - ph * 0.5);
        ctx.beginPath(); ctx.ellipse(p.x, p.y + dir * ry * (1 - k) * 0.9, r * k, ry * k, 0, clock * 3 * dir + i, clock * 3 * dir + i + 4.2); ctx.stroke();
      }
      ctx.globalAlpha = a; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, ry, 0, 0, 6.2832); ctx.stroke();
      ctx.globalAlpha = 0.35 * a; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, ry, 0, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : 6.2832); ctx.stroke();   // bordo vicino più spesso
      for (let k = 0; k < 6; k++) {               // HD-2D: scintille a pixel che girano sul bordo e la luce del varco
        const t = clock * 1.6 * dir + k / 6 * 6.2832;
        ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 3)); ctx.fillStyle = k % 2 ? "#ffffff" : c;
        ctx.fillRect(Math.round((p.x + Math.cos(t) * r * 1.08) / FXP) * FXP, Math.round((p.y + Math.sin(t) * ry * 1.15 - 2) / FXP) * FXP, FXP, FXP);
      }
      ctx.globalAlpha = 1; light(p.x, p.y, r * 2.2, c, 0.6 * a);
      // 1.58.1 [Claude]: con WebGL l’ingresso risucchia lo spazio (gira e si stringe verso il centro), l’uscita lo espelle (si gonfia e gira al contrario);
      // pulsa piano, come un respiro
      if (typeof bloomWarp === "function") { const pu = 0.85 + 0.15 * Math.sin(clock * 5); bloomWarp(p.x, p.y, r * 1.5, 0.6 * a * pu, 0.7 * dir, dir > 0 ? 0.45 : -0.35); }
    }
  },
  guardBullet(o, charged, clone, fan, frag, tint, kind) {   // guardiano · tracciante corto (il colpo caricato è una sfera di plasma con la scia, chargedShot; tint = colore del tipo con le combo fuoco/force)
    const k = o.edges || o.domes ? 0.6 : 1;      // dopo un rimbalzo (bordi o cupola) il colpo è al 60%, per non affollare lo schermo (1.43.1, Marco)
    if (charged) {                               // Colpo caricato (1.43.2): sfera di plasma a pixel che crepita, coda a pixel che si assottiglia, luce forte
      const a = k * (clone ? 0.6 : 1), t = typeof clock === "number" ? clock : 0, t0 = Math.floor(t * 15), px = -o.vy, py = o.vx;
      for (let d = 8; d < 28; d += FXP) {
        const f = 1 - d / 28, hw = Math.round(3.5 * f);
        for (let j = -hw; j <= hw; j++) if (Math.abs(j) < hw * 0.6 || hash2(d + t0, j) > 0.4)
          pxDot(o.x - o.vx * d + px * j * FXP, o.y - o.vy * d + py * j * FXP, Math.abs(j) < hw * 0.4 ? "#fff6b0" : "#ffd84a", a * (0.35 + 0.65 * f));
      }
      ctx.globalAlpha = a; pixelOrb(o.x, o.y, 5, "#ffd84a", t); ctx.globalAlpha = 1;
      light(o.x, o.y, 34 * (1 + 0.1 * Math.sin(t * 28)), "#fff3a0", 0.9 * a);
      if (typeof bloomWarp === "function") bloomWarp(o.x, o.y, 11, 0.55 * a, 0.4 * Math.sin(t * 31), 0.45);   // 1.58.9 [Claude]: con WebGL la sfera di plasma fa da lente
      return;
    }
    const a = (clone ? 0.6 : 1) * k, c = tint || TYPES.physical.color;
    if (kind && kind !== "physical") { hdTypedBullet(o, kind, c, fan || frag ? 0.65 : 1, a, !fan && !frag); return; }   // conversione oltre il 50% (1.51.0)
    // tracciante a pixel da 1 (1.51.0): due file di pixel (una nel ventaglio e nei frammenti), la punta più chiara
    const L = 7, nx = -o.vy, ny = o.vx;
    pxLine(o.x - o.vx * L, o.y - o.vy * L, o.x, o.y, c, a);
    if (!fan && !frag) pxLine(o.x - o.vx * (L - 1) + nx, o.y - o.vy * (L - 1) + ny, o.x + nx, o.y + ny, c, a * 0.8);
    pxDot(o.x, o.y, "#ffffff", a);
    ctx.globalAlpha = 1;
    if (!fan && !frag) light(o.x, o.y, charged ? 20 : 9, charged ? "#fff6b0" : tint || TYPES.physical.color, (clone ? 0.25 : 0.45) * k);   // HD-2D: ogni colpo illumina
  },
  domeWave(o) {                                  // barriera · Repulsiva: onda d’urto su metà cupola (o.side −1 sinistra, 1 destra); HD-2D: tre fasce di pixel
    const k = 1 - o.t / 0.6, a0 = o.side < 0 ? Math.PI : Math.PI * 1.5, a = clamp(o.t / 0.6, 0, 1);
    for (let i = 0; i < 3; i++) pxEllipse(DOME.cx, DOME.cy, DOME.rx + 6 + 60 * k - i * 4, DOME.ry + 6 + 60 * k - i * 4, i ? "#b07cff" : "#e6d4ff", a * (1 - i * 0.3), a0, a0 + Math.PI / 2);
    ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const t = a0 + (i + 0.5) * Math.PI / 8; light(DOME.cx + Math.cos(t) * (DOME.rx + 60 * k), DOME.cy + Math.sin(t) * (DOME.ry + 60 * k), 30, "#b07cff", 0.5 * a); }

    if (typeof bloomWarp === "function") {        // 1.58.9 [Claude]: con WebGL il fronte dell’onda spinge via lo spazio lungo la cupola mentre si allarga
      for (let i = 0; i < 7; i++) {
        const t = a0 + (i + 0.5) * Math.PI / 14, x = DOME.cx + Math.cos(t) * (DOME.rx + 6 + 60 * k), y = DOME.cy + Math.sin(t) * (DOME.ry + 6 + 60 * k);
        if (x > -10 && x < W + 10) bloomWarp(x, y, 30, a, 0, -0.8);
      }
    }
  },
  domeGas(h, t) {                                // barriera · Congelante: fascia di gas alta h sopra il bordo; HD-2D: velo a retino e fiocchi a pixel
    const a = clamp(t, 0, 1);
    ctx.globalAlpha = 0.16 * a;
    ctx.beginPath(); ctx.ellipse(DOME.cx, DOME.cy, DOME.rx + h, DOME.ry + h, 0, Math.PI, Math.PI * 2); ctx.ellipse(DOME.cx, DOME.cy, DOME.rx, DOME.ry, 0, Math.PI * 2, Math.PI, true);
    ctx.fillStyle = "#9fe8ff"; ctx.fill();
    for (let i = 0; i < 4; i++) pxEllipse(DOME.cx, DOME.cy, DOME.rx + h * (i + 1) / 5, DOME.ry + h * (i + 1) / 5, "#c8f4ff", 0.22 * a, Math.PI + clock * 0.1 * (i % 2 ? 1 : -1), Math.PI * 2 + clock * 0.1 * (i % 2 ? 1 : -1), 3);
    if (typeof bloomSeg === "function") {        // 1.58.10 [Claude]: con WebGL l’aria gelata della fascia trema piano (6 tratti lungo l’arco a metà fascia)
      for (let i = 0; i < 6; i++) {
        const t0 = Math.PI * (1.04 + 0.92 * i / 6), t1 = Math.PI * (1.04 + 0.92 * (i + 1) / 6), R = h / 2;
        bloomSeg(DOME.cx + (DOME.rx + R) * Math.cos(t0), DOME.cy + (DOME.ry + R) * Math.sin(t0), DOME.cx + (DOME.rx + R) * Math.cos(t1), DOME.cy + (DOME.ry + R) * Math.sin(t1), h * 0.6, 0.45 * a);
      }
    }
    for (let i = 0; i < 24; i++) {               // fiocchi che salgono piano
      const an = Math.PI * (1.04 + 0.92 * ((i * 0.37) % 1)), r = (((i * 0.61) + clock * 0.15) % 1) * h;
      pxDot(DOME.cx + (DOME.rx + r) * Math.cos(an), DOME.cy + (DOME.ry + r) * Math.sin(an), "#f0fbff", 0.7 * a);
    }
    ctx.globalAlpha = 1;
  },
  domeAura(color) {                              // barriera · bordo di un’abilità attiva; HD-2D: bordo a pixel che pulsa e scintille che corrono
    const p = 0.55 + 0.3 * Math.sin(clock * 8);
    if (typeof bloomWarp === "function") for (let i = 0; i < 6; i++) {   // 1.58.10 [Claude]: con WebGL le scintille che corrono increspano il bordo
      const t = Math.PI + ((clock * 0.25 + i / 6) % 1) * Math.PI; bloomWarp(DOME.cx + Math.cos(t) * (DOME.rx + 5), DOME.cy + Math.sin(t) * (DOME.ry + 5), 9, 0.4, 0, -0.4);
    }
    pxEllipse(DOME.cx, DOME.cy, DOME.rx + 3, DOME.ry + 3, color, p, Math.PI, Math.PI * 2);
    for (let i = 0; i < 6; i++) { const t = Math.PI + ((clock * 0.25 + i / 6) % 1) * Math.PI; pxDot(DOME.cx + Math.cos(t) * (DOME.rx + 5), DOME.cy + Math.sin(t) * (DOME.ry + 5), "#ffffff", 0.9); light(DOME.cx + Math.cos(t) * (DOME.rx + 4), DOME.cy + Math.sin(t) * (DOME.ry + 4), 18, color, 0.5); }
    ctx.globalAlpha = 1;
  },
  shieldCount(x, y, n) {                         // barriera · immunità accumulate: scudo con il numero
    blit(fineSprite("shield", ["kkkkkkkkk", "kbwwwwwck", "kbwwwwwck", "kbwwwwwck", "kbwwwwwck", ".kbwwwck.", "..kbwck..", "...kck...", "....k...."],
      { k: OUTLINE, w: "#e8eefc", b: "#ffffff", c: "#7fe8ff" }), x, y, 9, 9, false, 1);   // HD-2D: scudo a pixel
    ctx.font = "800 9px system-ui, -apple-system, Segoe UI, Roboto, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#070b16"; ctx.fillText(String(n), x, y - 2);
    light(x, y, 16, "#7fe8ff", 0.4);
  },
});
// gruppo C (1.58.15) [Claude], solo disegno: cupola ferita (sotto il 30% crepe che restano e ogni tanto sfrigolano), onda di luce lungo la cupola
// quando un’ondata è ripulita (parte quando si torna a giocare), allarme della barriera (sotto il 25% cornice rossa che pulsa ai bordi), crollo
// della cupola alla sconfitta e fuochi d’artificio alla vittoria (sopra il velo della schermata finale)
const DOMEFX = { seen: 0, sweepAt: -9, pend: false, endState: null, endAt: 0 };
const domePt = (a, k) => ({ x: DOME.cx + Math.cos(a) * DOME.rx * (k || 1), y: DOME.cy + Math.sin(a) * DOME.ry * (k || 1) });
function domeCracks(frac) {
  const n = Math.min(8, 2 + Math.ceil((0.3 - frac) / 0.3 * 6)), t = typeof clock === "number" ? clock : 0;
  for (let c = 0; c < n; c++) {
    const a0 = Math.PI + 0.25 + hash2(c, 41) * (Math.PI - 0.5); let p = domePt(a0), k = 1;
    const fl = hash2(Math.floor(t * 6), c + 50) > 0.86;          // ogni tanto la crepa sfrigola
    for (let j = 1; j <= 4; j++) {
      k = 1 - j * 0.07; const q = domePt(a0 + (hash2(c, j + 60) - 0.5) * 0.12, k);
      pxLine(p.x, p.y, q.x, q.y, fl ? "#ffffff" : "#bfefff", fl ? 0.95 : 0.6); pxLine(p.x + 1, p.y, q.x + 1, q.y, "#1a2a48", 0.5);
      if (j === 2 && hash2(c, 70) > 0.5) { const b = domePt(a0 + (hash2(c, 71) > 0.5 ? 0.06 : -0.06), k - 0.05); pxLine(q.x, q.y, b.x, b.y, "#bfefff", 0.45); }
      p = q;
    }
    if (fl) { for (let s = 0; s < 3; s++) pxDot(p.x + (hash2(s, Math.floor(t * 20)) - 0.5) * 8, p.y + (hash2(s + 3, Math.floor(t * 20)) - 0.5) * 8, "#ffffff", 0.9); ctx.globalAlpha = 1; light(p.x, p.y, 14, "#bfefff", 0.6); }
  }
  ctx.globalAlpha = 1;
}
function domeSweepFx() {
  if (typeof domeSweepN === "number" && domeSweepN !== DOMEFX.seen) { DOMEFX.seen = domeSweepN; DOMEFX.pend = true; }
  if (DOMEFX.pend && state === "play") { DOMEFX.pend = false; DOMEFX.sweepAt = clock; }
  const q = (clock - DOMEFX.sweepAt) / 1.4; if (q < 0 || q > 1) return;
  const ease = 1 - (1 - q) * (1 - q), a = Math.PI + ease * Math.PI, fade = q < 0.8 ? 1 : (1 - q) / 0.2;   // da sinistra a destra lungo il bordo
  // bordo acceso dietro la testa (resta un attimo, poi sfuma), doppio come il bordo della cupola
  pxEllipse(DOME.cx, DOME.cy, DOME.rx, DOME.ry, "#bff6ff", 0.55 * fade, Math.PI, a);
  pxEllipse(DOME.cx, DOME.cy, DOME.rx - 3, DOME.ry - 3, "#7fe8ff", 0.35 * fade, Math.PI, a, 2);
  for (let i = 0; i < 26; i++) { const aa = a - i * 0.025; if (aa < Math.PI) break;   // testa: scia larga e bianca
    for (let w = 0; w < 3; w++) { const p = domePt(aa, 1 - w * 0.012); pxDot(p.x, p.y, i < 5 ? "#ffffff" : w ? "#7fe8ff" : "#dffbff", (1 - i / 26) * fade, 2); } }
  for (let k = 0; k < 10; k++) {                                     // scintille che si staccano dalla testa e salgono
    const u = (q * 6 + k / 10) % 1, aa = a - u * 0.5; if (aa < Math.PI) continue; const p = domePt(aa);
    pxDot(p.x + (hash2(k, 91) - 0.5) * 10, p.y - u * 22, k % 3 ? "#7fe8ff" : "#ffffff", (1 - u) * fade, 2);
  }
  const p = domePt(a); ctx.globalAlpha = 1; light(p.x, p.y, 60, "#7fe8ff", 1.1 * fade); light(p.x, p.y, 24, "#ffffff", 0.8 * fade);
  for (let i = 1; i < 6; i++) { const b = Math.PI + i * Math.PI / 6; if (b < a) { const r = domePt(b), z = Math.max(0, 1 - (a - b) / 1.2); if (z > 0) light(r.x, r.y, 30, "#bff6ff", 0.7 * z * fade); } }
  ctx.globalAlpha = 1;
}
{
  const edge0 = drawDomeEdge;
  drawDomeEdge = function drawDomeEdge() {
    if (state === "lost") return;                                   // alla sconfitta la cupola crolla (sopra il velo, in lostScreen)
    edge0();
    const frac = clamp(domeHp / domeMax, 0, 1);
    if (frac < 0.3 && frac > 0) domeCracks(frac);
    domeSweepFx();
  };
  const fill0 = drawDomeFill;
  drawDomeFill = function drawDomeFill() { if (state !== "lost") fill0(); };
  const world0 = drawWorld;
  drawWorld = function drawWorld() {
    world0();
    const frac = clamp(domeHp / domeMax, 0, 1);
    if (state === "play" && frac < 0.25) {                          // allarme: cornice rossa che pulsa, più veloce sotto il 10%
      const k = (0.5 + 0.5 * Math.sin(clock * (frac < 0.1 ? 10 : 6))) * (0.6 + (0.25 - frac) * 1.6), B = 14;
      for (let i = 0; i < B; i += 2) { const al = k * (1 - i / B) * 0.75; ctx.globalAlpha = al; ctx.fillStyle = i < 2 ? "#ff3b3b" : "#c01a2a";
        ctx.fillRect(i, 0, 2, H); ctx.fillRect(W - i - 2, 0, 2, H); ctx.fillRect(0, H - i - 2, W, 2); ctx.fillRect(0, 70 + i, W, 2); }
      ctx.globalAlpha = 1;
    }
  };
  const end = (st) => { if (DOMEFX.endState !== st) { DOMEFX.endState = st; DOMEFX.endAt = clock; } return clock - DOMEFX.endAt; };
  const lost0 = lostScreen;
  lostScreen = function lostScreen() {
    lost0(); const t = end("lost"); if (t > 2.6) return;
    for (let s = 0; s < 30; s++) {                                   // il bordo si spezza in 30 pezzi che cadono e si spengono
      const a = Math.PI + (s + 0.5) / 30 * Math.PI, p = domePt(a), dl = hash2(s, 81) * 0.5, u = Math.max(0, t - dl), al = Math.max(0, 1 - u / 1.6);
      if (al <= 0) continue;
      const vx = (p.x - DOME.cx) * 0.25 + (hash2(s, 82) - 0.5) * 30, y = p.y + 30 * u + 160 * u * u, x = p.x + vx * u;
      const L = 5, an = a + Math.PI / 2 + u * (hash2(s, 83) - 0.5) * 4;
      pxLine(x - Math.cos(an) * L, Math.min(y, DOME.cy) - Math.sin(an) * L, x + Math.cos(an) * L, Math.min(y, DOME.cy) + Math.sin(an) * L, u < 0.15 ? "#ffffff" : "#ff6e6e", al);
      if (y >= DOME.cy - 2 && hash2(s, 84) > 0.5) pxDot(x + (hash2(s, Math.floor(t * 10)) - 0.5) * 10, DOME.cy - 3 - u * 8, "#8a94ad", al * 0.6, 2);   // polvere a terra
    }
    if (t < 0.35) { ctx.globalAlpha = 1; light(DOME.cx, DOME.cy - DOME.ry * 0.6, 160, "#ff6e6e", 0.8 * (1 - t / 0.35)); }
    ctx.globalAlpha = 1;
  };
  const won0 = wonScreen;
  wonScreen = function wonScreen() {
    won0(); const t = end("won"), C = ["#ffd166", "#3fe0a0", "#7fe8ff", "#ff9be6", "#c9a2ff"];
    for (let b = 0; b < 5; b++) {                                    // fuochi d’artificio sopra il titolo: uno ogni 0,5 s a turno, finché resta la schermata
      const T = t - b * 0.5; if (T < 0) continue; const cyc = Math.floor(T / 2.5), u = T - cyc * 2.5, sd = b * 13 + cyc * 7;
      const bx = 50 + hash2(sd, 1) * 260, by = 95 + hash2(sd, 2) * 55, c = C[(b + cyc) % C.length], R = 34 + hash2(sd, 3) * 22;
      if (u < 0.4) { const yy = 330 - (330 - by) * (u / 0.4); pxDot(bx, yy, "#ffffff", 1, 2); for (let k = 1; k < 5; k++) pxDot(bx, yy + k * 4, c, 0.7 - k * 0.15, 2); continue; }   // razzo che sale
      const v = u - 0.4; if (v > 1.6) continue; const al = v < 1 ? 1 : 1 - (v - 1) / 0.6;
      for (let k = 0; k < 28; k++) { const an = (k / 28) * 6.283 + hash2(sd, k + 10) * 0.2, sp = R * (0.7 + hash2(sd, k + 40) * 0.3), d = sp * (1 - Math.pow(1 - Math.min(1, v * 1.8), 2));
        const x = bx + Math.cos(an) * d, y = by + Math.sin(an) * d + v * v * 18, tw = hash2(k, Math.floor(v * 12)) > 0.25 ? 1 : 0.3;
        pxDot(x, y, k % 4 ? c : "#ffffff", al * tw, 2);
        for (let q = 1; q <= 3; q++) pxDot(x - Math.cos(an) * q * 3, y - Math.sin(an) * q * 3 - q, c, al * (0.55 - q * 0.15), 2); }   // scie
      if (v < 0.25) { ctx.globalAlpha = 1; light(bx, by, 70, c, 0.9 * (1 - v / 0.25)); disc(bx, by, 6 * (1 - v / 0.25), "#ffffff"); }
    }
    ctx.globalAlpha = 1;
  };
}
// gruppo D (1.58.16) [Claude], solo disegno: botola negli slot vuoti, torretta che esce dal suolo, anello del livello, polvere e bossoli del guardiano,
// scintille dove i suoi colpi colpiscono (la mira delle torrette sta in turretAimDraw)
const TFX = new WeakMap();                        // per torretta: { t0: uscita dal suolo, lv: livello visto, up: istante del level up }
function hatch(x, g, k, a) {                      // botola a filo del terreno; k: apertura (0 chiusa, 1 aperta a metà, le due ante scorrono ai lati)
  const sl = Math.round(10 * k);
  if (k > 0) { ctx.globalAlpha = a; ctx.fillStyle = "#07050f"; ctx.fillRect(Math.round(x) - 11, g - 1, 22, 4); }
  for (const d of [-1, 1]) {
    const x0 = Math.round(x) + (d < 0 ? -12 - sl : sl);
    ctx.globalAlpha = a; ctx.fillStyle = OUTLINE; ctx.fillRect(x0, g - 2, 12, 5);
    ctx.fillStyle = METAL.c; ctx.fillRect(x0 + 1, g - 1, 10, 3); ctx.fillStyle = METAL.d; ctx.fillRect(x0 + 1, g - 1, 10, 1);
    ctx.fillStyle = METAL.a; ctx.fillRect(x0 + (d < 0 ? 10 : 1), g - 1, 1, 3);                   // bordo dell’anta verso il centro
    ctx.fillStyle = "#ffd27a"; ctx.fillRect(x0 + (d < 0 ? 3 : 8), g, 1, 1);                       // spia
  }
  ctx.globalAlpha = 1;
}
{
  const ground0 = drawGround;
  drawGround = function drawGround() {
    ground0();
    if (MENU_STATES.includes(state) || typeof slots === "undefined") return;
    for (let i = 0; i < 4; i++) if (!slots[i]) hatch(SLOT_X[i], GROUND_Y, 0, 1);              // slot vuoto: botola chiusa
  };
  const turret0 = drawTurret;
  drawTurret = function drawTurret(s) {
    let T = TFX.get(s);
    if (!T) { if (state !== "play") { hatch(s.x, GROUND_Y, 0, 1); return; } T = { t0: clock, lv: s.level, up: -9 }; TFX.set(s, T); }   // nuova: esce quando si torna a giocare
    if (s.level > T.lv && state === "play") { T.lv = s.level; T.up = clock; }
    const e = clock - T.t0;
    if (e < 1.4) {                                                    // uscita: la botola si apre a metà (0,25 s), la torretta sale (0,25-0,85 s), le ante si richiudono sotto la base
      const op = e < 0.25 ? e / 0.25 : e < 1.0 ? 1 : 1 - (e - 1.0) / 0.4, rise = clamp((e - 0.25) / 0.6, 0, 1), ease = 1 - Math.pow(1 - rise, 3);
      hatch(s.x, GROUND_Y, op, 1);
      if (rise > 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(s.x - 40, 0, 80, GROUND_Y + 1); ctx.clip(); ctx.translate(0, Math.round(34 * (1 - ease)));
        try { TURRET_ART[s.id](s.x, GROUND_Y, TYPES[s.def.type].color, s); } finally { ctx.restore(); }
        if (rise < 1) for (let k = 0; k < 6; k++) pxDot(s.x - 10 + k * 4 + (hash2(k, Math.floor(clock * 14)) - 0.5) * 3, GROUND_Y - 2 - hash2(k + 7, Math.floor(clock * 14)) * 6, k % 2 ? "#8a94ad" : "#c9b28a", 0.7, 2);   // polvere
        if (e > 0.8 && e < 1.1) { ctx.globalAlpha = 1; light(s.x, GROUND_Y - 8, 30, TYPES[s.def.type].color, (1.1 - e) / 0.3); }
      }
      ctx.globalAlpha = 1;
      if (rise >= 1) txt("L" + s.level + (s.done ? " ★" : " " + s.used + "/3"), s.x, GROUND_Y + 18, 9, s.done ? "#ffd166" : "#9fb4d9", "center", "700");
      return;
    }
    turret0(s);
    const u = clock - T.up;
    if (u >= 0 && u < 1.1) {                                          // level up: anello di luce a terra che si allarga e scintille che salgono lungo la torretta
      const c = TYPES[s.def.type].color, q = u / 1.1, R = 8 + 22 * (1 - Math.pow(1 - q, 2)), al = 1 - q;
      for (let k = 0; k < 28; k++) { const an = k / 28 * 6.283; pxDot(s.x + Math.cos(an) * R, GROUND_Y - 2 + Math.sin(an) * R * 0.28, k % 3 ? c : "#ffffff", al, 2); }
      for (let k = 0; k < 10; k++) { const v = (q * 1.6 + k / 10) % 1, yy = GROUND_Y - 4 - v * 40;
        pxDot(s.x + (hash2(k, 31) - 0.5) * 24, yy, k % 3 ? "#fff6b0" : c, al * (1 - v), 2); }
      ctx.globalAlpha = 1; light(s.x, GROUND_Y - 14, 40, c, 0.9 * al);
      if (q < 0.5) txt("LIVELLO " + s.level, s.x, GROUND_Y - 44 - q * 16, 10, "#ffd166", "center", "800");
    }
  };
  // guardiano: polvere sotto i piedi quando corre (sbuffi lasciati dietro, solo disegno)
  const DUST = [], player0 = drawPlayer; let lastX = null, lastC = 0, dustAt = 0;
  drawPlayer = function drawPlayer() {
    const dt = clamp(clock - lastC, 0, 0.1); lastC = clock;
    if (state === "play" && lastX != null && dt > 0) {
      const v = (player.x - lastX) / dt;
      if (Math.abs(v) > 40 && Math.abs(clock - dustAt) > 0.045) { dustAt = clock; DUST.push({ x: player.x - Math.sign(v) * 5, y: GROUND_Y - 1, d: -Math.sign(v), t0: clock, n: DUST.length + Math.floor(clock * 10) }); }
    }
    lastX = player.x;
    for (let i = DUST.length - 1; i >= 0; i--) { const D = DUST[i], u = (clock - D.t0) / 0.6; if (u > 1 || u < 0) { DUST.splice(i, 1); continue; }
      for (let k = 0; k < 6; k++) {                                   // sbuffo che si allarga e sale: un nucleo chiaro e granelli attorno
        const r = 2 + u * 5, an = hash2(D.n, k) * 6.283, px = D.x + D.d * (u * 10 + k) + Math.cos(an) * r, py = D.y - 2 - u * 7 + Math.sin(an) * r * 0.5;
        pxDot(px, py, k % 3 ? "#a8a6b8" : "#d8c8a4", 0.85 * (1 - u), 2); }
      pxDot(D.x + D.d * u * 10, D.y - 3 - u * 7, "#e8dcc0", 0.7 * (1 - u), 3); }
    ctx.globalAlpha = 1;
    player0();
  };
}
Object.assign(FX, {
  casing(o) {                                     // bossolo dorato che gira e rimbalza, sparisce sfumando
    const a = Math.min(1, o.t / 0.3), c = Math.cos(o.rot), s = Math.sin(o.rot);
    for (let i = -2; i <= 2; i++) { pxDot(o.x + c * i, o.y + s * i, i < 2 ? "#ffd166" : "#fff6c8", a, 1); pxDot(o.x + c * i - s, o.y + s * i + c, "#c8902e", a, 1); }   // 5 × 2 px
    pxDot(o.x - c * 3, o.y - s * 3, "#7a4c18", a, 1); if (o.t > 0.75) { ctx.globalAlpha = 1; light(o.x, o.y, 8, "#ffd27a", 0.6); }
    ctx.globalAlpha = 1;
  },
  guardSpark(o) {                                 // scintilla dell’impatto: schegge che rimbalzano indietro, lampo piccolo
    const q = 1 - o.t / 0.2, a = 1 - q;
    for (let k = 0; k < 7; k++) { const an = Math.atan2(-o.vy, -o.vx) + (hash2(k, Math.round(o.x)) - 0.5) * 2.4, d = 3 + q * (10 + k * 2);
      pxDot(o.x + Math.cos(an) * d, o.y + Math.sin(an) * d, k % 2 ? o.c : "#ffffff", a, 2); pxDot(o.x + Math.cos(an) * (d - 3), o.y + Math.sin(an) * (d - 3), "#fff6b0", a * 0.6, 1); }
    if (q < 0.5) for (let j = -2; j <= 2; j++) { pxDot(o.x + j, o.y, "#ffffff", 1 - q, 1); pxDot(o.x, o.y + j, "#ffffff", 1 - q, 1); }   // lampo a croce
    ctx.globalAlpha = 1; light(o.x, o.y, 20, o.c, 0.9 * a); light(o.x, o.y, 8, "#ffffff", 0.8 * a);
  },
});
// gruppo E (1.58.17) [Claude]: il pacco sconfitto apre subito il rullo (o le carte) e la battaglia si ferma; nastro e coriandoli si disegnano sopra la schermata:
// sull’icona del rullo, in alto sulle carte, sul posto se si continua a giocare (Protezione planetaria: le carte arrivano dopo). Tempo dal clock (scorre anche nei menu)
const GPOP = { cur: null };
function giftPopAt(x, y) { const P = GPOP.cur; if (!P) return; const t = clock - P.t0; if (t < 0 || t > 1.6) { GPOP.cur = null; return; } FX.giftPop({ x, y, c: P.c, t }); }
{
  const reel0 = giftReelScreen; giftReelScreen = function giftReelScreen() { reel0(); giftPopAt(W / 2, 168); };
  const up0 = upgradeScreen; upgradeScreen = function upgradeScreen() { up0(); giftPopAt(W / 2, 70); };
  const w0 = drawWorld; drawWorld = function drawWorld() { w0(); if (state === "play" && GPOP.cur) giftPopAt(GPOP.cur.x, GPOP.cur.y); };
}
}
