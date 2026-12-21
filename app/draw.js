"use strict";
/* =====================================================================
   PLANET DEFENSE · DISEGNO
   Tutto quello che si vede sul canvas: primitive (testi, pulsanti, forme), torrette (TURRET_ART), guardiano,
   nemici e indicatori di stato, proiettili ed effetti (FX), HUD, avvisi e schermate (menu, carte, pausa, vittoria, sconfitta).
   Lo usano il gioco (app/index.html) e il catalogo grafico (docs/catalogo-grafico.html, npm run catalog).

   Come si collega: FORTRESS_DRAW non si chiama da sola. Chi la usa ne valuta il testo dentro il proprio ambito
     const DRAW = eval("(" + FORTRESS_DRAW + ")")();
   così le funzioni qui sotto leggono lo stato del gioco (state, slots, enemies, player, clock…) e i dati (TYPES, W, H…)
   come se fossero scritte lì, senza passarli a mano. Di conseguenza: qui solo disegno, nessuna regola di gioco;
   i nomi definiti qui non devono ripetere quelli del gioco; per un elemento nuovo, aggiungilo anche al catalogo.
   Canvas logico 360×640; colore = tipo di danno (TYPES); nessuno sprite, solo forme.
   ===================================================================== */
function FORTRESS_DRAW() {

/* ---------- PRIMITIVE ---------- */
// Colpo caricato del guardiano (1.43.2, Marco: “ben visibile”): grossa sfera di plasma allungata nel verso del moto, nucleo bianco, alone che pulsa
// e una coda di luce che si assottiglia dietro; a = opacità (rimbalzo, Clone)
function chargedShot(o, a) {
  const t = typeof clock === "number" ? clock : 0, pu = 1 + 0.12 * Math.sin(t * 28);
  disc(o.x, o.y, 14 * pu, "#ffd84a", 0.2 * a); disc(o.x, o.y, 10 * pu, "#fff3a0", 0.3 * a);
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.atan2(o.vy, o.vx)); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(-26, 0, 0, 0); g.addColorStop(0, "rgba(255,216,74,0)"); g.addColorStop(1, "rgba(255,232,120,0.85)");
  ctx.beginPath(); ctx.moveTo(0, -6.5); ctx.lineTo(-26, -1.2); ctx.lineTo(-26, 1.2); ctx.lineTo(0, 6.5); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 9.5, 7, 0, 0, 6.2832); ctx.fillStyle = "#ffe14a"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(1.5, 0, 6, 4.2, 0, 0, 6.2832); ctx.fillStyle = "#fffbe6"; ctx.fill();
  ctx.restore(); ctx.globalAlpha = 1;
}
// colpo del guardiano nel tipo della conversione (1.51.0, oltre il 50%): forme [Claude] [da rivedere]. Sistema del colpo: asse u lungo il moto, v di traverso;
// fire = goccia di fiamma col cuore chiaro e due braci dietro; electric = saetta a zig-zag che cambia forma; energy = pallino di plasma con la scia;
// force = sferetta scura con un anello che le gira attorno. s = grandezza (0,65 per ventaglio e frammenti); il colore è quello del tipo (c)
function typedBullet(o, kind, c, s) {
  const t = typeof clock === "number" ? clock : 0, a = ctx.globalAlpha, seed = (o.x * 0.37 + o.y * 0.11) | 0;
  const n = parseInt(c.slice(1), 16), rgba = (h, al) => "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + al + ")";   // h: sempre c
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.atan2(o.vy, o.vx)); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (kind === "fire") {
    const f = 1 + 0.15 * Math.sin(t * 40 + seed);
    ctx.beginPath(); ctx.moveTo(3, 0); ctx.quadraticCurveTo(1, -3.2, -4, -2 * f); ctx.quadraticCurveTo(-11 * f, 0, -4, 2 * f); ctx.quadraticCurveTo(1, 3.2, 3, 0);
    ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 1.4, 0, 0, 6.2832); ctx.fillStyle = "#fff0b0"; ctx.fill();
    for (let i = 0; i < 2; i++) { const u = -10 - i * 4 - ((t * 30 + i * 3) % 4), v = Math.sin(t * 25 + i * 2 + seed) * 1.6;
      ctx.globalAlpha = a * (0.7 - i * 0.25); ctx.fillStyle = i ? c : "#ffd27a"; ctx.fillRect(u - 0.8, v - 0.8, 1.6, 1.6); }
  } else if (kind === "electric") {
    const ph = Math.floor(t * 20 + seed), pts = [[3, 0]];
    for (let i = 1; i <= 4; i++) pts.push([3 - i * 3.2, (i % 2 ? 1 : -1) * (1.2 + ((ph + i) % 3) * 0.8)]);
    ctx.beginPath(); pts.forEach(([u, v], i) => (i ? ctx.lineTo(u, v) : ctx.moveTo(u, v)));
    ctx.globalAlpha = a * 0.45; ctx.strokeStyle = c; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.globalAlpha = a; ctx.lineWidth = 1.6; ctx.stroke(); ctx.strokeStyle = "#fffbe0"; ctx.lineWidth = 0.7; ctx.stroke();
  } else if (kind === "energy") {
    const g = ctx.createLinearGradient(-13, 0, 0, 0); g.addColorStop(0, rgba(c, 0)); g.addColorStop(1, rgba(c, 0.7));
    ctx.beginPath(); ctx.moveTo(0, -1.8); ctx.lineTo(-13, 0); ctx.lineTo(0, 1.8); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, 6.2832); ctx.fillStyle = rgba(c, 0.3); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, 6.2832); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.arc(0.4, 0, 1.3, 0, 6.2832); ctx.fillStyle = "#f4ffff"; ctx.fill();
  } else {                                       // force
    ctx.globalAlpha = a * 0.5; ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-10, 0); ctx.stroke();
    ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, 6.2832); ctx.fillStyle = "#2a1450"; ctx.fill(); ctx.lineWidth = 1.1; ctx.stroke();
    const r = t * 9 + seed; ctx.lineWidth = 1.2; ctx.strokeStyle = "#ffd6ff";   // anello intero, la metà dietro più tenue
    ctx.globalAlpha = a * 0.35; ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 2.2, r, Math.PI, 6.2832); ctx.stroke();
    ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 2.2, r, 0, Math.PI); ctx.stroke();
  }
  ctx.restore(); ctx.globalAlpha = a;
}
function glow(x1, y1, x2, y2, color, w, a) {
  ctx.lineCap = "round"; ctx.strokeStyle = color;
  ctx.globalAlpha = 0.25 * a; ctx.lineWidth = w * 2.4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.globalAlpha = 0.95 * a; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.globalAlpha = 1;
}
function disc(x, y, r, color, a) { ctx.globalAlpha = a == null ? 1 : a; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1; }
function rr(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// cubi dei ranger di supporto (1.19.1): metallo scuro di un colore diverso per ognuno, per far risaltare la lettera del tipo [Claude, da rivedere]
const RANGER_CUBE = { α: ["#4a63a8", "#2a3c70", "#1a2650"], ω: ["#3f7a62", "#22503f", "#14352a"], σ: ["#6a4f9e", "#41306a", "#2a1e48"],
  γ: ["#9a4458", "#6a2638", "#481826"], ε: ["#8a6436", "#5c3f1e", "#3e2a12"] };
function glyph(s, x, cy, size, color) {            // carattere centrato davvero sul punto (cx, cy), misurando il disegno della lettera
  ctx.font = "800 " + size + "px system-ui, -apple-system, Segoe UI, Roboto, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  const m = ctx.measureText(s), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent;
  ctx.fillStyle = color; ctx.fillText(s, x, isFinite(up) && isFinite(dn) ? cy + (up - dn) / 2 : cy + size * 0.3);
}
function txt(s, x, y, size, color, align, weight) {
  ctx.font = (weight || "600") + " " + size + "px system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
  ctx.fillStyle = color || "#e8eefc"; ctx.textAlign = align || "left"; ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}
// zone protette delle distorsioni (1.59.0, DESIGN.md § 6): la scritta appena impostata (carattere e allineamento già in ctx, baseline al centro)
// non si deforma; out = contorno attorno alle lettere in px. Solo in HD-2D con WebGL nell’ondata (bloomKeeping, index.html); altrimenti non misura nulla
function keepText(s, x, y, size, out) {
  if (typeof bloomKeeping !== "function" || !bloomKeeping() || ctx.globalAlpha <= 0.01) return;
  const m = ctx.measureText(s), w = m.width, al = ctx.textAlign;
  const up = isFinite(m.actualBoundingBoxAscent) ? m.actualBoundingBoxAscent : size * 0.6, dn = isFinite(m.actualBoundingBoxDescent) ? m.actualBoundingBoxDescent : size * 0.6;
  const x0 = al === "center" ? x - w / 2 : al === "right" ? x - w : x;
  bloomKeepRect(x0 - out, y - up - out, w + 2 * out, up + dn + 2 * out + 1);   // +1: l’ombra di 1 px sotto (HD-2D)
}
// testo che deve stare in maxW: se è più largo il corpo scende fino a 9 px (rete di sicurezza; tests/testi.js controlla i testi delle carte)
function fitTxt(s, x, y, maxW, size, color, align, weight) {
  let z = size; while (z > 9 && tw(s, z, weight) > maxW) z -= 0.5;
  txt(s, x, y, z, color, align, weight);
}
function button(x, y, w, h, label, onTap, opts) {
  opts = opts || {};
  buttons.push({ x, y, w, h, onTap, release: !!opts.release });   // release: si attiva al rilascio sullo stesso pulsante (carte)
  rr(x, y, w, h, 8); ctx.fillStyle = opts.fill || "rgba(18,30,58,0.92)"; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = opts.stroke || "#2c4272"; ctx.stroke();
  if (label) txt(label, x + w / 2, y + h / 2 + 1, opts.size || 13, opts.color || "#e8eefc", "center");
}

function drawDomeFill() {
  const frac = clamp(domeHp / domeMax, 0, 1);
  const g = ctx.createRadialGradient(DOME.cx, DOME.cy, 20, DOME.cx, DOME.cy, DOME.ry);
  g.addColorStop(0, "rgba(63,224,255,0.02)");
  g.addColorStop(1, "rgba(63,224,255," + (0.05 + 0.13 * frac + domeFlash * 0.5) + ")");
  ctx.beginPath(); ctx.ellipse(DOME.cx, DOME.cy, DOME.rx, DOME.ry, 0, Math.PI, Math.PI * 2); ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
}
function drawDomeEdge() {
  const frac = clamp(domeHp / domeMax, 0, 1);
  ctx.beginPath(); ctx.ellipse(DOME.cx, DOME.cy, DOME.rx, DOME.ry, 0, Math.PI, Math.PI * 2);
  ctx.lineWidth = 2 + domeFlash * 8;
  ctx.strokeStyle = frac > 0.35 ? "rgba(127,232,255," + (0.35 + 0.4 * frac + domeFlash) + ")" : "rgba(255,110,110," + (0.5 + domeFlash) + ")";
  ctx.stroke();
  if (AB.gasT > 0) FX.domeGas(AB.gasH, AB.gasT);
  // abilità attive: bordo colorato (riflettente argento, ustionante arancione, potenziante oro, rigenerazione verde)
  const tint = AB.reflectT > 0 ? "#e8eefc" : AB.burnT > 0 ? "#ff8a3d" : AB.powerT > 0 ? "#ffd166" : AB.regenT > 0 ? "#3fe0a0" : null;
  if (tint) FX.domeAura(tint);
}
function drawGround() {
  ctx.fillStyle = "#14203f"; ctx.fillRect(0, GROUND_Y, W, GROUND_H);
  ctx.fillStyle = "#2c4272"; ctx.fillRect(0, GROUND_Y, W, 2);
  for (let i = 0; i < 4; i++) {
    if (slots[i]) continue;
    if (!MENU_STATES.includes(state)) { hatch(SLOT_X[i], GROUND_Y, 0, 1); continue; }   // 1.60.0: in battaglia la botola chiusa
    ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2; ctx.strokeStyle = "#3a5084";
    ctx.strokeRect(SLOT_X[i] - 9, GROUND_Y - 8, 18, 8); ctx.setLineDash([]);
  }
}
// lingua di fuoco: base in (x, y), alta h, larga 2w; arancione fuori, giallo dentro; a = trasparenza
function flame(x, y, h, w, a) {
  const tongue = (hh, ww, c) => { ctx.beginPath(); ctx.moveTo(x - ww, y); ctx.quadraticCurveTo(x - ww * 0.7, y - hh * 0.55, x, y - hh); ctx.quadraticCurveTo(x + ww * 0.7, y - hh * 0.55, x + ww, y);
    ctx.quadraticCurveTo(x, y + ww * 0.8, x - ww, y); ctx.fillStyle = c; ctx.fill(); };
  ctx.globalAlpha = 0.85 * a; tongue(h, w, "#ff6a2a"); ctx.globalAlpha = 0.9 * a; tongue(h * 0.6, w * 0.55, "#ffd166"); ctx.globalAlpha = 1;
}
function poly(pts, fill, stroke, lw) {
  ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.2; ctx.stroke(); }
}
// una forma diversa per ogni torretta (x = centro, g = suolo, c = colore del tipo di danno)
const BODY = "#2b3a66", BODY2 = "#44598f", DARK = "#070b16";
const TURRET_ART = {
  sky(x, g, c, s) {              // lanciamissili: due tubi con le punte dei missili (dalla 1.60.0 sullo snodo, punte alle bocche di MOUNT.sky)
    if (s) aimState(s);
    ctx.fillStyle = BODY; ctx.fillRect(x - 11, g - 8, 22, 8); ctx.fillStyle = BODY2; ctx.fillRect(x - 4, g - 13, 8, 6);
    aimHead(s, "sky", x, g, () => {
      ctx.fillStyle = BODY; ctx.fillRect(-6, -11, 12, 4);
      for (const dx of [-8, 8]) { ctx.fillStyle = BODY2; ctx.fillRect(dx - 3.5, -18, 7, 13); poly([[dx - 3.2, -18], [dx + 3.2, -18], [dx, -23]], c); }
    });
  },
  laser(x, g, c) {               // emettitore: treppiede, canna sottile, lente (dalla 1.60.0 al centro della bocca di MOUNT.laser, 1 px più su)
    poly([[x - 10, g], [x + 10, g], [x + 4, g - 9], [x - 4, g - 9]], BODY);
    ctx.fillStyle = BODY2; ctx.fillRect(x - 2.5, g - 25, 5, 17);
    disc(x, g - 26, 4.8, c); disc(x, g - 26, 2, "#ffffff", 0.85);
  },
  disr(x, g, c) {                // piattaforma con due droni
    ctx.fillStyle = BODY; ctx.fillRect(x - 11, g - 5, 22, 5); ctx.fillStyle = BODY2; ctx.fillRect(x - 2, g - 12, 4, 8);
    for (const dx of [-7, 7]) poly([[x + dx, g - 22], [x + dx + 5, g - 16.5], [x + dx, g - 11], [x + dx - 5, g - 16.5]], c, "#ffffff", 0.8);
  },
  aero(x, g, c, s) {             // mortaio: affusto e canna larga che gira verso il bersaglio (dalla 1.60.0, come l’HD-2D: perno 12 px, bocca a 28 px)
    if (s) aimState(s);
    poly([[x - 9, g], [x + 9, g], [x + 6, g - 12], [x - 6, g - 12]], BODY);
    aimHead(s, "aero", x, g, () => {
      ctx.fillStyle = BODY2; ctx.fillRect(-5, -26, 10, 26); ctx.fillStyle = BODY; ctx.fillRect(-5.5, -14, 11, 2.5);
      ctx.fillStyle = c; ctx.fillRect(-6.5, -29, 13, 4); ctx.fillStyle = DARK; ctx.fillRect(-3.5, -29, 7, 1.5);
    });
  },
  thunder(x, g, c) {             // torre a traliccio con la sfera in cima
    poly([[x - 7, g], [x + 7, g], [x + 2.5, g - 23], [x - 2.5, g - 23]], BODY, BODY2, 1.2);
    ctx.strokeStyle = BODY2; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 5.5, g - 6); ctx.lineTo(x + 4, g - 14); ctx.moveTo(x + 5.5, g - 6); ctx.lineTo(x - 4, g - 14); ctx.stroke();
    disc(x, g - 27, 6.5, c, 0.3); disc(x, g - 27, 4.2, c);
  },
  beam(x, g, c, s) {             // parabola con l’ago (dalla 1.60.0 gira sul perno, punta dell’ago alla bocca di MOUNT.beam)
    if (s) aimState(s);
    ctx.fillStyle = BODY; ctx.fillRect(x - 3, g - 11, 6, 11);
    aimHead(s, "beam", x, g, () => {
      ctx.beginPath(); ctx.arc(0, -11, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 3.2; ctx.strokeStyle = BODY2; ctx.stroke();
      ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -15); ctx.stroke(); disc(0, -16, 2.6, c);
    });
  },
  wheel(x, g, c, s) {            // fionda con la palla di fuoco (dalla 1.60.0 la forcella gira sul perno, palla alla bocca di MOUNT.wheel)
    if (s) aimState(s);
    ctx.strokeStyle = BODY2; ctx.lineWidth = 3.6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, g); ctx.lineTo(x, g - 6); ctx.stroke();
    aimHead(s, "wheel", x, g, () => {
      ctx.strokeStyle = BODY2; ctx.lineWidth = 3.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -5); ctx.lineTo(-8.5, -17); ctx.moveTo(0, -5); ctx.lineTo(8.5, -17); ctx.stroke();
      ctx.strokeStyle = "#c9b28a"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-8.5, -17); ctx.quadraticCurveTo(0, -1, 8.5, -17); ctx.stroke();
      disc(0, -9, 3.8, c);
    });
  },
  hive(x, g, c, s) {             // alveare a fasce (dalla 1.60.0 quando lancia i droni si apre in due metà, col nido acceso dentro)
    if (s) aimState(s);
    const rec = s ? s.__rec || 0 : 0, o = rec > 0.7 ? (1 - rec) / 0.3 : rec / 0.7, k = Math.min(1, o);
    const body = () => { let y = g;
      [[11, 6], [10, 6], [8, 6], [5, 5]].forEach((row, i) => { rr(x - row[0], y - row[1], row[0] * 2, row[1], 3); ctx.fillStyle = i % 2 ? BODY2 : c; ctx.fill(); y -= row[1] - 0.5; });
      disc(x, g - 5, 2.8, DARK); };
    if (k <= 0.02) { body(); return; }
    rr(x - 8, g - 21, 16, 20, 3); ctx.fillStyle = "#1a0d2a"; ctx.fill();                     // il nido
    for (let i = 0; i < 6; i++) disc(x - 4 + (i % 3) * 4, g - 16 + Math.floor(i / 3) * 7, 1.3, i % 2 ? c : "#ffe0ff", k * (0.5 + 0.5 * Math.sin(clock * 20 + i)));
    disc(x, g - 11, 9, c, 0.25 * k);
    for (const sd of [-1, 1]) {                    // le due metà ruotano verso l’esterno attorno allo spigolo in basso
      ctx.save(); ctx.translate(x + sd * 11, g); ctx.rotate(sd * 0.5 * k); ctx.translate(-x - sd * 11 + sd * 4 * k, -g);
      ctx.beginPath(); ctx.rect(sd < 0 ? x - 12 : x, g - 26, 12, 27); ctx.clip(); body(); ctx.restore();
    }
  },
  rail(x, g, c, s) {             // due rotaie parallele (dalla 1.60.0 sullo snodo, punte alla bocca di MOUNT.rail)
    if (s) aimState(s);
    ctx.fillStyle = BODY; ctx.fillRect(x - 9, g - 6, 18, 6); ctx.fillStyle = BODY2; ctx.fillRect(x - 4, g - 9, 8, 4);
    aimHead(s, "rail", x, g, () => {
      ctx.fillStyle = BODY2; ctx.fillRect(-7, -9, 14, 5);
      ctx.fillStyle = "#c7d1e6"; ctx.fillRect(-5.5, -28, 3, 22); ctx.fillRect(2.5, -28, 3, 22);
      ctx.fillStyle = c; ctx.fillRect(-2.5, -13, 5, 4);
    });
  },
  tesla(x, g, c, s) {            // bobina ad anelli (dalla 1.60.0 sullo snodo, come un cannone; sfera alla bocca di MOUNT.tesla)
    if (s) aimState(s);
    ctx.fillStyle = BODY; ctx.fillRect(x - 9, g - 4, 18, 4); ctx.fillStyle = BODY2; ctx.fillRect(x - 3.5, g - 7, 7, 4);
    aimHead(s, "tesla", x, g, () => {
      ctx.fillStyle = BODY2; ctx.fillRect(-1.5, -21, 3, 19);
      ctx.strokeStyle = c; ctx.lineWidth = 2;
      [[8.5, 6], [7, 11], [5, 16]].forEach((q) => { ctx.beginPath(); ctx.ellipse(0, -q[1], q[0], 2.4, 0, 0, 6.2832); ctx.stroke(); });
      disc(0, -23, 3.2, "#fff6b0");
    });
  },
  vortex(x, g, c, s) {           // cannone ad anello (dalla 1.60.0 l’anello gira sul perno; centro alla bocca di MOUNT.vortex)
    if (s) aimState(s);
    ctx.fillStyle = BODY; ctx.fillRect(x - 8, g - 7, 16, 7);
    aimHead(s, "vortex", x, g, () => {
      ctx.fillStyle = BODY2; ctx.fillRect(-3, -4, 6, 6);
      disc(0, -11, 8.2, DARK); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, -11, 7.5, 0, 6.2832); ctx.stroke(); disc(0, -11, 2.2, c, 0.75);
    });
  },
};
// gruppo D in tutte e due le grafiche (1.58.16 in HD-2D; nella classica dalla 1.60.0, Marco: “riporta le modifiche visive sulle torrette anche nella
// versione classica”) [Claude]: teste che girano verso il bersaglio del prossimo colpo sul perno di MOUNT (index.html) e rinculano, snodo a semisfera
// (Sky Guard, Railgun, Teslacoil), lampo alla bocca (Sky Guard, Railgun), Hive che si apre; botola, uscita dal suolo e level up in drawTurret.
// Lo stato (s.__aim, s.__rec) è lo stesso dell’HD-2D; la classica gira in modo continuo (l’HD-2D a scatti di 0,05 rad). Solo disegno.
const CL_AIM = { sky: { rec: 3, ball: 6, col: "#ffb070" }, rail: { rec: 4, ball: 6, col: "#bfe6ff" }, tesla: { rec: 2, ball: 5 }, beam: { rec: 1 },
  wheel: { rec: 2 }, vortex: { rec: 1 }, aero: { rec: 3 }, hive: { rec: 0 } };
function aimState(s) {                           // mira e rinculo, aggiornati a ogni disegno in battaglia (tempo del gioco)
  const M = MOUNT[s.id], hive = s.id === "hive", dt = s.__t == null ? 0 : clamp(clock - s.__t, 0, 0.1); s.__t = clock;
  const t = !hive && state === "play" ? mountTarget(s) : null;
  const want = t ? mountAng(s, t) : M.aero ? (s.__aim == null ? -Math.PI / 2 : s.__aim) : 0;
  s.__aim = s.__aim == null ? want : s.__aim + (want - s.__aim) * Math.min(1, dt * (t || M.aero ? 8 : 2));
  if (s.__cd != null && s.cd > s.__cd + 0.2) s.__rec = 1;   // il tempo di ricarica è risalito: ha appena sparato
  s.__cd = s.cd; s.__rec = Math.max(0, (s.__rec || 0) - dt * (hive ? 1.6 : M.aero ? 5 : 3.5));
}
function aimTip(s, k) {                          // bocca k della testa disegnata (angolo e rinculo del disegno): sfera della Teslacoil, raggi del Beam, lampi
  const M = MOUNT[s.id], A = CL_AIM[s.id], back = (s.__rec || 0) * (A ? A.rec : 0), ang = s.__aim == null ? (M.aero ? -Math.PI / 2 : 0) : s.__aim, py = GROUND_Y - M.py;
  if (M.aero) return { x: s.x + Math.cos(ang) * (M.len - back), y: py + Math.sin(ang) * (M.len - back) };
  const [dx, dy] = M.m[(k || 0) % M.m.length], c = Math.cos(ang), n = Math.sin(ang);
  return { x: s.x + dx * c - (dy + back) * n, y: py + dx * n + (dy + back) * c };
}
function aimHead(s, id, x, g, head) {            // testa in coordinate proprie (perno in 0, 0, la bocca verso −y), girata e arretrata; poi snodo e lampo
  const M = MOUNT[id], A = CL_AIM[id], py = g - M.py, ang = s && s.__aim != null ? s.__aim : M.aero ? -Math.PI / 2 : 0, rec = s ? s.__rec || 0 : 0;
  ctx.save(); ctx.translate(x, py); ctx.rotate(M.aero ? ang + Math.PI / 2 : ang); ctx.translate(0, rec * A.rec);
  try { head(); } finally { ctx.restore(); ctx.lineCap = "butt"; }
  const fx = M.aero ? Math.cos(ang) : Math.sin(ang), fy = M.aero ? Math.sin(ang) : -Math.cos(ang);
  if (A.ball) {                                  // snodo a semisfera, luce in alto a sinistra, spia che gira con la testa
    ctx.beginPath(); ctx.arc(x, py, A.ball, Math.PI, 0); ctx.closePath(); ctx.fillStyle = BODY2; ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, py, A.ball - 1.8, Math.PI * 1.15, Math.PI * 1.45); ctx.strokeStyle = "#8fa3d6"; ctx.lineWidth = 1.2; ctx.stroke();
    disc(x + fx * A.ball * 0.55, py - 1 + fy * A.ball * 0.55, 1, "#ffd27a");
  }
  if (M.aero) { disc(x, py, 3.6, BODY2); disc(x - 0.8, py - 0.8, 1.4, "#8fa3d6"); }
  if (s && (A.col || M.aero) && rec > 0.35) {   // lampo alla bocca (Sky Guard dai due tubi, Railgun, Aeroblast): vampa, fiammata in avanti, sbuffi ai lati
    const k = (rec - 0.35) / 0.65, col = A.col || "#ffd27a";
    for (let i = 0; i < (M.aero ? 1 : M.m.length); i++) {
      const q = aimTip(s, i);
      disc(q.x + fx * 3, q.y + fy * 3, 4 + 3 * k, col, 0.45 * k); disc(q.x, q.y, 2.5 + 2 * k, "#ffffff", 0.9 * k);
      poly([[q.x - fy * 2.5, q.y + fx * 2.5], [q.x + fx * (6 + 10 * k), q.y + fy * (6 + 10 * k)], [q.x + fy * 2.5, q.y - fx * 2.5]], "#fff6b0"); ctx.globalAlpha = 1;
      for (const sd of [-1, 1]) disc(q.x - fy * sd * 5 + fx, q.y + fx * sd * 5 + fy, 1.6 * k, col, 0.7 * k);
    }
  }
}
const TFX = new WeakMap();                        // per torretta: { t0: uscita dal suolo, lv: livello visto, up: istante del level up }
// primitive del gruppo D che l’HD-2D sostituisce con le sue a pixel (stessi tempi): botola, polvere dell’uscita, level up, polvere dei passi
function hatch(x, g, k, a) {                     // botola a filo del terreno; k: apertura (0 chiusa, 1 aperta a metà, le due ante scorrono ai lati)
  const sl = 10 * k; ctx.globalAlpha = a;
  if (k > 0) { ctx.fillStyle = DARK; ctx.fillRect(x - 11, g - 1, 22, 4); }
  for (const d of [-1, 1]) {
    const x0 = x + (d < 0 ? -12 - sl : sl);
    ctx.fillStyle = DARK; ctx.fillRect(x0, g - 2, 12, 5); ctx.fillStyle = BODY2; ctx.fillRect(x0 + 1, g - 1, 10, 3); ctx.fillStyle = "#6a80b8"; ctx.fillRect(x0 + 1, g - 1, 10, 1);
    ctx.fillStyle = "#ffd27a"; ctx.fillRect(x0 + (d < 0 ? 3 : 8), g, 1, 1);
  }
  ctx.globalAlpha = 1;
}
function riseFx(s, e, rise) {                     // uscita dal suolo: polvere ai lati mentre sale, lampo del tipo quando arriva
  const c = TYPES[s.def.type].color;
  if (rise < 1) for (let k = 0; k < 6; k++) { const f = Math.floor(clock * 14), h = (a, b) => (Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;
    disc(s.x - 10 + k * 4 + (Math.abs(h(k, f)) - 0.5) * 3, GROUND_Y - 2 - Math.abs(h(k + 7, f)) * 6, 1.6, k % 2 ? "#8a94ad" : "#c9b28a", 0.7); }
  if (e > 0.8 && e < 1.1) { const q = (e - 0.8) / 0.3;   // arriva: anello del tipo che si allarga dalla base
    ctx.globalAlpha = 1 - q; ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(s.x, GROUND_Y - 2, 10 + 10 * q, (10 + 10 * q) * 0.3, 0, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; }
}
function levelFx(s, u) {                          // level up: anello di luce a terra che si allarga e scintille che salgono lungo la torretta
  const c = TYPES[s.def.type].color, q = u / 1.1, R = 8 + 22 * (1 - Math.pow(1 - q, 2)), al = 1 - q;
  ctx.globalAlpha = al; ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(s.x, GROUND_Y - 2, R, R * 0.28, 0, 0, 6.2832); ctx.stroke();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.8; ctx.stroke(); ctx.globalAlpha = 1;
  for (let k = 0; k < 10; k++) { const v = (q * 1.6 + k / 10) % 1; disc(s.x + (Math.sin(k * 31.7) * 0.5) * 24, GROUND_Y - 4 - v * 40, 1.2, k % 3 ? "#fff6b0" : c, al * (1 - v)); }
  disc(s.x, GROUND_Y - 14, 18, c, 0.18 * al);
  if (q < 0.5) txt("LIVELLO " + s.level, s.x, GROUND_Y - 44 - q * 16, 10, "#ffd166", "center", "800");
}
function drawTurret(s) {
  let T = TFX.get(s);
  if (!T) { if (state !== "play") { hatch(s.x, GROUND_Y, 0, 1); return; } T = { t0: clock, lv: s.level, up: -9 }; TFX.set(s, T); }   // nuova: esce quando si torna a giocare
  if (s.level > T.lv && state === "play") { T.lv = s.level; T.up = clock; }
  const e = clock - T.t0;
  if (e < 1.4) {                                  // uscita: la botola si apre a metà (0,25 s), la torretta sale (0,25-0,85 s), le ante si richiudono sotto la base
    const op = e < 0.25 ? e / 0.25 : e < 1.0 ? 1 : 1 - (e - 1.0) / 0.4, rise = clamp((e - 0.25) / 0.6, 0, 1), ease = 1 - Math.pow(1 - rise, 3);
    hatch(s.x, GROUND_Y, op, 1);
    if (rise > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(s.x - 40, 0, 80, GROUND_Y + 1); ctx.clip(); ctx.translate(0, Math.round(34 * (1 - ease)));
      try { TURRET_ART[s.id](s.x, GROUND_Y, TYPES[s.def.type].color, s); } finally { ctx.restore(); }
      riseFx(s, e, rise);
    }
    ctx.globalAlpha = 1;
    if (rise >= 1) txt("L" + s.level + (s.done ? " ★" : " " + s.used + "/3"), s.x, GROUND_Y + 18, 9, s.done ? "#ffd166" : "#9fb4d9", "center", "700");
    return;
  }
  TURRET_ART[s.id](s.x, GROUND_Y, TYPES[s.def.type].color, s);   // s: la torretta (la testa mira il bersaglio)
  txt("L" + s.level + (s.done ? " ★" : " " + s.used + "/3"), s.x, GROUND_Y + 18, 9, s.done ? "#ffd166" : "#9fb4d9", "center", "700");
  const b = BEHAV[s.id]; if (b.draw) b.draw(s);
  const u = clock - T.up;
  if (u >= 0 && u < 1.1) levelFx(s, u);
}
// guardiano: polvere sotto i piedi quando corre (sbuffi lasciati dietro, solo disegno; 1.58.16 in HD-2D, nella classica dalla 1.60.0)
const DUST = []; let dustX = null, dustC = 0, dustAt = 0;
function dustFx(D, u) {                          // sbuffo che si allarga e sale
  for (let k = 0; k < 4; k++) disc(D.x + D.d * (u * 10 + k * 1.5) + Math.cos(D.n + k * 1.7) * (2 + u * 5), D.y - 2 - u * 7 + Math.sin(D.n + k * 1.7) * (1 + u * 2.5), 1.4 + u * 1.8, k % 2 ? "#a8a6b8" : "#d8c8a4", 0.55 * (1 - u));
}
function drawPlayer() {
  const dt = clamp(clock - dustC, 0, 0.1); dustC = clock;
  if (state === "play" && dustX != null && dt > 0) {
    const v = (player.x - dustX) / dt;
    if (Math.abs(v) > 40 && Math.abs(clock - dustAt) > 0.045) { dustAt = clock; DUST.push({ x: player.x - Math.sign(v) * 5, y: GROUND_Y - 1, d: -Math.sign(v), t0: clock, n: DUST.length + Math.floor(clock * 10) }); }
  }
  dustX = player.x;
  for (let i = DUST.length - 1; i >= 0; i--) { const D = DUST[i], u = (clock - D.t0) / 0.6; if (u > 1 || u < 0) { DUST.splice(i, 1); continue; } dustFx(D, u); }
  ctx.globalAlpha = 1;
  if (comboOn(player, "kHive")) { ctx.globalAlpha = 0.45; guardianShape(W - player.x, true); ctx.globalAlpha = 1; }   // Clone speculare (specchiato)
  guardianShape(player.x);
  // livello e carte sotto il guardiano, come per le torrette: segue il guardiano, una riga più in alto delle torrette e nel suo colore
  const p = player;
  txt("L" + p.level + (p.done ? " ★" : " " + p.used + "/3"), clamp(p.x, 16, W - 16), GROUND_Y + 8, 9, p.done ? "#ffd166" : "#e8eefc", "center", "800");
}
// gomito di un arto a due segmenti (lunghi l1 e l2) dalla spalla (ax, ay) alla mano (bx, by); side = −1 gomito a sinistra della linea, 1 a destra
// (se la mano è troppo lontana l’arto si tende dritto verso di lei)
function elbow(ax, ay, bx, by, l1, l2, side) {
  const dx = bx - ax, dy = by - ay, D = Math.min(Math.hypot(dx, dy) || 1e-6, l1 + l2 - 1e-6), a0 = Math.atan2(dy, dx);
  const al = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
  return [ax + Math.cos(a0 - side * al) * l1, ay + Math.sin(a0 - side * al) * l1];
}
// guardiano (1.55.0, Marco): soldato futuristico con casco integrale e tuta spaziale, visto di fronte quando è fermo e di profilo quando si sposta
// (cammina o corre di lato, verso dove va); braccio del cannone in due pezzi (armJoints: braccio fino al gomito, cannone verso la mira, la bocca
// accesa è muzzle(), da lì partono i colpi), l’altro braccio libero; visiera col riflesso, pannelli e cuciture, ginocchiere e stivali; in frenesia
// cambiano solo luci, visiera e strisce; respiro e rinculo. Le stesse misure del disegno HD-2D. mirror: clone specchiato [Claude]
const GMOVE = { x: null, t: 0, v: 0, ph: 0, cd: 0, rec: -9 };
function guardMotion(x) {                        // stato dell’animazione (solo disegno): velocità, fase del passo, ultimo colpo
  const dt = clock - GMOVE.t;
  if (GMOVE.x == null || dt < 0 || dt > 0.25) GMOVE.v = 0;
  else if (dt > 0) { const vx = (x - GMOVE.x) / dt; GMOVE.v = GMOVE.v * 0.6 + vx * 0.4; GMOVE.ph += Math.abs(x - GMOVE.x) / (Math.abs(GMOVE.v) > 200 ? 34 : 22); }
  if (dt !== 0) { GMOVE.x = x; GMOVE.t = clock; }
  if (player.cd > GMOVE.cd + 0.02) GMOVE.rec = clock;
  GMOVE.cd = player.cd;
  const rt = clock - GMOVE.rec, r = rt >= 0 && rt < 0.05 ? 2 : rt >= 0 && rt < 0.1 ? 1 : 0, dir = player.face || 1;
  if (!(player.movedT > 0)) return { side: 0, b: Math.sin(clock * 2.4) > 0.2 ? -1 : 0, r, run: false, dir };
  const run = Math.abs(GMOVE.v) > 200, ph = (GMOVE.ph % 1) * 6.2832, A = run ? 0.75 : 0.42, K = run ? 1.5 : 0.7;
  const legs = [0, Math.PI].map((o) => [A * Math.sin(ph + o), 0.15 + K * Math.max(0, Math.cos(ph + o))]);
  return { side: dir, legs, arm: -A * 0.9 * Math.sin(ph), run, r, dir, b: 0 };
}
function guardianShape(x, mirror) {
  const g = GROUND_Y, f = frenzyOn(player), d = mirror ? -1 : 1;
  const po = mirror ? GMOVE.pose || guardMotion(W - x) : (GMOVE.pose = guardMotion(x));
  const suit = "#2f4785", suit2 = "#4565ad", suitD = "#1d2a52", plate = "#d5dce8", plateD = "#9aa6c2", met = "#2e3654", dark = "#0d1530";
  const acc = f ? "#ffb347" : "#7fe8ff", str = f ? "#ff8a3d" : "#5f86d6", visC = f ? ["#3a1310", "#9a4420"] : ["#0e1a3a", "#25528f"];
  // di profilo guarda dove va: fc = verso del disegno sullo schermo (il clone va dall’altra parte)
  const fc = po.side ? (mirror ? -po.dir : po.dir) : 1, X = (v) => x + fc * (po.side ? 1 : d) * v;
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  const limb = (pts, w, c) => { for (const [cc, lw] of [[dark, w + 2], [c || suit2, w]]) {
    ctx.strokeStyle = cc; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([a, b], k) => k ? ctx.lineTo(X(a), g + b) : ctx.moveTo(X(a), g + b)); ctx.stroke(); } };
  const pad = (cx, cy, rx, ry, c) => { ctx.fillStyle = c || plate; ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(X(cx), g + cy, rx, ry, 0, 0, 6.2832); ctx.fill(); ctx.stroke(); };
  const boot = (ax, ay, fwd) => { ctx.fillStyle = met; ctx.strokeStyle = dark; ctx.lineWidth = 1;
    const x0 = fwd ? Math.min(X(ax - 2.4), X(ax + 3.8)) : X(ax) - 3.2; rr(x0, g + ay, fwd ? 6.2 : 6.4, 4.5, 1.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = plateD; ctx.fillRect(x0 + 0.5, g + ay + 0.3, fwd ? 5.2 : 5.4, 1); };
  const helmet = (hx, hy, side) => {             // casco: calotta chiara con la cresta, visiera col riflesso e la riga accesa, antenna
    const rx = side ? 6.6 : 7;
    if (!side) for (const s of [-1, 1]) { ctx.fillStyle = met; ctx.fillRect(X(hx + s * 7) - 1.5, g + hy - 2.4, 3, 4.8); }
    pad(hx, hy, rx, 7.6); ctx.fillStyle = str; ctx.fillRect(X(hx) - 0.6, g + hy - 7.4, 1.2, 3);
    const gr = ctx.createLinearGradient(0, g + hy - 4, 0, g + hy + 3); gr.addColorStop(0, visC[0]); gr.addColorStop(1, visC[1]);
    ctx.fillStyle = gr; ctx.beginPath();
    if (side) ctx.ellipse(X(hx + 3.4), g + hy - 0.5, 3.4, 3.6, 0, 0, 6.2832); else { rr(X(hx) - 5.3, g + hy - 4, 10.6, 7, 2.5); }
    ctx.fill();
    ctx.strokeStyle = "rgba(220,240,255,0.45)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(hx + (side ? 2 : -3.6)), g + hy - 1); ctx.lineTo(X(hx + (side ? 4 : -1.2)), g + hy - 3.3); ctx.stroke();   // riflesso
    ctx.strokeStyle = acc; ctx.beginPath(); ctx.moveTo(X(hx + (side ? 1.5 : -3.2)), g + hy + 1.8); ctx.lineTo(X(hx + (side ? 5.6 : 3.2)), g + hy + 1.8); ctx.stroke();   // riga accesa
    if (side) { disc(X(hx - 3), g + hy + 1, 1.8, met); }
    const ax = side ? hx - 4 : hx - 5.2; ctx.strokeStyle = plateD; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(X(ax), g + hy - 5.2); ctx.lineTo(X(ax - 3), g + hy - 10.4); ctx.stroke();
    disc(X(ax - 3), g + hy - 10.6, 1, f ? "#ffd166" : "#ff7a3d");
  };
  let ty = po.b;
  if (!po.side) {
    // di fronte: gambe con ginocchiere e stivali, cintura, busto coi pannelli, braccio libero, pettorale col nucleo, spalline, casco
    for (const s of [-1, 1]) { limb([[s * 3.6, -17], [s * 4, -9.5], [s * 4.3, -4.5]], 4.2); boot(s * 4.3, -4.8, false); pad(s * 4, -9.5, 2.9, 2.2); ctx.fillStyle = str; ctx.fillRect(X(s * 4) - 1.5, g - 10, 3, 1); }
    ctx.fillStyle = suit; ctx.strokeStyle = dark; ctx.lineWidth = 1; rr(x - 7, g - 33 + ty, 14, 14, 3.5); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = suitD; ctx.lineWidth = 0.8; ctx.beginPath();
    for (const yy of [-24, -21.5]) { ctx.moveTo(x - 5.5, g + yy + ty); ctx.lineTo(x + 5.5, g + yy + ty); }
    for (const xx of [0, -4.5, 4.5]) { ctx.moveTo(x + xx, g - 25 + ty); ctx.lineTo(x + xx, g - 19.5 + ty); }
    ctx.stroke();
    ctx.fillStyle = met; ctx.fillRect(x - 7, g - 20.5 + ty, 14, 3); ctx.fillStyle = plate; ctx.fillRect(x - 2, g - 20.5 + ty, 4, 3); disc(x, g - 19 + ty, 0.8, acc);
    limb([[-8.5, -30 + ty], [-10.5, -24 + ty], [-9.5, -19.5 + ty]], 3.6); pad(-9.5, -18.5 + ty, 2.1, 2, met);   // braccio libero, pugno
    ctx.fillStyle = plate; ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(x - 5.6, g - 32.5 + ty); ctx.lineTo(x + 5.6, g - 32.5 + ty); ctx.lineTo(x + 3.8, g - 25.5 + ty); ctx.lineTo(x - 3.8, g - 25.5 + ty); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = acc; ctx.beginPath(); ctx.moveTo(x, g - 31.2 + ty); ctx.lineTo(x + 1.6, g - 29.5 + ty); ctx.lineTo(x, g - 27.8 + ty); ctx.lineTo(x - 1.6, g - 29.5 + ty); ctx.closePath(); ctx.fill();
    ctx.fillStyle = met; ctx.fillRect(x - 2.5, g - 34.5 + ty, 5, 2.5);
    for (const s of [-1, 1]) { pad(s * 8.5, -30.5 + ty, 4, 3.2); ctx.fillStyle = str; ctx.fillRect(X(s * 8.5) - 3, g - 30 + ty, 6, 1); }
    helmet(-0.8, -40.5 + ty, false);
  } else {
    // di profilo (verso fc): gamba dietro più scura, zaino, busto, cintura, gamba davanti, braccio libero che oscilla, spallina, casco
    const L = po.legs.map(([th, fl]) => { const kx = Math.sin(th) * 7.5, ky = Math.cos(th) * 7.5; return [kx, ky, kx + Math.sin(th - fl) * 6.5, ky + Math.cos(th - fl) * 6.5]; });
    const hipY = -Math.max(...L.map((l) => l[3] + 4.5)); ty = hipY + 17;
    const ln = po.run ? 2 : 1, leg = ([kx, ky, ax, ay], back) => {
      limb([[0, hipY], [kx, hipY + ky], [ax, hipY + ay]], 4.2, back ? suit : suit2); boot(ax, hipY + ay - 0.3, true); pad(kx + 0.6, hipY + ky, 2.4, 2.4, back ? plateD : plate); };
    leg(L[1], true);
    ctx.fillStyle = met; ctx.strokeStyle = dark; ctx.lineWidth = 1; rr(Math.min(X(-6.8 + ln * 0.4), X(-3.6 + ln * 0.4)), g - 31 + ty, 3.2, 8, 1); ctx.fill(); ctx.stroke(); disc(X(-5.2 + ln * 0.4), g - 27.5 + ty, 0.8, acc);   // zaino
    ctx.fillStyle = suit; ctx.beginPath(); ctx.moveTo(X(-4.4), g - 19.5 + ty); ctx.lineTo(X(-4.4 + ln), g - 33 + ty); ctx.lineTo(X(5 + ln), g - 33 + ty); ctx.lineTo(X(4.6), g - 19.5 + ty); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = plate; ctx.beginPath(); ctx.moveTo(X(0.5 + ln), g - 32.5 + ty); ctx.lineTo(X(5.4 + ln), g - 32.5 + ty); ctx.lineTo(X(4.4 + ln * 0.5), g - 25.5 + ty); ctx.lineTo(X(0.5 + ln * 0.5), g - 25.5 + ty); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = suitD; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(X(-3.4), g - 24 + ty); ctx.lineTo(X(3.6), g - 24 + ty); ctx.stroke();
    ctx.fillStyle = met; ctx.fillRect(Math.min(X(-4.6), X(5)), g - 20.5 + ty, 9.6, 3);
    leg(L[0], false);
    const sa = po.arm, ex = 0.5 + ln + Math.sin(sa) * 6, ey = -30 + ty + Math.cos(sa) * 6, fa = sa + (po.run ? 0.9 : 0.4);
    limb([[0.5 + ln, -30 + ty], [ex, ey], [ex + Math.sin(fa) * 4.5, ey + Math.cos(fa) * 4.5]], 3.4); pad(ex + Math.sin(fa) * 4.5, ey + Math.cos(fa) * 4.5, 2, 1.9, met);
    ctx.fillStyle = met; ctx.fillRect(X(0.5 + ln) - 2.2, g - 34.5 + ty, 4.4, 2.5);
    pad(0.5 + ln, -30.5 + ty, 3.6, 3.2); ctx.fillStyle = str; ctx.fillRect(X(0.5 + ln) - 2.6, g - 30 + ty, 5.2, 1);
    helmet(0.5 + ln * 1.4, -40.5 + ty, true);
  }
  // braccio del cannone: spalla → gomito (gomitiera) → cannone verso la mira (avambraccio, polsino, corpo con la linea di energia, canna, bocca accesa)
  const aim = armAim(player), J = armJoints(aim, po.side ? po.dir : 0), lean = po.side ? fc * (po.run ? 2 : 1) : 0, R = po.r;
  const sx = x + d * J.sx + lean, sy = g + ARM.sy + ty, ex = x + d * J.ex + lean, ey = g + J.ey + ty;
  for (const [c, lw] of [[dark, 6], [suit2, 4]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke(); }
  ctx.save(); ctx.translate(ex, ey); ctx.scale(d, 1); ctx.rotate(aim + Math.PI / 2);   // coordinate del cannone: −y verso la bocca
  ctx.strokeStyle = dark; ctx.lineWidth = 1;
  ctx.fillStyle = suit2; rr(-2.2, -4.2 + R, 4.4, 5.4, 1.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = plate; rr(-2.7, -5.8 + R, 5.4, 2, 0.8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = met; rr(-2.9, -11.2 + R, 5.8, 5.6, 1.2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = dark; ctx.fillRect(-2.4, -9.8 + R, 1, 0.8); ctx.fillRect(1.4, -9.8 + R, 1, 0.8); ctx.fillRect(-2.4, -7.6 + R, 1, 0.8); ctx.fillRect(1.4, -7.6 + R, 1, 0.8);
  ctx.strokeStyle = acc; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-0.3, -10.4 + R); ctx.lineTo(-0.3, -6.2 + R); ctx.stroke();
  ctx.fillStyle = "#48537a"; ctx.strokeStyle = dark; rr(-1.9, -14 + R, 3.8, 3, 0.8); ctx.fill(); ctx.stroke();
  disc(0, -14.8 + R, 1.8 + R * 0.4, acc, 0.95); disc(0, -14.8 + R, 0.8, "#ffffff");
  if (R === 2) disc(0, -17, 2.2, acc, 0.4);
  ctx.restore();
  disc(ex, ey, 2.4, plate); ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ex, ey, 2.4, 0, 6.2832); ctx.stroke();   // gomitiera
}
// indicatori sopra il nemico: rallentamento, paralisi, indebolimento, vulnerabilità, bruciatura
const STATUS_ICONS = [
  ["slow", (e) => e.slowT > 0, "#b07cff"], ["para", (e) => e.paraT > 0, "#ffe14d"], ["weak", (e) => e.weakT > 0, "#8aa0c8"],
  ["destr", (e) => e.destrN > 0 && e.destrT > 0, "#8aa0c8"],
  ["vuln", (e) => e.vulnT > 0, "#ff4d6d"], ["burn", (e) => e.burnT > 0, "#ff7a3d"],
];
function statusIcon(kind, x, y, c, e) {
  disc(x, y, kind === "destr" ? 7.5 : 6.5, "rgba(7,11,22,0.78)");
  ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1.7; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  if (kind === "slow") { ctx.moveTo(x - 3.5, y - 2); ctx.lineTo(x, y + 2.5); ctx.lineTo(x + 3.5, y - 2); ctx.stroke(); }
  else if (kind === "para") { ctx.moveTo(x + 1.5, y - 4.5); ctx.lineTo(x - 2.5, y + 0.5); ctx.lineTo(x + 0.5, y + 0.5); ctx.lineTo(x - 1.5, y + 4.5); ctx.lineTo(x + 2.5, y - 0.5); ctx.lineTo(x - 0.5, y - 0.5); ctx.closePath(); ctx.fill(); }
  else if (kind === "weak") { ctx.arc(x, y, 3.8, 0, 6.2832); ctx.moveTo(x - 2, y); ctx.lineTo(x + 2, y); ctx.stroke(); }
  else if (kind === "vuln") { ctx.arc(x, y, 3.2, 0, 6.2832); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.stroke(); }
  else if (kind === "destr") {                   // distruzione: una linea ondulata per pila (fino a 5)
    const n = Math.min(5, e.destrN), sp = n > 3 ? 2.3 : 2.9, y0 = y - (n - 1) * sp / 2;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < n; i++) { const yy = y0 + i * sp; ctx.moveTo(x - 5, yy); for (let k = 1; k <= 8; k++) ctx.lineTo(x - 5 + k * 1.25, yy + Math.sin(k * 1.25) * 1.3); }
    ctx.stroke();
  }
  else { ctx.moveTo(x, y - 4.8); ctx.quadraticCurveTo(x + 4.6, y, x, y + 4.6); ctx.quadraticCurveTo(x - 4.6, y, x, y - 4.8); ctx.fill(); }
}
function drawStatus(e) {
  const act = STATUS_ICONS.filter((t) => t[1](e)); if (!act.length) return;
  const gap = 14, x0 = e.x - (act.length - 1) * gap / 2, y = e.y - e.def.r - 17;
  act.forEach((t, i) => statusIcon(t[0], x0 + i * gap, y, t[2], e));
}
// nemici a tema spaziale: il colore resta quello del tipo di danno (serve per le resistenze), cambia la forma
function rockPath(e, r) {
  ctx.beginPath(); const n = e.shape.length;
  for (let i = 0; i < n; i++) { const a = e.rot + i / n * 6.2832, q = r * e.shape[i], px = e.x + Math.cos(a) * q, py = e.y + Math.sin(a) * q; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
  ctx.closePath();
}
function tail(e, r, len, col) {            // scia dietro al nemico (sopra, perché scende)
  const g = ctx.createLinearGradient(e.x, e.y - r * len, e.x, e.y);
  g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, col);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(e.x - r * 0.75, e.y); ctx.lineTo(e.x, e.y - r * len); ctx.lineTo(e.x + r * 0.75, e.y); ctx.closePath(); ctx.fill();
}
function drawEnemy(e) {
  if (e.def.gift) { FX.gift(e); return; }          // pacco regalo (1.21.0): disegno proprio, anche come icona
  const c = e.flash > 0 && !e.def.giant ? "#ffffff" : TYPES[e.adT || e.def.type].color, look = e.def.look || "rock";   // i giganti non lampeggiano tutti di bianco; Cristallo maggiore: colore della resistenza attiva
  if (e.rgTg && e.rgTg.length) FX.regenCables(e);   // Artiglio maggiore (1.23.0): cavi ondulanti verso i nemici che rigenera
  const a0 = ctx.globalAlpha, jit = look === "bigrock" && typeof clock === "number";   // meteorite: leggero tremolio (solo disegno)
  if (e.invis) ctx.globalAlpha = a0 * (0.22 + 0.08 * Math.sin(clock * 6 + e.phase));   // speciale force invisibile: appena un riflesso
  if (jit) { ctx.save(); ctx.translate(Math.sin(clock * 47 + e.phase) * 1.3, Math.cos(clock * 59 + e.phase) * 1); }
  enemyBody(e, c, look);
  if (jit) ctx.restore();
  if (e.immT > 0) FX.immune(e);                    // speciale energy: scudo durante l’immunità
  ctx.globalAlpha = a0;
  if (e.healT > 0) FX.healGlow(e);                 // rigenerato dall’Artiglio maggiore: bagliore per 1 s
  if ((e.hp < e.maxHp || e.boss) && !e.invis && !e.def.giant) enemyBar(e, look);   // i giganti hanno la barra in alto
  if (!e.invis && !e.def.giant) drawStatus(e);
}
/* ---------- SAGOME A STRATI (1.19.1): nemici della Protezione planetaria e boss giganti ----------
   Uno strato è un poligono { p: [[u, v], …] } o un’ellisse { e: [cu, cv, ru, rv] } (top: solo la metà di sopra) in unità della sagoma
   (raggio del nemico, o semilarghezza e semialtezza del gigante; y verso il basso, cioè verso la cupola), con un ruolo di colore r:
   c = colore del tipo, m1/m2/m3 = metallo scuro/medio/chiaro, g = vetro, gd = vetro scuro, k = nero, w = bianco, r1/r2 = roccia scura/media;
   d = più scuro (0-1) o più chiaro (negativo), a = opacità, st = colore del bordo, s: 0 = senza bordo.
   La classica li riempie in ordine (drawLayers); la HD-2D ne fa uno sprite a pixel ombreggiato con lo stesso disegno (layerBody in draw-hd2d.js).
   Disegni [Claude, da rivedere]. */
const ROLE = { m1: "#353c56", m2: "#646f8f", m3: "#a6b0c9", g: "#a9dcff", gd: "#26304c", k: "#11162a", w: "#f2f6ff", r1: "#2e272d", r2: "#6a5d5f" };   // r1/r2: roccia scura/media (1.48.0)
const roleCol = (r, c) => (r === "c" ? c : ROLE[r]);
const mir = (p) => p.map(([u, v]) => [-u, v]);   // copia specchiata (lato sinistro)
function inPoly(pts, u, v) { let o = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) o = !o; } return o; }
const inLayer = (L, u, v) => (L.e ? !(L.top && v > L.e[1]) && ((u - L.e[0]) / L.e[2]) ** 2 + ((v - L.e[1]) / L.e[3]) ** 2 <= 1 : inPoly(L.p, u, v));
function layerPath(L, x, y, sx, sy) {
  ctx.beginPath();
  if (L.e) ctx.ellipse(x + L.e[0] * sx, y + L.e[1] * sy, L.e[2] * sx, L.e[3] * sy, 0, L.top ? Math.PI : 0, 6.2832);
  else L.p.forEach(([u, v], i) => (i ? ctx.lineTo(x + u * sx, y + v * sy) : ctx.moveTo(x + u * sx, y + v * sy)));
  ctx.closePath();
}
function drawLayers(layers, x, y, sx, sy, c, lw) {
  const fl = c === "#ffffff", a0 = ctx.globalAlpha;   // lampo del colpo: tutto bianco
  for (const L of layers) {
    layerPath(L, x, y, sx, sy); ctx.globalAlpha = a0 * (L.a == null ? 1 : L.a);
    ctx.fillStyle = fl ? "#ffffff" : roleCol(L.r, c); ctx.fill();
    if (L.d && !fl) { ctx.fillStyle = L.d > 0 ? "rgba(7,11,22," + L.d + ")" : "rgba(255,255,255," + -L.d + ")"; ctx.fill(); }
    if (L.s !== 0) { ctx.lineWidth = L.st ? (lw || 1) * 2.4 : lw || 1; ctx.strokeStyle = L.st || "rgba(7,11,22,0.55)"; ctx.stroke(); }
  }
  ctx.globalAlpha = a0;
}
// punto di aggancio: la HD-2D lo sostituisce con lo sprite a pixel (key: nome della sagoma, per la cache)
function layerBody(key, layers, x, y, sx, sy, c, lw) { drawLayers(layers, x, y, sx, sy, c, lw); }

// nemici: quattro per tipo (leggero, medio, pesante, speciale) più gli alati della nave madre
const DART = [[0, 1.1], [0.75, -0.6], [0.25, -0.3], [0, -0.9], [-0.25, -0.3], [-0.75, -0.6]];
const FOE_LAYERS = {
  dart: [                                          // Dardo: freccia del tipo con dorso di metallo, abitacolo e punte delle ali scure
    { p: DART, r: "c" }, { p: [[0.75, -0.6], [0.52, -0.12], [0.4, -0.43]], r: "c", d: 0.4, s: 0 }, { p: mir([[0.75, -0.6], [0.52, -0.12], [0.4, -0.43]]), r: "c", d: 0.4, s: 0 },
    { p: [[0, 0.82], [0.15, -0.2], [0, -0.78], [-0.15, -0.2]], r: "m3" }, { e: [0, 0.28, 0.09, 0.2], r: "g", s: 0 }],
  gem: [                                           // Razzo (prima “Gemma”): punta verso la cupola, alette e fascia del tipo, oblò
    { p: [[0.38, -0.25], [0.92, -0.62], [0.92, -1], [0.34, -0.8]], r: "c", d: 0.2 }, { p: mir([[0.38, -0.25], [0.92, -0.62], [0.92, -1], [0.34, -0.8]]), r: "c", d: 0.2 },
    { p: [[0, 1.15], [0.3, 0.75], [0.42, 0.2], [0.42, -0.55], [0.3, -0.85], [-0.3, -0.85], [-0.42, -0.55], [-0.42, 0.2], [-0.3, 0.75]], r: "m3" },
    { p: [[0, 1.15], [0.3, 0.75], [0.36, 0.52], [-0.36, 0.52], [-0.3, 0.75]], r: "c" },
    { p: [[-0.42, -0.12], [0.42, -0.12], [0.42, -0.3], [-0.42, -0.3]], r: "c", d: 0.15 },
    { p: [[0.08, -0.25], [0.08, -1.05], [-0.08, -1.05], [-0.08, -0.25]], r: "c", d: 0.3 },
    { p: [[-0.3, 0.45], [-0.2, 0.45], [-0.2, -0.65], [-0.3, -0.6]], r: "w", a: 0.55, s: 0 },
    { e: [0, 0.18, 0.25, 0.25], r: "m1" }, { e: [0, 0.18, 0.17, 0.17], r: "g", s: 0 }],
  tank: [                                          // Artiglio (prima “Corazzato”): modulo d’assalto con cupola di vetro e tre artigli verso la cupola
    { p: [[0.3, 0.35], [0.82, 0.68], [0.7, 1.12], [0.6, 0.86], [0.2, 0.6]], r: "m2" }, { p: mir([[0.3, 0.35], [0.82, 0.68], [0.7, 1.12], [0.6, 0.86], [0.2, 0.6]]), r: "m2" },
    { p: [[-0.13, 0.55], [0.13, 0.55], [0.06, 1.18], [-0.06, 1.18]], r: "m2" },
    { e: [0, 0, 1, 0.72], r: "c", d: 0.3 }, { e: [0, -0.06, 0.82, 0.56], r: "m2" },
    { p: [[0.72, -0.18], [1.02, -0.1], [1.02, 0.12], [0.72, 0.2]], r: "m3" }, { p: mir([[0.72, -0.18], [1.02, -0.1], [1.02, 0.12], [0.72, 0.2]]), r: "m3" },
    { e: [0, -0.14, 0.54, 0.48], r: "g" }, { e: [-0.2, -0.32, 0.15, 0.1], r: "w", a: 0.75, s: 0 }],
  bomb: [                                          // Kamikaze: bomba del tipo con due alette e calotta di metallo
    { p: [[0.5, -0.2], [1.38, -0.62], [1.42, -0.06], [0.6, 0.3]], r: "m2" }, { p: mir([[0.5, -0.2], [1.38, -0.62], [1.42, -0.06], [0.6, 0.3]]), r: "m2" },
    { e: [0, 0, 0.85, 0.85], r: "c" }, { e: [0, -0.62, 0.42, 0.24], r: "m3" }, { e: [0, 0.1, 0.85, 0.12], r: "c", d: 0.3, s: 0 }],
  wraith: [                                        // Spettro: ala volante stealth, scura, con i bordi d’attacco del tipo
    { p: [[0, 1.02], [1.12, -0.12], [0.96, -0.45], [0.66, -0.24], [0.4, -0.56], [0, -0.3], [-0.4, -0.56], [-0.66, -0.24], [-0.96, -0.45], [-1.12, -0.12]], r: "m2", d: 0.15 },
    { p: [[0, 0.62], [0.6, -0.08], [0.32, -0.3], [0, -0.12], [-0.32, -0.3], [-0.6, -0.08]], r: "gd", s: 0 },
    { p: [[0, 0.78], [0.13, 0.42], [0, 0.3], [-0.13, 0.42]], r: "c", d: 0.35 }],
  spark: [                                         // Saetta: freccia frastagliata verso il basso, tutta spigoli, con il cuore bianco
    { p: [[0, 1.15], [0.58, 0.32], [0.3, 0.36], [0.66, -0.12], [0.3, -0.04], [0.46, -0.62], [0.13, -0.32], [0, -0.98], [-0.13, -0.32], [-0.46, -0.62], [-0.3, -0.04], [-0.66, -0.12], [-0.3, 0.36], [-0.58, 0.32]], r: "c" },
    { p: [[0, 0.88], [0.2, 0.36], [0.1, 0.3], [0.2, -0.1], [0, -0.55], [-0.2, -0.1], [-0.1, 0.3], [-0.2, 0.36]], r: "w", a: 0.85, s: 0 }],
  prism: [                                         // Prisma: il Prisma gigante in miniatura (faccia destra in ombra, spigoli e anello nei dettagli)
    { p: [[0, -1.05], [0.62, -0.58], [0.62, 0.58], [0, 1.08], [-0.62, 0.58], [-0.62, -0.58]], r: "c" },
    { p: [[0, -1.05], [0.62, -0.58], [0.62, 0.58], [0, 1.08]], r: "c", d: 0.3, s: 0 }],
  crab: [                                          // Carapace (guscio con zampe nei dettagli)
    { p: [[-1, 0.2], [-0.85, -0.45], [-0.4, -0.85], [0.4, -0.85], [0.85, -0.45], [1, 0.2], [0.6, 0.45], [-0.6, 0.45]], r: "c" }],
  wing: [{ p: [[0, 1], [0.4, 0.3], [1, 0.1], [0.7, -0.3], [0.3, -0.2], [0, -0.7], [-0.3, -0.2], [-0.7, -0.3], [-1, 0.1], [-0.4, 0.3]], r: "c" }],   // alati della nave madre
  // mini-boss maggiori (1.23.0): aspetto [deciso] (Marco), disegno [Claude, da rivedere]; contorno dorato come la nave aliena
  mrock: [                                         // Asteroide maggiore: più allungato che tondo, crateri
    { p: [[0.05, -1.25], [0.45, -1.02], [0.68, -0.48], [0.62, 0.22], [0.52, 0.82], [0.14, 1.22], [-0.34, 1.06], [-0.62, 0.52], [-0.7, -0.18], [-0.5, -0.86]], r: "c", st: "#ffd166" },
    { p: [[0.05, -1.25], [0.45, -1.02], [0.68, -0.48], [0.62, 0.22], [0.52, 0.82], [0.14, 1.22], [0.2, 0.3], [0.12, -0.6]], r: "c", d: 0.2, s: 0 },
    { e: [-0.22, -0.52, 0.2, 0.16], r: "c", d: 0.4, s: 0 }, { e: [0.26, 0.08, 0.17, 0.15], r: "c", d: 0.4, s: 0 },
    { e: [-0.18, 0.64, 0.15, 0.12], r: "c", d: 0.4, s: 0 }, { e: [0.28, -0.8, 0.1, 0.08], r: "c", d: 0.4, s: 0 }],
  mshard: [                                        // Cristallo maggiore: cristallo-cometa grande, nucleo chiaro
    { p: [[0, 1.25], [0.78, -0.1], [0, -1.05], [-0.78, -0.1]], r: "c", st: "#ffd166" },
    { p: [[0, 1.25], [0.78, -0.1], [0, -1.05]], r: "c", d: 0.25, s: 0 },
    { p: [[0, 0.62], [0.3, -0.05], [0, -0.5], [-0.3, -0.05]], r: "w", a: 0.5, s: 0 }],
  mirror: [                                        // Riflesso maggiore: gemma a specchio ovale (gli anelli a X nei dettagli)
    { e: [0, 0, 0.72, 1.05], r: "m3", st: "#ffd166" }, { e: [0, 0, 0.56, 0.86], r: "g", a: 0.55 },
    { p: [[0, -0.86], [0.4, -0.2], [0, 0.86], [-0.4, -0.2]], r: "w", a: 0.3, s: 0 }, { p: [[0, -0.86], [0.4, -0.2], [0, 0.86]], r: "m2", a: 0.35, s: 0 },
    { e: [-0.2, -0.45, 0.12, 0.22], r: "w", a: 0.75, s: 0 }],
};
FOE_LAYERS.mclaw = FOE_LAYERS.tank.map((L, i) => (i === 3 ? Object.assign({}, L, { st: "#ffd166" }) : L));    // Artiglio maggiore: l’Artiglio grande
FOE_LAYERS.mprism = FOE_LAYERS.prism.map((L, i) => (i === 0 ? Object.assign({}, L, { st: "#ffd166" }) : L));  // Prisma maggiore: il Prisma grande
/* ---------- nemici della campagna a strati (1.48.0), nello stile della Protezione planetaria [deciso: Marco, 17/12/2026; disegni Claude, da rivedere] ----------
   Navi di metallo con gli accenti del tipo; rocce di pietra neutra con il colore del tipo nelle venature, nei cristalli e nella lava; il bordo dorato resta ai mini-boss. */
const shipHull = (w, mother) => (mother ? [[0, 1.3], [0.42, 0.72], [w, -0.12], [0.62, -0.85], [-0.62, -0.85], [-w, -0.12], [-0.42, 0.72]] : [[0, 1], [w, -0.15], [0.55, -0.85], [-0.55, -0.85], [-w, -0.15]]);
const SHIP_ENGINES = { ship: [-0.3, 0.3], mothership: [-0.4, 0, 0.4] };   // motori in alto (le fiamme escono da lì)
function shipLayers(w, mother) {                    // nave aliena (mini-boss) e nave madre (boss finale): scafo di metallo, fianchi del tipo, dorso chiaro, cabina
  const side = mother ? [[0.15, -0.85], [0.62, -0.85], [w, -0.12], [0.42, 0.72], [0.16, 0.95], [0.15, 0.6]] : [[0.15, -0.85], [0.55, -0.85], [w, -0.15], [0.22, 0.7], [0.15, 0.5]];
  const edge = mother ? [[w, -0.12], [0.42, 0.72], [0.38, 0.6], [w * 0.84, -0.1]] : [[w, -0.15], [0.22, 0.7], [0.19, 0.58], [w * 0.84, -0.13]];
  const L = [];
  for (const u of SHIP_ENGINES[mother ? "mothership" : "ship"]) L.push({ p: [[u - 0.12, -1], [u + 0.12, -1], [u + 0.1, -0.72], [u - 0.1, -0.72]], r: "m1" });
  if (mother) for (const sg of [1, -1]) {             // ali della nave madre: metallo con la punta del tipo
    const wing = [[0.8, -0.3], [1.55, -0.78], [1.22, 0.12]].map(([u, v]) => [sg * u, v]);
    L.push({ p: wing, r: "m2", st: "#ffd166" }, { p: [[1.55, -0.78], [1.3, -0.12], [1.12, -0.36]].map(([u, v]) => [sg * u, v]), r: "c", s: 0 });
  }
  const spine = mother ? [[0, 1.26], [0.15, 0.9], [0.14, -0.85], [-0.14, -0.85], [-0.15, 0.9]] : [[0, 0.98], [0.15, 0.62], [0.14, -0.85], [-0.14, -0.85], [-0.15, 0.62]];
  L.push({ p: shipHull(w, mother), r: "m2", st: "#ffd166" },
    { p: side, r: "c", d: 0.12 }, { p: mir(side), r: "c", d: 0.12 },
    { p: edge, r: "c", d: 0.4, s: 0 }, { p: mir(edge), r: "c", d: 0.4, s: 0 },
    { p: spine, r: "m2" },
    { p: [[-0.14, -0.5], [0.14, -0.5], [0.14, -0.42], [-0.14, -0.42]], r: "m1", s: 0 },
    { p: [[-0.5, -0.58], [-0.38, -0.58], [-0.62, -0.08], [-0.74, -0.12]], r: "w", a: 0.4, s: 0 });
  const ports = mother ? [[0.34, -0.56], [0.52, -0.56], [0.7, -0.56], [0.4, -0.26], [0.6, -0.26], [0.8, -0.26]] : [[0.58, -0.3]];   // la nave madre ha due file di oblò
  for (const [u, v] of ports) { const q = mother ? 0.065 : 0.12; L.push({ e: [u, v, q, q], r: "gd" }, { e: [-u, v, q, q], r: "gd" }); }
  L.push({ e: [0, 0.12, 0.3, 0.3], r: "m1" }, { e: [0, 0.12, 0.21, 0.21], r: "g", s: 0 }, { e: [-0.07, 0.04, 0.08, 0.06], r: "w", a: 0.8, s: 0 });
  if (mother) L.push({ e: [0, 0.68, 0.12, 0.12], r: "m1" }, { e: [0, 0.68, 0.07, 0.07], r: "c", d: -0.3, s: 0 });   // seconda luce del tipo verso la punta
  return L;
}
Object.assign(FOE_LAYERS, {
  saucer: [                                        // Navicella: disco di metallo con l’anello del tipo e la cupola di vetro
    { e: [0, 0.14, 1.15, 0.5], r: "c", d: 0.25 }, { e: [0, 0.02, 0.98, 0.36], r: "m2" }, { e: [0, 0.36, 0.38, 0.13], r: "c", d: -0.3, s: 0 },
    { e: [0, -0.06, 0.56, 0.66], r: "g", top: true }, { e: [-0.2, -0.36, 0.14, 0.1], r: "w", a: 0.75, s: 0 }],
  shard: [                                         // Cristallo-cometa: cristallo del tipo incastonato in un nucleo di roccia (la coda esce dalla roccia)
    { p: [[0, 1.25], [0.78, -0.1], [0, -1.05], [-0.78, -0.1]], r: "c" }, { p: [[0, 1.25], [0.78, -0.1], [0, -0.3]], r: "c", d: 0.3, s: 0 },
    { p: [[0, 0.95], [0.16, 0.1], [0, -0.3], [-0.16, 0.1]], r: "w", a: 0.55, s: 0 },
    { p: [[-0.52, -0.42], [-0.34, -0.86], [0, -1.12], [0.34, -0.86], [0.52, -0.42], [0.2, -0.56], [0, -0.46], [-0.2, -0.56]], r: "r2" },
    { e: [0.14, -0.8, 0.11, 0.09], r: "r1", s: 0 }],
  ship: shipLayers(1.05, false),
  mothership: shipLayers(1.2, true),
});
// rocce della campagna: sagoma dai raggi del nemico (e.shape, come prima), crateri con l’ombra dentro e il colore del tipo nelle venature;
// ruotano con e.rot (la luce resta in alto a sinistra)
const CAMP_ROCK = {
  asteroid: { k: 1, d: 0.15, cr: [[-0.32, -0.22, 0.22], [0.32, 0.22, 0.17], [-0.05, 0.52, 0.12], [0.4, -0.38, 0.1]],
    vein: [[[-0.6, 0.12], [-0.3, 0.06], [-0.08, 0.24], [0.12, 0.08]]], gem: [[0.08, -0.1, 0.26], [-0.42, 0.36, 0.17], [0.4, 0.42, 0.12]] },   // cristalli del tipo che spuntano
  meteor: { k: 0.95, d: 0.35, cr: [[-0.28, -0.24, 0.18], [0.32, 0.3, 0.14]],                                                          // crepe di lava
    vein: [[[-0.62, -0.02], [-0.22, 0.06], [0.04, -0.18], [0.46, -0.08]], [[-0.22, 0.06], [-0.06, 0.4], [0.18, 0.56]], [[0.04, -0.18], [0.12, -0.56]]], lava: true },
  rock: { k: 0.95, d: 0.15, cr: [[-0.26, -0.2, 0.22], [0.3, 0.26, 0.15]], vein: [[[-0.52, 0.26], [-0.16, 0.42], [0.12, 0.3]], [[0.18, -0.52], [0.42, -0.2]]] },   // filoni di minerale
};
const CAMP_ROCKS = Object.keys(CAMP_ROCK);
function strip(pts, w) {                           // linea spezzata → poligono sottile largo w
  const A = [], B = [];
  pts.forEach(([u, v], i) => {
    const [pu, pv] = pts[Math.max(0, i - 1)], [nu, nv] = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(nu - pu, nv - pv) || 1, ox = -(nv - pv) / d * w / 2, oy = (nu - pu) / d * w / 2;
    A.push([u + ox, v + oy]); B.unshift([u - ox, v - oy]);
  });
  return A.concat(B);
}
function rockLayers(e, look, rot) {
  const R = CAMP_ROCK[look], S = e.shape, n = S.length, cs = Math.cos(rot), sn = Math.sin(rot), seed = (S[0] * 97) % 6.2832;
  const rp = ([u, v]) => [u * cs - v * sn, u * sn + v * cs], body = [];
  for (let i = 0; i < 27; i++) {
    const a = i / 27 * 6.2832, q = a / 6.2832 * n, i0 = Math.floor(q) % n, f = q - Math.floor(q);
    const rr = (S[i0] * (1 - f) + S[(i0 + 1) % n] * f) * R.k * (1 + 0.07 * Math.sin(a * 5 + seed));
    body.push(rp([Math.cos(a) * rr, Math.sin(a) * rr]));
  }
  const L = [{ p: body, r: "r2", d: R.d }];
  for (const [u, v, q] of R.cr) {                  // cratere: fondo scuro, luce sul bordo in basso a destra (la luce non gira)
    const [cu, cv] = rp([u, v]);
    L.push({ e: [cu, cv, q, q], r: "r1", s: 0 }, { e: [cu + q * 0.24, cv + q * 0.24, q * 0.7, q * 0.7], r: "r2", d: 0.12, s: 0 });
  }
  for (const vn of R.vein) L.push({ p: strip(vn.map(rp), 0.24), r: "c", d: R.lava ? -0.1 : 0.05, s: 0 });
  for (const [u, v, q] of R.gem || []) { const [cu, cv] = rp([u, v]); L.push({ p: [[cu, cv - q], [cu + q * 0.7, cv], [cu, cv + q], [cu - q * 0.7, cv]], r: "c", d: -0.1 }); }
  return L;
}
// boss giganti (1.19.0; Nave madre e Disco volante ridisegnati nella 1.19.1) in unità della box: u × semilarghezza, v × semialtezza
const FLAG_HULL = [[-1, -0.3], [-0.7, -0.8], [0.7, -0.8], [1, -0.3], [0.8, 0.2], [0.35, 0.35], [0.15, 1], [-0.15, 1], [-0.35, 0.35], [-0.8, 0.2]];   // sagoma dell’Ammiraglia (la stessa dalla 1.19.0)
const CARRIER_HULL = [[-0.74, -1], [0.74, -1], [0.95, -0.82], [1, -0.2], [0.88, 0.4], [0.6, 0.78], [0.3, 1], [-0.3, 1], [-0.6, 0.78], [-0.88, 0.4], [-1, -0.2], [-0.95, -0.82]];
const GIANT_LAYERS = {
  flagship: [                                      // Ammiraglia (1.23.2): incrociatore d’acciaio con ali a freccia, sovrastruttura, ponte di comando, strisce e prua del tipo
    { p: [[-0.6, -0.94], [-0.38, -0.94], [-0.38, -0.7], [-0.6, -0.7]], r: "m1" }, { p: mir([[-0.6, -0.94], [-0.38, -0.94], [-0.38, -0.7], [-0.6, -0.7]]), r: "m1" },   // gondole dei motori
    { p: [[-0.12, -0.98], [0.12, -0.98], [0.12, -0.7], [-0.12, -0.7]], r: "m1" },
    { p: FLAG_HULL, r: "m2" },
    { p: [[-1, -0.3], [-0.8, 0.2], [-0.35, 0.35], [-0.42, 0.08], [-0.86, -0.06]], r: "m1", s: 0 }, { p: mir([[-1, -0.3], [-0.8, 0.2], [-0.35, 0.35], [-0.42, 0.08], [-0.86, -0.06]]), r: "m1", s: 0 },
    { p: [[-0.98, -0.33], [-0.7, -0.78], [-0.62, -0.78], [-0.88, -0.3]], r: "c", s: 0 }, { p: mir([[-0.98, -0.33], [-0.7, -0.78], [-0.62, -0.78], [-0.88, -0.3]]), r: "c", s: 0 },
    { p: [[-0.9, -0.17], [-0.5, -0.13], [-0.5, -0.05], [-0.88, -0.09]], r: "c", d: 0.15, s: 0 }, { p: mir([[-0.9, -0.17], [-0.5, -0.13], [-0.5, -0.05], [-0.88, -0.09]]), r: "c", d: 0.15, s: 0 },
    { p: [[-0.44, -0.74], [0.44, -0.74], [0.52, -0.3], [0.32, 0.3], [0.13, 0.86], [-0.13, 0.86], [-0.32, 0.3], [-0.52, -0.3]], r: "m3" },
    { p: [[-0.15, 1], [0.15, 1], [0.24, 0.8], [0, 0.7], [-0.24, 0.8]], r: "c", d: 0.1 },
    { p: [[-0.34, 0.36], [-0.21, 0.36], [-0.18, 0.58], [-0.29, 0.58]], r: "k" }, { p: mir([[-0.34, 0.36], [-0.21, 0.36], [-0.18, 0.58], [-0.29, 0.58]]), r: "k" },   // baie dei missili
    { p: [[-0.24, -0.6], [0.24, -0.6], [0.28, -0.1], [0, 0.08], [-0.28, -0.1]], r: "m2", d: 0.1 },
    { p: [[-0.17, -0.52], [0.17, -0.52], [0.19, -0.32], [-0.19, -0.32]], r: "m3", d: -0.15 },
    { p: [[-0.15, -0.2], [0.15, -0.2], [0.08, -0.04], [-0.08, -0.04]], r: "gd" },
    { p: [[-0.04, -0.06], [0.04, -0.06], [0.03, 0.6], [-0.03, 0.6]], r: "c", d: 0.3, s: 0 }],
  carrier: [                                       // Nave madre: scafo d’acciaio a cuneo, ponte rialzato, strisce e prua del tipo
    { p: CARRIER_HULL, r: "m2" },
    { p: [[-1, -0.2], [-0.95, -0.82], [-0.8, -0.82], [-0.83, -0.2], [-0.72, 0.38], [-0.88, 0.4]], r: "m1", s: 0 }, { p: mir([[-1, -0.2], [-0.95, -0.82], [-0.8, -0.82], [-0.83, -0.2], [-0.72, 0.38], [-0.88, 0.4]]), r: "m1", s: 0 },
    { p: [[-0.56, -0.9], [0.56, -0.9], [0.62, -0.3], [0.5, 0.45], [0.26, 0.84], [-0.26, 0.84], [-0.5, 0.45], [-0.62, -0.3]], r: "m3" },
    { p: [[-0.66, -0.3], [-0.58, -0.3], [-0.46, 0.5], [-0.54, 0.5]], r: "c", s: 0 }, { p: mir([[-0.66, -0.3], [-0.58, -0.3], [-0.46, 0.5], [-0.54, 0.5]]), r: "c", s: 0 },
    { p: [[-0.3, 1], [0.3, 1], [0.44, 0.88], [0, 0.8], [-0.44, 0.88]], r: "c", d: 0.15 },
    { p: [[-0.3, 0.22], [0.3, 0.22], [0.24, 0.6], [-0.24, 0.6]], r: "k" },
    { p: [[-0.34, -0.78], [0.34, -0.78], [0.38, -0.12], [0.2, 0.12], [-0.2, 0.12], [-0.38, -0.12]], r: "m2", d: 0.1 },
    { p: [[-0.22, -0.66], [0.22, -0.66], [0.25, -0.22], [-0.25, -0.22]], r: "m3", d: -0.15 },
    { p: [[-0.16, -0.12], [0.16, -0.12], [0.1, 0.05], [-0.1, 0.05]], r: "gd" }],
  disc: [                                          // Disco volante: lente d’acciaio scuro con fascia, cupola di vetro scuro, gradini e antenna sotto
    { p: [[-0.05, 0.5], [0.05, 0.5], [0, 1]], r: "m1" },
    { e: [0, 0.3, 0.36, 0.3], r: "m1" }, { e: [0, 0.14, 0.62, 0.36], r: "m1", d: -0.08 },
    { e: [0, 0, 1, 0.3], r: "m2", d: 0.2 }, { e: [0, -0.06, 0.9, 0.2], r: "m2", d: -0.05, s: 0 },
    { e: [0, -0.04, 0.36, 0.12], r: "m3", s: 0 },
    { e: [0, -0.1, 0.27, 0.66], r: "gd", top: true }, { e: [-0.08, -0.4, 0.07, 0.16], r: "w", a: 0.3, s: 0 },
    { p: [[-1, 0.02], [-0.6, 0.06], [0.6, 0.06], [1, 0.02], [0.6, 0.13], [-0.6, 0.13]], r: "k" }],
  bigprism: [{ p: [[0, -1], [0.9, -0.55], [0.9, 0.55], [0, 1], [-0.9, 0.55], [-0.9, -0.55]], r: "c", st: "#ffd166" }],
};
// ali della nave madre (lato destro; il sinistro è specchiato): escono da sotto lo scafo
const CARRIER_WING = [
  { p: [[0.8, -0.62], [2.12, -0.5], [2.24, -0.32], [2.1, 0.12], [0.8, 0.26]], r: "m2" },
  { p: [[1.05, -0.48], [1.98, -0.4], [2.06, -0.3], [1.95, 0.02], [1.05, 0.12]], r: "m3" },
  { p: [[1.1, 0.03], [1.95, -0.06], [1.95, 0], [1.1, 0.09]], r: "c", s: 0 },
  { p: [[1.4, -0.38], [1.62, -0.38], [1.62, -0.12], [1.4, -0.12]], r: "m1" }];
const CARRIER_WING_L = CARRIER_WING.map((L) => Object.assign({}, L, { p: mir(L.p) }));
const GB = (e, pts) => pts.map(([u, v]) => [e.x + u * e.def.box[0], e.y + v * e.def.box[1]]);
// anello orbitale (Prisma e Prisma gigante): metà dietro più tenue, tre luci che girano; la HD-2D lo rifà a pixel
function orbitRing(x, y, rx, ry, c, t, lw) {
  ctx.lineWidth = lw || 2; ctx.strokeStyle = c;
  ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI, 6.2832); ctx.stroke();
  ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI); ctx.stroke(); ctx.globalAlpha = 1;
  for (let k = 0; k < 3; k++) { const a = t * 2.2 + k * 2.0944, s = Math.sin(a); disc(x + Math.cos(a) * rx, y + s * ry, (lw || 2) * (1.4 + 0.5 * s), s > 0 ? "#ffffff" : c, s > 0 ? 0.95 : 0.45); }
}
// sotto il corpo del gigante: ali e caccia agganciati della nave madre, scia d’ingresso del meteorite
function giantBehind(e, c, look) {
  const x = e.x, y = e.y, t = typeof clock === "number" ? clock : 0;
  if (look === "carrier") {
    const [hw, hh] = e.def.box, wp = clamp((bottomOf(e) - H * 0.25 + 60) / 60, 0, 1);   // le ali escono nell’ultimo tratto prima del 75% di altezza
    if (wp <= 0) return;
    const docked = 3 - (e.rel || []).filter(Boolean).length;   // caccia ancora agganciati sotto l’ala: uno in meno a ogni rilascio
    for (const sg of [-1, 1]) {
      const ox = x - sg * (1 - wp) * hw * 1.3;
      for (let k = 0; k < docked; k++) layerBody("wing", FOE_LAYERS.wing, ox + sg * hw * (1.3 + k * 0.32), y + hh * 0.3, 9, 9, c);
      layerBody(sg > 0 ? "cwingR" : "cwingL", sg > 0 ? CARRIER_WING : CARRIER_WING_L, ox, y, hw, hh, c, 1.5);
      disc(ox + sg * hw * 2.15, y - hh * 0.4, 2.5, sg > 0 ? "#3fe08a" : "#ff4d6a", Math.floor(t * 2) % 2 ? 1 : 0.25);   // luci di posizione
    }
  } else if (look === "bigrock") {                 // ingresso nell’atmosfera: scia di plasma e lingue di fuoco sul bordo di dietro
    const r = e.def.r, g = ctx.createLinearGradient(x, y - r * 2.2, x, y);
    g.addColorStop(0, "rgba(255,120,40,0)"); g.addColorStop(0.6, "rgba(255,140,50,0.28)"); g.addColorStop(1, "rgba(255,200,120,0.5)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - r * 0.95, y); ctx.quadraticCurveTo(x - r * 0.5, y - r * 1.6, x, y - r * 2.2); ctx.quadraticCurveTo(x + r * 0.5, y - r * 1.6, x + r * 0.95, y); ctx.closePath(); ctx.fill();
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + 0.25 + k / 8 * (Math.PI - 0.5), f = 0.75 + 0.35 * Math.sin(t * 13 + k * 1.7);
      flame(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, r * (0.3 + 0.25 * Math.abs(Math.sin(a))) * f, r * 0.1, 0.9);
    }
  }
}
function giantRockPath(e) { rockPath(e, e.def.r); }   // sagoma del meteorite (la HD-2D ha la sua)
function giantDetails(e, c, look) {              // dettagli dei giganti, sopra il corpo (uguali in classica e HD-2D)
  const x = e.x, y = e.y, t = typeof clock === "number" ? clock : 0, dark = "rgba(7,11,22,0.5)";
  if (look === "flagship") {                     // Ammiraglia (1.23.2): pannelli, motori, torrette che seguono il guardiano, radar, luci di navigazione, baie dei missili
    const [hw, hh] = e.def.box, U = (u) => x + u * hw, V = (v) => y + v * hh;
    ctx.strokeStyle = "rgba(7,11,22,0.35)"; ctx.lineWidth = 1;
    for (const [u, v, w, h] of [[-0.4, -0.68, 0.22, 0.14], [0.18, -0.68, 0.22, 0.14], [-0.46, -0.24, 0.14, 0.4], [0.32, -0.24, 0.14, 0.4], [-0.27, 0.12, 0.1, 0.2], [0.17, 0.12, 0.1, 0.2],
      [-0.82, -0.28, 0.2, 0.14], [0.62, -0.28, 0.2, 0.14], [-0.66, -0.58, 0.14, 0.18], [0.52, -0.58, 0.14, 0.18]]) ctx.strokeRect(U(u), V(v), w * hw, h * hh);
    for (const u of [-0.49, 0, 0.49]) {            // motori in coda (in alto): ugelli, scia del tipo e fiamma
      ctx.fillStyle = "#1b2036"; ctx.fillRect(U(u) - 9, V(-0.98) - 4, 18, 6);
      const f = 0.7 + 0.3 * Math.sin(t * 23 + u * 9);
      const g = ctx.createLinearGradient(0, V(-0.98) - 34 * f, 0, V(-0.98)); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, c);
      ctx.globalAlpha = 0.8; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(U(u) - 8, V(-0.98) - 3); ctx.lineTo(U(u), V(-0.98) - 34 * f); ctx.lineTo(U(u) + 8, V(-0.98) - 3); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      flame(U(u), V(-0.98) - 3, 14 * f, 5, 0.9); disc(U(u), V(-0.98) - 2, 4, "#ffffff", 0.9 * f);
    }
    const px = typeof player === "object" && player ? player.x : x;
    for (const [u, v, r] of [[-0.42, -0.36, 9], [0.42, -0.36, 9], [-0.72, -0.12, 7], [0.72, -0.12, 7], [0, 0.44, 7]]) {   // torrette binate che seguono il guardiano
      const a = Math.atan2(GROUND_Y - V(v), px - U(u)), ox = -Math.sin(a) * 2.5, oy = Math.cos(a) * 2.5;
      ctx.strokeStyle = "#1b2036"; ctx.lineWidth = 2.5;
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(U(u) + k * ox, V(v) + k * oy); ctx.lineTo(U(u) + k * ox + Math.cos(a) * r * 1.6, V(v) + k * oy + Math.sin(a) * r * 1.6); ctx.stroke(); }
      disc(U(u), V(v), r, "#353c56"); disc(U(u), V(v), r * 0.6, "#646f8f"); disc(U(u), V(v), r * 0.28, c, 0.9);
    }
    const ra = t * 2.2, rx = U(0), ry = V(-0.42);   // radar sul ponte
    ctx.strokeStyle = "#e8eefc"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx - Math.cos(ra) * 13, ry - Math.sin(ra) * 4); ctx.lineTo(rx + Math.cos(ra) * 13, ry + Math.sin(ra) * 4); ctx.stroke();
    disc(rx, ry, 3, c);
    for (let i = -3; i <= 3; i++) disc(x + i * 7, V(-0.13), 1.6, "#ffd166", 0.55 + 0.4 * Math.sin(t * 3 + i));   // finestre del ponte
    for (const sg of [-1, 1]) for (let k = 0; k < 6; k++) {   // luci che corrono lungo le ali, verso la punta
      const q = ((t * 1.1 - k / 6) % 1 + 1) % 1; disc(U(sg * (0.52 + k * 0.07)), V(-0.09 - k * 0.012), 1.7, "#ffffff", q < 0.2 ? 1 : 0.15);
    }
    const blink = Math.floor(t * 2) % 2 ? 1 : 0.25;   // luci di navigazione alle punte delle ali
    disc(U(-0.97), V(-0.3), 3, "#ff4d6a", blink); disc(U(0.97), V(-0.3), 3, "#3fe08a", blink);
    const ready = clamp(1 - (e.icd || 0) / 2, 0, 1);   // baie dei missili: si accendono quando la salva è vicina
    for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) {
      const bx = U(sg * 0.26) + sg * (k - 1) * 1.2, by = V(0.4 + k * 0.06);
      ctx.fillStyle = "#e8eefc"; ctx.fillRect(bx - 4, by - 1.5, 8, 3); disc(bx + sg * 4, by, 1.5, c, 0.4 + 0.6 * ready);
    }
    disc(x, V(0.92), 4, "#ffffff", Math.floor(t * 3) % 3 ? 0.2 : 1);   // lampeggiatore di prua
    disc(x, V(0.78), 7 * (0.8 + 0.2 * Math.sin(t * 9)), c, 0.45);
  } else if (look === "carrier") {               // pannelli, motori, torrette che seguono il guardiano, radar che gira, luci della pista
    const [hw, hh] = e.def.box, U = (u) => x + u * hw, V = (v) => y + v * hh;
    ctx.strokeStyle = "rgba(7,11,22,0.35)"; ctx.lineWidth = 1;
    for (const [u, v, w, h] of [[-0.5, -0.86, 0.32, 0.1], [0.18, -0.86, 0.32, 0.1], [-0.55, 0.0, 0.22, 0.32], [0.33, 0.0, 0.22, 0.32], [-0.42, 0.5, 0.16, 0.18], [0.26, 0.5, 0.16, 0.18], [-0.5, -0.6, 0.12, 0.4], [0.38, -0.6, 0.12, 0.4]]) ctx.strokeRect(U(u), V(v), w * hw, h * hh);
    for (const u of [-0.55, -0.2, 0.2, 0.55]) {    // motori in coda (in alto): ugelli e bagliore del tipo
      ctx.fillStyle = "#1b2036"; ctx.fillRect(U(u) - 8, V(-1) - 5, 16, 6);
      const f = 0.7 + 0.3 * Math.sin(t * 23 + u * 9);
      const g = ctx.createLinearGradient(0, V(-1) - 26 * f, 0, V(-1)); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, c);
      ctx.globalAlpha = 0.8; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(U(u) - 6, V(-1) - 4); ctx.lineTo(U(u), V(-1) - 26 * f); ctx.lineTo(U(u) + 6, V(-1) - 4); ctx.closePath(); ctx.fill();
      disc(U(u), V(-1) - 5, 4, "#ffffff", 0.9 * f);
    }
    const px = typeof player === "object" && player ? player.x : x, py = GROUND_Y;
    for (const [u, v] of [[-0.62, -0.55], [0.62, -0.55], [-0.66, 0.2], [0.66, 0.2]]) {   // torrette
      const a = Math.atan2(py - V(v), px - U(u));
      ctx.strokeStyle = "#1b2036"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(U(u), V(v)); ctx.lineTo(U(u) + Math.cos(a) * 11, V(v) + Math.sin(a) * 11); ctx.stroke();
      disc(U(u), V(v), 6, "#353c56"); disc(U(u), V(v), 2.5, c, 0.9);
    }
    const ra = t * 1.8, rx = U(0), ry = V(-0.45);   // radar sul ponte
    ctx.strokeStyle = "#e8eefc"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx - Math.cos(ra) * 11, ry - Math.sin(ra) * 4); ctx.lineTo(rx + Math.cos(ra) * 11, ry + Math.sin(ra) * 4); ctx.stroke();
    disc(rx, ry, 3, c);
    for (const sg of [-1, 1]) for (let k = 0; k < 6; k++) {   // luci della pista lungo le strisce, verso la prua
      const q = ((t * 1.2 - k / 6) % 1 + 1) % 1; disc(U(sg * (0.62 - k * 0.022)), V(-0.25 + k * 0.13), 1.8, "#ffffff", q < 0.2 ? 1 : 0.15);
    }
    const sw = (Math.sin(t * 1.6) * 0.5 + 0.5);   // hangar: luce che spazza
    ctx.globalAlpha = 0.6; ctx.fillStyle = c; ctx.fillRect(U(-0.24 + sw * 0.4), V(0.24), 0.08 * hw, 0.34 * hh); ctx.globalAlpha = 1;
    disc(U(0), V(0.94), 3, "#ffffff", Math.floor(t * 3) % 3 ? 0.2 : 1);   // lampeggiatore di prua
  } else if (look === "disc") {                  // fascia con le luci che scorrono (davanti e dietro), bagliore sotto, scariche sul bordo
    const [hw, hh] = e.def.box;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26 + t * 0.12) * 6.2832, s = Math.sin(a), lx = x + Math.cos(a) * hw * 0.96, ly = y + hh * (0.075 + s * 0.035);
      ctx.globalAlpha = s > 0 ? 1 : 0.4; ctx.fillStyle = c; ctx.fillRect(lx - 3, ly - 1.2, 6, 2.4);
    }
    ctx.globalAlpha = 1;
    const p = 0.55 + 0.45 * Math.sin(t * 4);
    ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.globalAlpha = 0.5 + 0.4 * p; ctx.beginPath(); ctx.ellipse(x, y + hh * 0.3, hw * 0.34, hh * 0.28, 0, 0.25, Math.PI - 0.25); ctx.stroke(); ctx.globalAlpha = 1;
    disc(x, y + hh, 4 + 2 * p, c, 0.8); disc(x, y + hh, 2, "#ffffff", 0.9);
    for (const u of [-0.2, -0.1, 0, 0.1, 0.2]) disc(x + u * hw, y - hh * 0.06, 2, c, 0.5 + 0.5 * Math.sin(t * 6 + u * 20));
    const q = t % 1.7;
    if (q < 0.14) {                              // scarica elettrica dal bordo
      const sg = Math.floor(t / 1.7) % 2 ? 1 : -1, bx = x + sg * hw * 0.98, by = y + hh * 0.05;
      ctx.strokeStyle = "#fff6b0"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(bx, by);
      for (let k = 1; k <= 4; k++) ctx.lineTo(bx + sg * k * 7, by + (k % 2 ? -6 : 5) + k * 3); ctx.stroke();
    }
  } else if (look === "bigprism") {              // spigoli chiari, nucleo che pulsa e, poco sopra, l’anello di energia che lo muove
    const [hw, hh] = e.def.box; ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(x, y - hh); ctx.lineTo(x, y + hh); ctx.moveTo(x - 0.9 * hw, y - 0.55 * hh); ctx.lineTo(x, y); ctx.lineTo(x + 0.9 * hw, y - 0.55 * hh); ctx.stroke();
    disc(x, y + hh * 0.2, hw * 0.28 * (0.9 + 0.1 * Math.sin(t * 5)), "#ffffff", 0.55);
    orbitRing(x, y + hh * 0.05 + Math.sin(t * 1.5) * 3, hw * 1.12, hh * 0.1, c, t, 3);
  } else if (look === "bigrock") {               // crateri e crepe; bordo davanti arroventato dall’atmosfera
    const r = e.def.r; for (const q of [[-0.35, -0.25, 0.2], [0.3, 0.2, 0.16], [0.05, 0.55, 0.12], [-0.5, 0.35, 0.1], [0.45, -0.45, 0.13]]) disc(x + q[0] * r, y + q[1] * r, q[2] * r, dark);
    ctx.strokeStyle = "rgba(7,11,22,0.6)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - r * 0.1, y - r * 0.8); ctx.lineTo(x + r * 0.05, y - r * 0.2); ctx.lineTo(x - r * 0.15, y + r * 0.3); ctx.stroke();
    const p = 0.6 + 0.4 * Math.sin(t * 9);
    ctx.save(); giantRockPath(e); ctx.clip();
    const g = ctx.createLinearGradient(x, y + r, x, y + r * 0.1);
    g.addColorStop(0, "rgba(255,120,40," + (0.75 * p) + ")"); g.addColorStop(0.35, "rgba(255,170,70," + (0.35 * p) + ")"); g.addColorStop(1, "rgba(255,170,70,0)");
    ctx.fillStyle = g; ctx.fillRect(x - r * 1.2, y, r * 2.4, r * 1.2);
    ctx.beginPath(); ctx.rect(x - r * 1.2, y + r * 0.35, r * 2.4, r); ctx.clip();
    giantRockPath(e); ctx.strokeStyle = "#ffd27a"; ctx.lineWidth = r * 0.05; ctx.globalAlpha = 0.5 + 0.4 * p; ctx.stroke();
    ctx.restore();
  }
}
function foeDetails(e, c, look) {                  // dettagli animati comuni a classica e HD-2D (sopra il corpo)
  const r = e.def.r, x = e.x, y = e.y, t = typeof clock === "number" ? clock : 0, ph = e.phase || 0;
  if (look === "dart") {                           // fiamma del motore e luci di posizione
    flame(x, y - r * 0.72, r * (0.5 + 0.15 * Math.sin(t * 25 + ph)), r * 0.16, 0.9);
    const on = Math.floor(t * 3 + ph) % 2; disc(x - r * 0.55, y - r * 0.42, r * 0.11, "#ff4d6a", on ? 1 : 0.3); disc(x + r * 0.55, y - r * 0.42, r * 0.11, "#3fe08a", on ? 0.3 : 1);
  } else if (look === "gem") {                     // razzo: fiamma di scarico in coda (in alto)
    for (const [dx, k] of [[0, 1], [-0.14, 0.7], [0.14, 0.7]]) flame(x + dx * r, y - r * 0.82, r * k * (0.7 + 0.2 * Math.sin(t * 27 + ph + dx * 9)), r * 0.13, 0.95);
  } else if (look === "tank" || look === "mclaw") {   // luci che girano sull’anello e riflesso nella cupola
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + t * 1.4, s = Math.sin(a); disc(x + Math.cos(a) * r * 0.91, y + s * r * 0.64, r * 0.07, s > -0.3 ? "#fff6b0" : c, 0.4 + 0.5 * Math.max(0, s)); }
  } else if (look === "bomb") {                    // miccia con la scintilla
    ctx.strokeStyle = "#5a4a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - r * 0.8); ctx.quadraticCurveTo(x + r * 0.4, y - r * 1.2, x + r * 0.2, y - r * 1.45); ctx.stroke();
    disc(x + r * 0.2, y - r * 1.45, 2.5 + Math.sin(t * 30) * 1, "#fff6b0"); disc(x - r * 0.3, y - r * 0.25, r * 0.16, "#ffffff", 0.5);
  } else if (look === "wraith") {                  // bordi d’attacco del tipo e motori incassati
    ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.globalAlpha *= 0.8; ctx.beginPath();
    ctx.moveTo(x - r * 1.12, y - r * 0.12); ctx.lineTo(x, y + r * 1.02); ctx.lineTo(x + r * 1.12, y - r * 0.12); ctx.stroke(); ctx.globalAlpha /= 0.8;
    for (const sg of [-1, 1]) disc(x + sg * r * 0.3, y - r * 0.36, r * 0.09, c, 0.6 + 0.3 * Math.sin(t * 8 + ph));
  } else if (look === "spark") {                   // scintille che crepitano attorno
    ctx.strokeStyle = "#fff6b0"; ctx.lineWidth = 1;
    for (let k = 0; k < 3; k++) {
      const a = t * 9 + k * 2.1 + ph, d = r * (0.9 + 0.25 * Math.sin(t * 31 + k)); if (Math.sin(t * 17 + k * 3) < 0.2) continue;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); ctx.lineTo(x + Math.cos(a + 0.3) * d * 0.85, y + Math.sin(a + 0.3) * d * 0.85); ctx.lineTo(x + Math.cos(a - 0.1) * d, y + Math.sin(a - 0.1) * d); ctx.stroke();
    }
  } else if (look === "mshard") {                  // Cristallo maggiore: spigoli chiari come il cristallo-cometa
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y - r * 1.05); ctx.lineTo(x, y + r * 1.25); ctx.moveTo(x - r * 0.78, y - r * 0.1); ctx.lineTo(x + r * 0.78, y - r * 0.1); ctx.stroke();
    disc(x, y + r * 0.05, r * 0.16 * (0.9 + 0.15 * Math.sin(t * 6 + ph)), "#ffffff", 0.8);
  } else if (look === "mirror") {                  // Riflesso maggiore: due anelli di energia incrociati a X che ruotano
    const a = t * 1.3 + ph;
    for (const k of [0.785, -0.785]) {
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.globalAlpha *= 0.85; ctx.beginPath(); ctx.ellipse(x, y, r * 1.45, r * 0.3, a + k, 0, 6.2832); ctx.stroke(); ctx.globalAlpha /= 0.85;
      const q = t * 3 + k * 2; disc(x + Math.cos(a + k) * Math.cos(q) * r * 1.45 - Math.sin(a + k) * Math.sin(q) * r * 0.3, y + Math.sin(a + k) * Math.cos(q) * r * 1.45 + Math.cos(a + k) * Math.sin(q) * r * 0.3, 2.2, "#ffffff", 0.9);
    }
  } else if (look === "prism" || look === "mprism") {   // spigoli, nucleo e anello come il Prisma gigante
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - r * 1.05); ctx.lineTo(x, y + r * 1.08); ctx.stroke();
    disc(x, y + r * 0.2, r * 0.2 * (0.9 + 0.15 * Math.sin(t * 5 + ph)), "#ffffff", 0.7);
    orbitRing(x, y - r * 0.05, r * 0.95, r * 0.18, c, t + ph, 1.2);
  } else if (look === "saucer") {                  // Navicella (1.48.0): tre luci sull’anello che si accendono a turno
    for (let k = 0; k < 3; k++) disc(x + (k - 1) * r * 0.6, y + r * 0.22, r * 0.11, Math.floor(t * 3 + ph) % 3 === k ? "#fff6b0" : "#3a3020", 0.95);
  } else if (look === "ship" || look === "mothership") {   // nave aliena e nave madre (1.48.0): la cabina pulsa, luci di posizione sulle punte
    disc(x, y + r * 0.12, r * 0.1 * (1 + 0.25 * Math.sin(t * 5 + ph)), "#fff6b0", 0.85);
    const on = Math.floor(t * 2 + ph) % 2, w = look === "mothership" ? 1.55 : 1.05, v = look === "mothership" ? -0.78 : -0.15;
    disc(x - r * w * 0.96, y + r * v, r * 0.06, "#ff4d6a", on ? 1 : 0.3); disc(x + r * w * 0.96, y + r * v, r * 0.06, "#3fe08a", on ? 0.3 : 1);
  } else if (look === "crab") {                    // zampe e segmenti del carapace
    crabLegs(x, y, r, c, 1);
    ctx.strokeStyle = "rgba(7,11,22,0.55)"; ctx.lineWidth = 1; for (const u of [-0.35, 0.35]) { ctx.beginPath(); ctx.moveTo(x + u * r, y - r * 0.8); ctx.lineTo(x + u * r * 1.3, y + r * 0.4); ctx.stroke(); }
  }
}
function cablePts(e, o, t) {                       // cavo ondulante dall’Artiglio maggiore al nemico o (1.23.0)
  const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, n = Math.max(6, Math.round(d / 10)), pts = [];
  for (let i = 0; i <= n; i++) { const k = i / n, w = Math.sin(k * Math.PI) * 5 * Math.sin(k * 14 - t * 9); pts.push([e.x + dx * k + nx * w, e.y + dy * k + ny * w]); }
  return pts;
}
function crabLegs(x, y, r, c, dir) {               // zampe del carapace (dir −1: ribaltato, zampe in alto)
  ctx.strokeStyle = c; ctx.lineWidth = 1.6;
  for (const sg of [-1, 1]) for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(x + sg * r * (0.5 + k * 0.25), y + dir * r * 0.4); ctx.lineTo(x + sg * r * (0.8 + k * 0.3), y + dir * r * 0.85); ctx.stroke(); }
}
// corpo del nemico (c = colore del tipo, bianco nel lampo del colpo) e barra della vita: punti di aggancio della grafica HD-2D
function enemyBody(e, c, look) {
  const r = e.def.r, x = e.x, y = e.y;
  if (CAMP_ROCKS.includes(look)) {                // rocce della campagna (1.48.0): a strati, l’ombra della metà in basso a destra non gira
    if (look === "meteor") tail(e, r, 2.6, "rgba(255,180,90,0.7)");
    const L = rockLayers(e, look, e.rot); drawLayers(L, x, y, r, r, c, 1.2);
    if (c !== "#ffffff") { ctx.save(); layerPath(L[0], x, y, r, r); ctx.clip(); ctx.fillStyle = "rgba(7,11,22,0.22)";
      ctx.beginPath(); ctx.moveTo(x + r * 1.3, y - r * 1.1); ctx.lineTo(x + r * 1.3, y + r * 1.3); ctx.lineTo(x - r * 1.1, y + r * 1.3); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (e.def.giant) {                    // boss giganti della Protezione planetaria
    giantBehind(e, c, look);
    if (look === "bigrock") { rockPath(e, r); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(7,11,22,0.6)"; ctx.stroke(); }
    else layerBody("giant:" + look, GIANT_LAYERS[look], x, y, e.def.box[0], e.def.box[1], c, 1.5);
    giantDetails(e, c, look);
  } else if (FOE_LAYERS[look]) {               // nemici della Protezione planetaria
    if (look === "bomb") tail(e, r, 2.2, "rgba(255,170,80,0.6)");
    if (look === "spark") tail(e, r, 2, "rgba(255,240,140,0.45)");
    if (look === "mshard") tail(e, r, 2.2, "rgba(120,235,255,0.5)");
    if (look === "shard") tail(e, r, 2.2, "rgba(120,235,255,0.55)");
    if (look === "ship" || look === "mothership") for (const d of SHIP_ENGINES[look]) flame(x + d * r, y - r * 0.98, r * (look === "ship" ? 0.42 : 0.48) * (0.85 + 0.15 * Math.sin((typeof clock === "number" ? clock : 0) * 25 + d * 9)), r * 0.11, 0.95);
    layerBody(look, FOE_LAYERS[look], x, y, r, r, c, look === "ship" || look === "mothership" ? 1.6 : 1.2);
    foeDetails(e, c, look);
  }
}
function enemyBar(e, look) {
  const r = e.def.r, x = e.x, w = r * 2, by = e.y - r * (look === "shard" ? 1.05 : 1) - 8;
  ctx.fillStyle = "rgba(7,11,22,0.8)"; ctx.fillRect(x - r, by, w, 3);
  ctx.fillStyle = TYPES[e.def.type].color; ctx.fillRect(x - r, by, w * clamp(e.hp / e.maxHp, 0, 1), 3);
}
function drawHud() {
  button(8, 10, 196, 32, "Bersaglio: " + TARGET_LABEL[settings.targeting], toggleTargeting);
  if (state === "play") {
    button(210, 10, 38, 32, "", pauseGame);
    ctx.fillStyle = "#e8eefc"; ctx.fillRect(222, 18, 4, 16); ctx.fillRect(232, 18, 4, 16);
  }
  txt("Ondata " + wave + "/" + N_WAVES, W - 10, 26, 14, "#e8eefc", "right", "700");
  if (state === "play") {                          // velocità della partita (1.14.1): tasto semitrasparente prima di “Nemici”
    ctx.save(); ctx.globalAlpha = settings.speed === 1 ? 0.55 : 0.85;
    button(8, 51, 38, 22, String(settings.speed).replace(".", ",") + "x", cycleSpeed, { size: 11, stroke: settings.speed === 1 ? "#2c4272" : "#3fe0a0" });
    ctx.restore();
  }
  txt("Nemici: " + (queue.length + enemies.length) + "", 52, 62, 12, "#9fb4d9", "left", "500");
  if (pw) {                                          // Protezione planetaria: continente e tempo della prossima ondata (ondate sovrapposte)
    txt("Liv " + campLevel + " · " + PLANET.land[planetType] + " (diff " + curDiff() + ")", W - 10, 62, 12, TYPES[planetType].color, "right", "600");
    if (wave < N_WAVES) txt("Ondata " + (wave + 1) + " tra " + Math.max(0, Math.ceil(pw.next - waveTime)) + " s", W - 10, 79, 10, "#9fb4d9", "right", "600");
    if (callShown()) {                               // tasto “Anticipa” (1.41.0): fa partire subito l’ondata successiva; attenuato con i secondi del cooldown
      const cd = pw.call > 0; ctx.save(); ctx.globalAlpha = cd ? 0.4 : 0.8;
      button(W - 94, 86, 84, 22, cd ? "Anticipa · " + Math.ceil(pw.call) + " s" : "Anticipa", callWave, { size: 11, stroke: cd ? "#2c4272" : "#3fe0a0" });
      ctx.restore();
    }
  } else txt("Liv " + campLevel + " · " + MODES[mode].label + (mode === "epic" ? " (diff " + curDiff() + ")" : ""), W - 10, 62, 12, mode === "epic" ? "#ff7a3d" : "#9fb4d9", "right", "600");
  const fb = enemies.find((e) => e.final && !e.dead);
  if (fb && typeof bloomKeepRect === "function") bloomKeepRect(28, 98, 304, 16);   // 1.59.0: barra del boss fuori dalle distorsioni (sotto la fascia ferma dell’HUD)
  if (fb && fb.def.giant) {                          // boss gigante (Protezione planetaria e campagna dal 70): nome e vita totale (anche dopo le scissioni del meteorite)
    txt((pw ? "" : "BOSS FINALE · ") + fb.def.name.toUpperCase(), W / 2, 94, 11, "#ffd166", "center", "800");
    bossBar(enemies.filter((e) => e.final && !e.dead).reduce((a, e) => a + Math.max(0, e.hp), 0) / ((pw && pw.bossMax) || fb.totMax || fb.maxHp), TYPES[fb.def.type].color);
  } else if (fb) {                                   // boss finale: barra della vita grande, sempre visibile
    txt("BOSS FINALE", W / 2, 94, 11, "#ffd166", "center", "800");
    bossBar(fb.hp / fb.maxHp, TYPES[fb.def.type].color);
  } else if (enemies.some((e) => e.boss && !e.dead)) txt("MINI-BOSS", W / 2, 62, 12, "#ffd166", "center", "800");
  if (has(player, "frenzy1")) {
    if (typeof bloomKeepRect === "function") bloomKeepRect(8, 74, 114, 10);   // 1.59.0: barra della frenesia
    const f = frenzyOn(player), k = f ? clamp(player.st.frenzyT / frenzyDur(player), 0, 1) : (player.st.charge || 0);
    frenzyBar(k, f);
    txt(f ? (player.st.paused ? "Frenesia in pausa" : "Frenesia!") : (k >= 1 ? "Frenesia pronta" : "Frenesia"), 126, 79, 10, f ? "#ff9a5a" : "#6f82ad", "left", "600");
  }
  if (giftPowT > 0) txt("Potenza +" + Math.round(giftPow() * 100) + "% · " + Math.ceil(giftPowT) + " s", 10, 94, 10, "#ffd166", "left", "800");   // Soccorso del pacco regalo (1.46.0)
}
// contatore dei fotogrammi al secondo (1.13.0), acceso e spento toccando la versione nel menu: per provare la fluidità sul telefono
const FPS = { t: 0, n: 0, v: 0 };
function drawFps() {
  const now = performance.now();
  FPS.n++; if (now - FPS.t >= 500) { FPS.v = Math.round(FPS.n * 1000 / (now - FPS.t)); FPS.t = now; FPS.n = 0; }
  if (!settings.fps) return;
  txt(FPS.v + " fps", W - 10, 80, 10, FPS.v >= 50 ? "#3fe0a0" : FPS.v >= 30 ? "#ffd166" : "#ff5a5a", "right", "700");
  // composizione WebGL (1.56.0; prova dalla 1.47.0): tempi medi per fotogramma di disegno, copia del mondo e lavoro WebGL (CPU, senza attese della GPU)
  const P = typeof PERF !== "undefined" && PERF.show, ms = (v) => v.toFixed(1).replace(".", ",");
  if (P) txt("disegno " + ms(P.draw) + (P.bloom ? " · copia " + ms(P.copy) + " · WebGL " + ms(P.fx) : "") + " ms", W - 10, 92, 9, "#9fb4d9", "right", "600");
}
// barre dell’HUD: vita del boss finale (k da 0 a 1) e carica della frenesia (f = in frenesia); punti di aggancio della grafica HD-2D
function bossBar(k, col) {
  rr(30, 100, 300, 12, 6); ctx.fillStyle = "rgba(7,11,22,0.85)"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#ffd166"; ctx.stroke();
  k = clamp(k, 0, 1);
  if (k > 0) { rr(32, 102, 296 * k, 8, 4); ctx.fillStyle = col; ctx.fill(); }
}
function frenzyBar(k, f) {
  ctx.fillStyle = "rgba(7,11,22,0.8)"; ctx.fillRect(10, 76, 110, 6);
  ctx.fillStyle = f ? "#ff9a5a" : "#7fa0e0"; ctx.fillRect(10, 76, 110 * k, 6);
}
function drawFortress() {
  const y = H - FORT_H;
  ctx.fillStyle = "#101a33"; ctx.fillRect(0, y, W, FORT_H);
  const frac = clamp(domeHp / domeMax, 0, 1);
  ctx.fillStyle = frac > 0.35 ? "#3fe0a0" : "#ff5a5a"; ctx.fillRect(10, y + 9, (W - 20) * frac, 8);
  ctx.strokeStyle = "#2c4272"; ctx.lineWidth = 1; ctx.strokeRect(10, y + 9, W - 20, 8);
  // scritta bianca col contorno scuro: si legge anche sulla barra verde (1.12.5)
  ctx.font = "800 10px system-ui, -apple-system, Segoe UI, Roboto, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineJoin = "round"; ctx.lineWidth = 3; ctx.strokeStyle = "#070b16"; ctx.strokeText("Cupola " + Math.ceil(domeHp) + "/" + domeMax, W / 2, y + 13);
  ctx.fillStyle = "#ffffff"; ctx.fillText("Cupola " + Math.ceil(domeHp) + "/" + domeMax, W / 2, y + 13);
  if (domeShield > 0) FX.shieldCount(W - 30, y + 13, domeShield);                // immunità accumulate (Impenetrabile)
}
function dim(a) { ctx.fillStyle = "rgba(7,11,22," + a + ")"; ctx.fillRect(0, 0, W, H); }

/* ---------- PAUSA: riepilogo nemici e costruzione ---------- */
const ENEMY_NAME = { saucer: "Navicella", shard: "Cristallo-cometa", meteor: "Meteora", rock: "Frammento roccioso", asteroid: "Asteroide", ship: "Nave aliena", mothership: "Nave madre",
  dart: "Dardo", gem: "Razzo", tank: "Artiglio", bomb: "Kamikaze", wraith: "Spettro", spark: "Saetta", prism: "Prisma", crab: "Carapace", wing: "Alato",
  flagship: "Ammiraglia", carrier: "Nave madre", disc: "Disco volante", bigprism: "Prisma gigante", bigrock: "Meteorite", gift: "Pacco regalo",
  mrock: "Asteroide maggiore", mshard: "Cristallo maggiore", mclaw: "Artiglio maggiore", mprism: "Prisma maggiore", mirror: "Riflesso maggiore" };   // nomi della Protezione planetaria [Claude, da rivedere]
const MUTED = "#8a9ac0";
function setFont(size, weight) { ctx.font = (weight || "600") + " " + size + "px system-ui, -apple-system, Segoe UI, Roboto, sans-serif"; }
function tw(str, size, weight) { setFont(size, weight); const m = ctx.measureText(str); return m && typeof m.width === "number" ? m.width : str.length * size * 0.56; }
// testo a pezzi di colori diversi sulla stessa riga: [[testo, colore, dimensione?, peso?], ...]
function segs(parts, x, y, size) {
  for (const [t, c, sz, wt] of parts) { txt(t, x, y, sz || size, c, "left", wt || "600"); x += tw(t, sz || size, wt || "600"); }
}
function wrap(str, maxW, size) {
  const out = []; let line = "";
  for (const w of str.split(" ")) { const t = line ? line + " " + w : w; if (tw(t, size, "500") > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
const resOf = (type) => ({ res: TYPE_KEYS.filter((t) => RESIST[type][t] < 1), weak: TYPE_KEYS.filter((t) => RESIST[type][t] > 1) });
const typeList = (ts) => ts.flatMap((t, i) => (i ? [[", ", MUTED], [TYPES[t].name, TYPES[t].color]] : [[TYPES[t].name, TYPES[t].color]]));
const ICON_SHAPE = [0.9, 1.0, 0.82, 0.98, 0.88, 1.02, 0.86, 0.95, 0.92];
function enemyIcon(def, x, y, size) {           // disegna il nemico in piccolo, con la stessa grafica del campo
  const e = { def, x: 0, y: 0, hp: 1, maxHp: 1, flash: 0, shape: ICON_SHAPE, rot: 0.4, boss: false };
  const k = def.box ? size / (Math.max(def.box[0], def.box[1]) * 1.1) : size / (def.r * (def.look === "mothership" ? 1.6 : 1.3));   // giganti: la dimensione più grande
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); drawEnemy(e); ctx.restore();
}
function levelEnemies() {                       // chi arriva davvero in questo livello: ricavato dalle ondate
  const D = curDiff(), kinds = new Map();
  for (let n = 1; n <= N_WAVES; n++)
    for (const g of waveSpec(n, D).groups) if (g.count > 0) {
      const ks = pw ? [planetType + "_" + PLANET_SIZE[g.enemy]] : campNew() ? [g.enemy, newOf(g.enemy)] : [g.enemy];   // Protezione planetaria: solo il tipo del continente; campagna dal 70: anche i nuovi
      for (const k of ks) { const w = kinds.get(k) || []; if (!w.includes(n)) w.push(n); kinds.set(k, w); }
    }
  const from3 = Array.from({ length: N_WAVES - 2 }, (_, i) => i + 3);
  if (pw) kinds.set(planetType + "_s", from3);       // speciale dall’ondata 3
  else if (campNew()) for (const t of TYPE_KEYS) kinds.set(t + "_s", from3);   // campagna dal 70: speciali di tutti i tipi
  return {
    kinds: [...kinds.entries()].sort((a, b) => a[1][0] - b[1][0]),
    bosses: hasMiniBosses() ? CAMPAIGN.bossWaves.map((n) => ({ n, def: miniDef(campLevel, n) })) : [],   // nave aliena o maggiore (1.23.0)
    fin: pw ? planetBossDef() : hasFinalBoss() ? campFinalDef(campLevel) : null,
  };
}
function unknownRow(y, title, sub) {             // riga "incognita" per chi non hai ancora incontrato
  disc(34, y + 12, 13, "rgba(138,154,192,0.16)");
  ctx.strokeStyle = "#5f7299"; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(34, y + 12, 13, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
  txt("?", 34, y + 13, 15, "#8a9ac0", "center", "800");
  txt(title, 62, y + 4, 13, "#8a9ac0", "left", "700");
  txt(sub, 62, y + 21, 10, "#6f82ad", "left", "500");
}
function pauseEnemies() {
  const { kinds, bosses: all3, fin } = levelEnemies(), seen = (key) => progress.seen.includes(key);
  const bosses = all3.filter((b) => !b.def.major), majors = all3.filter((b) => b.def.major);   // navi aliene e mini-boss maggiori (1.23.0, solo dove compaiono)
  const bossTypes = [...new Set(bosses.map((b) => b.def.type))];           // ogni tipo di mini-boss si scopre a parte
  const all = kinds.length + bossTypes.length + majors.length + (fin ? 1 : 0) + (giftPlan.length ? 1 : 0);
  const known = kinds.filter(([k]) => seen(seenKey(ENEMY_DEFS[k]))).length + bossTypes.filter((t) => seen("ship:" + t)).length + (fin && seen(seenKey(fin)) ? 1 : 0)
    + majors.filter((b) => seen(seenKey(b.def))).length + (giftPlan.length && seen("gift") ? 1 : 0);
  const top = 100, bottom = 576;                 // l’elenco scorre col dito tra il titolo e i pulsanti (1.20.0)
  let y = top + 6 - pauseScroll;
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, bottom - top); ctx.clip();
  txt("Livello " + campLevel + " · " + MODES[mode].label + " · difficoltà " + curDiff() + " · scoperti " + known + " su " + all, 16, y, 11, "#9fb4d9", "left", "600"); y += 14;
  txt("Il colore indica il tipo di danno: resiste ×0,5, debole ×1,5", 16, y, 10, "#6f82ad", "left", "500"); y += 18;
  for (const [k, waves] of kinds) {
    const d = ENEMY_DEFS[k], r = resOf(d.type);
    if (!seen(seenKey(d))) { unknownRow(y, "Nemico sconosciuto", "Lo scoprirai quando entra in campo (dalla " + waves[0] + "ª ondata)"); y += 40; continue; }
    enemyIcon(d, 34, y + 18, 15);
    segs([[ENEMY_NAME[d.look] + "  ", "#e8eefc", 13, "700"], [TYPES[d.type].name, TYPES[d.type].color, 11, "700"]], 62, y + 4, 13);
    segs([["Resiste a ", MUTED], ...typeList(r.res), ["  ·  Debole a ", MUTED], ...typeList(r.weak)], 62, y + 21, 11);
    txt("In " + waves.length + " ondate su " + N_WAVES + ", dalla " + waves[0] + "ª", 62, y + 36, 10, "#6f82ad", "left", "500");
    y += 47;
  }
  const bossLine = (n, d, yy) => {             // due righe corte: tipo e debolezza, poi resistenze
    const r = resOf(d.type);
    segs([[(n ? "Ondata " + n + ": " : ""), MUTED], [TYPES[d.type].name, TYPES[d.type].color, 11, "700"], ["  ·  debole a ", MUTED], ...typeList(r.weak)], 62, yy, 11);
    segs([["Resiste a ", "#6f82ad"], ...typeList(r.res), [" · spinte " + Math.round(d.kbRes * 100) + "% · stati " + Math.round(d.statRes * 100) + "%", "#6f82ad"]], 62, yy + 14, 10);
  };
  const gw = giftPlan.map((p) => p.wave).join(", ");
  if (giftPlan.length && !seen("gift")) { unknownRow(y, "Nemico speciale sconosciuto", (giftPlan.length > 1 ? "Ondate " : "Ondata ") + gw + " · lo scoprirai quando entra in campo"); y += 40; }
  else if (giftPlan.length) {                    // pacco regalo (1.21.0; dalla 1.46.0 fino a 3, uno per riga con ondata e tipo): solo il guardiano, tenendo premuto
    enemyIcon(GIFT_DEFS[giftPlan[0].kind], 34, y + 18, 15);
    txt("Pacco regalo", 62, y + 4, 13, GIFT_COLOR, "left", "700");
    txt("Solo il guardiano: tieni premuto sotto il pacco", 62, y + 21, 11, "#e8eefc", "left", "600"); y += 36;
    for (const p of giftPlan) {
      segs([["Ondata " + p.wave + ": ", MUTED], [GIFT_NAME[p.kind], GIFT_COLORS[p.kind], 11, "700"], [p.done ? " · già risolto" : " · " + GIFT_TIP[p.kind], "#6f82ad", 10, "500"]], 62, y, 11); y += 15;
    }
    txt(GIFT.time + " s per colpirlo", 62, y, 10, "#6f82ad", "left", "500"); y += 18;
  }
  const knownBoss = bosses.find((b) => seen("ship:" + b.def.type));
  if (bosses.length && !knownBoss) { y += 4; unknownRow(y, "Mini-boss sconosciuti", "Ondate " + CAMPAIGN.bossWaves.join(", ") + " · li scoprirai quando entrano in campo"); y += 40; }
  else if (bosses.length) {
    y += 4; enemyIcon(knownBoss.def, 34, y + 14, 16);
    txt("Mini-boss · nave aliena", 62, y + 4, 13, "#ffd166", "left", "700"); y += 20;
    for (const b of bosses) {
      if (seen("ship:" + b.def.type)) { bossLine(b.n, b.def, y); y += 30; }
      else { segs([["Ondata " + b.n + ": ", MUTED], ["tipo sconosciuto", "#8a9ac0", 11, "700"]], 62, y, 11); y += 18; }
    }
    if (!majors.length) { txt("Immuni a paralisi, attrazione e teletrasporto", 62, y, 10, "#ffd166", "left", "500"); y += 18; }
  }
  for (const b of majors) {                       // mini-boss maggiori: uno per riga, si scoprono per abilità e tipo
    y += 4;
    if (!seen(seenKey(b.def))) { unknownRow(y, "Mini-boss maggiore sconosciuto", "Ondata " + b.n + " · lo scoprirai quando entra in campo"); y += 40; continue; }
    enemyIcon(b.def, 34, y + 14, 16);
    segs([[b.def.name + "  ", "#ffd166", 13, "700"], ["ondata " + b.n, MUTED, 11, "600"]], 62, y + 4, 13); y += 19;
    txt(MAJOR_DEF[b.def.major].txt, 62, y, 10, "#e8eefc", "left", "500"); y += 14;
    bossLine(0, b.def, y); y += 30;
  }
  if (majors.length) { txt("Mini-boss immuni a paralisi, attrazione e teletrasporto", 62, y, 10, "#ffd166", "left", "500"); y += 18; }
  if (fin && !seen(seenKey(fin))) { unknownRow(y, "Boss finale sconosciuto", "Ondata " + N_WAVES + " · lo scoprirai quando entra in campo"); y += 40; }
  else if (fin) {
    enemyIcon(fin, 34, y + 14, 16);
    txt("Boss finale · " + (fin.giant ? fin.name.toLowerCase() : "nave madre") + " (ondata " + N_WAVES + ")", 62, y + 4, 13, "#ffd166", "left", "700"); y += 20;
    bossLine(0, fin, y); y += 30;
    txt("Immune a paralisi, attrazione e teletrasporto", 62, y, 10, "#ffd166", "left", "500"); y += 14;
  }
  ctx.restore();
  const content = y + pauseScroll - top;           // altezza del contenuto: lo scorrimento non va oltre la fine
  pauseScroll = clamp(pauseScroll, 0, Math.max(0, content - (bottom - top) + 6));
  if (content > bottom - top) txt(pauseScroll > 0 ? "▲ ▼ trascina per scorrere" : "▼ trascina in su per vedere gli altri nemici", W / 2, bottom + 2, 10, "#8a9ac0", "center", "500");
}
function drawAlert() {                           // avviso "nuovo nemico" sotto la barra in alto
  const a = alerts[0]; if (!a) return;
  const x = 16, y = 120, w = W - 32, h = 56, d = a.def, r = resOf(d.type), c = TYPES[d.type].color;
  if (typeof bloomKeepRect === "function") bloomKeepRect(x - 1, y - 1, w + 2, h + 2);   // 1.59.0: il pannello non si deforma
  rr(x, y, w, h, 10); ctx.fillStyle = "rgba(10,16,32,0.95)"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#ffd166"; ctx.stroke();
  enemyIcon(d, x + 26, y + h / 2, 16);
  if (d.gift) {                                  // pacco regalo (1.21.0): niente tipo, solo come colpirlo
    segs([["Nuovo nemico: ", "#ffd166", 12, "800"], ["Pacco regalo", GIFT_COLOR, 12, "800"]], x + 52, y + 15, 12);
    txt("Solo il guardiano, premendo sotto di lui", x + 52, y + 31, 11, "#e8eefc", "left", "600");
    txt("Prima che scada il tempo · dettagli nella pausa", x + 52, y + 46, 10, "#6f82ad", "left", "500");
    return;
  }
  if (d.major) {                                  // mini-boss maggiore (1.23.0): nome, tipo e abilità
    segs([["Nuovo mini-boss: ", "#ffd166", 12, "800"], [d.name, "#e8eefc", 12, "800"]], x + 52, y + 15, 12);
    segs([[TYPES[d.type].name, c, 11, "700"], ["  ·  debole a ", MUTED], ...typeList(r.weak)], x + 52, y + 31, 11);
    txt(MAJOR_DEF[d.major].txt, x + 52, y + 46, 10, "#6f82ad", "left", "500");
    return;
  }
  segs([["Nuovo nemico: ", "#ffd166", 12, "800"], [ENEMY_NAME[d.look] + (d.giant ? " (boss)" : d.final ? " (boss finale)" : d.boss ? " (mini-boss)" : ""), "#e8eefc", 12, "800"]], x + 52, y + 15, 12);
  segs([[TYPES[d.type].name, c, 11, "700"], ["  ·  debole a ", MUTED], ...typeList(r.weak)], x + 52, y + 31, 11);
  segs([["Resiste a ", "#6f82ad"], ...typeList(r.res), [" · dettagli nella pausa", "#6f82ad"]], x + 52, y + 46, 10);
}
// premio di ogni tipo di pacco, nella scheda “Nemici del livello” (1.46.0) [Claude]
const GIFT_TIP = { frags: "per un ranger", arsenal: "pezzo o Modulo", seals: "5 ◆ o 1 ✦", aid: "cura o potenza", cards: "una carta in più" };
// pezzo di puzzle (frammenti dei ranger, § 17): quadrato con due incastri
function puzzleIcon(x, y, s, c, bg) {
  const h = s / 2, k = s * 0.22, b = h - k;           // corpo quadrato, incastri sporgenti sopra e a destra, rientrante a sinistra
  ctx.fillStyle = c; ctx.fillRect(x - b, y - b, 2 * b, 2 * b);
  ctx.beginPath(); ctx.arc(x, y - b, k, 0, 6.2832); ctx.fill();
  ctx.beginPath(); ctx.arc(x + b, y, k, 0, 6.2832); ctx.fill();
  ctx.fillStyle = bg || "#121e3a"; ctx.beginPath(); ctx.arc(x - b, y, k, 0, 6.2832); ctx.fill();
}
function drawGiftNote() {                        // pacco regalo preso: frammenti (nome del ranger e pezzo di puzzle), pezzo, Modulo, Sigilli, Sigillo maggiore o Soccorso (1.46.0)
  const n = giftNote; if (!n) return;
  const g = n.gain, x = 40, y = alerts.length ? 184 : 120, w = W - 80, h = 40;
  ctx.globalAlpha = clamp(n.t / 0.4, 0, 1);
  if (typeof bloomKeepRect === "function") bloomKeepRect(x - 1, y - 1, w + 2, h + 2);   // 1.59.0: il pannello non si deforma
  rr(x, y, w, h, 10); ctx.fillStyle = "rgba(10,16,32,0.95)"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = GIFT_COLOR; ctx.stroke();
  txt("Pacco regalo!", x + w / 2, y + 12, 11, GIFT_COLOR, "center", "800");
  if (g.kind === "frags") {
    const c = TYPES[RANGER_DEF[g.id].type].color, lab = RANGER_NAME[g.id] + "  +" + g.n + " frammenti", lw = tw(lab, 12, "700") + 30, lx = x + (w - lw) / 2;
    rr(lx, y + 19, lw, 17, 5); ctx.fillStyle = "rgba(18,30,58,0.95)"; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = c; ctx.stroke();
    puzzleIcon(lx + 12, y + 28, 12, c); txt(lab, lx + 22, y + 28, 12, "#e8eefc", "left", "700");
  } else if (g.kind === "seals" || g.kind === "majors" || g.kind === "aid") {   // 1.27.0: Sigilli e Sigillo maggiore; 1.46.0: Soccorso
    fitTxt(giftGainText(g), x + w / 2, y + 28, w - 16, 12, giftGainColor(g), "center", "700");
  } else {
    const c = rarColor(g.r), lab = giftGainText(g);
    if (g.kind === "mods") modIcon(g.pc, x + 22, y + 26, 14, c); else pieceIcon(g.pc, x + 22, y + 26, 16, c);
    txt(lab, x + w / 2 + 8, y + 28, 12, c, "center", "700");
  }
  ctx.globalAlpha = 1;
}
// pallino della carta col numero o la spunta, e il segno delle chain e dei level up sopra (aggancio HD-2D)
function cardBadge(o, cx, cy, c, label) {
  cardMark(o, cx, cy - 16, c);
  disc(cx, cy, 13, c);
  txt(label, cx, cy + 1, label === "✓" ? 14 : 13, "#070b16", "center", "800");
}
// segno sopra il pallino della carta (1.12.5): chain = catene verticali affiancate (una per livello della chain),
// level up = frecce ^ una sotto l’altra (una per livello); cx = centro del pallino, bot = sopra il pallino, c = colore del tipo
// combo (1.25.1) = coppia di simboli dei tipi: a sinistra la principale (o il guardiano), a destra la secondaria, ognuno nel suo colore
function cardMark(o, cx, bot, c) {
  if (o.cat === "combo" && o.type2) { typeSymbol(o.type, cx - 7, bot, c); typeSymbol(o.type2, cx + 7, bot, TYPES[o.type2].color); return; }
  const n = o.lv || 0; if (!n || (o.cat !== "chain" && o.cat !== "lu")) return;
  ctx.strokeStyle = c; ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (o.cat === "chain") {
    for (let i = 0; i < n; i++) {
      const x = cx + (i - (n - 1) / 2) * 7;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(x, bot - 3.6, 2.2, 3.4, 0, 0, 6.2832); ctx.stroke();       // anello di fronte
      ctx.beginPath(); ctx.ellipse(x, bot - 14.4, 2.2, 3.4, 0, 0, 6.2832); ctx.stroke();
      ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x, bot - 6.6); ctx.lineTo(x, bot - 11.4); ctx.stroke();   // anello di taglio tra i due
    }
  } else {
    ctx.lineWidth = 2;
    for (let i = 0; i < n; i++) { const y = bot - 1.5 - i * 5.5; ctx.beginPath(); ctx.moveTo(cx - 5, y); ctx.lineTo(cx, y - 4); ctx.lineTo(cx + 5, y); ctx.stroke(); }
  }
}
// simbolo pieno di un tipo di danno (1.25.1, segno delle combo), alto circa 13 px con la base in (x, bot): physical = roccia sfaccettata,
// fire = fiamma, electric = fulmine, energy = cristallo (esagono allungato a due facce, la destra più scura), force = spirale (un tratto, 1,6 giri)
function typeSymbol(type, x, bot, c) {
  const P = (pts) => { ctx.beginPath(); pts.forEach(([u, v], i) => (i ? ctx.lineTo(x + u, bot - v) : ctx.moveTo(x + u, bot - v))); ctx.closePath(); };
  const edge = () => { ctx.lineWidth = 1; ctx.strokeStyle = "rgba(7,11,22,0.85)"; ctx.stroke(); };
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (type === "physical") {
    const out = [[-5.5, 2.5], [-6, 7.5], [-2.5, 12], [3, 12.5], [6, 8], [5, 2], [0.5, 0.5]];
    P(out); ctx.fillStyle = c; ctx.fill();
    P([[0.5, 0.5], [5, 2], [6, 8], [1.5, 6]]); ctx.fillStyle = "rgba(7,11,22,0.4)"; ctx.fill();          // faccia in ombra
    P([[-6, 7.5], [-2.5, 12], [3, 12.5], [1.5, 6]]); ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fill(); // faccia in luce
    P(out); edge();
  } else if (type === "fire") {
    const flame = (k, dy) => { ctx.beginPath(); ctx.moveTo(x, bot - dy - 0.5 * k);
      ctx.quadraticCurveTo(x - 6 * k, bot - dy - 1 * k, x - 4.5 * k, bot - dy - 6.5 * k); ctx.quadraticCurveTo(x - 3 * k, bot - dy - 9 * k, x - 1.5 * k, bot - dy - 9.5 * k);
      ctx.quadraticCurveTo(x - 1.5 * k, bot - dy - 7.5 * k, x - 0.5 * k, bot - dy - 7 * k); ctx.quadraticCurveTo(x + 0.5 * k, bot - dy - 11 * k, x + 1.5 * k, bot - dy - 13.5 * k);
      ctx.quadraticCurveTo(x + 6.5 * k, bot - dy - 8 * k, x + 5 * k, bot - dy - 3 * k); ctx.quadraticCurveTo(x + 3.5 * k, bot - dy - 0.5 * k, x, bot - dy - 0.5 * k); ctx.closePath(); };
    flame(1, 0); ctx.fillStyle = c; ctx.fill(); edge();
    flame(0.45, 0.6); ctx.fillStyle = "rgba(255,246,200,0.8)"; ctx.fill();                                // cuore chiaro
  } else if (type === "electric") {
    P([[0.5, 13.5], [-4.8, 6.2], [-0.6, 6.2], [-2.4, 0], [5, 8], [0.9, 8], [4.2, 13.5]]); ctx.fillStyle = c; ctx.fill(); edge();
  } else if (type === "energy") {
    const out = [[0, 13.5], [4.5, 10], [4.5, 3.5], [0, 0], [-4.5, 3.5], [-4.5, 10]];
    P(out); ctx.fillStyle = c; ctx.fill();
    P([[0, 13.5], [4.5, 10], [4.5, 3.5], [0, 0]]); ctx.fillStyle = "rgba(7,11,22,0.42)"; ctx.fill();      // faccia destra più scura
    P(out); edge();
  } else if (type === "force") {
    const cy = bot - 6.6, turns = 1.6, R = 6, r0 = 0.6, n = 40;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const t = i / n, a = -Math.PI / 2 + t * turns * 6.2832, r = r0 + (R - r0) * t; (i ? ctx.lineTo : ctx.moveTo).call(ctx, x + r * Math.cos(a), cy + r * Math.sin(a)); }
    ctx.lineWidth = 3.4; ctx.strokeStyle = "rgba(7,11,22,0.85)"; ctx.stroke();                            // contorno scuro sotto il tratto
    ctx.lineWidth = 1.9; ctx.strokeStyle = c; ctx.stroke();
  }
}
// ripiego (DESIGN.md § 3): scintilla a quattro punte, metà sinistra nel colore della principale e metà destra in quello della secondaria
function comboSpark(cx, bot, c1, c2) {
  const cy = bot - 7, star = () => { ctx.beginPath(); ctx.moveTo(cx, cy - 7); ctx.quadraticCurveTo(cx + 1, cy - 1, cx + 7, cy); ctx.quadraticCurveTo(cx + 1, cy + 1, cx, cy + 7);
    ctx.quadraticCurveTo(cx - 1, cy + 1, cx - 7, cy); ctx.quadraticCurveTo(cx - 1, cy - 1, cx, cy - 7); ctx.closePath(); };
  for (const [c, x0] of [[c1, cx - 8], [c2, cx]]) { ctx.save(); ctx.beginPath(); ctx.rect(x0, cy - 8, 8, 16); ctx.clip(); star(); ctx.fillStyle = c; ctx.fill(); ctx.restore(); }
  star(); ctx.lineWidth = 1; ctx.strokeStyle = "rgba(7,11,22,0.85)"; ctx.stroke();
}
function upText(s) {
  const parts = [];
  for (const u of s.def.ups) {
    const n = N(s, u.id); if (!n) continue;
    parts.push(u.name + (n > 1 ? " ×" + n : "") + (u.cat === "chain" ? " (chain lv" + u.lv + ")" : u.cat === "lu" ? " (level up)" : u.cat === "combo" ? " (combo)" : ""));
  }
  return parts.length ? parts.join(", ") : "nessun potenziamento";
}
function pauseBuild() {
  let y = 106;
  txt("Ondata " + wave + "/" + N_WAVES + " · Cupola " + Math.ceil(domeHp) + "/" + domeMax + " · torri fino al lv " + towerCap(), 16, y, 11, "#9fb4d9", "left", "600"); y += 14;
  txt("Bersaglio: " + TARGET_LABEL[settings.targeting], 16, y, 11, "#9fb4d9", "left", "600"); y += 20;
  const list = [player, ...slots.filter(Boolean)];
  let size = 11, rows;
  for (size of [11, 10, 9]) {                    // se non ci sta, rimpicciolisce il testo
    rows = list.map((s) => wrap(upText(s), W - 40, size));
    if (rows.reduce((a, r) => a + 22 + r.length * (size + 3) + 6, 0) <= 560 - y) break;
  }
  list.forEach((s, i) => {
    const c = TYPES[s.def.type].color;
    const grow = Math.round((turretGrow(s) - 1) * 100);   // crescita delle torrette (1.43.0): +8% per ondata in campo
    segs([[s.def.name, c, 13, "700"], ["   " + (s.done ? "★ al massimo" : "livello " + s.level + " · " + s.used + "/3"), s.done ? "#ffd166" : MUTED, 11, "600"],
      [grow > 0 ? " · crescita +" + grow + "%" : "", "#7fe8a8", 11, "600"]], 20, y + 4, 13);
    y += 20;
    rows[i].forEach((l) => { txt(l, 20, y, size, "#b9c8e6", "left", "500"); y += size + 3; });
    y += 8;
  });
  const free = slots.filter((t) => !t).length;
  txt(free ? "Slot liberi: " + free + " di 4" : "Tutti e 4 gli slot sono occupati", 20, y + 2, 11, "#6f82ad", "left", "500");
}
function pauseScreen() {
  buttons = [];                                  // in pausa i pulsanti del campo di battaglia non sono attivi
  dim(0.92);
  txt("PAUSA", W / 2, 32, 20, "#e8eefc", "center", "800");
  [["enemies", "Nemici del livello"], ["build", "Torri e potenziamenti"]].forEach(([id, label], i) => {
    const on = pauseTab === id;
    button(16 + i * 168, 52, 160, 34, label, () => { pauseTab = id; pauseQuit = false; },
      { size: 12, fill: on ? "rgba(63,224,160,0.18)" : "rgba(18,30,58,0.92)", stroke: on ? "#3fe0a0" : "#2c4272", color: on ? "#e8eefc" : "#9fb4d9" });
  });
  if (pauseTab === "enemies") pauseEnemies(); else pauseBuild();
  button(16, 584, 208, 44, "Riprendi", resumeGame, { size: 16, stroke: "#3fe0a0" });
  button(232, 584, 112, 44, pauseQuit ? "Tocca di nuovo" : "Abbandona", () => { if (pauseQuit) toMenu(); else pauseQuit = true; },
    { size: pauseQuit ? 11 : 13, stroke: "#ff7a3d" });
}

function overlay(title, lines, color, y0) {
  dim(0.78);
  txt(title, W / 2, y0 || 190, 30, color || "#e8eefc", "center", "800");
  lines.forEach((l, i) => txt(l, W / 2, (y0 || 190) + 48 + i * 22, 14, "#9fb4d9", "center", "500"));
}
function menuTitle() { dim(0.8); txt("PLANET DEFENSE", W / 2, 70, 28, "#e8eefc", "center", "800"); }   // velo e titolo (aggancio HD-2D)
function menuScreen() {
  menuTitle();
  const eu = epicUnlocked(), mm = eu ? menuMode : "standard", ml = selOf(mm);   // selettore della modalità attiva (Epica: numerazione propria, 1.14.2)
  txt("Livelli completati: " + progress.cleared + (eu ? " · Epica " + progress.clearedEpic : "") + " · torri fino al lv " + towerCap(), W / 2, 104, 12, "#9fb4d9", "center", "500");
  button(36, 130, 56, 56, "−", () => setSel(mm, ml - 1), { size: 26 });
  button(268, 130, 56, 56, "+", () => setSel(mm, ml + 1), { size: 26 });
  if (eu) {                                      // striscia in basso: Standard ⇄ Epica (prima del riquadro, così vince il tocco)
    button(100, 166, 160, 22, "", () => { menuMode = mm === "epic" ? "standard" : "epic"; }, { fill: "rgba(0,0,0,0)", stroke: "rgba(0,0,0,0)" });
    button(100, 128, 160, 60, "", openLevels, { fill: "rgba(18,30,58,0.6)", stroke: mm === "epic" ? "#ff7a3d" : "#2c4272" });
    txt("Livello " + ml + " ▦", W / 2, 148, 22, "#e8eefc", "center", "800");
    txt((mm === "epic" ? "Epica" : "Standard") + " · difficoltà " + diffOf(ml, mm === "epic") + "  ⇄", W / 2, 177, 11, mm === "epic" ? "#ff9a66" : "#9fb4d9", "center", "600");
  } else {
    button(100, 128, 160, 60, "", openLevels, { fill: "rgba(18,30,58,0.6)", stroke: "#2c4272" });   // tocco: griglia dei livelli (1.12.3)
    txt("Livello " + ml + " ▦", W / 2, 150, 22, "#e8eefc", "center", "800");
    txt("difficoltà " + diffOf(ml, false), W / 2, 176, 11, "#6f82ad", "center", "500");
  }
  const r = suspended;
  if (r) {                                       // partita in sospeso (1.14.0): Continua sopra “Standard”, al posto delle istruzioni
    button(60, 196, 240, 50, "", continueRun, { stroke: "#ffd166", fill: "rgba(255,209,102,0.12)" });
    txt("Continua", W / 2, 212, 16, "#ffd166", "center", "800");
    txt((r.mode === "planet" ? PLANET.land[r.pt] + " · livello " + r.lv : "Livello " + r.lv + " · " + (r.mode === "epic" ? "Epica" : "Standard")) + " · ondata " + r.wave + "/" + N_WAVES, W / 2, 233, 11, "#e8eefc", "center", "600");
  } else {
    txt("Il guardiano spara da solo. Tenendo premuto segue il dito:", W / 2, 208, 11, "#6f82ad", "center", "500");
    txt("spara dritto in alto e colpisce chi è sopra di lui", W / 2, 224, 11, "#6f82ad", "center", "500");
  }
  const ask = (m) => r && runArm === m;          // secondo tocco: sostituisce la partita in sospeso
  button(60, 254, 240, 46, ask("standard") ? "Sostituire la partita in sospeso?" : eu ? "Standard · livello " + selLevel : "Standard", () => startOrArm("standard"),
    { size: ask("standard") ? 13 : 16, stroke: ask("standard") ? "#ffd166" : "#3fe0a0", color: ask("standard") ? "#ffd166" : "#e8eefc" });
  button(60, 306, 240, 46, ask("epic") ? "Sostituire la partita in sospeso?" : eu ? "Epica · livello " + selEpic + " (diff. " + diffOf(selEpic, true) + ")" : "Epica · si sblocca al livello " + CAMPAIGN.epicUnlock,
    () => { if (eu) startOrArm("epic"); }, { size: ask("epic") ? 13 : eu ? 16 : 12, stroke: ask("epic") ? "#ffd166" : eu ? "#ff7a3d" : "#2c3a5f", color: ask("epic") ? "#ffd166" : eu ? "#e8eefc" : "#6f82ad" });
  const to = treeOpen(), go = gearOpen();
  button(60, 358, 116, 36, to ? "Albero " + progress.seals + "◆" + (progress.majors ? " " + progress.majors + "✦" : "") : "Albero · liv " + CAMPAIGN.sealsFrom, openTree,
    { size: to ? 13 : 12, stroke: to ? "#c9a2ff" : "#2c3a5f", color: to ? "#e8eefc" : "#6f82ad" });
  button(184, 358, 116, 36, go ? "Equipaggiamento" : "Equip. · liv " + CAMPAIGN.equipUnlock, openGear,
    { size: go ? 11 : 12, stroke: go ? "#7fa0e0" : "#2c3a5f", color: go ? "#e8eefc" : "#6f82ad" });
  const rows = [["Torri e guardiano al livello 2", 10], ["Torri e guardiano al livello 3", 20], ["Equipaggiamento del guardiano", CAMPAIGN.equipUnlock],
    ["Sigilli e albero dei potenziamenti", CAMPAIGN.sealsFrom], ["Abilità della barriera", CAMPAIGN.barrierUnlock], ["Modalità Epica", CAMPAIGN.epicUnlock],
    ["Protezione planetaria (e ranger)", PLANET.unlock]];
  if (planetOpen()) {                            // dal 60: pulsante della Protezione planetaria al posto dell’elenco degli sblocchi (tutti presi)
    button(60, 404, 240, 44, "", openPlanet, { stroke: "#3fe0ff", fill: "rgba(63,224,255,0.08)" });
    txt("Protezione planetaria", W / 2, 420, 15, "#e8eefc", "center", "800");
    txt("Oggi: " + TYPES[dayType()].name + " ×" + PLANET.dayBonus + " · partite rimaste " + gamesLeft() + "/" + PLANET.perDay, W / 2, 438, 10, "#9fb4d9", "center", "600");
    const eqd = progress.planet.eq.filter((id) => rangerLv(id)).map((id) => RANGER_NAME[id]);
    button(60, 456, 240, 32, "Ranger" + (eqd.length ? " · " + eqd.join(", ") : " · nessuno in campo"), () => openRangers("menu"), { size: 12, stroke: "#c9a2ff" });
    txt("✓ Tutti gli sblocchi presi (livelli 10-" + PLANET.unlock + ")", 36, 506, 11, "#3fe0a0", "left", "500");
  } else {
    txt("Sblocchi (a fine livello)", 36, 412, 12, "#9fb4d9", "left", "700");
    rows.forEach(([t, n], i) => txt((progress.cleared >= n ? "✓ " : "· ") + "Liv " + n + " — " + t, 36, 428 + i * 15, 12, progress.cleared >= n ? "#3fe0a0" : "#6f82ad", "left", "500"));
  }
  txt("Mini-boss: ondate 5, 10, 15 dal livello 11 (Epica: sempre)", 36, 532, 10, "#ffd166", "left", "500");
  txt("Boss finale all’ondata 20 dei livelli 10, 20, 30…", 36, 546, 10, "#ffd166", "left", "500");
  button(60, 562, 154, 36, "Salvataggio", openSave, { size: 13, stroke: "#7fa0e0" });
  button(220, 562, 80, 36, "Guida", openGuide, { size: 13, stroke: "#3fe0a0" });
  // opzioni (1.47.0, DESIGN.md § 6): grafica, bloom, volume, suoni, vibrazione e contatore fps in un popup (optionsScreen)
  button(60, 603, 240, 22, "Opzioni", openOptions, { size: 12, stroke: "#c9a2ff" });
  txt("Invio = Standard · E = Epica · ←/→ = livello", W / 2, 634, 10, "#5f7299", "center", "500");
  txt("v" + APP_VERSION + (LAUNCH ? " · " + LAUNCH : "") + (settings.fps ? " · fps" : ""), W - 8, 634, 9, settings.fps ? "#3fe0a0" : "#3a4a70", "right", "500");   // LAUNCH: tipo di avvio
  buttons.push({ x: W - 50, y: 626, w: 50, h: 14, onTap: toggleFps });   // tocco sulla versione: contatore dei fotogrammi al secondo
}
// POPUP OPZIONI (1.47.0, DESIGN.md § 6): sopra il menu principale; interruttore accanto al nome, barra per il volume.
// Un tocco sulla riga (nome o interruttore) cambia l’opzione; fuori dal riquadro o su “Chiudi” si chiude (anche Esc).
function optSwitch(x, y, on, enabled) {
  ctx.globalAlpha = enabled ? 1 : 0.35;
  rr(x, y, 46, 24, 12); ctx.fillStyle = on ? "rgba(63,224,160,0.85)" : "rgba(27,42,77,0.95)"; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = on ? "#3fe0a0" : "#2c4272"; ctx.stroke();
  disc(x + (on ? 34 : 12), y + 12, 9, on ? "#f4fff9" : "#9fb4d9");
  ctx.globalAlpha = 1;
}
function optionsScreen() {
  buttons.length = 0;                            // i pulsanti del menu sotto non rispondono finché il popup è aperto
  dim(0.78);
  const x0 = 20, w = 320, y0 = 88, rowH = 50, h = 464;   // 1.58.15: una riga in più (scuotimento)
  rr(x0, y0, w, h, 12); ctx.fillStyle = "rgba(14,24,48,0.97)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#c9a2ff"; ctx.stroke();
  txt("Opzioni", W / 2, y0 + 30, 20, "#e8eefc", "center", "800");
  const hd = GFX_ON === "hd2d", bl = typeof BLOOM !== "undefined" && !!BLOOM && BLOOM.ok, vb = vibeOk();
  const rows = [
    { name: "Grafica HD-2D", sub: "Pixel art con luci · ricarica la pagina", on: hd, en: true, tap: toggleGraphics },
    { name: "Bloom (prova WebGL)", sub: !hd ? "Solo con la grafica HD-2D" : !bl ? "WebGL non disponibile" : "Bagliore delle luci durante l’ondata", on: bl && settings.bloom, en: bl, tap: toggleBloom },
    { name: "Volume", vol: true },
    { name: "Suoni campionati", sub: "Spento: suoni sintetici", on: settings.suoni === "campioni", en: true, tap: toggleSounds },
    { name: "Vibrazione", sub: vb ? "Barriera, boss, frenesia pronta" : "Non supportata su questo dispositivo", on: vb && settings.vibra, en: vb, tap: toggleVibra },
    { name: "Scuotimento dello schermo", sub: "Boss, kamikaze sulla cupola, boss sconfitti", on: settings.shake, en: true, tap: toggleShake },
    { name: "Contatore fps", sub: "Con il bloom anche i tempi in ms", on: settings.fps, en: true, tap: toggleFps },
  ];
  rows.forEach((r, i) => {
    const y = y0 + 52 + i * rowH;
    if (i) { ctx.fillStyle = "rgba(44,66,114,0.55)"; ctx.fillRect(x0 + 12, y - 4, w - 24, 1); }
    if (r.vol) {
      txt(r.name, x0 + 16, y + 21, 14, "#e8eefc", "left", "700");
      volumeSlider(150, y + 9, 174, 26, true);
      return;
    }
    txt(r.name, x0 + 16, y + 14, 14, r.en ? "#e8eefc" : "#6f82ad", "left", "700");
    txt(r.sub, x0 + 16, y + 31, 10, "#6f82ad", "left", "500");
    optSwitch(x0 + w - 62, y + 10, r.on, r.en);
    if (r.en) buttons.push({ x: x0 + 4, y: y - 2, w: w - 8, h: rowH - 4, onTap: r.tap });
  });
  button(100, y0 + h - 56, 160, 40, "Chiudi", closeOptions, { size: 14, stroke: "#c9a2ff" });
  buttons.push({ x: x0, y: y0, w, h, onTap() {} });   // tocco nel riquadro fuori dalle righe: niente
  buttons.push({ x: 0, y: 0, w: W, h: H, onTap: closeOptions });   // tocco fuori: si chiude
}
// cursore del volume (1.25.0): si tocca o si trascina; riempimento = volume, “Muto” a 0 (short: solo il numero, nel popup opzioni)
function volumeSlider(x, y, w, h, short) {
  const v = settings.volume / 100;
  buttons.push({ x, y, w, h, onTap() {}, drag: (p) => setVolume((p.x - x - 6) / (w - 12) * 100) });
  rr(x, y, w, h, 8); ctx.fillStyle = "rgba(18,30,58,0.92)"; ctx.fill();
  if (v > 0) { rr(x, y, Math.max(16, w * v), h, 8); ctx.fillStyle = "rgba(63,224,160,0.28)"; ctx.fill(); }
  rr(x, y, w, h, 8); ctx.lineWidth = 1.5; ctx.strokeStyle = "#3fe0a0"; ctx.stroke();
  txt(v > 0 ? (short ? "" : "Volume ") + settings.volume + "%" : short ? "Muto" : "Volume: muto", x + w / 2, y + h / 2 + 1, short ? 12 : 11, "#e8eefc", "center", short ? "700" : undefined);
}
/* ---------- PROTEZIONE PLANETARIA (1.16.0): griglia dei continenti ---------- */
// sagome dei continenti sul globo (1.19.1): contorni geografici semplificati, proiezione ortografica centrata sul continente, coordinate da −1 a 1
// (generate da coordinate di longitudine e latitudine; classica e HD-2D uguali)
const LANDS = {
  fire: [[[-0.89, 0.56], [-0.88, 0.46], [-0.82, 0.34], [-0.81, 0.28], [-0.56, 0.34], [-0.53, 0.23], [-0.61, 0.11], [-0.51, 0.1], [-0.41, 0.06], [-0.32, 0], [-0.29, -0.07], [-0.18, -0.09], [-0.18, -0.18], [-0.18, -0.25], [-0.11, -0.27], [-0.12, -0.19], [-0.07, -0.12], [-0.03, -0.1], [0.08, -0.14], [0.16, -0.17], [0.17, -0.27], [0.23, -0.28], [0.2, -0.37], [0.31, -0.4], [0.35, -0.42], [0.54, -0.57], [0.8, 0.15], [0.73, 0.12], [0.69, 0.21], [0.62, 0.28], [0.49, 0.23], [0.46, 0.34], [0.46, 0.46], [0.4, 0.51], [0.32, 0.51], [0.29, 0.58], [0.32, 0.64], [0.27, 0.72], [0.23, 0.65], [0.16, 0.56], [0.16, 0.47], [0.03, 0.4], [-0.04, 0.3], [-0.09, 0.35], [-0.04, 0.47], [0.04, 0.5], [0.13, 0.56], [0.06, 0.59], [0.07, 0.62], [0.03, 0.66], [0.02, 0.57], [-0.04, 0.53], [-0.11, 0.48], [-0.16, 0.42], [-0.21, 0.35], [-0.26, 0.38], [-0.35, 0.39], [-0.42, 0.39], [-0.42, 0.45], [-0.52, 0.49], [-0.55, 0.56], [-0.58, 0.6], [-0.64, 0.64], [-0.77, 0.64]], [[-0.25, -0.33], [-0.22, -0.49], [-0.15, -0.55], [-0.04, -0.66], [0.02, -0.78], [0.08, -0.85], [0.15, -0.9], [0.24, -0.87], [0.26, -0.85], [0.24, -0.78], [0.28, -0.69], [0.32, -0.55], [0.35, -0.51], [0.3, -0.43], [0.21, -0.39], [0.18, -0.39], [0.15, -0.43], [0.14, -0.53], [0.2, -0.63], [0.14, -0.66], [0.13, -0.57], [0.08, -0.5], [0.06, -0.43], [0.09, -0.37], [0.04, -0.24], [-0.03, -0.17], [-0.06, -0.2], [-0.09, -0.33], [-0.18, -0.3]], [[-0.62, 0.01], [-0.4, 0], [-0.38, -0.07], [-0.42, -0.12], [-0.45, -0.19], [-0.43, -0.31], [-0.44, -0.37], [-0.49, -0.38], [-0.55, -0.29], [-0.53, -0.22], [-0.5, -0.16], [-0.54, -0.14], [-0.53, -0.04], [-0.59, -0.07]], [[-0.6, -0.09], [-0.58, -0.18], [-0.6, -0.25], [-0.68, -0.22], [-0.72, -0.11]], [[-0.75, -0.78], [-0.66, -0.85], [-0.56, -0.81], [-0.55, -0.72], [-0.67, -0.7], [-0.74, -0.76]]],
  force: [[[-0.89, -0.35], [-0.85, -0.46], [-0.86, -0.51], [-0.74, -0.67], [-0.66, -0.73], [-0.55, -0.86], [-0.47, -0.84], [-0.36, -0.88], [-0.21, -0.89], [-0.2, -0.84], [-0.22, -0.81], [-0.11, -0.78], [0, -0.74], [0, -0.79], [0.11, -0.76], [0.21, -0.74], [0.28, -0.75], [0.32, -0.7], [0.42, -0.53], [0.46, -0.43], [0.59, -0.29], [0.61, -0.24], [0.78, -0.27], [0.78, -0.23], [0.72, -0.09], [0.58, 0.06], [0.52, 0.14], [0.5, 0.26], [0.53, 0.34], [0.52, 0.45], [0.38, 0.61], [0.37, 0.67], [0.3, 0.72], [0.29, 0.79], [0.23, 0.84], [0.16, 0.89], [0.06, 0.9], [0, 0.92], [-0.04, 0.9], [-0.05, 0.85], [-0.08, 0.78], [-0.12, 0.74], [-0.14, 0.64], [-0.2, 0.51], [-0.21, 0.45], [-0.17, 0.35], [-0.21, 0.21], [-0.29, 0.08], [-0.27, -0.03], [-0.31, -0.07], [-0.37, -0.06], [-0.45, -0.12], [-0.57, -0.08], [-0.71, -0.07], [-0.79, -0.14], [-0.83, -0.2], [-0.86, -0.25], [-0.9, -0.29]], [[0.74, 0.36], [0.75, 0.45], [0.64, 0.69], [0.59, 0.7], [0.56, 0.62], [0.6, 0.48]]],
  electric: [[[-0.4, -0.73], [-0.29, -0.69], [-0.15, -0.73], [-0.09, -0.72], [0.02, -0.78], [0.11, -0.73], [0.23, -0.72], [0.27, -0.76], [0.38, -0.8], [0.43, -0.84], [0.5, -0.85], [0.53, -0.8], [0.55, -0.71], [0.53, -0.7], [0.61, -0.67], [0.64, -0.64], [0.68, -0.53], [0.59, -0.62], [0.51, -0.62], [0.47, -0.57], [0.49, -0.46], [0.55, -0.44], [0.58, -0.36], [0.58, -0.25], [0.53, -0.21], [0.53, -0.17], [0.57, -0.05], [0.53, -0.02], [0.5, -0.08], [0.47, -0.11], [0.43, -0.08], [0.41, -0.12], [0.37, -0.07], [0.43, -0.04], [0.41, 0.01], [0.47, 0.06], [0.49, 0.1], [0.47, 0.17], [0.43, 0.25], [0.37, 0.3], [0.3, 0.34], [0.26, 0.33], [0.23, 0.37], [0.22, 0.41], [0.28, 0.46], [0.29, 0.53], [0.24, 0.57], [0.21, 0.6], [0.21, 0.56], [0.17, 0.56], [0.12, 0.51], [0.11, 0.58], [0.18, 0.68], [0.19, 0.72], [0.18, 0.73], [0.12, 0.69], [0.07, 0.61], [0.07, 0.52], [0.05, 0.45], [-0.01, 0.46], [-0.02, 0.4], [-0.06, 0.35], [-0.1, 0.34], [-0.16, 0.34], [-0.17, 0.37], [-0.3, 0.45], [-0.31, 0.55], [-0.37, 0.58], [-0.39, 0.55], [-0.44, 0.41], [-0.44, 0.31], [-0.48, 0.26], [-0.53, 0.2], [-0.62, 0.16], [-0.68, 0.12], [-0.69, 0.1], [-0.71, 0.14], [-0.66, 0.2], [-0.71, 0.26], [-0.81, 0.27], [-0.92, 0.26], [-0.95, 0.25], [-0.94, 0.19], [-0.95, 0.04], [-0.94, -0.12], [-0.93, -0.16], [-0.89, -0.21], [-0.85, -0.26], [-0.91, -0.33], [-0.91, -0.38], [-0.88, -0.42], [-0.85, -0.4], [-0.81, -0.39], [-0.74, -0.31], [-0.67, -0.29], [-0.64, -0.33], [-0.62, -0.38], [-0.68, -0.43]], [[0.61, 0.02], [0.61, -0.04], [0.66, -0.05], [0.68, -0.09], [0.72, -0.12], [0.7, -0.18], [0.67, -0.25], [0.66, -0.23], [0.68, -0.17], [0.66, -0.13], [0.62, -0.08], [0.6, -0.04]], [[0.65, -0.25], [0.68, -0.27], [0.69, -0.32], [0.63, -0.33], [0.64, -0.28]], [[0.01, 0.66], [0.06, 0.69], [0.19, 0.78], [0.23, 0.84], [0.16, 0.82], [0.11, 0.77]], [[0.3, 0.7], [0.34, 0.69], [0.44, 0.59], [0.5, 0.61], [0.47, 0.69], [0.44, 0.77], [0.33, 0.78], [0.31, 0.74]], [[-0.32, 0.56], [-0.28, 0.61], [-0.29, 0.63], [-0.32, 0.63], [-0.32, 0.59]]],
  energy: [[[-0.42, -0.91], [-0.34, -0.94], [-0.32, -0.94], [-0.31, -0.92], [-0.26, -0.91], [-0.21, -0.89], [-0.1, -0.88], [-0.13, -0.79], [-0.12, -0.77], [-0.05, -0.75], [-0.02, -0.71], [0.01, -0.74], [0.03, -0.8], [0.06, -0.82], [0.13, -0.8], [0.18, -0.76], [0.25, -0.71], [0.23, -0.65], [0.17, -0.61], [0.13, -0.59], [0.13, -0.56], [0.08, -0.55], [0.06, -0.49], [0.06, -0.47], [-0.02, -0.4], [0, -0.33], [-0.01, -0.3], [-0.03, -0.32], [-0.04, -0.36], [-0.06, -0.38], [-0.14, -0.38], [-0.15, -0.37], [-0.21, -0.38], [-0.27, -0.34], [-0.28, -0.25], [-0.25, -0.19], [-0.18, -0.19], [-0.17, -0.23], [-0.11, -0.24], [-0.14, -0.14], [-0.07, -0.14], [-0.06, -0.05], [-0.03, -0.02], [0.01, -0.03], [0.05, -0.01], [0.09, -0.05], [0.15, -0.08], [0.21, -0.05], [0.31, -0.05], [0.34, -0.02], [0.39, 0.02], [0.47, 0.05], [0.51, 0.1], [0.53, 0.14], [0.6, 0.16], [0.66, 0.17], [0.71, 0.2], [0.71, 0.26], [0.65, 0.33], [0.63, 0.41], [0.59, 0.48], [0.54, 0.5], [0.48, 0.55], [0.46, 0.58], [0.38, 0.66], [0.32, 0.68], [0.32, 0.71], [0.24, 0.73], [0.2, 0.76], [0.21, 0.78], [0.18, 0.81], [0.15, 0.82], [0.16, 0.84], [0.12, 0.87], [0.12, 0.88], [0.1, 0.9], [0.07, 0.88], [0.05, 0.83], [0.09, 0.78], [0.09, 0.72], [0.13, 0.62], [0.16, 0.45], [0.08, 0.4], [0.05, 0.35], [0.01, 0.26], [-0.02, 0.23], [0, 0.18], [0, 0.13], [0.02, 0.11], [0.04, 0.07], [0.05, 0.02], [-0.01, 0.01], [-0.05, -0.01], [-0.1, -0.04], [-0.13, -0.09], [-0.2, -0.11], [-0.24, -0.15], [-0.28, -0.14], [-0.35, -0.17], [-0.41, -0.23], [-0.4, -0.27], [-0.46, -0.28], [-0.47, -0.38], [-0.5, -0.4], [-0.51, -0.44], [-0.54, -0.48], [-0.54, -0.53], [-0.54, -0.57], [-0.49, -0.65], [-0.47, -0.68], [-0.45, -0.69], [-0.47, -0.71], [-0.46, -0.76], [-0.44, -0.8], [-0.44, -0.82], [-0.44, -0.83], [-0.46, -0.85], [-0.49, -0.84], [-0.52, -0.83], [-0.56, -0.81], [-0.58, -0.81], [-0.52, -0.84], [-0.5, -0.86], [-0.47, -0.88]], [[0, -0.26], [0.09, -0.21], [0.05, -0.21], [0, -0.25]]],
  physical: [[[-0.88, 0.01], [-0.86, 0.14], [-0.76, 0.37], [-0.69, 0.38], [-0.58, 0.33], [-0.52, 0.27], [-0.4, 0.22], [-0.28, 0.31], [-0.22, 0.26], [-0.2, 0.33], [-0.15, 0.41], [-0.05, 0.41], [0.01, 0.43], [0.1, 0.39], [0.19, 0.22], [0.21, 0.1], [0.2, 0.01], [0.13, -0.08], [0, -0.19], [-0.02, -0.31], [-0.08, -0.34], [-0.11, -0.44], [-0.14, -0.37], [-0.13, -0.26], [-0.18, -0.23], [-0.25, -0.27], [-0.29, -0.39], [-0.41, -0.4], [-0.48, -0.34], [-0.51, -0.28], [-0.59, -0.3], [-0.69, -0.17], [-0.71, -0.1], [-0.81, -0.05]], [[-0.02, 0.49], [0.05, 0.49], [0.04, 0.56], [0, 0.57]], [[0.66, 0.36], [0.69, 0.42], [0.71, 0.47], [0.76, 0.49], [0.71, 0.53], [0.7, 0.55], [0.65, 0.58], [0.66, 0.53], [0.65, 0.51], [0.68, 0.45]], [[0.61, 0.54], [0.64, 0.57], [0.6, 0.61], [0.54, 0.65], [0.48, 0.7], [0.44, 0.68], [0.49, 0.62], [0.54, 0.6], [0.59, 0.57]], [[-0.46, -0.7], [-0.37, -0.71], [-0.25, -0.7], [-0.16, -0.68], [-0.01, -0.62], [0.05, -0.58], [0.04, -0.54], [0.12, -0.45], [0, -0.51], [-0.08, -0.49], [-0.12, -0.49], [-0.19, -0.52], [-0.23, -0.51], [-0.25, -0.6], [-0.37, -0.63], [-0.43, -0.65]]],
};
function landIcon(t, x, y, r, dimmed) {          // globo con il continente nel colore del tipo: mare scuro, ombra della sfera, atmosfera del tipo
  const c = TYPES[t].color, a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0 * (dimmed ? 0.5 : 1);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, "#1d3566"); g.addColorStop(1, "#0a1226");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 0.5, 0, 6.2832); ctx.clip();
  for (const part of LANDS[t]) poly(part.map(([u, v]) => [x + u * r, y + v * r]), c, "rgba(7,11,22,0.5)", 0.8);
  const s = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.2, x - r * 0.1, y - r * 0.1, r * 1.25);
  s.addColorStop(0, "rgba(255,255,255,0.18)"); s.addColorStop(0.45, "rgba(255,255,255,0)"); s.addColorStop(1, "rgba(5,8,20,0.6)");
  ctx.fillStyle = s; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
  ctx.strokeStyle = c; ctx.globalAlpha = a0 * (dimmed ? 0.4 : 0.9); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.stroke();
  ctx.globalAlpha = a0;
}
function planetScreen() {
  dim(0.8);
  txt("PROTEZIONE PLANETARIA", W / 2, 50, 21, "#e8eefc", "center", "800");
  const dt = dayType(), left = gamesLeft();
  txt("Oggi " + TYPES[dt].name + " ×" + PLANET.dayBonus + " · partite rimaste " + left + "/" + PLANET.perDay, W / 2, 80, 12, left ? "#9fb4d9" : "#ff9a66", "center", "600");
  const cells = [[18, 96], [186, 96], [18, 240], [186, 240], [102, 384]];
  PLANET.order.forEach((t, i) => {
    const [x, y] = cells[i], w = 156, h = 136, c = TYPES[t].color, arm = runArm === "planet:" + t, fr = progress.planet.frags;
    button(x, y, w, h, "", () => startPlanet(t), { stroke: arm ? "#ffd166" : left ? c : "#2c3a5f", fill: "rgba(18,30,58,0.6)" });
    landIcon(t, x + w / 2, y + 44, 32, !left);
    if (t === dt) { disc(x + w - 20, y + 20, 14, "#ffd166"); txt("×" + PLANET.dayBonus, x + w - 20, y + 21, 11, "#070b16", "center", "800"); }
    txt(PLANET.land[t], x + w / 2, y + 92, 15, "#e8eefc", "center", "800");
    if (arm) txt("Sostituire la partita sospesa?", x + w / 2, y + 110, 10, "#ffd166", "center", "700");
    else fitTxt("Livello " + planetLv(t) + " · nemici " + t, x + w / 2, y + 110, w - 12, 11, c, "center", "600");
    fitTxt(RANGERS[t].map((id) => RANGER_NAME[id] + " " + fr[id]).join(" · "), x + w / 2, y + 126, w - 12, 10, "#8a9ac0", "center", "500");
  });
  if (planetMsg) txt(planetMsg, W / 2, 540, 12, "#ff9a66", "center", "700");
  txt("Frammenti dei ranger anche perdendo · ondate senza pausa", W / 2, 558, 10, "#6f82ad", "center", "500");
  button(24, 572, 150, 44, "Ranger", () => openRangers("planet"), { size: 14, stroke: "#c9a2ff" });
  button(186, 572, 150, 44, "Menu", closePlanet, { size: 14 });
  txt("1-5 = continente · Esc = menu", W / 2, 632, 10, "#5f7299", "center", "500");
}
/* ---------- RANGER (1.17.0): schermata per sbloccarli (frammenti), vedere l’effetto ed equipaggiarli ---------- */
function rangersScreen() {
  dim(0.84);
  txt("RANGER", W / 2, 44, 22, "#e8eefc", "center", "800");
  txt("In campo " + progress.planet.eq.length + "/2 · un solo ranger di conversione", W / 2, 68, 11, "#9fb4d9", "center", "600");
  const fr = progress.planet.frags;
  PLANET.order.forEach((t, i) => RANGERS[t].forEach((id, j) => {
    const x = 14 + j * 170, y = 82 + i * 82, w = 162, h = 76, c = TYPES[t].color, L = rangerLv(id), on = progress.planet.eq.includes(id), sel = rangerSel === id;
    button(x, y, w, h, "", () => tapRanger(id), { stroke: sel ? "#e8eefc" : on ? "#ffd166" : L ? c : "#2c3a5f", fill: sel ? "rgba(40,56,96,0.8)" : "rgba(18,30,58,0.6)" });
    FX.ranger({ x: x + 24, y: y + 30, bob: i + j, type: t, d: RANGER_DEF[id] });
    txt(RANGER_NAME[id], x + 46, y + 18, 13, L ? "#e8eefc" : "#8a9ac0", "left", "800");
    fitTxt(RANGER_DEF[id].role === "conv" ? "Conversione" : "Supporto · " + RANGER_DEF[id].fx, x + 46, y + 34, w - 52, 10, c, "left", "600");
    if (on) txt("IN CAMPO", x + w - 6, y + 9, 8, "#ffd166", "right", "800");
    const next = L >= RANGER.maxLv ? null : rangerTotal(L + 1), prev = L ? rangerTotal(L) : 0;
    txt(L ? "Liv " + L : "Bloccato", x + 46, y + 50, 11, L ? "#e8eefc" : "#6f82ad", "left", "700");   // 1.28.0: senza “/20”, che con i frammenti a 4 cifre si sovrapponeva
    txt(next ? fr[id] + "/" + next : "max", x + w - 8, y + 50, 10, "#9fb4d9", "right", "500");
    ctx.fillStyle = "rgba(7,11,22,0.8)"; ctx.fillRect(x + 46, y + 58, w - 54, 5);
    ctx.fillStyle = c; ctx.fillRect(x + 46, y + 58, (w - 54) * (next ? clamp((fr[id] - prev) / (next - prev), 0, 1) : 1), 5);
  }));
  const id = rangerSel, L = rangerLv(id), show = Math.max(1, L);
  txt(RANGER_NAME[id] + (L ? " · livello " + L : " · al livello 1") + (L && L < RANGER.maxLv ? " (prossimo: livello " + (L + 1) + ")" : ""), 16, 504, 12, TYPES[RANGER_DEF[id].type].color, "left", "700");
  rangerDesc(id, show).forEach((l, k) => fitTxt(l, 16, 522 + k * 15, 328, 11, "#e8eefc", "left", "500"));
  txt(rangerMsg || (L ? "Tocca di nuovo per " + (progress.planet.eq.includes(id) ? "toglierlo" : "equipaggiarlo") : "Sblocco con " + RANGER.T + " frammenti (Protezione planetaria)"), W / 2, 566, 11, rangerMsg ? "#ffd166" : "#8a9ac0", "center", "600");
  button(60, 580, 240, 44, "Indietro", closeRangers, { size: 14 });
}
// riga dei Sigilli nella schermata di vittoria (sealGain lo calcola winLevel)
function sealLines() {
  const mj = majorGain ? ["+" + majorGain + (majorGain === 1 ? " Sigillo maggiore ✦" : " Sigilli maggiori ✦") + " dai boss (" + progress.majors + ")"] : [];
  return [...mj, ...sealLines0()];
}
function sealLines0() {
  const g = sealGain; if (!g || g.why === "none") return [];
  const one = (n) => n + (n === 1 ? " Sigillo" : " Sigilli");
  if (g.why === "first") return ["+" + one(g.got) + " ◆ (" + one(progress.seals) + ")", g.next ? "Rigiocalo con la cupola al 100%: +" + one(g.got) : ""].filter(Boolean);
  if (g.why === "both") return ["+" + one(g.got) + " ◆ (" + one(progress.seals) + ")", "Primo completamento e cupola al 100%"];
  if (g.why === "full") return ["Cupola al 100%: +" + one(g.got) + " ◆ (" + one(progress.seals) + ")"];
  if (g.why === "needFull") return ["Sigilli già riscossi: rigiocalo con la cupola al 100%"];
  return ["Sigilli di questo livello già riscossi"];
}
// frammenti presi nella Protezione planetaria (vittoria e sconfitta): righe e pulsanti
function planetLines() {
  const g = planetGain; if (!g) return [];
  return ["+" + g.n + " frammenti" + (g.x2 ? " (×2, tipo del giorno)" : ""), g.parts.map(([id, n]) => RANGER_NAME[id] + " +" + n).join(" · ")];
}
function planetEndScreen(won) {
  const L = PLANET.land[planetType], lines = planetLines();
  overlay(won ? "LIVELLO SUPERATO" : "CUPOLA DISTRUTTA", [L + " · livello " + campLevel + (won ? " completato" : " · ondata " + wave + " di " + N_WAVES),
    won ? "Cupola: " + Math.ceil(domeHp) + "/" + domeMax : "Ondate ripulite " + (pw ? planetCleared() : 0) + " di " + N_WAVES + " · mini-boss " + (pw ? pw.mb : 0) + " di 3"], won ? "#3fe0a0" : "#ff5a5a");   // i frammenti contano le ondate ripulite (1.41.0)
  lines.forEach((l, i) => txt(l, W / 2, 282 + i * 18, i ? 11 : 13, i ? "#9fb4d9" : TYPES[planetType].color, "center", i ? "500" : "700"));
  const dy = lines.length ? 18 * lines.length + 8 : 0;
  button(60, 300 + dy, 240, 48, "Protezione planetaria", openPlanet, { size: 16, stroke: won ? "#3fe0a0" : "#ff7a3d" });
  button(60, 360 + dy, 240, 48, "Menu", toMenu, { size: 14 });
}
function wonScreen() {
  if (mode === "planet") { planetEndScreen(true); return; }
  const sl = sealLines();
  overlay("LIVELLO SUPERATO", ["Livello " + campLevel + " completato" + (mode === "epic" ? " (Epica)" : ""), "Cupola: " + Math.ceil(domeHp) + "/" + domeMax], "#3fe0a0");
  sl.forEach((l, i) => txt(l, W / 2, 282 + i * 18, i ? 11 : 13, i ? "#9fb4d9" : "#c9a2ff", "center", i ? "500" : "700"));
  const gy = 282 + sl.length * 18 - (sl.length ? 6 : 12);                // equipaggiamento preso, sotto i Sigilli
  const dy = (sl.length ? 18 * sl.length + 8 : 0) + gearChips(gy);       // i pulsanti scendono sotto Sigilli e oggetti
  const more = campLevel < CAMPAIGN.maxLevel;     // anche in Epica, con il suo contatore (1.14.2)
  button(60, 300 + dy, 240, 48, more ? "Livello " + (campLevel + 1) : "Rigioca", nextOrRetry, { size: 16, stroke: "#3fe0a0" });
  if (more) button(60, 360 + dy, 240, 48, "Rigioca il livello " + campLevel, retry, { size: 14 });
  button(60, (more ? 420 : 360) + dy, 240, 48, "Menu", toMenu, { size: 14 });
}
function lostScreen() {
  if (mode === "planet") { planetEndScreen(false); return; }
  overlay("CUPOLA DISTRUTTA", ["Livello " + campLevel + " · ondata " + wave + " di " + N_WAVES], "#ff5a5a");
  button(60, 300, 240, 48, "Riprova", retry, { size: 16, stroke: "#ff7a3d" });
  button(60, 360, 240, 48, "Menu", toMenu, { size: 14 });
}
function rewardScreen() {
  txt("Ricompensa mini-boss", W / 2, 86, 24, "#ffd166", "center", "800");
  txt("Hai ottenuto " + rewards.length + " potenziamenti", W / 2, 116, 13, "#9fb4d9", "center", "500");
  rewards.forEach((o, i) => {
    const x = 20, y = 140 + i * 122, w = 320, h = 110, c = TYPES[o.type].color;
    rr(x, y, w, h, 8); ctx.fillStyle = "rgba(18,30,58,0.92)"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = c; ctx.stroke();
    cardBadge(o, x + 26, y + h / 2, c, "✓");
    txt(o.head, x + 52, y + 22, 11, c, "left", "700");
    fitTxt(o.title, x + 52, y + 46, 260, 16, "#e8eefc", "left", "700");
    fitTxt(o.desc, x + 52, y + 70, 260, 12, "#b9c8e6", "left", "500");
    fitTxt(o.note, x + 52, y + 92, 260, 10, "#6f82ad", "left", "500");
  });
  button(60, 140 + rewards.length * 122 + 4, 240, 48, "Continua", () => pick(0), { size: 16, stroke: "#ffd166", release: true });
  button(90, 140 + rewards.length * 122 + 60, 180, 32, "Potenziamenti presi", () => { upBuild = true; cardsShown(); }, { size: 12, stroke: "#9fb4d9", release: true });
}
// potenziamenti presi, aperti dalla scelta delle carte o dalla ricompensa (1.12.3): stessa vista della pausa, poi si torna alle carte
function upBuildScreen() {
  dim(0.94);
  txt("Potenziamenti presi", W / 2, 70, 20, "#e8eefc", "center", "800");
  pauseBuild();
  button(16, 584, 328, 44, "Torna alle carte", () => { upBuild = false; cardsShown(); }, { size: 15, stroke: "#3fe0a0", release: true });   // al rilascio, come le carte (1.12.3)
}
function upgradeScreen() {
  dim(0.84);
  if (upBuild) { upBuildScreen(); return; }
  if (rewards) { rewardScreen(); return; }
  txt(giftMode ? "Pacco regalo · Carte" : bonusMode ? "Ricompensa mini-boss" : extraMode ? "Carta extra" : "Ondata " + wave + " superata", W / 2, 86, 24, giftMode ? GIFT_COLORS.cards : bonusMode || extraMode ? "#ffd166" : "#3fe0a0", "center", "800");   // carte del pacco regalo (1.46.0)   // Carta extra della barriera (1.22.0)
  txt("Scegli un potenziamento", W / 2, 116, 13, "#9fb4d9", "center", "500");
  const four = options.length > 3, step = four ? 100 : 122, h = four ? 92 : 110, k = h / 110;   // con 4 carte (Modulo 22) sono più basse
  options.forEach((opt, i) => {
    const x = 20, y = 140 + i * step, w = 320, o = describe(opt), c = TYPES[o.type].color;
    button(x, y, w, h, "", () => pick(i), { stroke: c, release: true });
    cardBadge(o, x + 26, y + h / 2, c, String(i + 1));
    txt(o.head, x + 52, y + 22 * k, 11, c, "left", "700");
    fitTxt(o.title, x + 52, y + 46 * k, 260, 16, "#e8eefc", "left", "700");
    fitTxt(o.desc, x + 52, y + 70 * k, 260, 12, "#b9c8e6", "left", "500");
    fitTxt(o.note, x + 52, y + 92 * k, 260, 10, "#6f82ad", "left", "500");
  });
  const yb = 140 + options.length * step;
  txt("Torri fino al lv " + towerCap(), W / 2, yb + 12, 11, "#6f82ad", "center", "500");
  const rf = refreshLeft > 0 && !bonusMode;      // Modulo 21: rinnovo; accanto, i potenziamenti presi
  button(rf ? 20 : 90, yb + 26, rf ? 156 : 180, 32, "Potenziamenti presi", () => { upBuild = true; cardsShown(); }, { size: 12, stroke: "#9fb4d9", release: true });
  if (rf) button(184, yb + 26, 156, 32, "Rinnova le carte (" + refreshLeft + ")", refreshCards, { size: 12, stroke: "#7fa0e0", release: true });
}

/* ---------- ALBERO DEI SIGILLI ---------- */
const TREE_TABS = [["player", "Guardiano"], ["turrets", "Torrette"], ["barrier", "Barriera"]];
// costo del prossimo livello: Sigilli maggiori (✦) e normali (◆)
const costLabel = (n) => { const m = nodeMCost(n), c = nodeCost(n); return (m ? m + " ✦" : "") + (m && c ? " + " : "") + (c || !m ? c + " ◆" : ""); };
function treeNodeRow(n, y, x0, w0, h0) {
  const X = x0 || 16, Wd = w0 || 328, R = X + Wd, H0 = h0 || 40, q = H0 / 40;   // posizione, larghezza e altezza della riga (più bassa con 11 nodi, 1.22.0)
  const st = nodeState(n), L = nodeLv(n), armed = treeArm === n.id, eq = n.kind === "perm" && progress.loadout.includes(n.who);
  const full = st === "max", stroke = full ? (eq ? "#c9a2ff" : "#3fe0a0") : armed ? "#ffd166" : st === "ready" ? "#7fa0e0" : "#2c3a5f";
  button(X, y, Wd, H0, "", () => tapNode(n), { stroke, fill: full ? "rgba(63,224,160,0.10)" : L ? "rgba(63,224,160,0.05)" : "rgba(18,30,58,0.92)" });
  const name = (ny) => txt(n.name, X + 10, ny, 12, st === "req" && !L ? "#6f82ad" : "#e8eefc", "left", "700");
  let sub = n.sub, subC = "#6f82ad";
  if (n.kind === "level" || n.kind === "ability") { sub = n.lvSub ? n.lvSub(L) : !L ? "Livello 1: " + n.fx(1) : n.fx(L) + (full ? "" : " → " + n.fx(L + 1)); subC = L ? "#9fb4d9" : "#6f82ad"; }   // lvSub: Tipi di pacco (1.46.0)
  if (armed) { sub = "Tocca di nuovo per spendere " + costLabel(n); subC = "#ffd166"; }
  else if (st === "req") sub = n.reqMsg ? n.reqMsg : n.kind === "start" ? (n.who === "player" ? "Prima tutti gli altri nodi del guardiano" : "Prima tutti gli altri nodi, anche lo Sblocco permanente") : n.kind === "perm" ? "Prima tutti gli sblocchi della torretta" : n.kind === "level" || n.kind === "ability" ? "Prima il nodo “" + TREE_NODE[n.req[0]].name + "” al livello " + (L + 1) : "Prima il nodo sopra";
  else if (full && n.kind === "perm") { sub = eq ? "In campo dall’ondata 1 · tocca per togliere" : "Tocca per equipaggiare (" + progress.loadout.length + "/4)"; subC = eq ? "#c9a2ff" : "#9fb4d9"; }
  else if (full && n.kind === "start") {          // Carta iniziale (1.22.0): la carta scelta, o l’invito a sceglierla
    const id = progress.startCards[n.who], u = id && startOptions(n.who).find((v) => v.id === id);
    sub = u ? "Carta: " + u.name + " · tocca per cambiarla" : "Tocca per scegliere la carta"; subC = u ? "#c9a2ff" : "#ffd166";
  }
  // descrizione su una riga o, se non ci sta, su due (1.14.2): a capo prima di “→ livello successivo”, altrimenti tra le parole
  const sw = Wd - 20 - tw(costLabel(n), 12, "700") - 8;
  if (tw(sub, 10, "500") <= sw) { name(y + 13 * q); txt(sub, X + 10, y + 29 * q, 10, subC, "left", "500"); }
  else {
    const k = sub.indexOf(" → "), two = k > 0 ? [sub.slice(0, k), sub.slice(k + 1)] : wrap(sub, sw, 9.5);
    name(y + 10 * q); fitTxt(two[0], X + 10, y + 23 * q, sw, 9.5, subC, "left", "500"); fitTxt(two.slice(1).join(" "), X + 10, y + 33 * q, sw, 9.5, subC, "left", "500");
  }
  if (n.max > 1) txt(L + "/" + n.max, R - 44, y + 13 * q, 10, L ? "#3fe0a0" : "#6f82ad", "right", "700");
  if (full) txt("✓", R - 12, y + 20 * q, 15, "#3fe0a0", "right", "800");
  else txt(costLabel(n), R - 10, y + (n.max > 1 ? 29 : 20) * q, 12, st === "poor" ? "#ff7a7a" : st === "req" ? "#6f82ad" : nodeMCost(n) ? "#ffd166" : "#c9a2ff", "right", "700");
}
function treeScreen() {
  dim(0.92);
  button(8, 8, 62, 30, "‹ Menu", closeTree, { size: 12 });
  txt("ALBERO DEI SIGILLI", W / 2 + 6, 18, 16, "#e8eefc", "center", "800");
  if (treeTab === "convert" && !treeFull()) treeTab = "turrets";   // scheda Converti solo con l’albero completo (1.45.0)
  const conv = treeTab === "convert", rf = conv ? { seals: 0, majors: 0, nodes: 0 } : sectionRefund(treeSection()), armR = treeArm === "reset";
  if (runPending()) txt(SUSPENDED_MSG, W / 2 + 32, 36, 9, "#ffd166", "center", "600");   // sola lettura
  else if (armR) txt("Rimborso: " + rf.seals + " ◆ e " + rf.majors + " ✦ · tocca di nuovo “Azzera”", W / 2 + 22, 36, 10, "#ffd166", "center", "700");
  else txt("◆ " + progress.seals + (progress.seals === 1 ? " Sigillo" : " Sigilli") + " · ✦ " + progress.majors + (progress.majors === 1 ? " maggiore" : " maggiori") + " da spendere", W / 2 + 22, 36, 11, "#c9a2ff", "center", "700");
  if (!runPending() && rf.nodes)                 // azzeramento della sezione aperta: due tocchi
    button(292, 6, 60, 24, armR ? "Sicuro?" : "Azzera", tapReset, { size: 11, stroke: armR ? "#ffd166" : "#ff7a3d", color: armR ? "#ffd166" : "#e8eefc" });
  const tabs = treeFull() ? [...TREE_TABS, ["convert", "Converti"]] : TREE_TABS, four = tabs.length > 3;   // 1.45.0: quarta scheda con l’albero completo
  tabs.forEach(([id, label], i) => {
    const on = treeTab === id;
    button(four ? 14 + i * 84 : 16 + i * 112, 50, four ? 78 : 104, 30, label, () => { treeTab = id; treeArm = null; },
      { size: four ? 11 : 12, fill: on ? "rgba(201,162,255,0.18)" : "rgba(18,30,58,0.92)", stroke: on ? "#c9a2ff" : "#2c4272", color: on ? "#e8eefc" : "#9fb4d9" });
  });
  // righe alte 40 a passo 45; se non stanno nello schermo (10 nodi per torretta) il passo si stringe fino a far finire l’ultima a 636
  const rows = (list, y0) => { const step = Math.min(45, (636 - 40 - y0) / Math.max(1, list.length - 1)), h = Math.min(40, step - 3); list.forEach((n, i) => treeNodeRow(n, y0 + i * step, 0, 0, h)); };
  if (conv) convertPanel();
  else if (treeTab === "player") {
    txt("Guardiano · sblocchi e carte standard", 16, 98, 12, "#9fb4d9", "left", "700");
    rows(TREE.player, 112);
  } else if (treeTab === "turrets") {
    [...TURRET_ORDER, "types"].forEach((id, i) => {
      const x = 12 + (i % 6) * 56, y = 88 + Math.floor(i / 6) * 48, on = treeSel === id, nodes = TREE[id];
      const c = id === "types" ? "#c9a2ff" : TYPES[TURRETS[id].type].color, own = nodes.reduce((a, n) => a + nodeLv(n), 0), all = nodes.reduce((a, n) => a + n.max, 0);
      button(x, y, 52, 44, "", () => { treeSel = id; treeArm = null; }, { stroke: on ? c : "#2c4272", fill: on ? "rgba(201,162,255,0.12)" : "rgba(18,30,58,0.92)" });
      if (id === "types") txt("Tipi", x + 26, y + 17, 12, "#c9a2ff", "center", "800");
      else { ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y + 2, 48, 32); ctx.clip(); TURRET_ART[id](x + 26, y + 32, c); ctx.restore(); }
      txt(progress.loadout.includes(id) ? "in campo" : own + "/" + all, x + 26, y + 38, 9, progress.loadout.includes(id) ? "#c9a2ff" : own ? "#e8eefc" : "#6f82ad", "center", "700");
    });
    if (treeSel === "types") { txt("Sezione condivisa · torrette e supporti", 16, 198, 13, "#c9a2ff", "left", "800"); rows(TREE.types, 212); }
    else {
      const d = TURRETS[treeSel];
      txt(d.name, 16, 198, 13, TYPES[d.type].color, "left", "800");
      txt("Equipaggiate " + progress.loadout.length + "/4", 344, 198, 11, "#9fb4d9", "right", "600");
      rows(TREE[treeSel], 212);
    }
  } else {
    [["nodes", "Potenziamenti"], ["abilities", "Abilità"]].forEach(([id, label], i) => {
      const on = barrierTab === id;
      button(16 + i * 168, 88, 160, 26, label, () => { barrierTab = id; treeArm = null; },
        { size: 11, fill: on ? "rgba(201,162,255,0.14)" : "rgba(18,30,58,0.92)", stroke: on ? "#c9a2ff" : "#2c4272", color: on ? "#e8eefc" : "#9fb4d9" });
    });
    if (barrierTab === "nodes") {
      txt("Vita → Riduzione → rami", 16, 128, 11, "#9fb4d9", "left", "700");
      txt("tetti: danno −" + pctS(capRed()) + ", cooldown −" + pctS(TREE_CAP.abCd), 344, 128, 9, "#6f82ad", "right", "500");   // 1.46.0: con i nodi del pacco la lista arriva in fondo
      rows(TREE.barrier, 140);
    } else treeAbilities();
  }
  if (treePick) startPicker(treePick);
}
// Conversione dei Sigilli (1.45.0, DESIGN.md § 16): due riquadri, Pezzo e Modulo, ognuno con “5 ◆” e “1 ✦”; sotto l’ultimo oggetto ottenuto
function convertPanel() {
  const [pl, pa] = convOdds(), busy = runPending();
  fitTxt("Albero completo · Sigilli in equipaggiamento", 16, 100, 328, 12, "#c9a2ff", "left", "800");
  fitTxt("Sempre leggendario o ancestrale: " + pctS(pl) + " e " + pctS(pa), 16, 120, 328, 11, "#e8eefc", "left", "600");
  fitTxt("Probabilità dei drop della difficoltà " + convDiff() + ", tipo di pezzo a caso", 16, 136, 328, 10, "#9fb4d9", "left", "500");
  [["pcs", "Pezzo", "Arma, guanti, testa, armatura, stivali o nucleo"], ["mods", "Modulo", "Con un effetto del suo pezzo, come nei drop"]].forEach(([kind, title, sub], i) => {
    const y = 156 + i * 104;
    rr(12, y, 336, 92, 10); ctx.fillStyle = "rgba(18,30,58,0.92)"; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = "#2c4272"; ctx.stroke();
    txt(title + " leggendario o ancestrale", 24, y + 18, 13, "#e8eefc", "left", "800");
    fitTxt(sub, 24, y + 36, 312, 10, "#9fb4d9", "left", "500");
    [["seals", CONVERT.seals + " ◆", "#c9a2ff"], ["majors", CONVERT.majors + " ✦", "#ffd166"]].forEach(([cur, label, c], j) => {
      const can = !busy && progress[cur] >= CONVERT[cur];
      button(24 + j * 160, y + 48, 152, 34, "Spendi " + label, () => { if (convSpinning()) convStop(); else if (can && convertSeals(kind, cur)) convStart(); },   // durante il giro un tocco lo ferma
        { size: 13, stroke: can ? c : "#2c4272", color: can ? c : "#5f7299", fill: can ? "rgba(201,162,255,0.10)" : "rgba(18,30,58,0.92)" });
    });
  });
  const it = convLast;
  if (busy) txt(SUSPENDED_MSG, W / 2, 412, 10, "#ffd166", "center", "600");
  else if (it) convReelDraw(it);
  txt("Pezzi e Moduli vanno nell’inventario dell’equipaggiamento.", W / 2, 486, 10, "#6f82ad", "center", "500");
}
// Rullo da slot machine (1.45.1, richiesta di Marco) [Claude]: solo disegno. L’oggetto è già estratto e salvato al tocco; il rullo scorre per CONV_SPIN s
// tra oggetti finti (pezzo e rarità a caso con le stesse probabilità) rallentando, e si ferma sull’oggetto vero; un tocco durante il giro lo ferma subito.
// stato del rullo (convReel, convStart, convSpinning) in index.html, accanto a convLast
const itemName = (it) => (it.kind === "pcs" ? PIECES[it.pc].name : "Modulo " + PIECES[it.pc].name.toLowerCase()) + " " + RARITY[it.r].name.toLowerCase();
function convReelDraw(it) {
  reelDraw({ X: 12, Y: 392, reel: convReel, it, color: (q) => rarColor(q.r), row: (q, x, yy, last, w) => {
    const c = rarColor(q.r);
    if (q.kind === "pcs") pieceIcon(q.pc, x + 18, yy, 26, c); else modIcon(q.pc, x + 18, yy, 20, c);
    fitTxt(itemName(q), x + 42, yy - (last && q.kind === "mods" ? 7 : 0), w - 58, 14, c, "left", "800");
    if (last && q.kind === "mods") fitTxt(modText(q.fx, q.r), x + 42, yy + 11, w - 58, 10, "#e8eefc", "left", "500");
  }, done: (q) => q.r === 4 ? "ANCESTRALE!" : "" });
}
// rullo generico (1.46.0: conversione e pacco regalo): o = { X, Y, reel: { t0, list }, it (esito), color(q), row(q, x, y, ultima, larghezza), done(q): scritta all’arrivo }
function reelDraw(o) {
  const X = o.X, Y = o.Y, Wd = 336, Hh = 56, it = o.it, r = o.reel, spin = !!r && clock - r.t0 < CONV_SPIN, k = r ? Math.min(1, (clock - r.t0) / CONV_SPIN) : 1;
  const done = !spin, flash = r && done ? Math.max(0, 1 - (clock - r.t0 - CONV_SPIN) / 0.6) : 0, fc = o.color(it);   // lampo all’arrivo
  // cornice con le luci che si accendono a turno durante il giro
  rr(X, Y, Wd, Hh, 12); ctx.fillStyle = "rgba(10,16,32,0.96)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = done ? fc : "#ffd166"; ctx.stroke();
  for (let i = 0; i < 14; i++) {
    const lx = X + 14 + i * 24.5, on = spin ? (Math.floor(clock * 14) + i) % 3 === 0 : (i + Math.floor(clock * 3)) % 2 === 0;
    for (const ly of [Y - 5, Y + Hh + 5]) disc(lx, ly, 2.4, on ? (done ? fc : "#ffd166") : "#3a4a70");
  }
  // il rullo: righe alte Hh, posizione con rallentamento (cubica), ritagliate dalla finestra
  const list = r ? r.list : [it], pos = (1 - Math.pow(1 - k, 3)) * (list.length - 1);
  ctx.save(); rr(X + 2, Y + 2, Wd - 4, Hh - 4, 10); ctx.clip();
  for (let d = -1; d <= 1; d++) {
    const i = Math.floor(pos) + d, q = list[i]; if (!q) continue;
    o.row(q, X + 12, Y + Hh / 2 + (i - pos) * Hh, done && i === list.length - 1, Wd);
  }
  ctx.restore();
  if (spin) { ctx.fillStyle = "rgba(10,16,32,0.55)"; ctx.fillRect(X + 2, Y + 2, Wd - 4, 8); ctx.fillRect(X + 2, Y + Hh - 10, Wd - 4, 8); }   // sfumatura sopra e sotto
  // indicatori ai lati, come una slot machine
  for (const [x0, dir] of [[X - 1, 1], [X + Wd + 1, -1]]) poly([[x0, Y + Hh / 2 - 7], [x0 + 9 * dir, Y + Hh / 2], [x0, Y + Hh / 2 + 7]], "#ffd166");
  txt(spin ? "Estrazione…" : "Ottenuto", X + 4, Y - 20, 11, spin ? "#ffd166" : "#9fb4d9", "left", "700");
  const big = done && o.done(it); if (big) txt(big, X + Wd - 4, Y - 20, 12, fc, "right", "800");
  if (flash > 0) { rr(X, Y, Wd, Hh, 12); ctx.lineWidth = 2 + 6 * flash; ctx.strokeStyle = fc; ctx.globalAlpha = flash; ctx.stroke(); ctx.globalAlpha = 1; }
}
/* ---------- PACCO REGALO ESTESO (1.46.0, DESIGN.md § 17) ---------- */
// colore e testo di un premio del pacco (rullo e avviso)
const giftGainColor = (g) => g.kind === "frags" ? TYPES[RANGER_DEF[g.id].type].color : g.kind === "seals" ? "#c9a2ff" : g.kind === "majors" ? "#ffd166"
  : g.kind === "aid" ? (g.aid === "heal" ? GIFT_COLORS.aid : "#ffd166") : g.kind === "cards" ? GIFT_COLORS.cards : rarColor(g.r);
function giftGainText(g) {
  if (g.kind === "frags") return RANGER_NAME[g.id] + "  +" + g.n + " frammenti";
  if (g.kind === "seals" || g.kind === "majors") return "+" + g.n + (g.kind === "majors" ? (g.n === 1 ? " Sigillo maggiore ✦" : " Sigilli maggiori ✦") : " Sigilli ◆");
  if (g.kind === "aid") return g.aid === "heal" ? "Cura +" + Math.round(g.v * 100) + "% della barriera" : "Potenza +" + Math.round(g.v * 100) + "% per " + GIFT.powerT + " s";
  return (g.kind === "mods" ? "Modulo " : "") + RARITY[g.r].name.toLowerCase() + ": " + PIECES[g.pc].name.toLowerCase();
}
// icona del premio: pezzo di puzzle, pezzo o Modulo, rombo dei Sigilli, croce della cura, lampo della potenza
function giftGainIcon(g, x, y, s) {
  const c = giftGainColor(g);
  if (g.kind === "frags") puzzleIcon(x, y, s * 0.8, c);
  else if (g.kind === "pcs") pieceIcon(g.pc, x, y, s * 1.3, c);
  else if (g.kind === "mods") modIcon(g.pc, x, y, s, c);
  else if (g.kind === "seals" || g.kind === "majors") poly([[x, y - s * 0.6], [x + s * 0.45, y], [x, y + s * 0.6], [x - s * 0.45, y]], c, "#070b16", 1.2);
  else if (g.aid === "heal") { ctx.fillStyle = c; ctx.fillRect(x - s * 0.15, y - s * 0.5, s * 0.3, s); ctx.fillRect(x - s * 0.5, y - s * 0.15, s, s * 0.3); }
  else poly([[x + s * 0.1, y - s * 0.6], [x - s * 0.35, y + s * 0.08], [x - s * 0.02, y + s * 0.08], [x - s * 0.12, y + s * 0.6], [x + s * 0.35, y - s * 0.1], [x + s * 0.02, y - s * 0.1]], c);
}
function giftReelScreen() {
  const r = giftReel; if (!r) return;
  buttons.length = 0;                             // la battaglia sotto non risponde: un tocco salta il rullo o lo chiude
  dim(0.7);
  const c = GIFT_COLORS[r.kind];
  FX.gift({ x: W / 2, y: 168, kind: r.kind, age: clock, flash: 0, phase: "out" });
  txt("Pacco " + GIFT_NAME[r.kind], W / 2, 210, 18, c, "center", "800");
  reelDraw({ X: 12, Y: 252, reel: r, it: r.gain, color: giftGainColor, row: (q, x, yy, last, w) => {
    giftGainIcon(q, x + 18, yy, 22);
    fitTxt(giftGainText(q), x + 42, yy - (last && q.kind === "mods" ? 7 : 0), w - 58, 14, giftGainColor(q), "left", "800");
    if (last && q.kind === "mods") fitTxt(modText(q.fx, q.r), x + 42, yy + 11, w - 58, 10, "#e8eefc", "left", "500");
  }, done: (q) => q.r === 4 ? "ANCESTRALE!" : q.kind === "majors" ? "SIGILLO MAGGIORE!" : "" });
  txt(giftReelSpinning() ? "Tocca per saltare" : "Tocca per continuare", W / 2, 336, 11, "#9fb4d9", "center", "600");
  buttons.push({ x: 0, y: 0, w: W, h: H, onTap: giftReelTap, release: false });   // tutto lo schermo, senza disegno (il pulsante dell’HD-2D ha un pannello suo)
}
// Carta iniziale (1.22.0): finestra sopra l’albero con le carte standard e le voci lv1 delle chain non bloccate; tocco = sceglie (di nuovo sulla scelta = nessuna carta)
function startPicker(who) {
  buttons.length = 0;                             // l’albero sotto non risponde ai tocchi
  const def = who === "player" ? PLAYER_DEF : TURRETS[who], list = startOptions(who), c = who === "player" ? "#e8eefc" : TYPES[def.type].color, cur = progress.startCards[who];
  const h = 92 + list.length * 46, y0 = Math.max(60, (H - h) / 2);
  dim(0.6); rr(16, y0, W - 32, h, 12); ctx.fillStyle = "rgba(12,20,40,0.98)"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#c9a2ff"; ctx.stroke();
  txt("Carta iniziale · " + (who === "player" ? "Guardiano" : def.name), W / 2, y0 + 20, 14, c, "center", "800");
  txt("Dall’ondata 1, occupa un posto del livello 1", W / 2, y0 + 38, 10, "#9fb4d9", "center", "500");
  const sh = makeShooter(def, 0, 0);               // per il testo delle standard con il valore potenziato dall’albero, come nella scelta delle carte (1.14.3)
  list.forEach((u, i) => {
    const y = y0 + 50 + i * 46, on = cur === u.id;
    button(28, y, W - 56, 40, "", () => setStartCard(who, u.id), { stroke: on ? "#c9a2ff" : "#2c4272", fill: on ? "rgba(201,162,255,0.16)" : "rgba(18,30,58,0.92)" });
    txt(u.name, 40, y + 14, 12, on ? "#e8eefc" : "#c9d4ee", "left", "700");
    fitTxt((u.cat === "std" ? "Standard · " + stdDesc(sh, u) : "Chain · voce lv1 · " + u.desc), 40, y + 29, W - 104, 10, "#6f82ad", "left", "500");
    if (on) txt("✓", W - 40, y + 21, 15, "#c9a2ff", "right", "800");
  });
  button(W / 2 - 60, y0 + h - 38, 120, 30, "Fatto", () => { treePick = null; }, { size: 12, stroke: "#c9a2ff" });
}
// abilità della barriera: tre gruppi, un pallino per equipaggiare (una per gruppo), la riga per comprare i livelli
function treeAbilities() {
  const open = abilitiesOpen(), eq = equippedAbilities(), nb = buttons.length;
  txt(open ? "Una abilità per gruppo · tocca il pallino per equipaggiarla" : "Si sbloccano completando il livello " + CAMPAIGN.barrierUnlock, 16, 128, 11, open ? "#9fb4d9" : "#ff9a5a", "left", "600");
  let y = 140;
  AB_GROUPS.forEach(([g, label, ids]) => {
    txt(label, 16, y + 8, 12, "#c9a2ff", "left", "800"); y += 18;
    ids.forEach((id) => {
      const n = TREE_NODE["ab:" + id], on = eq[g] === id, can = open && nodeLv(n) > 0;
      button(16, y, 30, 40, "", () => { if (can) equipAbility(id); treeArm = null; }, { stroke: on ? "#c9a2ff" : "#2c4272" });
      disc(31, y + 20, 7, on ? "#c9a2ff" : can ? "#2c4272" : "#18233f");
      if (on) disc(31, y + 20, 3.5, "#070b16");
      treeNodeRow(n, y, 50, 294);
      y += 44;
    });
    y += 4;
  });
  if (!open) {                                   // bloccata fino al 40 (1.14.0): overlay sopra le righe, che non rispondono ai tocchi
    buttons.length = nb;
    ctx.fillStyle = "rgba(7,11,22,0.78)"; ctx.fillRect(8, 136, W - 16, y - 136);
    const cy = 136 + (y - 136) / 2;
    rr(40, cy - 56, W - 80, 112, 12); ctx.fillStyle = "rgba(18,30,58,0.97)"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#ff9a5a"; ctx.stroke();
    lockIcon(W / 2, cy - 30, 22, true, "#ff9a5a");
    txt("Abilità bloccate", W / 2, cy - 2, 15, "#e8eefc", "center", "800");
    txt("Si sbloccano completando il livello " + CAMPAIGN.barrierUnlock, W / 2, cy + 20, 11, "#9fb4d9", "center", "600");
    txt("Livelli completati: " + progress.cleared + "/" + CAMPAIGN.barrierUnlock, W / 2, cy + 38, 11, "#ffd166", "center", "700");
  }
}
// lucchetto (1.14.0): centro (x, y), altezza s; chiuso o aperto
function lockIcon(x, y, s, closed, c) {
  const k = s / 20;
  ctx.beginPath(); ctx.arc(x, y - 2 * k, 5 * k, Math.PI, closed ? 0 : -0.35 * Math.PI); if (closed) ctx.lineTo(x + 5 * k, y + 1 * k);
  ctx.moveTo(x - 5 * k, y - 2 * k); ctx.lineTo(x - 5 * k, y + 1 * k);
  ctx.lineWidth = 2 * k; ctx.strokeStyle = c; ctx.stroke();
  rr(x - 7.5 * k, y, 15 * k, 10 * k, 2 * k); ctx.fillStyle = closed ? c : "rgba(0,0,0,0)"; ctx.fill(); ctx.lineWidth = 1.4 * k; ctx.stroke();
  disc(x, y + 5 * k, 1.6 * k, closed ? "#070b16" : c);
}
// pulsante del lucchetto: 28×h, a destra delle righe
function lockButton(x, y, h, closed, onTap) {
  button(x, y, 28, h, "", onTap, { stroke: closed ? "#ffd166" : "#2c4272", fill: closed ? "rgba(255,209,102,0.12)" : "rgba(18,30,58,0.92)" });
  lockIcon(x + 14, y + h / 2 - 1, Math.min(18, h - 4), closed, closed ? "#ffd166" : "#6f82ad");
}

/* ---------- EQUIPAGGIAMENTO ---------- */
// colore della rarità: pieno, l’ancestrale iridescente (la tinta gira col tempo)
const rarColor = (r) => r === 4 ? "hsl(" + Math.round((clock * 90) % 360) + ",85%,70%)" : RARITY[r].color;
const RAR_SHORT = ["Comune", "Raro", "Epico", "Legg.", "Ancest."];
const rarArt = (r) => ["il comune", "il raro", "l’epico", "il leggendario", "l’ancestrale"][r];   // rarità con l’articolo (“sostituisce l’epico”)
// icone dei pezzi (disegno originale, sagome semplici): centro (x, y), lato s, colore c della rarità
const PIECE_ART = {
  arma(x, y, s, c) {               // cannone del guardiano: canna obliqua, bocca luminosa, impugnatura
    const k = s / 20;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.7);
    rr(-9 * k, -2.6 * k, 16 * k, 5.2 * k, 2 * k); ctx.fillStyle = BODY2; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = c; ctx.stroke();
    disc(8 * k, 0, 2.6 * k, c);
    rr(-6 * k, 1.5 * k, 4 * k, 6 * k, 1.5 * k); ctx.fillStyle = BODY; ctx.fill(); ctx.stroke();
    ctx.restore();
  },
  guanti(x, y, s, c) {             // guanto: palmo, quattro dita, pollice
    const k = s / 20;
    for (let i = 0; i < 4; i++) { rr(x + (-6 + i * 3.2) * k, y - 9 * k, 2.6 * k, 7 * k, 1.2 * k); ctx.fillStyle = BODY2; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = c; ctx.stroke(); }
    rr(x - 6.5 * k, y - 3 * k, 12.5 * k, 10 * k, 3 * k); ctx.fillStyle = BODY2; ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke();
    poly([[x + 6 * k, y - 1 * k], [x + 9.5 * k, y - 4 * k], [x + 10 * k, y - 1 * k], [x + 6 * k, y + 3 * k]], BODY2, c, 1);
    ctx.fillStyle = c; ctx.fillRect(x - 6.5 * k, y + 4 * k, 12.5 * k, 1.6 * k);
  },
  testa(x, y, s, c) {              // elmetto integrale con visore e antenna
    const k = s / 20;
    ctx.beginPath(); ctx.arc(x, y + 2 * k, 9 * k, Math.PI, 0); ctx.lineTo(x + 9 * k, y + 6 * k); ctx.lineTo(x - 9 * k, y + 6 * k); ctx.closePath();
    ctx.fillStyle = BODY2; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = c; ctx.stroke();
    rr(x - 6.5 * k, y - 1 * k, 13 * k, 3.6 * k, 1.8 * k); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 4 * k, y - 6 * k); ctx.lineTo(x + 6.5 * k, y - 10 * k); ctx.lineWidth = 1; ctx.stroke(); disc(x + 6.5 * k, y - 10 * k, 1.2 * k, c);
  },
  armatura(x, y, s, c) {           // corazza: piastra a scudo con spalle e linea centrale
    const k = s / 20;
    poly([[x - 9 * k, y - 7 * k], [x - 3 * k, y - 9 * k], [x, y - 6 * k], [x + 3 * k, y - 9 * k], [x + 9 * k, y - 7 * k], [x + 7 * k, y + 3 * k], [x, y + 9 * k], [x - 7 * k, y + 3 * k]], BODY2, c, 1.2);
    ctx.beginPath(); ctx.moveTo(x, y - 5 * k); ctx.lineTo(x, y + 7 * k); ctx.lineWidth = 1; ctx.strokeStyle = c; ctx.stroke();
    disc(x, y - 1 * k, 2 * k, c);
  },
  stivali(x, y, s, c) {            // stivale: gambale, piede, suola
    const k = s / 20;
    poly([[x - 5 * k, y - 9 * k], [x + 2 * k, y - 9 * k], [x + 2 * k, y + 1 * k], [x + 9 * k, y + 3 * k], [x + 9 * k, y + 7 * k], [x - 5 * k, y + 7 * k]], BODY2, c, 1.2);
    ctx.fillStyle = c; ctx.fillRect(x - 5 * k, y + 7 * k, 14 * k, 2 * k); ctx.fillRect(x - 5 * k, y - 5 * k, 7 * k, 1.4 * k);
  },
  nucleo(x, y, s, c) {             // nucleo: esagono con sfera di energia
    const k = s / 20, pts = [];
    for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; pts.push([x + Math.cos(a) * 9 * k, y + Math.sin(a) * 9 * k]); }
    poly(pts, BODY, c, 1.2);
    disc(x, y, 5 * k, c, 0.35); disc(x, y, 3 * k, c);
  },
};
function pieceIcon(id, x, y, s, c) { PIECE_ART[id](x, y, s, c); }
// icona del Modulo: chip quadrato con i piedini e il nucleo del colore della rarità; la lettera dice il pezzo
function modIcon(pc, x, y, s, c) {
  const k = s / 20;
  ctx.fillStyle = "#7f8ba3";
  for (let i = -1; i <= 1; i++) { ctx.fillRect(x + i * 4 * k - 0.8 * k, y - 9.5 * k, 1.6 * k, 3 * k); ctx.fillRect(x + i * 4 * k - 0.8 * k, y + 6.5 * k, 1.6 * k, 3 * k);
    ctx.fillRect(x - 9.5 * k, y + i * 4 * k - 0.8 * k, 3 * k, 1.6 * k); ctx.fillRect(x + 6.5 * k, y + i * 4 * k - 0.8 * k, 3 * k, 1.6 * k); }
  rr(x - 7 * k, y - 7 * k, 14 * k, 14 * k, 2.5 * k); ctx.fillStyle = BODY; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = c; ctx.stroke();
  rr(x - 4 * k, y - 4 * k, 8 * k, 8 * k, 1.5 * k); ctx.fillStyle = c; ctx.fill();
  if (pc && s >= 14) txt(PIECES[pc].name[0], x, y + 0.5 * k, 6.5 * k, "#070b16", "center", "800");
}
function gearHeader() {
  const s = gearStats(progress.gear), p = (x) => "+" + fmt(x * 100) + "%";
  return "Guardiano " + p(s.pdmg) + " · barriera " + p(s.hp) + " · torri " + p(s.tdmg);
}
// riga degli ancestrali in “Fondi” (1.29.0): evolvono quello equipaggiato (+N con N ancestrali)
function plusSub(e, n, armed) {
  if (!e || e.r !== 4) return "Equipaggia un ancestrale per evolverlo (+1, +2…)";
  if (plusOf(e) >= PLUS.max) return "Equipaggiato al massimo: +" + PLUS.max;
  const need = plusNeed(e);
  return n >= need ? (armed ? "Tocca di nuovo: " + need + " ancestrali → +" + need : need + " ancestrali → equipaggiato +" + need) : "Per il +" + need + " servono " + need + " ancestrali";
}
function gearScreen() {
  dim(0.92);
  const g = progress.gear, pc = gearSel, e = g.eq[pc], P = PIECES[pc];
  button(8, 8, 62, 30, "‹ Menu", closeGear, { size: 12 });
  txt("EQUIPAGGIAMENTO", W / 2 + 22, 18, 16, "#e8eefc", "center", "800");
  txt(gearHeader(), W / 2 + 34, 36, 9, "#9fb4d9", "center", "600");
  // i 6 pezzi
  PIECE_IDS.forEach((id, i) => {
    const x = 12 + (i % 3) * 114, y = 48 + Math.floor(i / 3) * 50, q = g.eq[id], on = gearSel === id;
    button(x, y, 108, 44, "", () => gearPick(id), { stroke: q ? rarColor(q.r) : on ? "#7fa0e0" : "#2c4272", fill: on ? "rgba(127,160,224,0.18)" : "rgba(18,30,58,0.92)" });
    pieceIcon(id, x + 19, y + 22, 24, q ? rarColor(q.r) : "#4a5a80");
    txt(PIECES[id].name, x + 66, y + 14, 12, on ? "#e8eefc" : "#b9c8e6", "center", "700");
    if (q) fitTxt((plusOf(q) ? RAR_SHORT[q.r] + " +" + plusOf(q) : RARITY[q.r].name) + " " + q.m.length + "/" + slotsOf(q), x + 66, y + 31, 70, 10, rarColor(q.r), "center", "700");   // +N: nome breve, sta nella tessera
    else txt(gearCount(g, "pcs", id) ? "da equipaggiare" : "vuoto", x + 66, y + 31, 10, "#6f82ad", "center", "500");
  });
  // pezzo scelto: statistica base e slot dei Moduli
  let y = 160;
  if (e) {
    pieceIcon(pc, 28, y + 10, 26, rarColor(e.r));
    txt(P.name, 48, y + 2, 14, "#e8eefc", "left", "800");
    const anc = e.r === 4, plus = plusOf(e);                   // 1.29.0: ancestrale+N, fisso (non si toglie), fino a 8 slot
    fitTxt(RARITY[e.r].name.toLowerCase() + (plus ? " +" + plus : ""), 48 + tw(P.name, 14, "800") + 8, y + 2, 160 - tw(P.name, 14, "800"), 12, rarColor(e.r), "left", "700");
    fitTxt(pieceStatsTxt(pc, pieceBase(pc, e), true), 48, y + 18, 168, 11, "#9fb4d9", "left", "500");   // statistiche base (due dalla 1.43.0)
    const arm = gearArm === "u";
    lockButton(220, y - 8, 26, !!e.lk, tapLockEq);
    button(252, y - 8, 96, 26, anc ? "Fisso" : arm ? "Tocca ancora" : "Togli", tapUnequip, { size: 11, stroke: arm ? "#ffd166" : "#2c4272", color: anc ? "#5f7299" : arm ? "#ffd166" : "#9fb4d9" });
    const ns = slotsOf(e), sp = Math.min(26, 136 / ns), sh = sp - 2, sf = sh < 20 ? 9 : 11;   // gli slot stanno tra y + 30 e l’inventario (y 330)
    for (let i = 0; i < ns; i++) {
      const yy = y + 30 + i * sp, m = e.m[i];
      if (m) {
        const armed = gearArm === "s" + i;
        lockButton(320, yy, sh, !!m[2], () => tapLockSlot(i));
        button(12, yy, 304, sh, "", () => tapSlot(i), { stroke: armed ? "#ffd166" : rarColor(m[1]) });
        modIcon(pc, 25, yy + sh / 2, Math.min(16, sh - 4), rarColor(m[1]));
        fitTxt(armed ? "Tocca di nuovo per togliere il Modulo" : modText(m[0], m[1]), 36, yy + sh / 2, 274, sf, armed ? "#ffd166" : "#e8eefc", "left", "600");
      } else {
        rr(12, yy, 336, sh, 8); ctx.lineWidth = 1; ctx.strokeStyle = "#24345a"; ctx.stroke();
        txt("Slot libero · Moduli: " + P.name.toLowerCase(), 24, yy + sh / 2, sf - 1, "#5f7299", "left", "500");
      }
    }
  } else {
    txt(P.name + " · nessun pezzo equipaggiato", 16, y + 2, 14, "#e8eefc", "left", "800");
    fitTxt("Statistiche base: " + pieceStats(pc, 0).map(([k]) => STAT_TXT[k]).join(" e ") + ".", 16, y + 20, 328, 11, "#9fb4d9", "left", "500");
    fitTxt("Slot dei Moduli: da 1 (comune) a 5 (ancestrale), fino a 8 (+10).", 16, y + 36, 328, 11, "#9fb4d9", "left", "500");
    txt("Equipaggia un pezzo dall’inventario qui sotto.", 16, y + 52, 11, "#6f82ad", "left", "500");
  }
  // inventario del pezzo scelto
  y = 330;
  const np = gearCount(g, "pcs", pc), nm = gearCount(g, "mods", pc);
  [["pcs", "Pezzi (" + np + ")"], ["mods", "Moduli (" + nm + ")"]].forEach(([id, label], i) => {
    const on = gearTab === id;
    button(12 + i * 172, y, 164, 26, label, () => gearSetTab(id), { size: 12, fill: on ? "rgba(127,160,224,0.18)" : "rgba(18,30,58,0.92)", stroke: on ? "#7fa0e0" : "#2c4272", color: on ? "#e8eefc" : "#9fb4d9" });
  });
  const fc = fuseCount(), ready = gearTab === "mods" && gearMode === "fuse" && fc === 5;
  [["use", gearTab === "pcs" ? "Equipaggia" : "Installa"], ["fuse", gearTab === "mods" && gearMode === "fuse" ? (ready ? "Fondi ora" : "Fondi " + fc + "/5") : "Fondi"], ["drop", "Scarta"]].forEach(([id, label], i) => {
    const on = gearMode === id;
    button(12 + i * 114, y + 32, 108, 24, label, () => gearSetMode(id),
      { size: 11, fill: on ? "rgba(201,162,255,0.16)" : "rgba(18,30,58,0.92)", stroke: ready && id === "fuse" ? "#ffd166" : on ? "#c9a2ff" : "#2c4272", color: on ? "#e8eefc" : "#9fb4d9" });
  });
  y += 64;
  if (gearTab === "pcs") {
    // righe per rarità; gli esemplari bloccati hanno una riga a parte (1.14.0), che non si scarta e non si fonde
    const rows = [];
    for (let r = 0; r < 5; r++) {
      const k = pcKey(pc, r), u = freeN(g, "pcs", k), l = lockN(g, k);
      if (u || !l) rows.push({ r, lk: false, n: u }); if (l) rows.push({ r, lk: true, n: l });
    }
    const step = Math.min(40, 226 / rows.length), h = step - 4, compact = h < 30;
    rows.forEach(({ r, lk, n }, i) => {
      const yy = y + i * step, armed = gearArm === "p" + r + (lk ? "L" : ""), k = pcKey(pc, r);
      let sub = "";
      if (gearMode === "use") {
        const pv = equipPreview(pc, r);
        sub = !n ? "" : e && e.r === 4 ? "L’ancestrale equipaggiato non si cambia" : pv.same ? "Uguale a quello equipaggiato" : armed ? "Tocca di nuovo: " + STAT_TXT[P.stat] + " +" + fmt(pv.from) + "% → +" + fmt(pv.to) + "%"
          + (pv.back ? " · " + pv.back + (pv.back === 1 ? " Modulo torna" : " Moduli tornano") + " in inventario" : "") : "Tocca per equipaggiare (" + (r + 1) + " slot)";
      } else if (lk) sub = n ? "Bloccati: togli il lucchetto per " + (gearMode === "fuse" ? "fonderli" : "scartarli") : "";
      else if (gearMode === "fuse") sub = r >= 4 ? plusSub(e, n, armed) : n >= 5 ? (armed ? "Tocca di nuovo: 5 → 1 " + RARITY[r + 1].name.toLowerCase() : "5 → 1 " + RARITY[r + 1].name.toLowerCase()) : "Servono 5 pezzi uguali non bloccati";
      else sub = n ? (armed ? "Tocca di nuovo per scartarne uno" : "Tocca per scartarne uno") : "";
      if (n) lockButton(320, yy, h, lk, () => tapLock("pcs", k, lk));
      button(12, yy, n ? 304 : 336, h, "", () => tapPiece(r, lk), { stroke: armed ? "#ffd166" : n ? rarColor(r) : "#24345a", fill: n ? "rgba(18,30,58,0.92)" : "rgba(10,16,32,0.6)" });
      pieceIcon(pc, 32, yy + h / 2, Math.min(22, h - 4), n ? rarColor(r) : "#3a4a70");
      txt("×" + n, n ? 308 : 338, yy + (compact ? h / 2 : 12), compact ? 10 : 12, n ? "#e8eefc" : "#4a5a80", "right", "700");
      if (compact) {
        txt(RAR_SHORT[r], 52, yy + h / 2, 10, n ? rarColor(r) : "#4a5a80", "left", "700");
        if (sub) fitTxt(sub, 104, yy + h / 2, 170, 9, armed ? "#ffd166" : "#8a9ac0", "left", "500");
      } else {
        txt(RARITY[r].name, 52, yy + 12, 12, n ? rarColor(r) : "#4a5a80", "left", "700");
        if (sub) fitTxt(sub, 52, yy + 27, 254, 10, armed ? "#ffd166" : "#8a9ac0", "left", "500");
      }
    });
  } else {
    for (let r = 0; r < 5; r++) {
      const on = gearRar === r, n = Object.entries(g.mods).reduce((a, [k, v]) => a + (k.startsWith(pc + ":" + r + ":") ? v : 0), 0);
      button(12 + r * 68, y, 64, 22, "", () => gearSetRar(r), { stroke: on ? rarColor(r) : "#2c4272", fill: on ? "rgba(127,160,224,0.14)" : "rgba(18,30,58,0.92)" });
      txt(RAR_SHORT[r] + " " + n, 44 + r * 68, y + 12, 10, n || on ? rarColor(r) : "#4a5a80", "center", "700");
    }
    const rows = [];
    for (const fx of P.pool) {
      const k = modKey(pc, gearRar, fx), u = freeN(g, "mods", k), l = lockN(g, k);
      if (u) rows.push({ fx, lk: false, n: u }); if (l) rows.push({ fx, lk: true, n: l });
    }
    if (!rows.length) txt("Nessun Modulo " + RARITY[gearRar].name.toLowerCase() + " per questo pezzo", W / 2, y + 50, 11, "#6f82ad", "center", "500");
    const step = Math.min(23, 196 / Math.max(1, rows.length)), h = step - 2, fs = step < 18 ? 9 : 10;
    rows.forEach(({ fx, lk, n }, i) => {
      const yy = y + 28 + i * step, armed = gearArm === "m" + fx + (lk ? "L" : ""), sel = lk ? 0 : gearFuse[fx] || 0, k = modKey(pc, gearRar, fx);
      let label = modText(fx, gearRar);
      if (armed && gearMode === "use") {
        const old = (progress.gear.eq[pc] || { m: [] }).m.find((x) => x[0] === fx);
        label = old ? "Tocca di nuovo: sostituisce " + rarArt(old[1]) : "Tocca di nuovo per installarlo";
      } else if (armed) label = "Tocca di nuovo per scartarne uno";
      lockButton(320, yy, h, lk, () => tapLock("mods", k, lk));
      button(12, yy, 304, h, "", () => tapMod(fx, lk), { stroke: armed ? "#ffd166" : sel ? "#c9a2ff" : lk ? "#6b5a2a" : "#2c4272" });
      modIcon(null, 22, yy + h / 2, Math.min(13, h - 4), rarColor(gearRar));
      const right = (sel ? sel + " scelti · " : "") + "×" + n;
      fitTxt(label, 34, yy + h / 2, 266 - tw(right, fs, "700"), fs, armed ? "#ffd166" : "#e8eefc", "left", "600");
      txt(right, 308, yy + h / 2, fs, sel ? "#c9a2ff" : "#9fb4d9", "right", "700");
    });
  }
  if (gearMsg) fitTxt(gearMsg, W / 2, 630, 340, 10, "#ffd166", "center", "600");
  else if (runPending()) txt(SUSPENDED_MSG, W / 2, 630, 10, "#ffd166", "center", "600");   // sola lettura (i lucchetti restano usabili)
  else if (gearTab === "mods" && gearMode === "fuse") txt(gearRar >= 4 ? "Rarità massima: niente fusione" : "Scegli 5 Moduli (anche diversi), poi “Fondi ora”", W / 2, 630, 10, "#8a9ac0", "center", "500");
}
// oggetti presi a fine livello (schermata di vittoria): tasselli colorati per rarità, al massimo 3 per riga
function gearChips(y) {
  const list = gearGain || [];
  list.forEach((o, i) => {
    const x = 18 + (i % 3) * 110, yy = y + Math.floor(i / 3) * 30;
    rr(x, yy, 104, 26, 6); ctx.fillStyle = "rgba(18,30,58,0.95)"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = rarColor(o.r); ctx.stroke();
    if (o.kind === "mods") modIcon(o.pc, x + 14, yy + 13, 16, rarColor(o.r)); else pieceIcon(o.pc, x + 14, yy + 13, 18, rarColor(o.r));
    fitTxt(o.kind === "mods" ? "Modulo " + PIECES[o.pc].name.toLowerCase() : PIECES[o.pc].name, x + 60, yy + 13, 80, 10, rarColor(o.r), "center", "700");
  });
  return list.length ? Math.ceil(list.length / 3) * 30 + 18 : 0;
}

/* ---------- GRIGLIA DEI LIVELLI (1.12.3) ---------- */
function sealGem(x, y, r, got) {                 // rombo del Sigillo: pieno se preso, vuoto se da prendere
  const pts = [[x, y - r], [x + r, y], [x, y + r], [x - r, y]];
  if (got) poly(pts, "#c9a2ff"); else poly(pts, "rgba(201,162,255,0.08)", "#c9a2ff", 1.2);
}
function levelsScreen() {
  dim(0.92);
  button(8, 8, 62, 30, "‹ Menu", closeLevels, { size: 12 });
  txt("LIVELLI", W / 2 + 22, 22, 18, "#e8eefc", "center", "800");
  const eu = epicUnlocked();
  [["standard", "Standard", "#3fe0a0"], ["epic", eu ? "Epica (difficoltà +" + CAMPAIGN.epicOffset + ")" : "Epica · dal livello " + CAMPAIGN.epicUnlock, "#ff7a3d"]].forEach(([id, label, c], i) => {
    const on = lvMode === id, off = id === "epic" && !eu;
    button(16 + i * 168, 46, 160, 30, label, () => { if (!off && lvMode !== id) lvTab(id); },
      { size: 12, fill: on ? "rgba(63,224,160,0.12)" : "rgba(18,30,58,0.92)", stroke: on ? c : "#2c4272", color: off ? "#5f7299" : on ? "#e8eefc" : "#9fb4d9" });
  });
  const pages = lvPages(), first = lvPage * 50 + 1, open = first <= maxSelectable(lvMode);   // 1.26.0: 8 pagine da 50 con ‹ › (prima 4 schede)
  [[16, "‹", -1, lvPage > 0], [300, "›", 1, lvPage < pages - 1]].forEach(([x, t, d, ok]) =>
    button(x, 82, 44, 26, t, () => lvTurn(d), { size: 16, stroke: ok ? "#7fa0e0" : "#2c4272", color: ok ? "#e8eefc" : "#5f7299" }));
  txt("Livelli " + first + "-" + Math.min(CAMPAIGN.maxLevel, first + 49) + " · pagina " + (lvPage + 1) + " di " + pages, W / 2, 95, 12, open ? "#e8eefc" : "#5f7299", "center", "700");
  button(16, 114, 328, 24, (lvFilter ? "☑" : "☐") + " Solo i livelli con Sigilli da prendere", () => { lvFilter = !lvFilter; },
    { size: 11, stroke: lvFilter ? "#c9a2ff" : "#2c4272", color: lvFilter ? "#e8eefc" : "#9fb4d9" });
  for (let i = 0; i < 50; i++) {
    const lv = lvPage * 50 + i + 1; if (lv > CAMPAIGN.maxLevel) break;
    const x = 12 + (i % 5) * 68, y = 144 + Math.floor(i / 5) * 43;
    const open = lv <= maxSelectable(lvMode), done = lv <= (lvMode === "epic" ? progress.clearedEpic : progress.cleared);
    const st = sealStatus(lvMode, lv), dimmed = !open || (lvFilter && !sealsOpen(lvMode, lv)), sel = lv === lvSel;
    button(x, y, 64, 40, "", () => pickLevel(lv), { stroke: sel ? "#ffd166" : !open ? "#1c2a4a" : done ? "#3fe0a0" : "#7fa0e0",
      fill: sel ? "rgba(255,209,102,0.16)" : dimmed ? "rgba(10,16,32,0.6)" : "rgba(18,30,58,0.92)" });
    txt(String(lv), x + 32, y + 14, 13, dimmed ? "#4a5a80" : lv % 10 === 0 ? "#ffd166" : "#e8eefc", "center", "800");   // muri in giallo
    if (!open) continue;
    if (st.first !== "no") { ctx.globalAlpha = dimmed ? 0.4 : 1; sealGem(x + 24, y + 29, 4.5, st.first === "got"); sealGem(x + 40, y + 29, 4.5, st.full === "got"); ctx.globalAlpha = 1; }
    else if (done) txt("✓", x + 32, y + 29, 11, "#3fe0a0", "center", "800");
  }
  fitTxt("◆ preso · ◇ da prendere (1° completamento, cupola al 100%) · giallo: muro", W / 2, 579, 336, 10, "#8a9ac0", "center", "500");
  const can = lvSel <= maxSelectable(lvMode) && (lvMode === "standard" || eu);
  button(16, 590, 328, 40, "Gioca il livello " + lvSel + " · " + (lvMode === "epic" ? "Epica" : "Standard"), playLevel,
    { size: 14, stroke: can ? (lvMode === "epic" ? "#ff7a3d" : "#3fe0a0") : "#2c3a5f", color: can ? "#e8eefc" : "#6f82ad" });
}

/* ---------- GUIDA: stati e carte (1.12.3) ---------- */
const STATUS_INFO = [
  ["slow", "Rallentamento", "Il nemico avanza alla metà della velocità."],
  ["para", "Paralisi", "Il nemico è fermo e non attacca la cupola. Mini-boss e boss non si paralizzano."],
  ["weak", "Indebolimento", "I colpi del nemico alla cupola fanno il 35% di danno in meno (la Barriera congelante di più)."],
  ["destr", "Distruzione", "Ogni pila toglie il 10% al danno del nemico; 3 pile (5 con Distruzione estesa), dura 5 s."],
  ["vuln", "Vulnerabilità", "Il nemico subisce il 25% di danno in più (da un tipo o da tutti)."],
  ["burn", "Bruciatura", "Danno da fuoco ogni istante finché dura."],
];
const STATUS_EXTRA = [
  ["Campo destabilizzante", "Nel campo del Disruption Drone il nemico subisce il 25% in più dalle altre torri."],
  ["Scia combustibile", "Nella scia della Firewheel il nemico subisce il 30% in più dal fuoco."],
  ["Scossa continua", "Il Thunderbolt fa danno elettrico ai paralizzati finché dura la paralisi."],
  ["Resistenza dei boss", "Mini-boss e boss subiscono gli stati in parte: dal 25 al 60% in meno."],
  ["Mini-boss maggiori", "Dalla difficoltà 70 hanno un’abilità: dettagli nella pausa."],
];
function guideScreen() {
  dim(0.94);
  button(8, 8, 62, 30, "‹ Menu", closeGuide, { size: 12 });
  txt("GUIDA", W / 2 + 22, 22, 18, "#e8eefc", "center", "800");
  [["status", "Stati dei nemici"], ["cards", "Carte"]].forEach(([id, label], i) => {
    const on = guideTab === id;
    button(16 + i * 168, 46, 160, 30, label, () => { guideTab = id; guideScroll = 0; },
      { size: 12, fill: on ? "rgba(63,224,160,0.12)" : "rgba(18,30,58,0.92)", stroke: on ? "#3fe0a0" : "#2c4272", color: on ? "#e8eefc" : "#9fb4d9" });
  });
  if (guideTab === "status") guideStatus(); else guideCards();
}
function guideStatus() {
  let y = 96;
  for (const [k, name, desc] of STATUS_INFO) {
    const c = STATUS_ICONS.find((s) => s[0] === k)[2];
    disc(28, y + 8, 11, "rgba(18,30,58,0.95)"); statusIcon(k, 28, y + 8, c, { destrN: 2 });
    txt(name, 48, y + 2, 13, c, "left", "700");
    wrap(desc, W - 64, 11).forEach((l, i) => txt(l, 48, y + 18 + i * 14, 11, "#b9c8e6", "left", "500"));
    y += 22 + wrap(desc, W - 64, 11).length * 14 + 6;
  }
  y += 4; txt("Altri effetti (senza icona)", 16, y, 12, "#9fb4d9", "left", "700"); y += 18;
  for (const [name, desc] of STATUS_EXTRA) {
    txt(name, 16, y, 12, "#e8eefc", "left", "700");
    wrap(desc, W - 32, 11).forEach((l, i) => txt(l, 16, y + 15 + i * 13, 11, "#b9c8e6", "left", "500"));
    y += 18 + wrap(desc, W - 32, 11).length * 13 + 4;
  }
}
// riga di una carta nella guida: nome, categoria e stato nell’albero, descrizione; carte standard con l’effetto per pila (con i nodi dell’albero)
function guideCardLines(def, u) {
  const who = def.id, cat = u.cat === "std" ? "Standard · fino a 3 pile" : u.cat === "chain" ? "Chain " + def.ups.find((v) => v.chain === u.chain && v.lv === 1).name + " · lv " + u.lv
    : u.cat === "lu" ? "Level up · lv " + u.lv : "Combo con " + TURRETS[u.needs].name + (typeof u.cond === "number" ? " al lv " + u.cond : " (" + TURRETS[u.needs].ups.find((v) => v.id === u.cond).name + ")");
  const lockedNow = locked(who, u.id), inTree = (TREE_LOCKS[who] || []).includes(u.id);
  const lock = inTree ? (lockedNow ? "bloccata (albero)" : "sbloccata (albero)") : "";
  let extra = "";
  if (u.cat === "std") { const k = stdKind(who, u.id); if (k) { const L = stdLvRaw(who, u.id); extra = "Per pila: " + stdFx(k[0], k[1], stdNodeLv(who, u.id, L)) + (!L ? "" : who !== "player" && u.id === "dmg" && treeLv("types:std:dmg") ? " (albero: " + treeLv(who + ":std:dmg") + " + " + treeLv("types:std:dmg") + " condiviso)" : " (nodo dell’albero al " + L + ")"); } }
  return { cat, lock, lockedNow, desc: [u.desc, extra].filter(Boolean) };
}
function guideCards() {
  const ids = ["player", ...TURRET_ORDER];
  ids.forEach((id, i) => {
    const x = 12 + (i % 6) * 56, y = 84 + Math.floor(i / 6) * 46, on = guideSel === id, def = id === "player" ? PLAYER_DEF : TURRETS[id], c = TYPES[def.type].color;
    button(x, y, 52, 42, "", () => { guideSel = id; guideScroll = 0; }, { stroke: on ? c : "#2c4272", fill: on ? "rgba(201,162,255,0.12)" : "rgba(18,30,58,0.92)" });
    if (id === "player") txt("Guard.", x + 26, y + 21, 11, c, "center", "800");
    else { ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y + 2, 48, 38); ctx.clip(); TURRET_ART[id](x + 26, y + 36, c); ctx.restore(); }
  });
  const def = guideSel === "player" ? PLAYER_DEF : TURRETS[guideSel], c = TYPES[def.type].color, top = 182, bottom = 624;
  // contenuto (scorre): intestazione con le statistiche, poi le carte
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, bottom - top); ctx.clip();
  let y = top + 14 - guideScroll;
  txt(def.name || "Guardiano", 16, y, 15, c, "left", "800");
  txt(TYPES[def.type].name, W - 16, y, 11, c, "right", "700"); y += 18;
  const stat = guideSel === "player" ? "Danno " + fmt(PLAYER.dmg) + " per colpo, una salva ogni " + fmt(PLAYER.interval) + " s, portata totale."
    : (def.blurb + ". Portata " + def.range + " px, ricarica " + fmt(def.reload) + " s.");
  wrap(stat, W - 32, 11).forEach((l) => { txt(l, 16, y, 11, "#9fb4d9", "left", "500"); y += 14; });
  y += 6;
  for (const u of def.ups) {
    const L = guideCardLines(def, u), rows = L.desc.flatMap((d) => wrap(d, W - 40, 11)), h = 36 + rows.length * 14;
    rr(12, y - 8, W - 24, h, 8); ctx.fillStyle = L.lockedNow ? "rgba(10,16,32,0.7)" : "rgba(18,30,58,0.92)"; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = L.lockedNow ? "#4a3a70" : "#24345a"; ctx.stroke();
    txt(u.name, 22, y + 4, 13, L.lockedNow ? "#8a7ab8" : "#e8eefc", "left", "700");
    fitTxt(L.cat + (L.lock ? " · " + L.lock : ""), 22, y + 19, W - 44, 10, L.lockedNow ? "#c9a2ff" : "#7fa0e0", "left", "600");
    rows.forEach((l, i) => txt(l, 22, y + 34 + i * 14, 11, "#b9c8e6", "left", "500"));
    y += h + 6;
  }
  ctx.restore();
  const content = y + guideScroll - top;              // altezza del contenuto: lo scorrimento non va oltre la fine
  guideScroll = clamp(guideScroll, 0, Math.max(0, content - (bottom - top) + 10));
  if (content > bottom - top) txt(guideScroll > 0 ? "▲ ▼ trascina per scorrere" : "▼ trascina in su per vedere le altre carte", W / 2, 633, 10, "#8a9ac0", "center", "500");
}

function drawCrosshair(x, y, locked) {         // mirino sulla colonna del tiro, all’altezza del dito; giallo quando nella colonna c’è un nemico o il pacco
  ctx.strokeStyle = locked ? "#ffd166" : "#e8eefc"; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.arc(x, y, 12, 0, 6.2832); ctx.moveTo(x - 18, y); ctx.lineTo(x - 6, y); ctx.moveTo(x + 6, y); ctx.lineTo(x + 18, y);
  ctx.moveTo(x, y - 18); ctx.lineTo(x, y - 6); ctx.moveTo(x, y + 6); ctx.lineTo(x, y + 18); ctx.stroke(); ctx.globalAlpha = 1;
}
function unlockScreen() {                       // avviso di sblocco sopra la schermata di vittoria: si chiude solo con “Ho capito” (o Invio)
  buttons.length = 0;                            // i pulsanti della vittoria sotto non rispondono finché l’avviso è aperto
  dim(0.82);
  const n = unlockNotes.length, h = 96 + n * 22 + unlockNotes.reduce((a, u) => a + 30 + u.lines.length * 17, 0), y0 = Math.max(70, 330 - h / 2);
  rr(16, y0, 328, h, 10); ctx.fillStyle = "rgba(14,24,48,0.97)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#ffd166"; ctx.stroke();
  txt(unlockNotes[0].head || (n > 1 ? "Nuovi sblocchi" : "Nuovo sblocco"), W / 2, y0 + 30, 20, "#ffd166", "center", "800");
  let y = y0 + 66;
  for (const u of unlockNotes) {
    txt(u.title, W / 2, y, 15, "#e8eefc", "center", "700"); y += 24;
    for (const l of u.lines) { txt(l, W / 2, y, 12, "#b9c8e6", "center", "500"); y += 17; }
    y += 22;
  }
  button(90, y0 + h - 60, 180, 44, "Ho capito", closeUnlocks, { size: 15, stroke: "#ffd166" });
}
function drawFloater(f) {                       // numero del danno che sale e svanisce (il colore lo sceglie popup() nella logica)
  ctx.globalAlpha = clamp(f.life / (f.max || 0.7), 0, 1); txt(f.txt, f.x, f.y, f.size || 12, f.color, "center", "700");   // contrattacco: più grande (1.14.2)
}
// punti di aggancio della grafica HD-2D (app/draw-hd2d.js li sostituisce): cielo, mondo della battaglia, fondo dei menu
function drawSky() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0a1020"); g.addColorStop(1, "#16254a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#9fb4d9";
  for (const s of stars) { ctx.globalAlpha = s.a; ctx.fillRect(s.x, (s.y + clock * s.v) % H, s.s, s.s); }
  ctx.globalAlpha = 1;
}
function drawWorld() {
  drawDomeFill(); drawGround();
  slots.forEach((s) => { if (s) drawTurret(s); });
  drawPlayer();
  for (const r of RG.list) FX.ranger(r);           // ranger ai lati del guardiano (DESIGN.md § 17)
  if (pressing && state === "play") drawCrosshair(player.x + GUN.dx, press.y, !!colTarget());   // mirino sulla colonna del cannone, giallo se c’è qualcosa da colpire (1.24.1)
  for (const o of ents) if (o.under) o.draw();   // aree a terra (Area infuocata) sotto i nemici
  for (const h of shells) FX.husk(h);           // gusci (speciale physical), sotto i nemici
  enemies.forEach(drawEnemy);
  if (gift) drawEnemy(gift);                     // pacco regalo (1.21.0)
  for (const o of ents) if (!o.under) o.draw();
  drawDomeEdge(); drawFortress();
}
function drawMenuBack() {}
const MENU_STATES = ["menu", "save", "tree", "gear", "levels", "guide", "planet", "rangers"];
function draw() {
  buttons = [];
  drawSky();
  if (!MENU_STATES.includes(state)) {
    const sk = typeof shakeOff === "function" ? shakeOff() : null;   // 1.58.15: scuotimento dello schermo (solo il mondo, l’HUD resta fermo)
    if (sk) { ctx.save(); ctx.translate(sk.x, sk.y); }
    try { drawWorld(); } finally { if (sk) ctx.restore(); }
    for (const f of floaters) drawFloater(f);
    ctx.globalAlpha = 1;
    if (typeof bloomCapture === "function") bloomCapture();   // prova WebGL (1.47.0): copia del mondo per il bloom, prima dell’HUD
    drawHud();
    drawFps();
    if (state === "play") { drawAlert(); drawGiftNote(); }
    if (state === "play" && pw && waveTime >= 0 && pw.banner > 0) {          // Protezione planetaria: scritta delle ondate successive, il gioco non si ferma
      ctx.globalAlpha = clamp(pw.banner / 0.6, 0, 1);
      txt("ONDATA " + wave, W / 2, 230, 30, "#e8eefc", "center", "800");
      if (wave === PLANET.bossAt) txt("Boss in arrivo", W / 2, 262, 14, "#ffd166", "center", "700");
      else if (CAMPAIGN.bossWaves.includes(wave)) txt("Mini-boss in arrivo", W / 2, 262, 14, "#ffd166", "center", "700");
      ctx.globalAlpha = 1;
    }
    if (state === "play" && waveTime < 0) {
      ctx.globalAlpha = clamp(-waveTime / 0.6, 0, 1);
      txt("ONDATA " + wave, W / 2, 230, 30, "#e8eefc", "center", "800");
      if (pw && wave === PLANET.bossAt) txt("Boss in arrivo", W / 2, 262, 14, "#ffd166", "center", "700");
      else if (wave === N_WAVES && hasFinalBoss()) txt("Boss finale in arrivo", W / 2, 262, 14, "#ffd166", "center", "700");
      else if (hasMiniBosses() && CAMPAIGN.bossWaves.includes(wave)) txt("Mini-boss in arrivo", W / 2, 262, 14, "#ffd166", "center", "700");
      ctx.globalAlpha = 1;
    }
  }
  else drawMenuBack();
  if (state === "menu" || state === "save") {
    menuScreen();
    if (state === "menu" && unlockNotes.length) unlockScreen();   // avviso del rimborso (1.43.0)
    else if (state === "menu" && typeof optsOpen !== "undefined" && optsOpen) optionsScreen();   // popup opzioni (1.47.0)
  }   // il pannello del salvataggio sta sopra al menu; avviso del rimborso (1.43.0)
  else if (state === "upgrade") upgradeScreen();
  else if (state === "giftReel") giftReelScreen();   // rullo del pacco regalo (1.46.0)
  else if (state === "won") { wonScreen(); if (unlockNotes.length) unlockScreen(); }
  else if (state === "lost") lostScreen();
  else if (state === "pause") pauseScreen();
  else if (state === "tree") treeScreen();
  else if (state === "gear") gearScreen();
  else if (state === "levels") levelsScreen();
  else if (state === "guide") guideScreen();
  else if (state === "planet") planetScreen();
  else if (state === "rangers") rangersScreen();
  if (rangeShow && (state === "play" || state === "pause")) drawRange();   // raggio d’azione al tocco: sopra tutto, anche in pausa
}
// raggio d’azione di una torretta toccata (1.14.2): arco centrato dove parte il guardiano (come la portata nella logica), rosso come il profilo della barriera, trasparente alla base e più visibile in cima;
// oltre 500 px niente arco, solo un velo rosso su tutto lo schermo con la stessa sfumatura. Entra in 0,15 s ed esce in 0,3 s.
function drawRange() {
  const q = rangeShow, s = slots[q.i]; if (!s) return;
  const age = rtime - q.t0, a = clamp(Math.min(age / 150, (RANGE_TAP.show - age) / 300), 0, 1); if (a <= 0) return;
  const x = RANGE_FROM.x, y = RANGE_FROM.y, r = rangeReach(s), top = Math.max(0, y - r);   // portata misurata dal punto di partenza del guardiano
  const grad = (k) => { const g = ctx.createLinearGradient(0, y, 0, top); g.addColorStop(0, "rgba(255,72,72,0)"); g.addColorStop(1, "rgba(255,72,72," + k + ")"); return g; };
  ctx.save(); ctx.globalAlpha = a;
  if (r > RANGE_TAP.veil) { ctx.fillStyle = grad(0.32); ctx.fillRect(0, 0, W, y); }
  else {
    ctx.beginPath(); ctx.rect(0, 0, W, y); ctx.clip();                    // solo sopra la torretta, tagliato ai bordi dello schermo
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fillStyle = grad(0.14); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI, Math.PI * 2); ctx.lineWidth = 2.5; ctx.strokeStyle = grad(0.6); ctx.stroke();
  }
  ctx.restore();
}

/* ---------- TORRETTE CON DISEGNO PROPRIO, PROIETTILI ED EFFETTI ---------- */
// fulmine globulare: alone tremolante, nucleo chiaro e piccoli archi che si staccano dalla superficie (niente Math.random: solo funzione del tempo)
function ballLightning(x, y, r, age) {
  const fl = 0.75 + 0.25 * Math.sin(age * 43) * Math.sin(age * 17 + 1);
  disc(x, y, r * 2.3, TYPES.electric.color, 0.10 * fl);
  disc(x, y, r * 1.5, TYPES.electric.color, 0.28 * fl);
  ctx.strokeStyle = "#fff6b0"; ctx.lineWidth = 1.2; ctx.lineCap = "round";
  for (let k = 0; k < 4; k++) {
    const a0 = age * (k % 2 ? 5 : -4) + k * 1.571, len = r * (1.5 + 0.7 * Math.sin(age * 29 + k * 3));
    ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(age * 23 + k));
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a0) * r * 0.6, y + Math.sin(a0) * r * 0.6);
    for (let i = 1; i <= 3; i++) {
      const rr = r * 0.6 + (len - r * 0.6) * i / 3, aa = a0 + 0.35 * Math.sin(age * 61 + i * 2.3 + k);
      ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  disc(x, y, r * 0.95, "#fff6b0", 0.9); disc(x, y, r * 0.5, "#ffffff");
}
function thunderDraw(s) {
  for (const o of s.st.sph || []) { disc(o.x, o.y, 9, TYPES.electric.color, 0.25); disc(o.x, o.y, 5, "#fff6b0"); }
}
function teslaDraw(s) {                         // dalla 1.60.0 la sfera di carica sta sulla punta della bobina girata (aimTip), da dove parte il colpo
  if (s.st.charge > 0) { const k = 1 - s.st.charge / (s.st.chargeT || 0.7), q = aimTip(s, 0); ballLightning(q.x, q.y, 2 + 4 * k, s.st.charge * 3); }
}
// disegni delle entità temporanee (proiettili ed effetti): la logica crea l’entità e nel suo draw() chiama FX.<nome>(this, …)
// o = l’entità; gli altri argomenti sono i valori che l’entità non tiene in sé (posizione fissa, colore, durata…)
// carichi del pacco regalo (1.46.0) [deciso: sagome di Marco; disegno Claude]: centro (x, y), semilato b, colore c. Frammenti tessera di puzzle · Arsenale cassa con chip ·
// Sigilli cofanetto a rombo · Soccorso capsula con scudo a cupola · Carte ventaglio di carte
const GIFT_CARGO = {
  frags(x, y, b, c) {                            // il pacco col nastro di prima, con la tessera di puzzle davanti
    rr(x - b, y - b, 2 * b, 2 * b, 3); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = "#7a1d4f"; ctx.stroke();
    ctx.fillStyle = "#ffd166"; ctx.fillRect(x - 2, y - b, 4, 2 * b); ctx.fillRect(x - b, y - 2, 2 * b, 4);   // nastro
    ctx.beginPath(); ctx.ellipse(x - 4, y - b - 2, 4, 2.6, -0.5, 0, 6.2832); ctx.ellipse(x + 4, y - b - 2, 4, 2.6, 0.5, 0, 6.2832); ctx.fill();   // fiocco
    puzzleIcon(x + b * 0.55, y + b * 0.5, b * 0.95, "#e8eefc", c);
  },
  arsenal(x, y, b, c) {                          // cassa di assi con un chip sul fianco
    rr(x - b * 1.1, y - b * 0.9, 2.2 * b, 1.8 * b, 2); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = "#2a3d6e"; ctx.stroke();
    ctx.strokeStyle = "rgba(20,32,64,0.6)"; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(x - b * 1.1, y - b * 0.3); ctx.lineTo(x + b * 1.1, y - b * 0.3); ctx.moveTo(x - b * 1.1, y + b * 0.3); ctx.lineTo(x + b * 1.1, y + b * 0.3); ctx.stroke();
    ctx.fillStyle = "#1a2442"; ctx.fillRect(x - b * 0.42, y - b * 0.42, b * 0.84, b * 0.84);   // chip
    ctx.fillStyle = "#3fe0a0"; ctx.fillRect(x - b * 0.2, y - b * 0.2, b * 0.4, b * 0.4);
    ctx.strokeStyle = "#e8eefc"; ctx.lineWidth = 1; ctx.beginPath();
    for (const k of [-0.25, 0.05, 0.3]) { ctx.moveTo(x - b * 0.42, y + b * k); ctx.lineTo(x - b * 0.62, y + b * k); ctx.moveTo(x + b * 0.42, y + b * k); ctx.lineTo(x + b * 0.62, y + b * k); }
    ctx.stroke();
  },
  seals(x, y, b, c) {                            // cofanetto a rombo con le facce di una gemma
    const h = b * 1.25;
    poly([[x, y - h], [x + h, y], [x, y + h], [x - h, y]], c, "#4a2a7a", 1.4);
    poly([[x, y - h * 0.55], [x + h * 0.55, y], [x, y + h * 0.55], [x - h * 0.55, y]], "rgba(255,255,255,0.35)");
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - h, y); ctx.lineTo(x + h, y); ctx.stroke();   // la chiusura del cofanetto
    disc(x - h * 0.3, y - h * 0.45, 1.6, "#ffffff", 0.8);
  },
  aid(x, y, b, c, age) {                         // capsula con la cupola dello scudo e la croce
    const k = 0.35 + 0.15 * Math.sin((age || 0) * 5);
    ctx.globalAlpha = k; ctx.fillStyle = "#bff8e4"; ctx.beginPath(); ctx.arc(x, y + b * 0.1, b * 1.15, Math.PI, 0); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y + b * 0.1, b * 1.15, Math.PI, 0); ctx.stroke();
    rr(x - b * 1.15, y + b * 0.1, 2.3 * b, b * 0.95, b * 0.45); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = "#14583f"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 1.5, y + b * 0.22, 3, b * 0.72); ctx.fillRect(x - b * 0.36, y + b * 0.58 - 1.5, b * 0.72, 3);
  },
  cards(x, y, b, c) {                            // tre carte a ventaglio
    for (const a of [-0.45, 0, 0.45]) {
      ctx.save(); ctx.translate(x, y + b * 0.9); ctx.rotate(a);
      rr(-b * 0.6, -b * 1.9, b * 1.2, b * 1.7, 2); ctx.fillStyle = a ? "#fff4d6" : c; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = "#7a5a14"; ctx.stroke();
      ctx.fillStyle = a ? c : "#7a5a14"; ctx.beginPath(); ctx.arc(0, -b * 1.05, b * 0.22, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
  },
};
const FX = {
  ring(o, x, y, r1, color, life) {               // anello che si stringe e svanisce (esplosioni, impatti)
    const k = clamp(o.t / life, 0, 1); ctx.globalAlpha = k; ctx.strokeStyle = color; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, r1 * (1 - k * 0.9), 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1;
  },
  bolt(o, pts, color, life, w) {                 // fulmine a zig-zag
    ctx.globalAlpha = clamp(o.t / life, 0, 1); ctx.strokeStyle = color; ctx.lineWidth = w || 2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke(); ctx.globalAlpha = 1;
  },
  teslaOrb(o) {                                  // Teslacoil · Sfera statica: fulmine globulare grande quanto l’area, trasparente (non copre i nemici)
    const k = Math.min(1, o.t / 0.5), age = o.age, r = o.r, x = o.x, y = o.y, c = TYPES.electric.color;
    const fl = 0.75 + 0.25 * Math.sin(age * 43) * Math.sin(age * 17 + 1);
    disc(x, y, r, c, 0.07 * fl * k);                                     // alone tremolante, appena velato
    disc(x, y, r * 0.55, c, 0.06 * fl * k);
    ctx.globalAlpha = 0.45 * fl * k; ctx.strokeStyle = c; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = "#fff6b0"; ctx.lineWidth = 1.2; ctx.lineCap = "round";
    for (let j = 0; j < 6; j++) {                                        // archi dal nucleo verso il bordo, che girano e tremano
      const a0 = age * (j % 2 ? 3 : -2.5) + j * 1.047, len = r * (0.75 + 0.25 * Math.sin(age * 29 + j * 3));
      ctx.globalAlpha = (0.35 + 0.45 * Math.abs(Math.sin(age * 23 + j))) * k;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a0) * 4, y + Math.sin(a0) * 4);
      for (let i = 1; i <= 4; i++) {
        const rr = 4 + (len - 4) * i / 4, aa = a0 + 0.3 * Math.sin(age * 61 + i * 2.3 + j);
        ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    disc(x, y, 4, "#fff6b0", 0.55 * k); disc(x, y, 2, "#ffffff", 0.8 * k);   // nucleo piccolo e semitrasparente
  },
  fireField(o) {                                 // Sky Guard · Area infuocata: disco di brace con lingue di fuoco che tremolano e scintille
    const fade = Math.min(1, o.t / 0.5, o.age / 0.15), r = o.r, x = o.x, y = o.y;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,200,90,0.45)"); g.addColorStop(0.6, "rgba(255,110,40,0.3)"); g.addColorStop(1, "rgba(200,40,20,0.06)");
    ctx.globalAlpha = fade; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    const n = Math.max(8, Math.round(r / 4));
    for (let k = 0; k < n; k++) {                // lingue sul bordo, dal basso verso l’alto
      const a = k * 6.2832 / n, f = 0.5 + 0.5 * Math.sin(o.age * 9 + k * 1.7);
      flame(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, 9 + 9 * f, 4.5, fade);
    }
    for (let k = 0; k < 6; k++) {                // lingue interne e scintille che salgono
      const a = k * 1.9 + 0.6, d = r * (0.1 + 0.1 * k), f = 0.5 + 0.5 * Math.sin(o.age * 11 + k * 2.3);
      flame(x + Math.cos(a) * d, y + Math.sin(a) * d, 12 + 10 * f, 5.5, fade);
      const sy = (o.age * 26 + k * 9) % 22;
      disc(x + Math.cos(a * 2) * d * 0.8, y - sy, 1.2, "#ffe0b0", fade * (1 - sy / 22));
    }
    ctx.globalAlpha = 1;
  },
  hiveShot(o) {                                  // Hive · colpo del drone: lv1 punto viola, lv2 rombo più grande e chiaro, lv3 stella rosa con alone
    const c = ["#b07cff", "#d9a4ff", "#ff9be6"][o.lvl - 1], r = [3.2, 4, 4.8][o.lvl - 1];
    glow(o.px, o.py, o.x, o.y, c, r * 0.9, 0.7);
    if (o.lvl === 1) disc(o.x, o.y, r, c);
    else if (o.lvl === 2) poly([[o.x, o.y - r * 1.3], [o.x + r, o.y], [o.x, o.y + r * 1.3], [o.x - r, o.y]], c, "#ffffff", 1);
    else { disc(o.x, o.y, r * 1.8, c, 0.3); const pts = []; for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.5708, rr2 = i % 2 ? r * 0.5 : r * 1.3; pts.push([o.x + Math.cos(a) * rr2, o.y + Math.sin(a) * rr2]); } poly(pts, c, "#ffffff", 1); }
  },
  zone(o, color) {                               // area a terra che dura
    ctx.globalAlpha = 0.22 * Math.min(1, o.t / 0.5); ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = 0.6 * Math.min(1, o.t / 0.5); ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 1;
  },
  missile(o, mini) {                             // Sky Guard · missile: corpo, punta e fiamma in coda (combo Missili sovraccarichi: alone elettrico che crepita)
    const ca = Math.cos(o.a), sa = Math.sin(o.a), L = mini ? 5 : 8, wd = mini ? 1.6 : 2.5, x = o.x, y = o.y;
    if (o.charged) { disc(x, y, 9, TYPES.electric.color, 0.25 + 0.15 * Math.sin(o.age * 40)); disc(x, y, 5, "#fff6b0", 0.35); }
    disc(x - ca * (L + 2), y - sa * (L + 2), wd + 0.8, "#ffd18a", 0.85);
    poly([[x + ca * L, y + sa * L], [x - ca * L - sa * wd, y - sa * L + ca * wd], [x - ca * L + sa * wd, y - sa * L - ca * wd]], "#e8eefc", o.tint || TYPES.fire.color, 1.2);   // tint: missili del ranger Epsilon
  },
  ranger(r) {                                    // ranger: sfera metallica del colore del tipo (conversione) o cubo metallico con la lettera greca (supporto) [deciso]
    const c = TYPES[r.type].color, x = r.x, y = r.y + Math.sin(r.bob * 2.4) * 2.5;
    ctx.globalAlpha = 0.25; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(x, r.y + 15, 8, 2.5, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;   // ombra
    if (r.d.role === "conv") {
      const g = ctx.createRadialGradient(x - 3, y - 4, 1, x, y, 10);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, c); g.addColorStop(1, "#1a2140");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = "rgba(232,238,252,0.6)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.2832); ctx.stroke();
    } else {
      const h = 8, [ct, cf, cs] = RANGER_CUBE[r.d.letter] || RANGER_CUBE.α;   // cubo in assonometria: sopra, davanti e lato nel colore del ranger (1.19.1)
      poly([[x - h, y - h + 3], [x - h + 4, y - h - 1], [x + h + 4, y - h - 1], [x + h, y - h + 3]], ct, "#0d1124", 1);
      poly([[x + h, y - h + 3], [x + h + 4, y - h - 1], [x + h + 4, y + h - 1], [x + h, y + h + 3]], cs, "#0d1124", 1);
      poly([[x - h, y - h + 3], [x + h, y - h + 3], [x + h, y + h + 3], [x - h, y + h + 3]], cf, "#0d1124", 1);
      glyph(r.d.letter, x, y + 3, 13, c);         // lettera al centro della faccia davanti
    }
  },
  prismRay(o) {                                  // Prisma gigante · raggio verticale: prima una linea sottile di avviso, poi il raggio
    if (o.y0 === undefined) return;
    const col = TYPES[o.boss ? o.boss.def.type : "energy"].color, w = !o.boss || o.boss.def.giant ? 9 : 6;   // Prisma maggiore (1.23.0): nel colore del suo tipo, più sottile
    if (o.t < BOSS_L.rayWarn) { ctx.globalAlpha = 0.4 + 0.4 * Math.sin(o.t * 30); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(o.x, o.y0); ctx.lineTo(o.x, o.y1); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    else glow(o.x, o.y0, o.x, o.y1, col, w, clamp(1 - (o.t - BOSS_L.rayWarn) / 0.4, 0, 1));
  },
  regenCables(e) {                               // Artiglio maggiore (1.23.0) · cavi ondulanti verso i nemici rigenerati, nel colore del tipo
    const c = TYPES[e.def.type].color, t = typeof clock === "number" ? clock : 0;
    for (const o of e.rgTg) for (const [w, a] of [[3, 0.25], [1.4, 0.8]]) {
      const pts = cablePts(e, o, t); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.globalAlpha = a; ctx.lineCap = "round";
      ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  healGlow(e) {                                  // bagliore della rigenerazione (1 s)
    const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.def.r * 1.8); g.addColorStop(0, e.healC); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.5 * clamp(e.healT, 0, 1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, e.def.r * 1.8, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
  },
  deflectOrb(o) {                                // Riflesso maggiore (1.23.0) · sfera del danno deviato, a parabola, nel colore del tipo
    disc(o.x, o.y, 7, o.color, 0.3); disc(o.x, o.y, 4.5, o.color, 0.9); disc(o.x - 1.2, o.y - 1.2, 1.8, "#ffffff", 0.9);
  },
  immune(e) {                                    // speciale energy · scudo dell’immunità: anello esagonale che pulsa
    const r = e.def.r * 1.45, k = 0.6 + 0.3 * Math.sin(clock * 12), pts = [];
    for (let i = 0; i < 6; i++) pts.push([e.x + Math.cos(i * 1.0472) * r, e.y + Math.sin(i * 1.0472) * r]);
    poly(pts, "rgba(127,246,255,0.12)", "rgba(127,246,255," + k + ")", 2);
  },
  gift(g) {                                      // pacco regalo (1.21.0) · drone-corriere: carico, due eliche sopra, anello del timer
    const age = g.age !== undefined ? g.age : clock, x = g.x, y = g.y + Math.sin(age * 3) * 2, r = GIFT.r, b = r * 0.62;
    const kind = g.kind || (g.def && g.def.kind) || "frags", col = GIFT_COLORS[kind];
    ctx.strokeStyle = "#8a94ad"; ctx.lineWidth = 2;
    for (const sg of [-1, 1]) {                  // bracci ed eliche (ellissi che si stringono: rotazione)
      const ax = x + sg * r * 0.95, ay = y - r * 0.95;
      ctx.beginPath(); ctx.moveTo(x + sg * b * 0.7, y - b); ctx.lineTo(ax, ay); ctx.stroke();
      const sp = Math.abs(Math.sin(age * 38 + sg)) * 0.85 + 0.15;
      ctx.globalAlpha = 0.55; ctx.fillStyle = "#cfe0ff"; ctx.beginPath(); ctx.ellipse(ax, ay, r * 0.62 * sp, 2.2, 0, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 1; disc(ax, ay, 2, "#e8eefc");
    }
    GIFT_CARGO[kind](x, y, b, g.flash > 0 ? "#ffffff" : col, age);
    if (g.t !== undefined && g.phase !== "out") {   // anello del timer che si svuota: verde → giallo → rosso
      const k = clamp(g.t / GIFT.time, 0, 1), c = k > 0.5 ? "#3fe0a0" : k > 0.25 ? "#ffd166" : "#ff5a5a";
      ctx.globalAlpha = 0.25; ctx.strokeStyle = "#e8eefc"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r + 6, 0, 6.2832); ctx.stroke();
      ctx.globalAlpha = k < 0.25 ? 0.6 + 0.4 * Math.sin(age * 14) : 1; ctx.strokeStyle = c;
      ctx.beginPath(); ctx.arc(x, y, r + 6, -Math.PI / 2, -Math.PI / 2 + k * 6.2832); ctx.stroke(); ctx.globalAlpha = 1;
    }
    if (g.maxHp && g.hp < g.maxHp) {             // vita, sotto
      ctx.fillStyle = "rgba(7,11,22,0.8)"; ctx.fillRect(x - r, y + r + 10, 2 * r, 3);
      ctx.fillStyle = col; ctx.fillRect(x - r, y + r + 10, 2 * r * clamp(g.hp / g.maxHp, 0, 1), 3);
    }
  },
  husk(h) {                                      // speciale physical · guscio vuoto e invincibile, ribaltato (zampe in alto), che svanisce alla fine
    const a = Math.min(1, h.t / 0.6), x = h.x, y = h.y, r = h.r;
    ctx.globalAlpha = a;
    poly(FOE_LAYERS.crab[0].p.map(([u, v]) => [x + u * r, y - v * r]), "#6c7488", "#d5dce8", 1.6);
    ctx.strokeStyle = "#2a3048"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - r * 0.2, y + r * 0.8); ctx.lineTo(x, y + r * 0.2); ctx.lineTo(x - r * 0.25, y - r * 0.3); ctx.stroke();
    ctx.globalAlpha = a; crabLegs(x, y, r, "#9aa3b8", -1); ctx.globalAlpha = 1;
  },
  rangerFlame(o, r) {                            // ranger Alfa · fiammata: le fiamme della scia del Firewheel lungo il getto
    const n = Math.max(2, Math.round(o.len / 22)), ca = Math.cos(o.ang), sa = Math.sin(o.ang), q = clamp(o.t / 0.4, 0, 1), pts = [];
    for (let i = 1; i <= n; i++) pts.push({ x: r.x + ca * o.len * i / n, y: r.y + sa * o.len * i / n, t: q * (1 - 0.35 * i / n) });
    FX.fireTrail(pts, 1);
  },
  bubble(o) {                                    // ranger Gamma · bolla di energia, come una bolla di sapone: velo trasparente, riflesso e iridescenza
    const k = Math.min(1, o.age / 0.3, (RV.gammaLife - o.age) / 0.6), r = 9 + Math.sin(o.age * 3 + o.seed) * 0.8, x = o.x, y = o.y + Math.sin(o.age * 1.7 + o.seed) * 2;
    disc(x, y, r, TYPES.energy.color, 0.1 * k);
    ctx.globalAlpha = 0.75 * k; ctx.lineWidth = 1.2;
    for (const [c, a0] of [["#7ff6ff", 0], ["#ff9be6", 2.1], ["#ffe14d", 4.2]]) {
      ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(x, y, r, a0 + o.age, a0 + o.age + 2.1); ctx.stroke();
    }
    disc(x - r * 0.4, y - r * 0.45, r * 0.22, "#ffffff", 0.8 * k); ctx.globalAlpha = 1;
  },
  laserRays(rays) {                              // Laser · raggio principale e mini-raggi (con i rimbalzi sui bordi)
    for (const r of rays) for (const g of r.segs) glow(g.x1, g.y1, g.x2, g.y2, TYPES.energy.color, r.w * 0.45, 1);
  },
  laserSweep(o, w) {                             // Laser · spazzata
    for (const g of o.segs) glow(g.x1, g.y1, g.x2, g.y2, "#7ff6ff", w * 0.4, 0.9);
  },
  laserSpin(o, rays) {                           // combo Laser del guardiano · laser rotante
    for (const r of rays) for (const g of o.segs(r)) glow(g.x1, g.y1, g.x2, g.y2, TYPES.energy.color, r.w * 0.45, 1);
  },
  disrField(o, x0, y0, hh) {                     // Disruption Drone · due droni volano ai lati e tra loro si forma il campo
    const k = clamp(o.age / 0.4, 0, 1), a = clamp(o.t / 0.6, 0, 1);
    if (k >= 1) {
      const f = clamp((o.age - 0.4) / 0.2, 0, 1) * a;
      ctx.globalAlpha = 0.2 * f; ctx.fillStyle = TYPES.force.color; ctx.fillRect(0, o.y - hh, W, hh * 2);
      ctx.globalAlpha = 0.8 * f; ctx.strokeStyle = TYPES.force.color; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, o.y - hh); ctx.lineTo(W, o.y - hh); ctx.moveTo(0, o.y + hh); ctx.lineTo(W, o.y + hh); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (const tx of [14, W - 14]) {
      const px = x0 + (tx - x0) * k, py = y0 + (o.y - y0) * k;
      ctx.globalAlpha = k >= 1 ? a : 1;
      ctx.beginPath(); ctx.moveTo(px, py - 7); ctx.lineTo(px + 7, py); ctx.lineTo(px, py + 7); ctx.lineTo(px - 7, py); ctx.closePath();
      ctx.fillStyle = TYPES.force.color; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.stroke();
      ctx.globalAlpha = 1;
    }
  },
  disrBlast(o, y, hh) {                          // Disruption Drone · Esplosione finale: lampo su tutto il campo
    ctx.globalAlpha = 0.5 * clamp(o.t / 0.35, 0, 1); ctx.fillStyle = "#e6d4ff"; ctx.fillRect(0, y - hh, W, hh * 2); ctx.globalAlpha = 1;
  },
  aeroBomb(o) {                                  // Aeroblast · bomba
    disc(o.x, o.y, 4.6, "#c7d1e6"); ctx.fillStyle = "#26345c"; ctx.fillRect(o.x - 4.6, o.y - 1, 9.2, 2); disc(o.x, o.y - 5.4, 1.4, "#ffb347");
  },
  aeroShard(o) {                                 // Aeroblast · scheggia della salva
    poly([[o.x, o.y - 3], [o.x + 2.4, o.y + 2], [o.x - 2.4, o.y + 2]], TYPES.physical.color);
  },
  aeroMine(o) {                                  // Aeroblast · mina con le punte
    ctx.strokeStyle = "#8a97b8"; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let i = 0; i < 4; i++) { const a = i * 0.7854; ctx.moveTo(o.x - Math.cos(a) * 12, o.y - Math.sin(a) * 12); ctx.lineTo(o.x + Math.cos(a) * 12, o.y + Math.sin(a) * 12); }
    ctx.lineWidth = 2.2; ctx.stroke(); disc(o.x, o.y, 8, "#26345c"); disc(o.x, o.y, 4.4, TYPES.physical.color, 0.6 + 0.4 * Math.sin(o.age * 6));   // doppia dalla 1.12.0
  },
  fieldOrb(o) {                                  // Thunderbolt · sfera del campo elettrico
    disc(o.x, o.y, 6, TYPES.electric.color, 0.9); ring(o.x, o.y, 0, "#fff", 0.001);
  },
  beamLinks(o, pos) {                            // Beam · raggio continuo e ramificazioni (dalla 1.60.0 dalla punta dell’ago girato e arretrato, aimTip)
    const tip = o.src && o.mz && o.src.__aim != null ? aimTip(o.src, 0) : null;
    for (let [a, b] of o.links) { if (tip && a === o.mz) a = tip; glow(a.x, a.y, b.x, b.y, TYPES.energy.color, 2.6, 1); }
  },
  wheelDrone(o, opt, trailT) {                   // Firewheel Drone, rework 1.54.0 [Claude]: ruota di fuoco compatta (cerchione rovente, sei raggi, mozzo acceso,
    // lingue di fuoco) e l’area mostrata da sfere di fuoco con la coda che le girano attorno (area appena velata)
    FX.fireTrail(o.trail, trailT);
    const x = o.x, y = o.y, R = opt.rad, w = opt.mini ? 7 : 11, rot = o.rot, t = typeof clock === "number" ? clock : 0;
    disc(x, y, R, TYPES.fire.color, 0.07);
    const nb = opt.mini ? 2 : 3; ctx.lineCap = "round";
    for (let k = 0; k < nb; k++) {
      const a0 = rot * 0.45 + k * 6.2832 / nb;
      for (const [len, lw, col, al] of [[0.5, 4, "#d8443a", 0.35], [0.32, 3, "#ff8a3d", 0.7], [0.14, 2, "#ffd166", 0.9]]) {
        ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, R, a0 - len, a0); ctx.stroke(); }
      ctx.globalAlpha = 1; disc(x + Math.cos(a0) * R, y + Math.sin(a0) * R, 2.6, "#fff0b0");
    }
    for (let i = 0; i < 8; i++) {                // lingue di fuoco verso fuori
      const an = rot + i * 0.7854, len = 3 + 3 * Math.abs(Math.sin(t * 17 + i * 2.1)), ca = Math.cos(an), sa = Math.sin(an);
      glow(x + ca * w, y + sa * w, x + ca * (w + len), y + sa * (w + len), i % 2 ? "#ff8a3d" : "#ffd166", 1.6, 0.8);
    }
    ctx.globalAlpha = 1; ctx.lineWidth = 2.6; ctx.strokeStyle = "#ff6a2a"; ctx.beginPath(); ctx.arc(x, y, w, 0, 6.2832); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = "#ffd166";
    for (let k = 0; k < 3; k++) { const an = rot * 1.3 + k * 2.0944; ctx.beginPath(); ctx.arc(x, y, w, an, an + 0.6); ctx.stroke(); }   // punti caldi che girano
    ctx.strokeStyle = "#b4c4e0"; ctx.lineWidth = 1.2;
    for (let k = 0; k < 6; k++) { const an = rot + k * 1.0472; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * 2, y + Math.sin(an) * 2); ctx.lineTo(x + Math.cos(an) * (w - 2), y + Math.sin(an) * (w - 2)); ctx.stroke(); }
    disc(x, y, opt.mini ? 2.4 : 3.4, "#ffb347"); disc(x, y, opt.mini ? 1.2 : 1.8, "#fff0b0");
  },
  fireTrail(pts, trailT) {                       // Firewheel Drone · scia di fuoco (anche delle combo Droni incendiari e Fulmini di fuoco)
    // rework 1.54.0 [Claude]: muro di fiamme continuo lungo il percorso (una lingua ogni 5 px di strada, altezza dall’età della scia e da un rumore
    // che scorre), con il bagliore sotto e le faville; tra due punti lontani più di 40 px la scia si interrompe
    const t = typeof clock === "number" ? clock : 0, tongues = [];
    const at = (x, y, q) => { const tg = 0.5 + 0.5 * Math.sin(x * 0.42 + y * 0.2 + t * 9 + Math.sin(x * 0.13 - t * 2.1) * 3);
      tongues.push([x, y + 5, (4 + 17 * q) * (0.3 + Math.pow(tg, 1.5)), 2.6 + 1.6 * q, q]); };
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = clamp(p.t / trailT, 0, 1), n2 = pts[i + 1];
      if (n2 && Math.hypot(n2.x - p.x, n2.y - p.y) <= 40) {
        const q2 = clamp(n2.t / trailT, 0, 1), d = Math.hypot(n2.x - p.x, n2.y - p.y), n = Math.max(1, Math.round(d / 5));
        ctx.globalAlpha = 0.35 * (q + q2) / 2; ctx.strokeStyle = "#ff7a3d"; ctx.lineWidth = 6 + 6 * q; ctx.beginPath(); ctx.moveTo(p.x, p.y + 4); ctx.lineTo(n2.x, n2.y + 4); ctx.stroke();
        for (let k = 0; k < n; k++) at(p.x + (n2.x - p.x) * k / n, p.y + (n2.y - p.y) * k / n, q + (q2 - q) * k / n);
      } else for (let k = -6; k <= 6; k += 4) at(p.x + k, p.y, q * (1 - Math.abs(k) / 9));
    }
    ctx.globalAlpha = 1;
    for (const [x, y, h, w, q] of tongues) flame(x, y, h, w, Math.min(1, q * 1.6));
    for (const p of pts) {                         // faville che salgono
      const q = clamp(p.t / trailT, 0, 1), s = Math.floor(p.x * 7 + p.y * 3);
      for (let k = 0; k < 2; k++) { const h = ((t * 22 + ((s * 37 + k * 53) % 40)) % 22); disc(p.x + ((s * 13 + k * 29) % 12) - 6, p.y - 10 - h, 1, h < 11 ? "#fff0b0" : "#ffb347", q * (1 - h / 22)); }
    }
    ctx.globalAlpha = 1;
  },
  hiveWave(o, x, y, ang, len, half) {            // Hive · onda d’urto a ventaglio (anche il ranger Omega, con la sua ampiezza)
    const k = 1 - clamp(o.t / 0.35, 0, 1); half = half || HIVE_HALF;
    for (let i = 0; i < 3; i++) {
      const r = len * clamp(k * 1.2 - i * 0.12, 0, 1); if (r <= 0) continue;
      ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = TYPES.force.color; ctx.lineWidth = 2.6 - i * 0.7;
      ctx.beginPath(); ctx.arc(x, y, r, ang - half, ang + half); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  hiveDrone(o) {                                 // Hive · drone esagonale (arancione quando è kamikaze)
    const r = 4.5 + o.lvl * 1.5, pts = [];
    for (let i = 0; i < 6; i++) pts.push([o.x + Math.cos(i * 1.0472 + 0.5236) * r, o.y + Math.sin(i * 1.0472 + 0.5236) * r]);
    poly(pts, o.kami > 0 ? "#ff7a3d" : TYPES.force.color, "#ffffff", 1); disc(o.x, o.y, r * 0.35, "#070b16");
  },
  hiveBeam(o, e) {                               // combo Droni a raggio (Hive + Beam) · raggio dal drone al bersaglio, nel colore del livello del drone
    const c = ["#b07cff", "#d9a4ff", "#ff9be6"][o.lvl - 1], k = clamp(o.ray.t / 0.3, 0, 1);
    glow(o.x, o.y, e.x, e.y, c, 1.6 + o.lvl * 0.6, k); disc(e.x, e.y, 4 + o.lvl, c, 0.5 * k);
  },
  hiveSparks(o) {                                // combo Droni statici (Hive + Teslacoil) · scintille elettriche attorno al drone
    const t = typeof clock === "number" ? clock : 0;
    ctx.strokeStyle = "#fff6b0"; ctx.lineWidth = 1.1; ctx.lineCap = "round";
    for (let j = 0; j < 4; j++) {
      const a = t * (j % 2 ? 7 : -6) + j * 1.57, r1 = 7 + o.lvl, r2 = r1 + 6 + 3 * Math.sin(t * 31 + j * 2);
      ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 23 + j));
      ctx.beginPath(); ctx.moveTo(o.x + Math.cos(a) * r1, o.y + Math.sin(a) * r1);
      ctx.lineTo(o.x + Math.cos(a + 0.35) * (r1 + r2) / 2, o.y + Math.sin(a + 0.35) * (r1 + r2) / 2); ctx.lineTo(o.x + Math.cos(a - 0.1) * r2, o.y + Math.sin(a - 0.1) * r2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  railShot(o, a) {                               // Railgun · proiettile a punta con una scia corta (non una linea)
    const ca = Math.cos(a), sa = Math.sin(a), x = o.x, y = o.y;
    ctx.globalAlpha = 0.35; ctx.strokeStyle = TYPES.physical.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - ca * 18, y - sa * 18); ctx.lineTo(x - ca * 6, y - sa * 6); ctx.stroke(); ctx.globalAlpha = 1;
    poly([[x + ca * 7, y + sa * 7], [x - ca * 5 - sa * 3, y - sa * 5 + ca * 3], [x - ca * 5 + sa * 3, y - sa * 5 - ca * 3]], "#f4f7ff", TYPES.physical.color, 1);
  },
  teslaBall(o) { ballLightning(o.x, o.y, 6, o.age); },   // Teslacoil · fulmine globulare in volo
  vortex(o, R) {                                 // Gravity Vortex Gun · buco nero con le spirali
    disc(o.x, o.y, R, "#1a0b3a", 0.35);
    ctx.strokeStyle = TYPES.force.color; ctx.lineWidth = 2; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(o.x, o.y, R * 0.6, o.spin, o.spin + 4.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(o.x, o.y, R * 0.3, -o.spin, -o.spin + 4.2); ctx.stroke(); ctx.globalAlpha = 1;
    disc(o.x, o.y, 6, "#000");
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
      ctx.globalAlpha = 1;
    }
  },
  guardBullet(o, charged, clone, fan, frag, tint, kind) {   // guardiano · tracciante corto (il colpo caricato è una sfera di plasma con la scia, chargedShot; tint = colore del tipo con le combo fuoco/force)
    const k = o.edges || o.domes ? 0.6 : 1;      // dopo un rimbalzo (bordi o cupola) il colpo è al 60%, per non affollare lo schermo (1.43.1, Marco)
    if (charged) return chargedShot(o, k * (clone ? 0.6 : 1));
    ctx.globalAlpha = (clone ? 0.6 : 1) * k;
    if (kind && kind !== "physical") { typedBullet(o, kind, tint, fan || frag ? 0.65 : 1); ctx.globalAlpha = 1; return; }   // conversione oltre il 50% (1.51.0)
    ctx.strokeStyle = charged ? "#fff6b0" : tint || TYPES.physical.color; ctx.lineWidth = charged ? 3.4 : fan || frag ? 1.4 : 2.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(o.x - o.vx * (charged ? 12 : 7), o.y - o.vy * (charged ? 12 : 7)); ctx.lineTo(o.x, o.y); ctx.stroke();
    ctx.globalAlpha = 1;
  },
  domeWave(o) {                                  // barriera · Repulsiva: onda d’urto su metà cupola (o.side −1 sinistra, 1 destra), si allarga e svanisce
    const k = 1 - o.t / 0.6, a0 = o.side < 0 ? Math.PI : Math.PI * 1.5;
    ctx.globalAlpha = clamp(o.t / 0.6, 0, 1); ctx.strokeStyle = "#b07cff"; ctx.lineWidth = 6 - 3 * k;
    ctx.beginPath(); ctx.ellipse(DOME.cx, DOME.cy, DOME.rx + 6 + 60 * k, DOME.ry + 6 + 60 * k, 0, a0, a0 + Math.PI / 2); ctx.stroke();
    ctx.globalAlpha = 1;
  },
  domeGas(h, t) {                                // barriera · Congelante: fascia di gas alta h sopra il bordo, svanisce nell’ultimo secondo
    ctx.globalAlpha = 0.22 * clamp(t, 0, 1);
    ctx.beginPath(); ctx.ellipse(DOME.cx, DOME.cy, DOME.rx + h, DOME.ry + h, 0, Math.PI, Math.PI * 2); ctx.ellipse(DOME.cx, DOME.cy, DOME.rx, DOME.ry, 0, Math.PI * 2, Math.PI, true);
    ctx.fillStyle = "#9fe8ff"; ctx.fill();
    ctx.globalAlpha = 0.5 * clamp(t, 0, 1);
    for (let i = 0; i < 18; i++) {               // fiocchi che salgono piano
      const a = Math.PI * (1.04 + 0.92 * ((i * 0.37) % 1)), r = (((i * 0.61) + clock * 0.15) % 1) * h;
      disc(DOME.cx + (DOME.rx + r) * Math.cos(a), DOME.cy + (DOME.ry + r) * Math.sin(a), 1.6, "#e8f8ff");
    }
    ctx.globalAlpha = 1;
  },
  domeAura(color) {                              // barriera · bordo di un’abilità attiva (Riflettente, Ustionante, Potenziante, Rigenerazione)
    ctx.beginPath(); ctx.ellipse(DOME.cx, DOME.cy, DOME.rx + 3, DOME.ry + 3, 0, Math.PI, Math.PI * 2);
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.globalAlpha = 0.45 + 0.25 * Math.sin(clock * 8); ctx.stroke(); ctx.globalAlpha = 1;
  },
  shieldCount(x, y, n) {                         // barriera · immunità accumulate: scudo con il numero
    poly([[x - 7, y - 8], [x + 7, y - 8], [x + 7, y], [x, y + 8], [x - 7, y]], "#e8eefc", "#7fe8ff", 1.2);
    txt(String(n), x, y - 1, 9, "#070b16", "center", "800");
  },
  casing(o) {                                    // guardiano · bossolo dorato che gira e rimbalza, sparisce sfumando (1.58.16 in HD-2D, classica dalla 1.60.0)
    const a = Math.min(1, o.t / 0.3), c = Math.cos(o.rot), s = Math.sin(o.rot);
    ctx.globalAlpha = a; ctx.strokeStyle = "#c8902e"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(o.x - c * 2.5, o.y - s * 2.5); ctx.lineTo(o.x + c * 2.5, o.y + s * 2.5); ctx.stroke();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(o.x - c * 2, o.y - s * 2 - 0.4); ctx.lineTo(o.x + c * 2, o.y + s * 2 - 0.4); ctx.stroke();
    ctx.lineCap = "butt"; ctx.globalAlpha = 1;
    if (o.t > 0.75) disc(o.x, o.y, 4, "#ffd27a", 0.3);
  },
  guardSpark(o) {                                // guardiano · scintilla dell’impatto: schegge che rimbalzano indietro, lampo piccolo a croce
    const q = 1 - o.t / 0.2, a = 1 - q, b = Math.atan2(-o.vy, -o.vx);
    ctx.lineCap = "round";
    for (let k = 0; k < 7; k++) { const an = b + (Math.sin(k * 12.9898 + Math.round(o.x) * 78.233) * 0.5) * 2.4, d = 3 + q * (10 + k * 2);
      ctx.globalAlpha = a; ctx.strokeStyle = k % 2 ? o.c : "#ffffff"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(o.x + Math.cos(an) * (d - 3), o.y + Math.sin(an) * (d - 3)); ctx.lineTo(o.x + Math.cos(an) * d, o.y + Math.sin(an) * d); ctx.stroke(); }
    ctx.lineCap = "butt"; ctx.globalAlpha = 1;
    disc(o.x, o.y, 8, o.c, 0.35 * a);
    if (q < 0.5) { ctx.globalAlpha = 1 - q; ctx.fillStyle = "#ffffff"; ctx.fillRect(o.x - 3, o.y - 0.7, 6, 1.4); ctx.fillRect(o.x - 0.7, o.y - 3, 1.4, 6); ctx.globalAlpha = 1; }
  },
};

// grafica HD-2D (1.13.0): app/draw-hd2d.js definisce FORTRESS_DRAW_HD, che si innesta qui (valutata in questo ambito, sostituisce funzioni
// e aggiunge voci a TURRET_ART e FX) se la grafica scelta nel menu è "hd2d". Le impostazioni del gioco qui non esistono ancora:
// si leggono dal localStorage (stessa chiave di SETTINGS_KEY); window.FORTRESS_GFX la impone (catalogo alternativo, test)
const GFX = (() => {
  try { return window.FORTRESS_GFX || (JSON.parse(localStorage.getItem("fortress-proto-v1") || "null") || {}).graphics || "classic"; } catch (e) { return "classic"; }
})();
const GFX_ON = GFX === "hd2d" && typeof FORTRESS_DRAW_HD === "function" ? "hd2d" : "classic";
let GFX_INFO = null;                             // la grafica HD-2D ci mette le sue informazioni per i test (dimensione della cache degli sprite)
if (GFX_ON === "hd2d") eval("(" + FORTRESS_DRAW_HD + ")")();

// quello che serve fuori: il gioco usa draw, FX, thunderDraw e teslaDraw; il catalogo anche il resto
return { draw, FX, thunderDraw, teslaDraw, TURRET_ART, BODY, BODY2, DARK, STATUS_ICONS, statusIcon, drawStatus, drawEnemy, enemyIcon,
  drawTurret, hatch, drawPlayer, guardianShape, drawCrosshair, levelEnemies, unlockScreen, drawFloater, ICON_SHAPE, drawDomeFill, drawDomeEdge, drawGround, drawFortress, drawHud, drawAlert, ballLightning,
  menuScreen, optionsScreen, upgradeScreen, rewardScreen, pauseScreen, wonScreen, lostScreen, ENEMY_NAME, txt, segs, rr, disc, glow, poly, button,
  PIECE_ART, pieceIcon, modIcon, rarColor, cardMark, cardBadge, typeSymbol, comboSpark, drawSky, GFX_ON, GFX_INFO };
}
