# Planet Defense — documento di design

Fonte di verità per tutte le decisioni sul gioco. Va aggiornato **ogni volta** che una decisione cambia,
sia in Claude Code (insieme al codice) sia nel progetto su claude.ai (che prepara le modifiche da riportare qui).

Le sezioni marcate *(generato)* si rigenerano dal codice con `node tests/tools/design-lists.js`:
se codice e documento divergono, prima si capisce quale dei due è giusto, poi si allinea l’altro.

Legenda: **[deciso]** scelto da Marco · **[Claude]** valore scelto da Claude, accettato · **[da rivedere]** valore di Claude ancora aperto ·
**[provvisorio]** contenuto inventato per non lasciare buchi, da sostituire.

---

## 1. Visione

- Clone personale, solo offline, di *Galaxy Defense: Fortress TD* (CyberJoy Games): solo le parti che piacciono, niente funzioni online,
  niente clan, niente attività obbligatorie. Tema: difesa della Terra dallo spazio. Grafica, nomi e testi sono originali. **[deciso]**
- Gioco a livelli di campagna: si superano livelli da 20 ondate, in modalità Standard o Epica. **[deciso]**
- Piattaforma: PWA installabile sul telefono, gioco in verticale, offline. **[deciso]**

## 2. La partita

- Schermo logico 360×640, sempre in verticale. In basso il suolo, sopra la **cupola** (semi-ellisse con raggio orizzontale 215 px, più larga dello schermo: esce di 35 px per lato e la sua partenza non si vede; alta 95 px al centro e circa 52 px ai bordi dello schermo) che protegge
  guardiano e torrette. In fondo la barra della vita della cupola. **[deciso]** (altezza ridotta su richiesta; allargata perché i nemici laterali non arrivino al suolo) · 215 px **[Claude]**
- **20 ondate** per livello. Dopo ogni ondata, tranne l’ultima, si sceglie **1 carta tra 3** pescate a caso: **19 scelte per partita**. **[deciso]**
- Si parte **senza torrette**: le torrette escono come carte e vanno nel **primo dei 4 slot fissi** liberi (al massimo 4 torrette). Dal livello 31, le torrette sbloccate con i Sigilli si possono equipaggiare prima dell’ondata 1 (§ 16). **[deciso]**
- I nemici scendono dall’alto; a contatto con la cupola si fermano e la colpiscono ogni 1,2 s. Cupola a 0 = partita persa. **[Claude]**
- **Guardiano** (prima chiamato “personaggio”): si muove sul suolo trascinando e spara da solo. Mentre si tiene premuto in un punto qualsiasi dello schermo (esclusi i pulsanti in alto, pausa e bersaglio) segue il dito in orizzontale; i colpi vanno sempre **dritti in alto** e colpiscono chi trovano nella **colonna** del guardiano (nemici e pacco regalo, § 17), senza bersaglio. **[deciso]** (Marco, 1.24.1: prima il mirino agganciava un nemico entro 45 px e i colpi lo inseguivano, così un nemico vicino al dito deviava i colpi dal pacco sopra il guardiano). Il **mirino** sta sulla colonna del cannone all’altezza del dito e diventa giallo quando nella colonna c’è un nemico visibile o il pacco **[Claude]**. Senza bersaglio, le combo legate al bersaglio (Mira amplificata) non crescono premendo **[Claude]**. Al rilascio torna la mira automatica. **[deciso]**
- **Mira**: nel menu non c’è più la scelta; senza premere è automatica, premendo si spara in colonna (punto sopra). Il mirino è tornato anche perché il cambio di modalità sia evidente. Le torrette sparano sempre da sole. **[deciso]**
- **Bersaglio** (torrette e guardiano): “più vicino” o “vita più alta”; il guardiano lo usa quando non si preme. **[deciso]**
- **Portata delle torrette** **[deciso]** (Marco, 1.14.2): si misura sempre dal **centro in basso**, dove parte il guardiano (x 180, y = suolo − 30), anche per le torrette
  laterali; prima era un cerchio intorno a ogni torretta. I colpi partono comunque dalla torretta e “più vicino” resta la distanza dalla torretta **[Claude]**.
- **Raggio d’azione al tocco** **[deciso]** (Marco): un tocco su una torretta mostra per 2 s il suo raggio come una curva rossa semitrasparente, come il profilo della barriera
  (alla base trasparente, in cima più visibile). Un solo raggio alla volta (un nuovo tocco sostituisce il precedente). Un tocco rapido (sotto 0,3 s, meno di 10 px di movimento)
  su una torretta non muove il guardiano; la pressione lunga resta come oggi. Vale durante l’ondata e in pausa, non durante la scelta delle carte.
  Portata oltre lo schermo (Sky Guard, Thunderbolt, Laser): niente curva, solo la sfumatura (velo rosso su tutto lo schermo). Gravity Vortex Gun: il raggio mostrato è quello reale
  di partenza, max(portata 260 px, percorso), che cresce con le pile di “Percorso più lungo”. **[deciso]** (Marco)
  Dettagli **[Claude]**: “oltre lo schermo” = raggio effettivo oltre 500 px (con i bonus di portata); sfumatura trasparente in basso e più visibile in alto;
  dissolvenza breve in entrata e in uscita; timer in tempo reale. Costruito nella 1.14.2: tocco valido entro 28 px dal riquadro della torretta; arco con alfa da 0 a 0,6
  (riempimento fino a 0,14), velo fino a 0,32; l’arco è centrato dove parte il guardiano, come la portata; in pausa il raggio si disegna sopra la schermata della pausa.
- **Frenesia** (chain del guardiano): la barra si carica nel tempo e parte da sola; va in pausa se non ci sono nemici a schermo e nessun dito premuto, cioè scorre anche mentre si preme. Una frenesia attiva a fine ondata continua in quella dopo. **[deciso]** (lettura della pressione **[Claude]**)
- **Pausa**: pulsante in alto (o Esc/P), si attiva da sola se si cambia app. Due schede: “Nemici del livello” e “Torri e potenziamenti”.
  “Abbandona” chiede un secondo tocco. **[deciso]**
- **Velocità della partita** (1.14.1) **[deciso]** (Marco): tasto semitrasparente prima del contatore “Nemici”, solo durante l’ondata: **1x → 1,5x → 2x → 1x** a ogni tocco.
  La scelta resta per le ondate e le partite seguenti (impostazioni, `fortress-proto-v1`, campo `speed`). Dettagli **[Claude]**: la logica avanza in passi da al massimo 0,05 s,
  come a 1x, quindi danni, collisioni, cooldown e bilanciamento non cambiano (cambia solo quanto tempo di gioco passa per fotogramma); anche le animazioni accelerano;
  a 1x il tasto è più trasparente, a 1,5x e 2x ha il bordo verde. A 2x il telefono fa il doppio dei calcoli: se scende di fotogrammi, controllare con il contatore fps (tocco sulla versione nel menu).
- **Partita in sospeso e Continua** **[deciso]** (Marco): a ogni inizio ondata (e all’inizio del livello) la partita si salva in una chiave separata del localStorage (`fortress-run-v1`);
  se il sistema scarta l’app in background, il menu mostra **Continua** sopra “Standard”, con livello, modalità e ondata. Il salvataggio contiene livello, modalità, ondata,
  carte prese (anche quelle dei mini-boss), vita della cupola, frenesia, contatori e flag “una volta per partita” (Backup, Modulo 14, Sigillo maggiore già preso dai boss).
  Continua rigioca le carte e riparte dall’inizio dell’ondata interrotta, in pausa: al massimo si perde un’ondata. Si cancella con vittoria, sconfitta e “Abbandona”,
  all’avvio di un’altra partita (avviso a due tocchi “sostituirla?”), con un salvataggio importato e con un `APP_VERSION` diverso. I premi già riscossi non si riscuotono due volte.
  Albero e equipaggiamento sono bloccati finché c’è una partita in sospeso (§ 15, § 16). Scelte di Claude **[Claude] [deciso]**: albero ed equipaggiamento si possono aprire
  in sola lettura, con il messaggio “Partita in sospeso: continua o abbandona per modificare”; i lucchetti restano usabili; le carte dopo l’ondata si estraggono di nuovo, senza salvare il seme.
  Dalla 1.41.0 le carte dei mini-boss della campagna arrivano a metà ondata, alla sconfitta: non si salvano lì, quindi “Continua” rigioca l’ondata con il mini-boss e le sue carte si estraggono di nuovo (nessuna carta doppia). **[deciso]** (Marco, 01/12/2026, su proposta di Claude)
  Costruita nella 1.14.0. Dettagli **[Claude]**: pulsante “Continua” (con “Livello N · modalità · ondata X/20”) al posto delle due righe di istruzioni; tasto C; il primo tocco
  su Standard/Epica (o Invio/E, o un livello dalla griglia) cambia il pulsante in “Sostituire la partita in sospeso?”, il secondo avvia la nuova partita, un tocco altrove annulla;
  salvati anche i tiri dei Moduli 29 e 30 (guardiano e torrette dal livello 2) e lo stato delle abilità della barriera; il Sigillo maggiore del boss finale vale una volta per partita
  e si scrive subito nel salvataggio, così rigiocando l’ondata non si riprende. Nel menu, accanto alla versione, il tipo di avvio della pagina (“nuova”, “ricaricata”, “indietro”,
  “scartata” se il browser segnala `document.wasDiscarded`) **[Claude]**, per confermare quando il sistema scarta l’app.
- **Nemici scoperti** (per tutta la campagna, salvati sul dispositivo): nella scheda Nemici solo quelli già incontrati, gli altri “sconosciuto”;
  al primo incontro compare l’avviso “Nuovo nemico” (3,5 s, uno alla volta, si ferma in pausa).
  Mini-boss e boss finale si scoprono **tipo per tipo**. Ogni mini-boss maggiore si scopre per abilità e tipo. **[deciso]**
- **Scelta delle carte**: una carta (o “Continua” della ricompensa) si sceglie rilasciando il dito sulla stessa carta su cui si è premuto; scorrere fuori annulla. Per circa 0,6 s dopo la comparsa della schermata i tocchi sono ignorati (i tasti 1/2/3 restano immediati). **[deciso]** (azione al rilascio e blocco) · 0,6 s **[Claude]**

## 3. Sistema di potenziamenti

- Categorie: **standard**, **chain**, **combo**, **level up**. **[deciso]**
- Ogni torre e il guardiano partono al **livello 1**: 3 potenziamenti (standard, chain o combo), poi serve un **level up** per salire.
  **Livello massimo 3 = 12 potenziamenti** (3 + level up, per 3 livelli). **[deciso]**
- Un level up di livello inferiore resta disponibile ai livelli successivi. **[deciso]**
- **Un level up per entità in ogni offerta**: nella stessa scelta di carte non compaiono due level up della stessa torretta (o del guardiano); level up di entità diverse possono uscire insieme. **[deciso]** (Marco) · estesa al guardiano **[Claude]**
- **Standard**: massimo 3 pile per voce (per torre, non per partita). **[deciso]**
- **Chain**: la voce di livello N richiede una voce di livello N−1 della stessa catena **e la torre al livello N**. **[deciso]**
- **Level up che ne richiede un altro**: un level up può richiedere un altro level up della stessa entità e compare solo se quello è già stato preso.
  Per ora vale solo per l’Hive: **Evoluzione II richiede Evoluzione I**. **[deciso]** (Marco, 06/12/2026) Nel codice: campo `richiede` del level up, controllato in `eligible`.
- Obiettivo di contenuto per ogni torre e per il guardiano: **2 chain**, una da **1 voce lv1, 2 lv2, 1 lv3** e una da **1 lv1, 1 lv2, 1 lv3**;
  **2 level up a lv1 e a lv2** (lv3 almeno 1). **[deciso]** (rivisto: prima entrambe le chain avevano 2 voci lv2)
- Comportamento base confermato: la **Sky Guard non brucia** senza potenziamenti (la bruciatura arriva dalla chain Bruciatura e dai level up);
  il **campo del Disruption Drone rallenta** di base. **[deciso]**
- **Combo**: una sola carta per coppia. È una carta da scegliere e costa una scelta. **[deciso]**
- **Combo del guardiano**: una per torretta (11), definite da Marco. Contano come **scelte del guardiano**. La carta esce solo se la torretta
  è in campo e la condizione è soddisfatta: **torretta al livello 2** oppure **chain della torretta scelta** (la voce lv1) **con il guardiano al livello 2**.
  “Colpo” = una salva del guardiano (un tiro di probabilità per salva, così “+1 proiettile” e Ventaglio non moltiplicano l’effetto);
  “proiettile” = ogni singolo proiettile. Elenco in § 8. **[deciso]** (valori **[da rivedere]**, § 10)
- **Combo tra due torrette** (33): coppie, effetti e condizioni **[deciso]** (Marco; coppie proposte da Claude e accettate). Ogni torretta è “principale” in 3 combo
  e compare 6 volte in tutto (3 da principale e 3 da secondaria); nessuna coppia dello stesso tipo, nessuna coppia invertita. Elenco e valori in § 10 (e in § 8, generato). Regole:
  - **Condizione**: la principale deve essere almeno al livello 2; la secondaria deve essere in campo e avere la voce lv1 della chain indicata. Le voci successive di quella
    chain valgono per la combo se la secondaria le ha prese. **[deciso]**
  - **Danno**: dove non specificato, quello della torretta secondaria. **[deciso]** (il tipo di danno segue la secondaria **[Claude] [da rivedere]**)
  - **Frequenza** delle armi continue (Laser, Beam, Firewheel, campo del Disruption Drone): un solo tiro di probabilità per bersaglio, per raggio, per passaggio del drone o per campo. **[deciso]**
  - **Tetti**: al massimo 5 a schermo per buchi neri, droni dell’Hive, mini-droni, wormhole e laser rotanti. **[deciso]** (ogni tetto vale per la sua combo, senza condividerlo con
    la torretta o con altre combo **[Claude] [da rivedere]**)
  - **Scelta**: la combo conta come scelta della torretta principale. **[deciso]** (Marco)
- **Combo e carte bloccate**: le combo del guardiano che richiedono la voce lv1 di una chain (Thunderbolt, Beam, Firewheel Drone, Teslacoil) possono uscire solo dopo che quella chain è stata sbloccata con i Sigilli (§ 16). Disruption Drone e Aeroblast usano una chain che resta libera. **[deciso]** La stessa regola vale per le combo tra due torrette: la carta esce solo se la chain della secondaria è sbloccata. 18 combo su 33 usano una chain bloccata, quindi fino al livello 30
  (pool libero) sono raggiungibili solo le altre 15. **[deciso]** (Marco)
- **Segno delle carte chain e level up** (1.12.5) **[deciso]** (Marco): sopra il pallino col numero (o la spunta della ricompensa), nel colore del tipo:
  chain = una catena verticale per livello della chain (due affiancate al lv2, tre al lv3); level up = una freccia ^ per livello, una sotto l’altra.
  Standard e nuova torretta senza segno; le combo hanno il segno del punto seguente. Disegno **[Claude]**.
- **Segno delle carte combo** **[deciso]** (Marco, 25/11/2026): sopra il pallino, come chain e level up, una **coppia di simboli dei tipi** delle due entità della combo, ognuno nel colore del proprio tipo.
  Simboli **[deciso]** (Marco) per energy e force: **energy = cristallo** (la sagoma del Prisma, senza anello e con pochi dettagli: esagono allungato a due facce, la sinistra nel colore del tipo e la destra più scura **[Claude]**; niente spigolo centrale né nucleo); **force = spirale** (un solo tratto, circa 1,6 giri).
  Se a scala reale serve semplificare ancora, si può togliere altro, purché il cristallo resti riconoscibile e diverso dagli altri quattro simboli **[Claude]**.
  Gli altri tre **[Claude] [da rivedere]**: **physical = roccia sfaccettata**, **fire = fiamma**, **electric = fulmine**. Ordine **[Claude]**: a sinistra il tipo della principale, a destra quello della secondaria
  (combo del guardiano: physical a sinistra, poi il tipo della torretta; con due tipi uguali, lo stesso simbolo due volte). Simboli pieni (chain e level up sono a tratto), così il segno non si confonde con le catene.
  Scartata la coppia di cerchi (ricorda un logo); la scintilla a quattro punte in due colori resta come ripiego **[Claude]** se a scala reale i simboli non si leggono.
  Fiamma e fulmine somigliano alle icone di stato bruciatura e paralisi: da giudicare a scala reale. I simboli dei tipi non si riusano altrove (Guida, pausa) finché Marco non lo chiede.
  Misure **[Claude]**: altezza circa 12-14 px, coppia larga circa 26 px, nella stessa posizione del segno della chain. Classica in `draw.js` (`cardMark`), HD-2D in `draw-hd2d.js` con griglia a pixel come `STATUS_GRID` (il cristallo in 7×7 a due tonalità).
  **Costruito (1.25.1)** · forme **[Claude] [da rivedere]**: la carta riceve da `describe` anche `type2` (tipo della torretta indicata da `needs`). Classica (`typeSymbol`, base sopra il pallino, centri a ±7 px, coppia larga 25 px e alta 12,5 px):
  roccia = poligono irregolare a sette lati con una faccia in ombra (in basso a destra) e una in luce (in alto a sinistra); fiamma = lingua a punta storta con una seconda punta a sinistra e un cuore chiaro;
  fulmine = zigzag pieno a tre tratti; cristallo = esagono allungato (9 × 13,5 px), faccia destra scurita del 42%; spirale = un tratto di 1,6 giri (raggio da 0,6 a 6 px) spesso 1,9 px con un contorno scuro sotto.
  Tutti hanno un contorno scuro di 1 px, per staccarsi dal fondo della carta. HD-2D: griglie 7×7 (`TYPE_GRID`: c colore del tipo, d più scuro, h più chiaro, y cuore della fiamma) con il contorno scuro
  automatico (`procSprite`), centri a ±8 px (coppia larga circa 29 px, alta 16 con il contorno) e una luce del tipo sotto ciascun simbolo; la spirale a pixel è squadrata.
  Ripiego pronto ma non usato: `comboSpark` (scintilla a quattro punte, metà sinistra nel colore della principale e metà destra in quello della secondaria). Catalogo grafico § 5: scena “Combo tra due torrette”,
  tutte le coppie al 1×, una coppia per tipo ingrandita, i cinque simboli e la scintilla. Verifica: `tests/segno-combo.js` (44 combo, due grafiche, 3 e 4 carte: dentro la carta, lontano dal pallino e dal testo, colori al loro posto).
- **Probabilità** delle carte (pesi): standard 1, chain 0,4, combo 0,4, level up 2, nuova torretta 3 (1,5 con già 2 torrette). **[deciso]** (numeri **[Claude]**)
- **Chain alternativa dimezzata** **[deciso]** (Marco): per il guardiano e per ogni torretta, finché ha preso la voce lv1 di una sola delle sue due chain, la voce lv1 dell’altra chain pesa **0,2 invece di 0,4** (es.: scelta Frammentazione per la Sky Guard, Missili incendiari pesa 0,2). Letture **[deciso]** (Marco, tra le proposte di Claude): (1) il dimezzamento riguarda solo la lv1 dell’altra chain, perché le sue voci successive non sono raggiungibili senza di essa; (2) se si prende comunque anche l’altra chain, nessun ulteriore dimezzamento e le sue voci successive tornano a 0,4; (3) la Carta iniziale (§ 16) conta come chain scelta; (4) le combo che richiedono la lv1 della chain meno probabile escono di conseguenza più di rado (§ 11, combo, aperto). Il peso vale in ogni estrazione che usa `rollOptions` (carte dopo l’ondata, ricompensa dei mini-boss, rinnovo) **[Claude]**. Da misurare con i bot (§ 11).
- Le carte “+1 proiettile/sfera/drone/rimbalzo” tolgono il 15% (o il 20%) di danno per pila. **[deciso]**

## 4. Campagna e progressione

- La campagna arriva al **livello 400** **[deciso]** (Marco, 26/11/2026) (prima “almeno 200”; `CAMPAIGN.maxLevel` = 400 dalla 1.26.0, vedi “Campagna a 400 livelli” in fondo al § 16); si selezionano i livelli fino a “completati + 1”. Il livello di difficoltà D è il numero del livello in Standard. **Epica**: numerazione e avanzamento propri, indipendenti da Standard. Si apre dopo il 50 di Standard;
  il **livello 1 di Epica ha difficoltà 31** (D = livello di Epica + 30) e si selezionano i livelli di Epica fino a “Epica completati + 1”. **[deciso]** (Marco)
  Salvataggio: nuovo campo `clearedEpic`, `SAVE_VERSION` +1; in migrazione, i livelli di Epica già fatti si ricavano dalle chiavi `e…` dei premi riscossi. **[Claude]**
  Menu (1.14.2) **[Claude]**: il selettore (−/+, frecce, griglia) vale per la **modalità attiva**, che si cambia con la striscia “Standard ⇄ Epica” in fondo al riquadro del livello
  (dal 50), con la scheda della griglia o giocando; i pulsanti “Standard · livello N” ed “Epica · livello M (diff. D)” avviano ciascuno il proprio livello; dopo una vittoria in Epica c’è “Livello M+1”.
- **Tetto di livello** di torri e guardiano, in base ai livelli completati: lv1 fino al 10, **lv2 dopo il 10**, **lv3 dopo il 20**. **[deciso]**
- Sblocchi a fine livello: 10 → lv2, 20 → lv3, **30 → equipaggiamento** (testa, armatura, guanti, stivali, arma, nucleo),
  **31 → cominciano a cadere i Sigilli e si apre l’albero dei potenziamenti** (§ 16), **40 → abilità della barriera** (fino a 3; ramo abilità dell’albero, con la scheda Abilità bloccata da un overlay fino a quel livello),
  **50 → Epica**, **60 → Ranger e Protezione planetaria** (§ 17) **[deciso]**. **Pacco regalo** da **Standard 61 ed Epica 31** (§ 17) **[deciso]**. Equipaggiamento (1.10.0, § 15), albero e abilità della barriera (fasi 1-3, § 16) sono costruiti. **[deciso]**
- **Avviso di sblocco**: al primo completamento in Standard dei livelli 10, 20, 30, 31, 40 e 50 compare, sopra la schermata di vittoria, un avviso con ciò che si è sbloccato;
  si chiude solo a mano (“Ho capito”, Invio o Esc) e finché è aperto i pulsanti della vittoria non rispondono. Al 30 l’avviso spiega che l’equipaggiamento cade a ogni vittoria. **[deciso]** · testi degli avvisi **[Claude]**
- **Mini-boss** (nave aliena) alle ondate 5, 10, 15: dal livello 11 in Standard, sempre in Epica. Sconfitto, dà **3 carte a caso applicate subito, appena muore** (schermata di riepilogo a gioco fermo, poi l’ondata riprende); non aspettano la fine dell’ondata, come nella Protezione planetaria (§ 17). **[deciso]** (Marco, 01/12/2026; prima si davano a fine ondata, dopo la scelta normale e la Carta extra) Tipo di danno variabile per ondata e livello. **[deciso]**
  Dalla difficoltà 70 (livello 70 in Standard, 40 in Epica) e nella Protezione planetaria dal livello 3 i mini-boss diventano via via **maggiori**, con un’abilità (§ 17, “Mini-boss maggiori”). **[deciso]** (Marco)
- **Boss finale** (nave madre) all’ondata 20 dei livelli multipli di 10, con barra della vita grande in alto; il livello finisce quando muore. **[deciso]**
- Boss e mini-boss: **sempre immuni** a paralisi, attrazione e teletrasporto; **resistenza variabile** a knockback e stati
  (riduce l’intensità, non la durata). **[deciso]** (valori **[da rivedere]**, § 10)
- Fino a difficoltà 10 solo nemici “piccoli” (niente asteroidi). **[deciso]**
- Budget di scelte: 19 per partita, **28 dal livello 11** con i 3 mini-boss. Servono 19 scelte per riempire tutto al tetto lv1, 39 al tetto lv2,
  64 al tetto lv3 (4 torrette + guardiano). Massimizzarne 2 richiede almeno 26 scelte, 3 almeno 39. **[deciso]**
  Dalla 1.22.0 la **Carta extra** della barriera aggiunge da 1 a 5 scelte per livello, e la **Carta iniziale** una carta a inizio partita per il guardiano e per ogni torretta (§ 16). **[deciso]**
  **Nessun limite di torri al livello 3** (1.10.1, Marco): tolta la regola “al massimo 2 tra torri e guardiano al massimo” (era già spenta nel codice) e le scelte saltate
  per le torrette equipaggiate: le carte si scelgono dopo ogni ondata anche con torrette equipaggiate, che quindi si aggiungono al budget. **[deciso]**
- Progressione salvata sul dispositivo: livelli completati, nemici scoperti, Sigilli (saldo, livelli dei nodi, premi già riscossi per livello e modalità); impostazioni (bersaglio) a parte. Il formato cambia: alzare `SAVE_VERSION` e gestire la migrazione (§ 7). **[deciso]**

## 5. Difficoltà e calibrazione

- Formule (in `app/index.html`, sezione CAMPAGNA):
  - vita dei nemici: `levelHp(D)` = 0,42 + 0,08·(D−1) fino a D=10, poi +0,02 per livello (valori in `LV`);
  - difficoltà effettiva `effD`: piena fino a 20, al **30%** tra 20 e 30 (la potenza del giocatore è ferma fino al boss del 30),
    dal 31 sale di **1,2 per livello con uno scalino di 3** (`EFF_SLOPE_31`, `EFF_JUMP_31`, dalla 1.12.1; al 200 effD = 230); **oltre la difficoltà 200 sale di 0,8** (`EFF_SLOPE_200`, 1.25.5, **[deciso]** (Marco, 26/11/2026): al 300 effD 310, al 400 390; vale già per l’Epica dal 171, D 201-230; 1.11.0: 0,8 e 2, effD 161; prima 0,2 senza scalino, effD 57). Prima era piena dal 31: con l’albero dei Sigilli che dà 1-2 Sigilli per livello
    i bot vincevano il 3% al 40. Tarata con `tests/tools/curva.js` (vedi sotto) **[Claude]**;
  - danno, velocità e numero dei nemici salgono piano con `effD`; dentro il livello ogni ondata aggiunge +9% di vita;
  - mini-boss: vita 480, danno 9; boss finale: vita base 400 al 10, 2250 al 20, 1450 al 30; dal 40 1450 × (1 + 1,5 · n^0,35) con n = decine dopo il 40 (1450 al 40, 3625 al 50, 5522 al 100, 7190 al 200; coefficiente 1,1 nella 1.7.0, 1,5 dalla 1.8.0 con le abilità), per un fattore del singolo muro (`FINAL_BOSS_K`, dalla 1.12.1: 40 ×1,2, 60 ×0,6, 80 ×1,3, 90 ×0,6, 100 ×0,65 (dalla 1.14.2; era ×0,75), 120 ×1,15, 130 ×1,15, 170 ×1,5, 190 ×0,75) **[Claude] [provvisorio]**, danno 8 (`FINAL_BOSS_HP`, `finalBossHp`);
    al livello 10 anche i nemici normali hanno il 93% della vita (`WALL_ENEMY_HP`; **120%** dalla 1.43.0, § 5 “Torrette essenziali”); al 50, dalla 1.14.0, l’85% e il boss finale ×0,6 (`FINAL_BOSS_K`, § 16) **[deciso]** (Marco). Tarati sul pool libero (vedi sotto). **[Claude]** (obiettivo del 30% **[deciso]**)
- Metodo: bot che giocano partite intere (`tests/tools/calib2.js`, `l30.js`), con scelte casuali o con una strategia semplice.
  Con meno di 60 partite per livello il rumore è di circa ±7 punti: usare campioni grandi prima di cambiare i numeri.
- Esito attuale (vittorie dei bot): livelli 1-5 100% · 8 circa 40-60% · **10 circa 25-30% (muro)** · 11-15 circa 60-80% (sollievo dopo lo sblocco) ·
  **20 circa 32-37%** · 25 circa 40-50% · **30 circa 23-25%**. Muri ai multipli di 10, respiro in mezzo. **[deciso]**
- Dopo la revisione torri 1 (stessi bot, 120 partite per livello; 800 al 10 e al 30): 1 100% · 5 96% · 8 61% · **10 13,8%** (prima 14,0%) · 11 91% ·
  15 84% · **20 40%** · 25 61% · **30 17,9%** (prima 20,5%: lieve calo, al limite del rumore). Nessun numero della difficoltà cambiato.
  Nota: con questi bot il livello 10 misura circa 14%, sotto il 25-30% indicato sopra (misura più vecchia, campione più piccolo).
- Dopo la revisione torri 2 (stessi bot): 1 100% · 5 96% · 11 89% · 20 37% (120 partite) · **10 11,9%** e **30 21,4%** (800 partite).
  Confronto diretto con la versione precedente sugli stessi 400 semi: livello 8 dal 61,8% al 57,5%, 15 dall’80,5% al 79,8%, 25 dal 59,5% al 59,0%:
  differenze dentro il rumore. Nessun numero della difficoltà cambiato.
- Dopo le combo del guardiano, confronto diretto con la versione precedente sugli stessi 200 semi (100 per bot): livello 15 dal 76,5% al 77,5%,
  25 dal 55,0% al 58,5%, 30 dal 23,5% al 23,0%: dentro il rumore. I bot scelgono le carte a caso o con regole semplici, e le combo escono di rado
  (peso 0,4 e condizioni), quindi la misura dice poco sulla loro forza vera. Nessun numero della difficoltà cambiato.
- La difficoltà con il tiro verticale (tenendo premuto) **non è misurata**: i bot giocano solo con la mira automatica.
- Le carte bloccate dall’albero (§ 16) valgono dal livello 1: tutte le misure sopra sono state fatte con il pool completo. Vanno rifatte con il **pool libero** (muri al 10, 20 e 30) prima di cambiare i numeri della difficoltà. **[da misurare]**
- Prima misura con il pool libero (1.4.0; stessi bot e stessi semi, pool libero → pool completo; 120 partite per livello, 800 sui muri):
  1 100% → 100% · 5 95,0% → 95,8% · 8 49,2% → 51,7% · **10 9,9% → 11,9%** · 11 83,3% → 89,2% · 15 76,7% → 76,7% · **20 18,1% → 37,1%** ·
  25 50,8% → 55,8% · **30 4,9% → 22,3%**. Al 10 il calo è vicino al rumore; al **20 e al 30 la vittoria si dimezza o crolla**, mentre l’ondata media
  resta quasi uguale (20: 16,9 e 16,9; 30: 15,7 e 16,0): i bot arrivano all’ondata 20 (469 su 800 al 20, 404 al 30) ma non battono il boss finale
  (vincono 145 e 39). Il muro dei boss finali, a tetto lv2 e lv3, dipende dalle carte bloccate. Nessun numero della difficoltà cambiato: decisione aperta (§ 11).
- **Muri al 30%** **[deciso]** (Marco: con il pool libero erano troppo punitivi): i livelli 10, 20 e 30 si devono superare in circa il **30%** delle partite.
  Leve scelte da Claude: vita del boss finale (al 10 ×0,5, al 20 ×0,8, al 30 ×0,5 rispetto a prima) e, solo al 10, vita dei nemici normali ×0,93,
  perché lì si muore anche prima del boss (con il solo boss più debole il 10 restava sotto il 20%). Misura 1.4.1 (pool libero, 800 partite, stessi semi di sopra):
  **10 33,0%** · **20 28,0%** · **30 31,3%** (prima 9,9%, 18,1%, 4,9%); arrivano all’ondata 20: 446, 469, 404 su 800. Il livello 9 misura circa 36% (200 partite):
  il 10 resta un gradino, non un muro più alto. Gli altri livelli non cambiano. In Epica valgono gli stessi numeri per livello (non misurato).
- Dopo la cupola larga e i cristalli più lenti: da rimisurare con gli stessi bot e gli stessi semi i livelli 10, 20 e 30 (800 partite; riferimento 1.4.1: 33,0% · 28,0% · 31,3%), i livelli 8, 15 e 25 (stessi semi dei confronti precedenti) e i muri dal 40 al 200 con `tests/tools/curva.js` (200 partite per muro; riferimento 1.8.0: media 31,1%). L’obiettivo del 30% per i muri è **[deciso]**: se la misura se ne allontana, decide Marco prima di cambiare i numeri. Esiti (1.9.0, stessi bot e stessi semi, confronto diretto con la 1.8.0 → 1.9.0): **10 32,0% → 32,6%** · **20 28,9% → 29,9%** · **30 31,8% → 29,0%** (800 partite; semi 1-400 per bot);
  8 56,0% → 59,8% · 15 78,8% → 75,2% · 25 55,8% → 54,8% (400 partite; semi 1-200 per bot); muri dal 40 al 200 (200 partite per muro, semi 1-100) media **30,9% → 32,1%**,
  da 15,5% (140) a 49,0% (120); differenza più grande al 70 (33,5% → 41,0%). Tutte le differenze sono dentro o vicine al rumore (±5-7 punti con 200-400 partite):
  i muri restano intorno al 30%. Nessun numero della difficoltà cambiato. **[Claude]** (misura)
- Dopo il disegno nuovo del guardiano (1.9.3: i colpi partono dalla bocca del cannone, 26 px più in alto e 7 px a destra; anche il clone specchia le salve dalla 1.9.2), stessi semi: **10 35,8%** · **20 27,5%** · **30 32,9%** (800 partite; 1.9.0: 32,6% · 29,9% · 29,0%). Scarti di 2-4 punti, al limite del rumore; muri ancora intorno al 30%. Nessun numero della difficoltà cambiato.
- Con un level up lv1 bloccato in più per torretta (1.9.4), stessi semi: **10 35,8%** · **20 33,0%** · **30 34,9%** (800 partite). Nessun numero della difficoltà cambiato.

- **Misura 1.23.0** (mini-boss maggiori, § 17; misure leggere, stessi semi con e senza maggiori, sostituzione che li spegne in `miniDef`):
  campagna `EQUIP=1.5 node tests/tools/curva.js 70,85,100,150 30` (60 partite per livello, random + smart), nave aliena → maggiori: **70** 63,3% → 56,7% (1 maggiore) · **85** 66,7% → 61,7% (2) ·
  **100** 55,0% → 48,3% (3) · **150** 46,7% → 46,7% (3). Ogni abilità da sola alle tre ondate del 100 (60 partite, nave aliena 55,0%): Scissione 65,0% · Adattamento 50,0% · Invisibilità 51,7% ·
  Deviazione 53,3% · **Incremento 31,7%** (il più duro: rigenera i nemici con il danno al secondo del guardiano, ondata media 14,2). Epica non misurata a parte: la rampa è per difficoltà
  e il test controlla che coincida. Protezione planetaria `node tests/tools/planet.js 1,3,5,7,10 10` (100 partite per livello, 5 tipi): livello 1 (nessun maggiore) 28% · **3** 45% → 44% ·
  **5** 36% → 33% · **7** 40% → 35% · **10** 52% → 43% (al 10 l’energy da 10 a 5 su 20). Le differenze fino al 100 sono vicine al rumore (±7-10 punti con questi campioni);
  il 100 passa da poco sopra a poco sotto il 50%, il 150 era già sotto.
- **Misura 1.23.1** (Incremento ritarato **solo nella campagna** **[deciso]** (Marco, 20/11/2026: nei continenti va bene vincere meno)): rigenerazione = danno al secondo del guardiano × `MAJ.regenCamp`.
  Incremento da solo alle tre ondate del 100 (60 partite, stessi semi): ×1 31,7% · ×0,5 35,0% · ×0,35 36,7% · ×0,3 45,0% · **×0,25 46,7%** · ×0,2 58,3% (nave aliena 55,0%, le altre abilità 50-65%):
  scelto **×0,25** **[Claude] [provvisorio]**. Rampa con i maggiori: **70** 55,0% · **85** 61,7% · **100** 50,0% (prima 48,3%) · **150** 45,0% (senza maggiori 46,7%: già sotto il 50%, nel rumore).

- **Misura 1.25.4** (esplosione dei Colpi esplosivi nel tipo con la quota maggiore ed extra fuoco/force non sugli invisibili, § 17; `EQUIP=1.5 RANGERS=… node tests/tools/curva.js`,
  200 partite per muro, stessi semi prima → dopo, chain Colpi esplosivi lv3 data al guardiano dall’inizio): **Prometeo al 10** 60 45,0% → 42,0% · 80 26,0% → 23,0% · 140 50,5% → 49,0%;
  **Mnemosine al 10** 60 36,5% → **27,0%** · 80 8,5% → 7,5% · 140 51,5% → 47,5%. Prometeo al 10 con le carte dei bot: 60 40,0% → 39,5% · 80 19,5% → 22,0%. Senza ranger: 60 e 140 identici,
  80 31,7% → 28,3% per la sola regola degli invisibili (60 partite). Fuori dal rumore solo Mnemosine al 60: nessun valore ritarato, decide Marco.

- **Misura 1.24.0** (chain alternativa dimezzata e rinnovo senza ripetute, § 3; stessi semi prima → dopo, sostituzioni che rimettono il sorteggio di prima):
  muri 10/20/30 (`node tests/tools/calib2.js 10,20,30`, 120 partite per livello, pool libero): **identici** (10 37,5% · 20 37,5% · 30 40,8%): con il pool libero una delle due chain di ogni entità
  è bloccata dall’albero, quindi la regola non scatta mai. Curva con albero ed equipaggiamento attesi (`EQUIP=1.5 node tests/tools/curva.js`, 60 partite per livello): **100** 50,0% → 53,3% ·
  **150** 45,0% → 48,3%; **50** 50,0% → 40,0% sui semi 1-30, rimisurato su 180 partite (semi 1-90): **52,2% → 50,0%**. Tutto dentro il rumore: nessun numero della difficoltà cambiato.
- **Misura 1.41.0** (carte dei mini-boss alla sconfitta nella campagna; frammenti sulle ondate ripulite, § 17; solo misure, nulla ritarato): campagna `EQUIP=1.5 node tests/tools/curva.js L 100`
  (200 partite per livello, random + smart, stessi semi prima → dopo; Epica con `MODO=epica`, L = difficoltà): **Standard** 20 34,0% → 36,5% · 50 49,5% → 55,5% · **70 50,5% → 44,0%** · **100 55,5% → 47,5%**;
  **Epica** (diff. 50, 70, 100 = Epica 20, 40, 70) 43,5% → 40,5% · 59,5% → 60,5% · 51,5% → 52,5%. Differenze di segno misto e quasi tutte entro il rumore (±7 punti con 200 partite):
  nessun effetto chiaro; però i muri 70 e 100 dello Standard scendono sotto il 50% (l’Epica alle stesse difficoltà non si muove). **Restano come sono** **[deciso]** (Marco, 01/12/2026): nessuna ritaratura.
  Protezione planetaria `node tests/tools/planet.js 1,5,10 30` (60 partite per tipo e livello; i bot non usano “Anticipa”, quindi le due regole si confrontano sulle stesse partite; frammenti medi per partita senza ×2):
  livello 1 6,40 → 5,96 (−6,9%) · 5 7,84 → 7,48 (−4,6%) · 10 10,33 → 10,07 (−2,5%); per tipo quasi tutto tra −1% e −10%, tranne il physical (1,6 → 0,9 al livello 1, −29% al 5, −12% al 10:
  i bot muoiono presto con ondate sovrapposte non ripulite). Soglie dei ranger (T = 200): tempi ×1,07 al livello 1, ×1,05 al 5, ×1,03 al 10 (es. sbloccare un ranger al livello 1: circa 62 → 67 partite). Effetto piccolo: F non cambia **[deciso]** (Marco, 01/12/2026).

- **Hive: calibrazione dopo la ricarica da fine droni** (1.42.0): con la ricarica da quando l’ultimo drone è sparito (§ 10, decisione del 06/12/2026) il ciclo dell’Hive si allunga.
  Intervallo tra due lanci con un nemico fermo a metà schermo: **7,0 s → 11,5 s** di base, **7,0 → 17,5 s** con Più colpi ×3 (con o senza Evoluzione I e II), 11,6 s con Droni kamikaze.
  Partite intere con l’Hive equipaggiata dall’inizio (bot random + smart, 120 partite per livello, semi 1-60 per bot, stessi semi prima → dopo, pool libero, senza albero né equipaggiamento;
  `node tests/tools/hive-cal.js <livello> 30 <1 e 31>`): vittorie **10 59,2% → 28,3%** · **20 60,0% → 35,0%** · **30 61,7% → 45,8%** · 40 3,3% → 1,7% (senza equipaggiamento il 40 è quasi impossibile comunque);
  ondata media 19,7 → 18,5 · 19,6 → 18,4 · 19,2 → 18,0 · 12,8 → 9,9; danno dell’Hive per partita circa −40/−45% (10: 6261 → 3778, 20: 9799 → 5624, 30: 10028 → 5760).
  L’Hive passa da torretta che alzava i muri al 60% a una che li lascia intorno al 30-45% (il riferimento senza Hive è il 30%, § 5 sopra).
  **Danno base 12 → 20** **[deciso]** (Marco, 10/12/2026, 1.42.1), scelto tra due prove con gli stessi semi: danno 16 → vittorie 48,3% · 51,7% · 50,0%, danno dell’Hive 5233 · 8075 · 7754;
  **danno 20 → 51,7% · 52,5% · 56,7%**, danno dell’Hive **6431 · 9641 · 9927** (10 · 20 · 30): il danno per partita torna quello della 1.41, le vittorie restano 3-8 punti sotto (il danno arriva a ondate).

- **Torrette essenziali (1.43.0, § 16)** **[Claude]** (misure del 10/12/2026; bot `tests/tools/soglie.js` e `curva.js` con albero ed equipaggiamento attesi, EQUIP=1,5,
  120 partite per livello, semi 1-60 per bot; “da solo” = guardiano senza torrette; percentuali di vittoria):
  - **Prima (1.42.1)**, albero atteso: 70 42 · 80 21 · 100 48 · 140 25 · 180 63%; senza torrette 95 · 82 · 96 · 83 · 88%. Il guardiano faceva il 75-81% del danno.
    Guardiano prima nell’albero: 63 · 47 · 33 · 15 · 75%; da solo 97 · 95 · 98 · 81 · 100%. Con le soglie (§ 16, messe da parte) 49 · 23 · 43 · 21 · 79%.
  - Prove senza i costi delle carte: torrette equipaggiate 1 / 2 / 4 → all’80 96 / 38 / 42%, al 100 96 / 63 / 35%, al 140 93 / 50 / 15%: le carte delle torrette
    diluiscono quelle del guardiano. Danno delle torrette ×3: 80 48%, 140 49%, sempre sotto il guardiano da solo (82 / 83%): si perde contro il boss finale.
  - **Danno base del guardiano** (con Moduli generici, Nucleo, pezzi e Moduli ×2, crescita +8%; da solo / con torrette):
    ×0,7 → 30 0/60 · 40 28/87 · 60 76/83 · 100 74/93 · 140 69/78 · 180 91/96 · **×0,5** → 30 0/32 · 40 1/71 · 60 28/56 · 100 50/68 · 140 45/73 · 180 72/95 ·
    **×0,5 e nodo del guardiano a 0,1** → 60 8/53 · 100 24/68 · 140 15/63 · 180 58/94 (le torrette fanno il 63-75% del danno) · ×0,5 e nodo a 0 → 60 3/49 · 100 11/64 · 140 4/63 · 180 35/91.
  - **Dopo il pacchetto (1.43.0)**, con torrette, prima della ritaratura: pool libero (`calib2.js`, 120 partite) 5 97,5 · **10 75,0** · 15 56,7 · **20 26,7** · 25 37,5 · **30 31,7%**;
    muri con l’albero atteso (`curva.js`, 120 partite) 40 75,0 · 50 76,7 · 60 55,0 · 70 52,5 · **80 25,0** · 90 85,0 · 100 77,5 · 120 80,8 · 140 61,7 · 160 87,5 · 180 95,8 · 200 83,3%.
  - **Ritaratura** **[Claude] [provvisorio]**: `WALL_ENEMY_HP[10]` 0,93 → **1,2** (360 partite, semi 1-180 per bot: 1,15 40,0 · **1,2 31,1** · 1,25 29,4 · 1,3 23,3 · 1,4 15,3%;
    vita del boss del 10 a 600 / 800: 72 / 69%, non basta) e `FINAL_BOSS_K[80]` 1,3 → **0,8** (1,0 42 · **0,8 59,2** · 0,6 72,5%; semi 61-120: 60,8%). Gli altri muri restano:
    dal 40 tutti sopra il 50%. Epica (diff. 50 · 80 · 100 · 150): 55,0 · 91,7 · 76,7 · 53,3%. L’Epica alla difficoltà 80 non cambia col `FINAL_BOSS_K[80]` (91,7% prima e dopo).
  - **Protezione planetaria** (`planet.js 1,5,10 12`, 120 partite per livello, 5 tipi; 1.42.1 → 1.43.0): livello 1 26,7 → **20,0%** · 5 30,0 → 31,7% · 10 50,8 → 53,3%.
    Solo il livello 1 scende (ondata media più bassa: le torrette crescono, ma con le ondate sovrapposte all’inizio pesa il guardiano più debole). Nessun valore ritarato **[deciso]** (Marco).
- **Ramo Tipi rivisto (1.44.0, § 16)** **[Claude]** (misura del 11/12/2026, prima della costruzione: il ramo nuovo simulato con sostituzioni nel sorgente, `tests/tools/tipi-rivisto.js`;
  `EQUIP=1.5 TIPI_W=1 node tests/tools/curva.js L 60 1 1.5`, 120 partite per livello, semi 1-60 per bot, stessi semi prima → dopo; percentuali di vittoria).
  Con i pesi di spesa di sempre i bot non comprano i nodi per tipo prima del 180 circa (i ✦ vanno ad altri nodi) e prima e dopo sarebbero uguali: con `TIPI_W=1` i nodi per tipo
  (e l’Addestramento, solo con un supporto equipaggiato) pesano come “Danno di tutte le torrette”, nelle due versioni. Al 40 e al 60 i bot non hanno ✦ per il ramo: numeri identici.
  - Campagna senza ranger: 40 73,3 → 73,3 · 60 50,8 → 50,8 · 80 53,3 → 54,2 · 100 53,3 → 48,3 · **140 35,8 → 25,8** · 180 75,0 → 80,0.
  - Con **Atlante + Epsilon** (supporto physical e conversione physical; livello 5 all’80, 10 al 140, 15 al 240): 80 60,0 → 61,7 · **140 53,3 → 32,5** · 240 88,3 → 96,7.
  - Protezione planetaria (`planet.js 1,5,10 12`, 5 tipi, 120 partite per livello): 1 30,8 → 30,8 · 5 30,0 → 26,7 · **10 47,5 → 33,3**.
    Livello 10 di ogni continente (media dei 5), bot con albero ed equipaggiamento attesi al 105 della campagna, senza ranger. Nessuna ritaratura **[deciso]** (Marco, 11/12/2026: “va bene così com’è”).
  - Lettura: i nodi per tipo davano +6% di danno contro **tutti** i nemici; ora contano solo contro i nemici del proprio tipo. Al 140 e al livello 10 planetario il ramo rende meno
    (oltre il rumore di circa ±9 punti); al 180 e al 240 rende di più, perché costa meno e i ◆ vanno ad altri nodi. Nessun valore ritarato **[deciso]** (Marco, 11/12/2026: “Sì, Fase 2”).
    La calibrazione di riferimento (pesi di sempre) non cambia fino al 180.
  - **Ritaratura del 140** (1.44.1) **[deciso]** (Marco, 11/12/2026: “Ritara il 140”; valori **[Claude]**): stessi bot e semi (`TIPI_W=1`, 120 partite).
    Senza ranger i bot perdevano intorno all’ondata 16, prima del boss, quindi servono sia la vita dei nemici delle ondate sia quella del boss.
    Prove (vita delle ondate `WALL_ENEMY_HP[140]` / boss `FINAL_BOSS_K[140]`; senza ranger · con Atlante + Epsilon al 10): 1 / 0,8 → 35,0 · 37,5 · 1 / 0,65 → 45,8 · 50,8 ·
    0,85 / 0,8 → 50,8 · 38,3 · 0,85 / 0,65 → 60,8 · 49,2 · **0,85 / 0,55 → 66,7 · 58,3%** (scelto). Con i pesi di sempre (bot che non comprano il ramo) il 140 passa al 95,0%:
    sopra il 70% va bene (§ 15).
- **Combo 9 e 30 ridotte (1.59.0)** **[deciso]** (Marco, 21/12/2026: troppo forti; percentuali **[Claude]**): esplosione di Raggi esplosivi e Fulmini esplosivi
  dal 50 / 65 / 80% al **35 / 45 / 55%** del danno della Railgun (`K_BOOM`). Misura (`node tests/tools/kboom-cal.js <laser|thunder> L 60 1 [prima]`, 120 partite per livello,
  semi 1-60 per bot; torretta e Railgun dall’inizio con la combo già presa, pool libero; danno = vita tolta; prima → dopo):
  - Laser + Railgun: vittorie 10 85,0 → 86,7 · 15 100 → 100 · 20 93,3 → 95,0 · 25 99,2 → 99,2 · 30 98,3 → 93,3%; vita tolta dalla combo per partita 1866 → 1898 · 2395 → 2458 ·
    3759 → 3752 · 2777 → 2861 · 3702 → 3533 (4,5-7,0% del danno totale, uguale prima e dopo); 120-150 esplosioni a partita.
  - Thunderbolt + Railgun: vittorie 10 91,7 → 92,5 · 15 100 → 100 · 20 97,5 → 97,5 · 25 100 → 99,2 · 30 100 → 100%; vita tolta 1822 → 1844 · 1624 → 1473 · 3040 → 3080 ·
    1930 → 1978 · 2495 → 2636 (4,0-5,7% del totale); 90-155 esplosioni a partita.
  - Lettura: con i bot la vita tolta dalle esplosioni non scende, perché quasi sempre finiscono nemici già colpiti (il danno in più andava perso); ogni esplosione fa il 30% in meno
    (16 → 11,2 con la Railgun base). La differenza si vedrà contro nemici più robusti o con la Railgun molto potenziata, che i bot non raggiungono. Altre leve, non applicate:
    raggio dell’esplosione (30 px), probabilità per colpito invece di “tutti”, un’esplosione per nemico a raggio o fulmine.
- **Crescita delle torrette sotto l’80 (misura 1.59.0, solo misurata)** **[deciso: nessun cambio]** (Marco, 21/12/2026) (§ 11; Marco, 21/12/2026: sotto l’80 in Standard e sotto il 30 in Epica il gioco
  sembra molto facile). `EQUIP=1.5 QUOTE=1 node tests/tools/curva.js L 60 1` (e `MODO=epica`), 120 partite per livello, semi 1-60 per bot; candidati con `CRESCITA=…`,
  vita per ondata con `VITA=…`; nessun valore cambiato. Percentuali di vittoria (ondata media nella base):
  - **Base** (`TURRET_GROW` 0,08), EQUIP 1,5 · 2: Standard 15 49,2 · 49,2 (ondata 12,6) · 25 30,0 · 30,0 (9,4) · 35 47,5 · 50,8 (12,2) · 45 71,7 · 65,0 (16,2) · 55 76,7 · 69,2 (16,9) ·
    65 65,0 · 79,2 (15,8) · 75 85,8 · 65,8 (18,5) · 79 77,5 · 76,7 (17,8); Epica diff. 35 55,0 · 63,3 (13,8) · 40 61,7 · 58,3 (14,2) · 50 58,3 · 62,5 (14,6) · 59 74,2 · 88,3 (16,6) ·
    80 93,3 · 80,0 (19,7); muri 10 32,5 · 20 33,3 · 30 33,3 · 40 68,3 · 60,8 · 50 81,7 · 74,2 · 60 53,3 · 82,5 · 70 58,3 · 45,8. Le torrette fanno il 57-75% del danno
    (vita tolta), il guardiano il 25-40%, il resto 1-2%.
  - Medie (EQUIP 1,5 · 2): Standard 15-79 62,9 · 60,7% (nella finestra 50-70%: 1 · 4 livelli su 8; sopra il 70%: 4 · 2); Epica 35-59 62,3 · 68,1%; muri 10-30 33,0;
    muri 40-70 65,4 · 65,8%.
  - **(b) rampa** 0,04 → 0,08 con la difficoltà (`0.04 + 0.04 · min(1, (D − 1) / 79)`): Standard 59,7 · 59,5; Epica 55,9 · 61,5; **muri 10-30 18,1** (10 al 10,0%, 20 al 17,5%);
    muri 40-70 60,4 · 64,6.
  - **(c) 0,05 sotto l’80**: Standard 55,5 · 52,8; Epica 49,8 · 56,2; **muri 10-30 16,7** (10 al 9,2%, 30 al 15,8%); muri 40-70 52,1 · 56,5 (60 al 35,8% con EQUIP 1,5, 70 al 30,0% con EQUIP 2).
  - **(d) fasce, 0,06 tra le difficoltà 40 e 79** (0,08 altrove): Standard 58,5 · 58,4 (45 63,3 · 55 69,2 · 65 62,5 · 75 76,7 · 79 69,2 con EQUIP 1,5); Epica 51,5 · 64,8
    (50 al 38,3%); muri 10-30 invariati; muri 40-70 53,5 · 59,3 (60 al 40,0%, 70 al 39,2%).
  - **(d) fasce, 0,07 tra 40 e 79**: Standard 61,6 · 58,3 (45 69,2 · 55 68,3 · 65 66,7 · 75 82,5 · 79 79,2); Epica 57,7 · 66,0 (tutte e quattro nella finestra con EQUIP 1,5);
    muri 10-30 invariati; muri 40-70 59,2 · 65,0 (60 al 45,8% con EQUIP 1,5, 70 al 40,8% con EQUIP 2).
  - **Leva della vita** (+9% → +11% di vita per ondata sotto l’80, crescita invariata; solo EQUIP 1,5): Standard 57,1; Epica 46,5; muri 10-30 20,6; muri 40-70 49,4
    (60 al 35,8%, 70 al 31,7%).
  - Lettura: i bot sono già in media nella finestra 50-70% (63 · 61% in Standard, 62 · 68% in Epica) e sopra il 70% solo di poco e non sempre agli stessi livelli
    (45, 55, 75, 79 con EQUIP 1,5; 65 e 79 con EQUIP 2; Epica 59); 15, 25 e 35 sono già sotto il 50%. Il “molto facile” viene soprattutto dalla distanza tra Marco e i bot,
    non da una curva fuori bersaglio. Ogni candidato abbassa anche i muri: (b), (c) e la vita dimezzano i muri 10-30 (tarati al 30%); le fasce lasciano stare i muri sotto il 40
    ma portano il 60 o il 70 sotto il 50%. Il meno dannoso è la fascia 0,07; per non toccare i muri andrebbe applicata solo ai livelli che non sono multipli di 10 (non misurato).
    Limiti: bot `random` e `smart` (scelgono peggio di Marco), equipaggiamento modellato da `EQUIP`, rumore di circa ±9 punti con 120 partite.

## 6. Nemici, stati e interfaccia dei nemici

- Aspetto a tema spaziale; il colore indica il tipo di danno (serve per leggere resistenze e debolezze). **[deciso]**
- Stati: rallentamento −50% velocità · bruciatura (danno nel tempo) · vulnerabilità +25% danno subito (a volte solo fisico) ·
  indebolimento −35% danno inflitto · paralisi (fermo) · distruzione −10% danno inflitto per pila (3 pile, 5 con la chain; 5 s). **[Claude]**
- Indicatori sopra i nemici: freccia viola = rallentamento, fulmine giallo = paralisi, cerchio con meno = indebolimento,
  mirino rosso = vulnerabilità, fiamma arancione = bruciatura, linee ondulate (una per pila) = distruzione. **[deciso]**
- La tabella delle resistenze (× 0,5 al proprio tipo, ×1,5 a un altro) è un **segnaposto** di Claude: **da decidere** (§ 11).

- **Griglia dei livelli** (1.12.3) **[deciso]** (Marco: griglia, Standard/Epica, Sigilli presi; impaginazione **[Claude]**): toccando “Livello N” nel menu si apre una griglia
  di 50 livelli per pagina (1-50, 51-100, …; dalla 1.26.0 8 pagine, scelte con ‹ › e con le frecce della tastiera, al posto delle schede **[Claude]**), con Standard/Epica in alto; ogni livello mostra due rombi (Sigillo del primo completamento e premio della cupola al 100%; pieno = preso),
  i muri in giallo, i livelli non ancora giocabili spenti; il filtro “Solo i livelli con Sigilli da prendere” spegne gli altri. Un tocco sceglie, un secondo tocco (o “Gioca”) parte.
- **Guida** (1.12.3, menu → “Guida”) **[deciso]** (le pagine) · contenuti **[Claude]**: scheda “Stati dei nemici” (icone, effetti e valori, altri effetti senza icona, resistenza dei boss);
  scheda “Carte”: guardiano e 11 torrette, con statistiche di base e tutte le carte (categoria, blocco nell’albero, descrizione, effetto per pila delle standard con il nodo dell’albero).
  L’elenco scorre trascinando il dito. Descrizioni estese delle carte: per ora quelle brevi del gioco più i valori; testi più lunghi da scrivere con Marco.
- **Potenziamenti presi dalla scelta delle carte** (1.12.3) **[deciso]**: pulsante “Potenziamenti presi” sotto le carte e nella ricompensa del mini-boss (tasto B): la vista
  “Torri e potenziamenti” della pausa, poi “Torna alle carte”. Questi pulsanti e “Rinnova le carte” si attivano al rilascio, come le carte.

- **Grafica: Classica o HD-2D** (1.13.0) **[deciso]** (Marco): pulsante “Grafica: … ⇄” nel **menu principale** (non durante le ondate): la scelta si salva
  nelle impostazioni e la pagina si ricarica da sola, perché il disegno si sceglie al caricamento. Di base la classica. HD-2D: pixel art a 2 px logici fino alla 1.47; dalla 1.48 alla 1.53 tutto passato a 1 px (sotto) con luci
  additive, cielo stellato fino all’orizzonte, sprite generati dal codice; testi nello stesso carattere (leggibilità). Aspetto **[Claude]** (proposta approvata
  da Marco a fasi, catalogo `docs/catalogo-grafico-alternativo.html`). Fluidità sul telefono da provare: contatore dei fotogrammi al secondo sotto “Liv…”
  nell’HUD, acceso e spento toccando la versione in basso a destra nel menu. **[da provare]**
  Dalla 1.47.0 grafica e contatore fps si cambiano dal popup “Opzioni” (sotto); il tocco sulla versione accende e spegne ancora il contatore.

- **Vibrazione** **[deciso]** (Marco, 17/12/2026): leggera e
  opzionale, con `navigator.vibrate`. Eventi: colpo alla barriera,
  morte di boss e mini-boss, frenesia pronta. Le esplosioni non
  vibrano. Pattern diversi per evento.
  Dettagli **[deciso]**  (Marco, 17/12/2026): accesa di base, si spegne
  dal menu; impostazione in `fortress-proto-v1`, fuori
  dall’esportazione. Pattern in ms (vibra, pausa, …): barriera
  [15] · frenesia pronta [20,60,20] · mini-boss [40,50,40] ·
  boss [60,60,60,60,150]. La barriera vibra solo se perde vita,
  al massimo una volta ogni 500 ms. Priorità: boss, mini-boss,
  frenesia, barriera; un evento meno importante non interrompe
  la vibrazione in corso. Senza supporto, non fa nulla.
  **[da provare]**
  Costruita nella 1.47.0: `vibe(evento)` in index.html (impostazione `vibra`), chiamata in `domeHit` dopo che la barriera perde vita, alla sconfitta di mini-boss
  e boss finale (con l’Asteroide maggiore all’ultimo pezzo, come le carte) e quando la carica della frenesia arriva a 1. Tempi in tempo reale, non di gioco:
  a 1,5x e 2x vibra come a 1x. Letture di Claude **[Claude]**: a pari importanza la vibrazione nuova riparte (es. due mini-boss di fila); accendendo l’interruttore
  il telefono vibra una volta (pattern della frenesia) come prova; senza supporto (iPhone) la riga del popup è spenta con “Non supportata su questo dispositivo”.

- **Prova WebGL** **[deciso]** (Marco, 17/12/2026): due livelli,
  il Canvas disegna e uno strato WebGL aggiunge gli effetti.
  Se si vede un calo di prestazioni, resta la possibilità di
  portare tutto il disegno su WebGL.
  Dettagli **[deciso]**  (Marco, 17/12/2026): primo prototipo con il
  solo bloom in HD-2D, a risoluzione ridotta, disattivabile (attivo di default);
  senza WebGL resta il disegno attuale; nessuna regola di gioco
  cambia. Confronto sul telefono con il contatore dei fotogrammi,
  stessa scena affollata, bloom acceso e spento. Prima di
  decidere il passaggio completo, misurare quanto pesano
  disegno, copia del Canvas ed effetto. **[da provare]**
  Costruita nella 1.47.0 (`app/bloom.js`, impostazione `bloom`): secondo canvas `#fx` sopra il gioco, senza tocchi, fuso con “screen” (schiarisce soltanto).
  Il mondo della battaglia si copia **prima dell’HUD** in un canvas da 180 × 320 (metà della risoluzione logica); WebGL estrae le parti luminose
  (soglia 0,62 sul canale più forte, morbidezza 0,28), le sfoca a 90 × 160 con due giri di gaussiana orizzontale e verticale e le somma all’85%.
  Letture di Claude **[Claude]**: bloom acceso solo durante l’ondata (`state === "play"`): nei menu, in pausa, nelle carte e nel rullo del pacco lo strato si nasconde,
  perché la copia è presa prima dei veli scuri di quelle schermate; testi dell’HUD senza bagliore; soglia, risoluzioni e intensità sono valori miei, da rivedere sul telefono.
  Senza WebGL, o se il browser perde il contesto, lo strato si spegne e resta il disegno di prima; in grafica classica lo strato non si crea.
  **Misure** (fino alla 1.55): con il contatore fps acceso, sotto gli fps compariva “disegno X · copia Y · bloom Z ms” (medie ogni 500 ms); per misurare l’effetto si aspettava la GPU
  leggendo un pixel, solo con il contatore acceso.
  **Risultato sul telefono** (Marco, 17/12/2026): disegno 2,7 ms, copia 0,5 ms, bloom fino a 18 ms; con il bloom acceso da 60 a 44 fps.
- **Composizione WebGL (1.56.0)** **[deciso]** (Marco, 17/12/2026): il passaggio del mondo HD-2D a WebGL si fa come **composizione**, non come riscrittura del disegno.
  Motivo: il disegno nel Canvas costa poco (2,7 ms); il calo veniva dal bloom, in parte dall’attesa della GPU usata per misurarlo e dalla fusione dello strato fatta dal browser.
  Riscrivere tutto il disegno in WebGL (cerchi, linee, sfumature, testo, ritagli: le funzioni che WebGL non ha) avrebbe richiesto molte versioni, con il rischio di differenze nel disegno, per guadagnare al massimo quei 2,7 ms.
  Come funziona (`app/bloom.js`): il Canvas 2D disegna tutto come prima, mondo e HUD; il mondo si copia prima dell’HUD in piccolo per il bloom (come nella prova);
  poi l’immagine intera del Canvas va in una texture e WebGL compone immagine e bloom (“screen”, la stessa formula di prima) nel canvas `#fx`, a piena risoluzione.
  `#fx` si vede al posto del Canvas, che diventa trasparente e riceve ancora i tocchi; non c’è più la fusione CSS. Solo durante l’ondata col bloom acceso: altrimenti
  si vede il Canvas, senza alcun costo. Senza WebGL, in classica o col contesto perso resta il Canvas, come sempre. Nessuna regola cambia, nessun disegno cambia.
  **Misure** **[Claude]**: sotto gli fps “disegno X · copia Y · WebGL Z ms”, tempi della CPU senza attese della GPU (la lettura del pixel è tolta, falsava gli fps);
  il costo della GPU si legge dagli fps. **[da provare]** sul telefono: stessa scena affollata, bloom acceso e spento.
  Da qui gli effetti a shader si aggiungono uno alla volta sopra la composizione (primo candidato: la scia di fuoco, § 6 “Ritocchi della 1.54.0”).
- **Fuoco in shader (1.57.0)** **[deciso]** (Marco, 17/12/2026: “procedi con la scia di fuoco in shader”, la fiammata serve anche al ranger Alfa e alle combo;
  scelta la versione sfumata dopo aver visto una via di mezzo più a pixel). In HD-2D le fiamme le disegna WebGL (`FORTRESS_FIRE_CREATE` in `app/bloom.js`)
  in un canvas a parte grande quanto la griglia logica (360 × 640, un pixel del fuoco per pixel del gioco); `draw-hd2d.js` lo incolla nel mondo una volta per
  fotogramma (`fireFlush`), sopra le entità e sotto le luci e l’HUD. Indipendente dal bloom: si vede anche col bloom spento e in pausa.
  Come funziona **[Claude]**: chi disegna aggiunge **sorgenti di calore** (`F.add(x, y, raggio, calore 0–1, dx, dy)`, distanti circa metà del raggio);
  un passaggio le somma in una mappa del calore a metà risoluzione con la direzione media, il secondo ne ricava le fiamme: lingue di altezza diversa
  (rumore) che scorrono nella direzione della fiamma, bordi che ondeggiano, colori sfumati dalla brace rossa al cuore chiaro, faville; ai bordi le fiamme piegano
  verso l’alto. La luce morbida attorno resta quella di `light()`.
  Dove si usa: **scia del Firewheel** (e quindi le combo **Droni incendiari** e **Fulmini di fuoco**): una sorgente ogni 2 px di strada, raggio e calore dall’età
  della scia, fiamme verso l’alto; **fiammata del ranger Alfa**: getto di lanciafiamme verso il bersaglio, stretto e chiaro alla bocca, più largo, rosso e
  sfrangiato in punta (prima era la scia del Firewheel stesa lungo il getto); **Area infuocata della Sky Guard** (1.57.1, Marco 17/12/2026): una sorgente
  per ogni lingua del disegno a pixel (sul bordo dell’ovale, una ogni 4,5 px circa, e cinque più grandi al centro) che pulsa; brace a terra, braci e luce restano
  del Canvas **[Claude]** (un tappeto fitto di sorgenti dava una macchia senza lingue). Per altro fuoco (combo future) basta aggiungere sorgenti:
  sorgenti fitte a metà raggio con calore fino a 1, una sorgente da sola (una lingua) con calore 2–4.
  **Missile della Sky Guard** (1.57.2, Marco 17/12/2026: prova, poi “più corta e chiara”): fiamma del propulsore in shader, un getto all’indietro di 10 px
  (6 nei mini-missili) che parte giallo chiaro e diventa rosso in fretta; scia di fumo e luce restano del Canvas; senza WebGL il puntino chiaro di prima.
  Correzione dello shader (1.57.2) **[Claude]**: una lingua prende calore solo dal fuoco che va nella sua stessa direzione, così i getti (missile, Alfa)
  non mandano più lingue verso l’alto dove la direzione non si legge.
  **Firewheel, fiamma sulla forcella** (1.57.3, Marco 17/12/2026): la fiamma sempre accesa sopra la palla di fuoco della torretta è una lingua sola in shader
  (raggio 4,5, calore 3,4 che tremola); palla e luce restano del Canvas. **Solo nel campo di battaglia** **[Claude]**: il fuoco in shader vale mentre si disegna
  il mondo; le torrette disegnate altrove (icone nelle carte, menu) e ogni fuoco fuori dal mondo restano a pixel.
- **Distorsione dello spazio (1.58.0)** **[deciso]** (Marco, 17/12/2026: “passa alla distorsione dello spazio al passaggio del proiettile di Gravity Gun”,
  poi “più leggera, più pixel”; “rivediamo anche il campo di forza del Disruption Drone”). In HD-2D con WebGL la composizione (`FORTRESS_BLOOM_CREATE`)
  deforma l’immagine prima di mostrarla; chi disegna la chiede con `bloomWarp` / `bloomBand` (`app/index.html`). Si accende anche col bloom spento
  (un passaggio solo), solo nell’ondata; in pausa, in classica e senza WebGL niente distorsione. Come funziona **[Claude]**:
  - **Buco nero della Gravity Gun**: attorno al centro (raggio 1,5 × quello del buco nero) l’immagine ruota e viene risucchiata, con i tre colori un po’ sfasati
    come una lente; dietro, per 0,6 s, una scia più debole che si richiude (al massimo 12 distorsioni insieme, le più forti).
  - **Campo del Disruption Drone**: dentro la fascia l’immagine ondeggia di lato e si ingrandisce un poco verso il centro; i bordi tratteggiati restano fermi;
    il disegno di prima (righe, bordi, droni, luce) resta tutto.
  - **Esplosione finale del Disruption Drone** (1.58.1, Marco 17/12/2026): lo spazio nella fascia trema forte a onde e la fascia deformata si allarga
    fino a quasi il doppio dell’altezza del campo spegnendosi (0,35 s); lampo, schegge e luce restano del Canvas **[Claude]**.
  - **Buchi neri statici** (fine percorso con Colpi singolari, combo Drone collassante e Colpi singolari dell’Aeroblast): stesso disegno, quindi stessa
    distorsione, senza scia (Marco: “va bene così”).
  - **Varchi del wormhole** (1.58.2, Marco 17/12/2026: “effetto di risucchio - espulsione”): l’ingresso azzurro risucchia (lo spazio gira e si stringe verso
    il centro), l’uscita rosa espelle (si gonfia e gira al contrario); pulsano piano; il disegno dei varchi resta **[Claude]**.
- **Teletrasporto a pixel (1.58.3)** **[deciso]** (Marco, 17/12/2026: “effetto particellare del nemico, tipo disgregazione + ricomposizione”; resta nel blocco
  1.58 perché è un effetto Force). In HD-2D (anche senza WebGL: è disegno del Canvas) il nemico teletrasportato si disgrega nei pixel veri del suo disegno,
  a righe dall’alto; i pixel si sparpagliano un poco, volano all’arrivo (qualcuno viola o bianco durante il volo) e lo ricompongono; una luce viola passa
  dalla partenza all’arrivo; 0,4 s in tutto **[Claude]**. Vale per Teletrasporto, Salto al bordo, combo che teletrasportano e varchi del wormhole.
  Solo disegno: il nemico è all’arrivo da subito e si colpisce come prima, ma per 0,4 s non si vedono il suo disegno né la barra della vita.
  Nella grafica classica resta l’anello di prima.
- **Scarica distruttiva (1.58.4)** **[deciso]** (Marco, 18/12/2026: “passa anche la scarica distruttiva del Disruption Drone”). In HD-2D con WebGL,
  a ogni scarica (anche la seconda di Doppia scarica) lo spazio implode sul nemico per 0,1 s (gira e si stringe) e poi esplode in un’onda che si allarga
  fino a circa tre volte e si spegne (0,4 s in tutto) **[Claude]**. L’anello viola di prima resta in tutte e due le grafiche; senza WebGL solo l’anello.
  **Dalla 1.58.19 niente deformazione** (vedi “Esplosioni senza distorsione” più sotto): al suo posto un anello di luce che si allarga.
- **Campo del Disruption Drone e Campo laser (1.58.5)** **[deciso]** (Marco, 18/12/2026: “passa anche il Campo laser”, poi “togliere il bordo tratteggiato”,
  “i droni potrebbero aprirsi in altezza fino a coprire l’area del campo”, calore “più forte vicino al raggio”; l’apertura vale per tutti i campi: “è quello
  che volevo”). In HD-2D: **niente bordo tratteggiato**; arrivati ai lati i **droni si aprono in altezza** (0,2 s): la punta di sopra sale e quella di sotto
  scende fino ai margini del campo, in mezzo una colonna a pixel viola con il cuore bianco che scorre; a fine durata si richiudono **[Claude]**
  (anche senza WebGL; anche con Campo più alto). **Campo laser** con WebGL: l’aria tremola attorno al raggio, irregolare, fino a 2 pixel sulla linea e
  niente verso i margini **[Claude]**. Ondeggiamento del campo e calore si fermano a 22–30 px dai lati dello schermo, così le colonne dei droni restano dritte.
  Grafica classica invariata.
- **Campo amplificato (1.58.6)** **[deciso]** (Marco, 18/12/2026: “passa anche il Campo amplificato”). Prima non si distingueva dal campo normale.
  In HD-2D, quando il danno sale (combo con il Beam): impulsi color Energy con il cuore bianco partono dai droni e si incontrano al centro, più veloci e
  più numerosi man mano che sale; la fascia prende una tinta Energy e una luce al centro che cresce **[Claude]**. Con WebGL l’ondeggiamento del campo cresce
  con l’amplificazione, fino al doppio (gli impulsi diventano zig-zag). Grafica classica invariata.
- **Salva di schegge del Disruption Drone (1.58.7)** **[deciso]** (Marco, 18/12/2026: “passa anche la Salva di schegge”, poi “schegge senza lente”,
  “scia più lunga”, “le schegge dovrebbero essere dei proiettili… una versione più piccola di quello di aeroblast”; le bombette escono dal campo come oggi:
  “lasciale uscire”). In HD-2D, quando i droni sparano: lampo bianco, scintille viola e, con WebGL, un’onda che spinge lo spazio verso l’interno del campo
  (0,3 s) **[Claude]**; le schegge sono **bombette dell’Aeroblast in piccolo** (metallo, fascia viola, spia che sfavilla davanti) con una lunga scia viola
  a pixel. La regola non cambia: ogni bombetta insegue il nemico più vicino a un punto davanti al drone, anche fuori dal campo. La salva dell’Aeroblast da
  solo e la grafica classica non cambiano.
  **Schegge a ventaglio (1.61.1)** **[deciso]** (Marco, 23/12/2026: “sembra che non partano i colpi”): con lo stesso bersaglio le 5 schegge facevano lo stesso
  identico percorso e se ne vedeva una sola. Ora, quando hanno un bersaglio, partono a ventaglio (±0,6 rad) e curvano verso di lui, a 2 rad/s alla partenza
  e sempre più strette (+14 rad/s ogni secondo) **[Claude]**. Vale anche per la salva dell’Aeroblast da solo e in tutte e due le grafiche; bersagli, danno
  e numero delle schegge non cambiano (test della combo: tutte a segno). Anteprima: `docs/anteprime/salva-di-schegge-ventaglio.png`.
- **Blocco di effetti (1.58.8)** **[deciso]** (Marco, 18/12/2026: Doppia scarica, poi “altri effetti”: Campo attrattivo, “in sequenza” Onda dell’Hive,
  Collasso crescente e Colpi di forza, poi “tutti e 4” Esplosioni Aeroblast, colpo della Railgun, fulmini, esplosioni della Sky Guard, e le sfere della
  Firewheel; ogni effetto approvato con l’anteprima). Solo disegno, in HD-2D; le distorsioni solo con WebGL; grafica classica invariata. Scelte di Claude salvo dove indicato:
  - **Doppia scarica**: la seconda scarica è più forte della prima: vortice più largo, lampo bianco a croce, anello di pixel viola e bianchi che si allarga.
  - **Campo attrattivo**: pixel che corrono dai margini alla riga centrale, che si accende; con WebGL lo spazio del campo si stringe verso il centro.
  - **Onda dell’Hive** (anche il ranger Omega): il fronte dell’onda spinge lo spazio in avanti mentre si allarga.
  - **Collasso crescente**: col percorso compaiono un anello rosa esterno, più luce e più torsione dello spazio, fino al doppio.
  - **Colpi di forza** (Hive): urto ad arco verso l’alto sul colpito, con scintille; con WebGL lo spazio viene spinto via.
  - **Esplosioni** di Aeroblast (bombe, mine, Doppia esplosione più debole) e Sky Guard (missili; più deboli il colpo ripetuto e i mini-missili):
    onda d’urto che si allarga e spinge via lo spazio; l’anello resta.
  - **Area in fiamme** della Sky Guard: l’aria tremola di calore.
  - **Railgun**: il proiettile sposta l’aria davanti e lascia una scia che si richiude dietro.
  - **Fulmini** (tutti quelli disegnati come fulmine): l’aria trema lungo il ramo e l’impatto dà un colpo che spinge via lo spazio.
  - **Firewheel** (Marco): una sfera di fuoco in più sul bordo dell’area per ogni pila di Fiamme più ampie (3, 4, 5, 6); ruota e mini-droni invariati.
  - Le deformazioni sono al massimo 12 per fotogramma: nelle ondate affollate le ultime si saltano (da provare gli fps sul telefono).
- **Secondo blocco di effetti (1.58.9)** **[deciso]** (Marco, 18/12/2026: scelti dall’elenco di Claude “Barriera Repulsiva”, “Nemici in fiamme”, “Esplosioni rimaste”,
  “Calore sui raggi”, “Effetti minori”; ogni effetto approvato con l’anteprima). Solo disegno, in HD-2D; distorsioni e fiamme in shader solo con WebGL; grafica classica invariata.
  Scelte di Claude salvo dove indicato:
  - **Barriera Repulsiva**: il fronte dell’onda spinge via lo spazio lungo la cupola mentre si allarga.
  - **Nemici in fiamme**: finché un nemico brucia (qualunque fonte), lingue di fuoco salgono dalla metà alta del corpo: 2 sui piccoli, 3 sui grandi, in proporzione
    al raggio con la base dentro il corpo (Marco: che non escano dai nemici piccoli); sui giganti 5 (Marco: “anche sui giganti”, **[da provare]** in partita).
    Si spengono negli ultimi 0,4 s. Senza WebGL fiamme a pixel.
  - **Esplosioni rimaste**: onda d’urto anche su Combustione della Sky Guard, Railgun esplosiva, fulmini globulari, Base esplosiva, Buco nero ramificato, Raggi esplosivi,
    kamikaze dell’Hive, colpi esplosivi del guardiano e nemici kamikaze sulla cupola (la più forte).
  - **Calore sui raggi**: l’aria tremola di traverso lungo i raggi di Laser (principale, mini-raggi, spazzata, laser rotante) e Beam (anche Droni a raggio), più forte
    col Raggio amplificato; il Campo laser tiene il suo. Al massimo 8 raggi col calore per fotogramma, i più forti.
  - **Effetti minori**: lente sul colpo caricato del guardiano; lo sfondo nella bolla del ranger Gamma si ingrandisce e ondeggia; l’aria crepita attorno alla Sfera statica
    e alle sfere del Thunderbolt; miccia dell’Aeroblast e sfere della Firewheel come fiammelle in shader (ruota centrale invariata).
- **Terzo blocco di effetti (1.58.10)** **[deciso]** (Marco, 18/12/2026: dall’elenco di Claude “Meteorite in fiamme”, “Raggio del Prisma”, “Disco che assorbe”,
  poi “Nemici maggiori”, “Barriera”, “Torrette e guardiano”; ogni effetto approvato con l’anteprima). Solo disegno, in HD-2D; distorsioni e fiamme in shader
  solo con WebGL; grafica classica invariata. Scelte di Claude salvo dove indicato:
  - **Meteorite in fiamme** (boss physical): corona di fiamme in shader in due file sul bordo alto, che segue il contorno vero della roccia (Marco), più alta al centro;
    bordo arroventato (Marco): fascia di 20 px dal giallo al rosso cupo lungo il contorno alto (anche senza WebGL); calore sopra il meteorite. Provata e tolta una coda a file.
  - **Raggio del Prisma** (gigante e maggiore, anche da invisibile): calore lungo il fascio e un’onda d’urto dove tocca, una per raggio (più piccola per il maggiore).
  - **Disco che assorbe**: risucchio solo locale nel punto, senza torsione (Marco: la forma della navicella non cambia), con scintille elettriche a spirale.
  - **Nemici maggiori**: lente sulla sfera del Riflesso; increspatura sullo scudo dell’immunità a ogni colpo annullato (al massimo una ogni 0,12 s); calore lungo i cavi dell’Artiglio.
  - **Barriera**: l’aria gelata della Congelante trema lungo l’arco; le scintille delle abilità attive increspano il bordo; piccola onda d’urto dove un nemico colpisce
    la cupola (più forte per i boss; non se il colpo è annullato).
  - **Torrette e guardiano**: crepitio attorno al fulmine globulare del Teslacoil e ai Droni statici; increspatura quando una mina si arma; in frenesia l’aria tremola attorno al guardiano.
  - **A pixel del gioco**: lo spostamento si calcola al centro di ogni pixel del gioco e si arrotonda a pixel interi, così la deformazione va a scalini.
    **Un colore per pixel (1.61.0)** **[deciso]** (Marco, 21/12/2026: “è possibile mantenere l’effetto pixel anche nella deformazione?”, scelta B tra tre anteprime,
    `docs/anteprime/deformazione-a-pixel.png`): dove lo spazio si deforma ogni pixel del gioco prende un solo colore, letto al centro del pixel di partenza,
    invece di portarsi dietro il disegno a piena risoluzione del telefono (mezzi pixel, bordi lisci, scritte sfumate). Fuori dalla deformazione nulla cambia;
    vale per tutte le distorsioni (buchi neri, bolle, campi, calore dei raggi). Soglia della zona: influenza oltre 0,03 o spostamento non nullo **[Claude]**.
  - **L’HUD non si deforma**: in alto fino a 56–76 px, in basso da 572–584 px (etichette delle torrette, Cupola).
  **Ripiego**: in classica, senza WebGL o col contesto perso, le fiamme a pixel della 1.54.0 (scia), della 1.47.0 (fiammata) e di prima (Area infuocata); il catalogo grafico, fatto in Node
  senza WebGL, mostra il ripiego. Nessuna regola cambia. **[da provare]** sul telefono: fps con scie lunghe e due Alfa.
- **Quarto blocco di effetti (1.58.11)** **[deciso]** (Marco, 18/12/2026: dall’elenco di Claude “Scissione del meteorite”, poi “Morte di boss e mini-boss”,
  “Nave madre e alati”, “Scia dei kamikaze dell’Hive”; esclusa la morte dei nemici normali “per non andare incontro a riduzioni di prestazioni”). Ogni effetto
  approvato con l’anteprima. In HD-2D; scelte di Claude salvo dove indicato:
  - **Scissione del meteorite**: i pezzi sono le **metà vere** del meteorite, poi i **quarti** (Marco: “invece dei cloni … ne riproducessero le due metà, e così via”):
    prima un taglio verticale, poi uno orizzontale, frastagliati, con la faccia della spaccatura in roccia viva più scura e qualche brace; le fiamme restano sul tratto di bordo del pezzo.
    Il pezzo si disegna un po’ più grande del suo cerchio (2,3 raggi), così due metà ricompongono la roccia. I pezzi scivolano dal centro al loro posto in 0,3 s
    (Marco: “Pezzi che si allontanano”); crepa verticale di luce e 22 schegge di roccia scura col bordo acceso che saltano in alto e ricadono (Marco: “più visibili”).
    **Niente distorsioni** (Marco: “la spaccatura di una roccia è un’altra cosa”). Sull’Asteroide maggiore: crepa, schegge e scivolata, senza metà.
  - **Posizione dei pezzi del meteorite** **[deciso]** (Marco: “non allineati alla stessa altezza”, quarti “meno accalcati”), **regola**: a ogni scissione un pezzo sale e
    l’altro scende di 0,3 raggi del pezzo diviso (a caso quale); alla seconda scissione i pezzi si allontanano di 0,85 raggi invece di 0,5. Asteroide maggiore invariato.
  - **Morte di boss e mini-boss** (anche ogni pezzo del meteorite): per 0,35 s (0,5 su boss finali e giganti) il corpo resta, trema e si crepa di sette raggi di luce con
    piccoli scoppi; poi lampo, palla di fuoco a pixel che si sfilaccia, schegge del colore del tipo, lingue di fuoco in shader e onda d’urto. Sui giganti piatti
    (disco, navi) crepe e scoppio seguono la forma. Anello dorato e vibrazione restano; ricompense e carte invariate.
  - **Nave madre**: gli alati escono **da sotto le ali** (Marco: “anima soltanto l’uscita degli alati da sotto le ali”), dal punto del caccia agganciato che sparisce a
    quel rilascio, metà da un’ala e metà dall’altra, e scivolano al loro posto in 0,45 s. Provato e tolto un portellone sullo scafo (non combaciava con la nave).
  - **Droni kamikaze dell’Hive**: mentre si lanciano, lingua di fuoco in shader all’indietro e scia di 0,4 s dal bianco-giallo all’arancio, rosso e fumo, con braci.
  **Ripiego**: senza WebGL niente fiamme in shader (restano crepe, schegge, scia e braci); in classica nessun effetto nuovo, salvo la posizione dei pezzi del meteorite (regola).
- **Quinto blocco di effetti (1.58.12)** **[deciso]** (Marco, 18/12/2026: “procedi con l’elenco dei punti che avevamo deciso” → “Effetti rimasti”: gusci,
  bagliore della rigenerazione, colpi dell’Hive, eliche dei pacchi regalo, aura dei ranger). Ogni effetto approvato con l’anteprima. Solo disegno, in HD-2D;
  scelte di Claude salvo dove indicato:
  - **Gusci** (speciale physical): un riflesso metallico passa sul carapace ogni 1,4 s; nell’ultimo 0,6 s, mentre svanisce, 16 frammenti grigi cadono e sale un po’ di polvere.
  - **Bagliore della rigenerazione**: un anello di pixel si stringe sul nemico (da 1,7 a 1 raggio) e sei crocette “+” salgono sfalsate, ognuna con la sua luce.
  - **Colpi dell’Hive**: scia a cometa sulle ultime posizioni, lampo a croce sul drone alla partenza e, dove arriva il colpo, scintilla di 0,2 s (lampo bianco,
    da 4 a 8 scintille che rimbalzano indietro, anellino che si allarga), più grande col livello del drone.
  - **Eliche dei pacchi regalo**: disco sfocato a retino col bordo chiaro, due pale che girano in scorcio, sbuffi d’aria che scendono (non quando il pacco se ne va).
  - **Ranger**: attorno alla sfera (conversione) tre scintille con la scia su un’orbita inclinata, nascoste solo quando passano dietro la sfera; il cubo (supporto)
    **dondola** piano attorno al suo centro, circa ±8° (Marco: “al posto del quadrato … un effetto di dondolio”; provato e tolto un quadrato di luce che si allargava
    dal cubo), e la lettera pulsa. Ogni ranger col suo ritmo.
  **Ripiego**: in classica nessun effetto nuovo.
- **Nuovi effetti a gruppi (dalla 1.58.13)** **[deciso]** (Marco, 18/12/2026, dall’elenco di Claude): “procedi a gruppi”, un blocco per gruppo. A (stati sui nemici) tutti;
  B (nemici e boss) tutti, anche la morte dei nemici normali in versione leggera; C (cupola e partita) tutti; D: torretta che esce dal suolo (“mettere una botola visibile
  sul terreno, in assenza di torrette, che si apre a metà quando compaiono”), torretta che sale di livello, rinculo del Railgun “anche a Sky Guard e Aeroblast, con
  aggiunta di orientamento dei cannoni in base a dove sparano i colpi” (anche la parabola del Beam, la fionda della Firewheel, il generatore di buchi neri della
  Gravity Vortex Gun e la Teslacoil; l’Hive “si potrebbe aprire in tre sezioni, due laterali e una dietro, per far uscire i droni”), polvere e bossoli del guardiano,
  scintilla d’impatto dei suoi colpi; E (pacco regalo) tutti; F: cielo vivo, “ma sarebbe bello avere sfondi diversi per le modalità Epica e Planetaria”.
  - **Gruppo A, stati sui nemici (1.58.13)**: solo disegno, in HD-2D, oltre alle icone; scelte di Claude, approvate con l’anteprima. **Rallentamento**: cristalli di brina
    color lavanda (il viola dello stato) sul bordo del corpo che scintillano a turno, alito freddo che scende, luce leggera. **Paralisi**: 2-3 scintille gialle a zigzag
    sul corpo, nuove 10 volte al secondo, luce che sfarfalla. **Vulnerabilità** e **indebolimento**: contorno tratteggiato del colore dello stato (rosso, grigio-azzurro)
    che gira e pulsa, uno dentro l’altro se ci sono tutti e due. Anche sui giganti, in proporzione; niente durante il teletrasporto. In classica nessun effetto nuovo.
  - **Gruppo B, nemici e boss (1.58.14)**: solo disegno, in HD-2D; scelte di Claude, approvate con l’anteprima. **Boss giganti**: uscivano dall’iperspazio appena sotto l’HUD
    (stelle che si stirano verso il punto d’arrivo, lampo a croce con lente, strisce di velocità sopra lo scafo mentre entra); **tolto nella 1.61.1** **[deciso]** (Marco, 23/12/2026:
    “non si capisce, visto che scendono lentamente dall’alto”): i giganti entrano dall’alto senza effetto. **Altri boss e mini-boss**: si materializzavano affacciandosi sotto l’HUD (scintille del tipo che convergono a scie
    sul corpo e lampo; provato e tolto un anello, Marco: “togli i cerchi”); **tolto anche questo nella 1.61.1** **[deciso]** (Marco, 23/12/2026): nessun effetto d’ingresso. **Spettro invisibile**: lente che piega lo sfondo dove passa (con WebGL). **Saetta**: tre immagini fantasma e strisce durante lo scatto.
    **Kamikaze**: vicino alla cupola lampeggia di rosso, sempre più veloce. **Cristallo maggiore**: cambiando resistenza la vecchia pelle si spezza in schegge sparse
    del colore di prima. **Ammiraglia**: scia degli intercettori e scoppio dell’intercettazione. **Morte dei nemici normali, versione leggera**: lampo bianco e 6 pixel del tipo
    per 0,28 s (un’entità piccola per nemico). Niente cerchi negli scoppi (Marco). In classica nessun effetto nuovo.
  - **Gruppo C, cupola e partita (1.58.15)**: scelte di Claude, approvate con l’anteprima. **Scuotimento dello schermo** (anche in classica; Marco: dall’elenco,
    con la promessa che si spegne dalle Opzioni): si muove solo la battaglia, l’HUD resta fermo; all’ingresso dei boss (4 px per 0,7 s giganti e boss finale,
    2 px per 0,4 s gli altri), quando un kamikaze esplode sulla cupola (3 px, 0,35 s), alla morte dei boss (5 px giganti e finale, 3 px gli altri). Riga
    “Scuotimento dello schermo” nel popup Opzioni, accesa di base, salvata con le impostazioni e fuori dall’esportazione; senza Math.random, la logica non cambia.
    Il resto solo in HD-2D. **Cupola ferita**: sotto il 30% da 2 a 8 crepe che restano (più numerose più la barriera è bassa) e ogni tanto sfrigolano.
    **Allarme barriera**: sotto il 25% cornice rossa che pulsa ai bordi dello schermo (sotto l’HUD), più veloce sotto il 10%. **Ondata ripulita**: onda di luce
    lungo il bordo della cupola da sinistra a destra in 1,4 s, con il bordo acceso dietro e scintille che salgono; parte quando si torna a giocare (dopo le carte;
    in Protezione planetaria a ogni ondata ripulita). Prima più tenue, si confondeva con il lampo che gira sul bordo. **Sconfitta**: la cupola si spegne e il bordo
    si spezza in 30 pezzi che cadono e alzano polvere. **Vittoria**: sopra “LIVELLO SUPERATO” cinque razzi a turno con fuochi a pixel (ingranditi dopo la prima prova).
  - **Gruppo D, torrette e guardiano (1.58.16)**: scelte di Claude dentro le indicazioni di Marco, approvate con l’anteprima. **Botola** negli slot vuoti (al posto del
    riquadro tratteggiato, solo in battaglia). **Uscita dal suolo**: la botola si apre a metà, la torretta sale in 0,6 s alzando polvere, le ante si richiudono sotto la base;
    una torretta presa nelle carte esce quando si torna a giocare (anche quelle di partenza e quelle di una partita ripresa). **Level up**: anello di luce a terra nel colore
    del tipo, scintille che salgono, “LIVELLO N” per mezzo secondo. **Mira**: Railgun, Sky Guard, Teslacoil, Beam, Firewheel e Vortex Gun girano la testa verso il bersaglio
    del prossimo colpo (come l’Aeroblast); senza bersaglio tornano dritte piano. Railgun, Sky Guard e Teslacoil **[deciso]** (Marco, ritocco: “montate su una semisfera
    che ruota sulla base”, la Teslacoil come un cannone, senza deformazioni): snodo a semisfera di metallo con una spia che gira, testa rigida sopra; rotazione massima
    0,6 rad (Beam 0,7, Firewheel e Vortex 0,5). La testa si ridisegna a pixel per ogni angolo (passi di 0,05 rad), non si ruota come immagine. **Rinculo** lungo l’asse
    e **lampo alla bocca** su Railgun e Sky Guard (due tubi). **Hive**: quando lancia i droni si apre in tre sezioni, due ai lati e il tetto, con il nido acceso dentro.
    **Guardiano**: polvere sotto i piedi quando corre, bossoli dorati che rimbalzano (al massimo uno ogni 0,09 s), scintilla dove i colpi colpiscono (non per ventaglio
    e frammenti). Bossoli e scintille sono entità di solo disegno, senza Math.random (fino alla 1.59.1 solo in HD-2D).
    **Anche nella grafica classica (1.60.0)** **[deciso]** (Marco, 21/12/2026: “riporta le modifiche visive sulle torrette anche nella versione classica: botola,
    parti mobili e punto di origine dei colpi, più movimenti del guardiano”; disegno di Claude, approvato con l’anteprima): tutto il gruppo D vale in tutte e due
    le grafiche, con le stesse regole e gli stessi tempi scritti una volta sola in draw.js (`drawTurret`, `drawPlayer`, `aimState`, `aimTip`); l’HD-2D sostituisce
    solo i disegni a pixel (`hatch`, `riseFx`, `levelFx`, `dustFx`, teste a sprite). In classica le teste sono le forme vettoriali di prima, separate in base fissa e
    testa che gira sul perno di `MOUNT` in modo continuo (senza scatti); snodo a semisfera su Sky Guard, Railgun e Teslacoil; lampo alla bocca su Sky Guard, Railgun
    e Aeroblast; l’Hive si apre in due metà (non tre); la carica della Teslacoil e i raggi del Beam partono dalla punta disegnata. Le bocche disegnate coincidono
    con `MOUNT`: Laser con la lente 1 px più su. Il guardiano classico aveva già fronte, profilo, passo, corsa, gomito e rinculo (1.55.0): si aggiungono
    polvere, bossoli e scintille.
    **I colpi partono dalla bocca** **[deciso]** (Marco: “i colpi devono sempre partire dal punto corretto”, su tutte le torrette): tabella `MOUNT` in index.html
    (perno, rotazione massima, bocche) usata dalla logica (`turretMuzzle`) e dal disegno (dalla 1.60.0 anche in classica, dove fino alla 1.59.1 la torretta non girava
    e la bocca poteva staccarsi di qualche pixel dal disegno). Misura (calib2, pool completo, semi 1-30 per bot, 60 partite per livello, prima → dopo): livello 10 35% → 28%,
    30 35% → 37%, 50 3% → 2%; dentro il rumore (circa ±7 punti con 60 partite), nessun numero della difficoltà cambiato.
    **Teslacoil (1.59.0)** **[deciso]** (Marco, prova sul telefono: il colpo partiva “quasi sempre dal centro in alto”): in HD-2D la sfera di carica era quella della
    grafica classica, ferma sopra la torretta (fino a circa 16 px dal punto di partenza del colpo a testa girata); ora sta sulla punta della bobina e gira con la testa.
    La bocca della Teslacoil è il centro della sfera dello sprite (`MOUNT.tesla` da [0, −24] a [0, −23]) e il colpo prende lo stesso bersaglio che segue la testa
    (`mountTarget`, prima un’altra scelta a pari distanza). Scarto misurato tra sfera disegnata e partenza del colpo ≤ 1 px da −0,6 a 0,6 rad (`tests/v159.js`).
    In classica la Teslacoil non girava: il colpo usciva dalla bocca girata, fino a circa 14 px di lato dalla bobina (risolto nella 1.60.0: ora gira anche lì).
    **Vortex e Beam (1.59.1)** **[deciso]** (Marco, 21/12/2026: “correggi anche Vortex e Beam”): tutti i colpi partono dalla bocca della testa girata verso il
    bersaglio che la testa segue (`mountTarget`). Vortex: i bersagli si scelgono dallo stesso punto della testa (s.y − 8, prima s.y − 10) e con Secondo buco nero
    tutti e due i buchi neri escono dal centro dell’anello (prima il secondo usciva dall’anello girato verso il suo bersaglio, fino a circa 10 px). Beam: con Secondo
    laser tutti i raggi principali partono dall’ago della parabola (prima ognuno dalla bocca girata verso il suo bersaglio, fino a circa 22 px); in HD-2D partono dalla
    punta disegnata (`aimTip`, con gli scatti di 0,05 rad e il rinculo del disegno). Misura (`tests/v159.js`): Vortex 0 px tra i due buchi neri; Beam punta dell’ago a
    circa 1,2 px dall’inizio dei raggi. Teslacoil: lo scarto della sfera dello sprite va da 0,6 a 1,1 px a seconda della partita, per il disegno a pixel e gli scatti
    della testa (con scatti di 0,025 rad non scende: lasciati a 0,05). Restano come prima: colpi durante l’uscita dalla botola (la grafica classica è sistemata nella 1.60.0).
    **Punto aperto** (Marco, prova sul telefono): la distorsione delle esplosioni non gli piace; risolto nella 1.58.19 (sotto).
  - **Gruppo E, pacco regalo (1.58.17)**: scelte di Claude, approvate con l’anteprima; solo HD-2D. **Pacco sconfitto**: il rullo del premio (o la scelta delle carte)
    si apre subito e ferma la battaglia, quindi l’effetto si disegna sopra la schermata (sull’icona del rullo, in alto sulle carte, sul posto se si continua a giocare):
    lampo, le due code del nastro si srotolano ondeggiando e cadono, 44 coriandoli a pixel a ventaglio che ricadono girando, con il colore del tipo di pacco; 1,6 s.
    **Pacco che se ne va**: le eliche accelerano fino a circa tre volte e spingono più aria in basso; sotto resta una scia di fumo a sbuffi che si allargano e
    svaniscono in 0,7 s (prima più lunga, sembrava una colonna).
  - **Esplosioni senza distorsione (1.58.19)** **[deciso]** (Marco, dopo la prova sul telefono: la distorsione delle esplosioni non gli piace; scelta tra le proposte:
    “togliere, anello di luce”, solo per le esplosioni). Nelle esplosioni (onda d’urto `FX.shock`: missili e bombe, Railgun esplosiva, morte dei boss e le altre
    esplosioni dell’elenco sopra) e nella scarica distruttiva (`FX.discharge`, anche la Doppia scarica) lo spazio non si deforma più: al suo posto un **anello di
    luce sottile** a pixel che si allarga e sfuma, chiaro fuori e nel colore dentro, con qualche buco **[Claude]**; si vede anche senza WebGL. Lampi, scintille
    e anelli di prima restano. Le altre onde d’urto (Hive, barriera Repulsiva, Salvo, spinta della Forza, increspature dell’immunità) e le lenti
    (buco nero, bolle, sfere) restano con la deformazione (Marco: “no, solo le esplosioni”).
  - **Distorsioni più leggere e protette (1.59.0)** **[deciso]** (Marco, 21/12/2026, dopo la prova sul telefono): (1) la distorsione del Disruption Drone (campo, Campo laser, Campo attrattivo, Campo amplificato, esplosione finale) era troppo intensa e si riduce un po’; (2) nessuna distorsione deve deformare le scritte in battaglia (banner “ONDATA n”, avvisi, scritte fluttuanti) né i droni dell’Hive. Valori e metodo **[Claude] [da provare sul telefono]**: forze del Disruption Drone al 65% con una sola costante; scritte e droni dell’Hive sono “zone protette” in cui lo shader non sposta nulla e da cui i pixel vicini non pescano.
    Come è fatto **[Claude]**: la costante è `DISR_WARP_K` (0,65) in `app/draw-hd2d.js`, nelle quattro richieste del Disruption Drone (`bloomBand` del campo e dell’esplosione finale,
    `bloomHaze`, `bloomGrip`); lo shader resta uguale e Gravity Gun, wormhole e le altre lenti non cambiano. Le zone sono una **maschera** a celle di 2 × 2 pixel del gioco
    (texture da 180 × 320, rifatta a ogni fotogramma solo se ci sono distorsioni) riempita da `bloomKeepRect` e `bloomKeepCircle` (`app/index.html`, 3 px di margine,
    seguono lo scuotimento dello schermo); dove lo spostamento o la separazione dei colori non sono nulli, un pixel dentro la maschera, o che pescherebbe (anche con un solo
    colore) da un pixel dentro, resta com’è. Si proteggono: tutte le scritte del Canvas in battaglia in HD-2D (`txt`, quindi banner e “… in arrivo”, avvisi, “LIVELLO N”,
    “Frenesia”, il nome del boss e le altre righe dell’HUD sotto la fascia ferma, e i numeri del danno), i pannelli dell’avviso “Nuovo nemico” e del pacco regalo, le barre
    del boss e della frenesia, i pulsanti dell’HUD e tutti i droni dell’Hive (anche kamikaze e quelli delle combo; cerchio di raggio 2n + 1 + 3 px, n = 3 + livello).
    Non si proteggono le luci attorno a scritte e droni, la scia dei kamikaze e i disegni senza testo. Senza zone l’immagine è identica pixel per pixel a quella di prima
    (`tests/zonegl.js`, con lo shader vero in Chrome headless).
  - **Gruppo F, cielo vivo (1.58.18)**: solo HD-2D, approvato con l’anteprima dopo due ritocchi. **Stelle cadenti e comete** [Claude] in tutte le modalità:
    una stella cadente ogni 7 s circa (0,7 s, ogni tanto ne salta una), una cometa ogni 45 s che attraversa il cielo in 9 s con la coda in due colori.
    **Uno sfondo per modalità** **[deciso]** (Marco: “il colore di fondo sarà sempre quello dello spazio profondo, ma nell’epica si vedrà una nebulosa nel cielo
    e sul terreno delle rovine di una città moderna al posto delle montagne, nella planetaria invece vedrò stelle in lontananza e la Luna (che potrebbe cambiare
    fase realmente = come da calendario)”; ritocchi: “sono cieli diversi, quindi cambia la posizione delle stelle”, Luna +50%, montagne “di forma più triangolare
    come ad esempio il Monviso”, “con detriti di navicelle distrutte”, nebulosa dallo spunto di una foto, “senza linee nette”, senza il pianetino dello sfondo classico).
    Realizzazione [Claude]: stelle in posizioni diverse in ogni cielo (anche quelle che brillano). **Epica**: nebulosa a nuvole morbide (rumore frattale, sfumature
    continue in Canvas), chiara quasi bianca al centro, lilla, nubi magenta a ciuffi intorno, bordi di polvere arancio con l’ombra bruna, una tasca più scura,
    un ammasso di stelle azzurre con le punte e tre bolle magenta; tenue perché sopra passano i nemici; niente via lattea né pianeti. Rovine di grattacieli
    spezzati su due piani, travi scoperte, finestre buie con qualche brace. **Protezione planetaria**: niente via lattea né pianeti, pulviscolo fitto di stelle
    lontane in ammassi; **Luna** a destra (raggio 39 px) con mari, crateri e luce cinerea, fase dal calendario (mese sinodico medio dalla luna nuova del 6/1/2000;
    vista dall’emisfero nord, crescente illuminata a destra; errore di qualche ora rispetto alle effemeridi); montagne a piramide su due catene (faccia in luce
    e in ombra, polvere chiara in cima, canaloni) con i relitti di tre navi e rottami sparsi. **Standard** come prima. Nei menu il cielo è quello dell’ultima
    modalità usata.

- **Popup opzioni** **[deciso]** (Marco, 17/12/2026): nella schermata principale, accorpare tutte le opzioni di attivazione/disattivazione in una schermata che si apre a popup in sovraimpressione, con switch a lato del nome dell’opzione (o barra, nel caso del volume)
  Costruito nella 1.47.0 (`optionsScreen` in draw.js): pulsante “Opzioni” al posto della riga “Classica ⇄ · volume · Campioni” in fondo al menu (anche tasto O).
  Righe **[Claude]**: Grafica HD-2D (ricarica la pagina), Bloom (prova WebGL; spenta in classica o senza WebGL), Volume (barra a passi del 5%), Suoni campionati
  (spento = sintetici), Vibrazione, Scuotimento dello schermo (dalla 1.58.15, vedi gruppo C sotto § 6; il popup si allunga di una riga), Contatore fps. Un tocco sulla riga o sull’interruttore cambia l’opzione; si chiude con “Chiudi”, toccando fuori dal riquadro,
  con Esc, Invio o O; mentre è aperto i pulsanti e i tasti del menu non rispondono. Il bersaglio (“Più vicino” / “Vita più alta”) resta dov’era, nella battaglia.

- **Nemici della campagna ridisegnati** (1.48.0) **[deciso]** (Marco, 17/12/2026): navicella, cristallo-cometa, asteroide, meteora, frammento roccioso,
  nave aliena e nave madre nello stile dei nemici della Protezione planetaria (sagome a strati `FOE_LAYERS` in `draw.js`, le stesse in classica e HD-2D).
  Rocce e cristallo: **roccia neutra grigio-bruna con il colore del tipo** nelle venature, nei cristalli o nella lava; crateri con l’ombra dentro e la luce sul bordo.
  Venature più grandi e nave madre più diversa dalla nave aliena (ritocchi chiesti da Marco). In HD-2D i nemici (non i boss giganti) stanno su una
  **griglia di 1 px** invece di 2, come chiesto da Marco per avere nei nemici piccoli lo stesso dettaglio dei mini-boss; torrette, guardiano, effetti e giganti restano a 2 px.
  I mini-boss maggiori in HD-2D non hanno più l’alone dorato a cerchio (nella classica restano col bordo dorato).
  **Effetti a 1 px** (1.49.0) **[deciso]** (Marco, 17/12/2026): per uniformità anche gli effetti della HD-2D stanno sulla griglia di 1 px (`FXP` in `draw-hd2d.js`):
  scintille, fiamme, fulmini e linee, anelli, sfere che crepitano, dischi, polvere della scena; stesse misure di prima, pixel più piccoli.
  Restano a 2 px **[Claude]**: icone degli stati e barre della vita, sprite dei proiettili (missili, bombe, mine, droni, colpi del Railgun, scudo: disegnati pixel
  per pixel, da rifare insieme alle torrette), torrette, guardiano, cielo e terreno. Da guardare sul telefono: anelli e bordi ora sono tratti sottili.
  **Torrette e guardiano a 1 px** (1.50.0) **[deciso]** (Marco, 17/12/2026): torrette, canna e cappuccio dell’Aeroblast, droni della Disruption e guardiano
  (corpo, braccio col cannone, braccio sinistro) stanno sulla griglia di 1 px, stesse misure. Metodo **[Claude]**: le griglie 16×16 non sono ridisegnate a mano;
  `fineGrid` le raddoppia con il contorno sottile da 1 px e il rilievo lungo il contorno (lato in alto e a sinistra più chiaro, in basso e a destra più scuro);
  canna dell’Aeroblast e braccio del cannone sono calcolati a risoluzione doppia. Restavano a 2 px gli sprite dei proiettili (a 1 px dalla 1.51.0), le icone degli stati, le barre, cielo e terreno.
  Possibile passo successivo, non deciso: ridisegnare a mano più dettagli (tuta e zaino del guardiano, pannelli delle torrette).
  **Proiettili a 1 px** (1.51.0) **[deciso]** (Marco, 17/12/2026): anche missili, colpi del Railgun, bombe, schegge e mine dell’Aeroblast, colpi e droni dell’Hive,
  nucleo del vortice, scudo della barriera e il tracciante del guardiano stanno sulla griglia di 1 px, stesse misure (sprite raddoppiati con `fineGrid` o ricalcolati).
  Restavano a 2 px le icone degli stati e le barre (a 1 px dalla 1.52.0), cielo e terreno.
  **Colpi del guardiano nel tipo della conversione** (1.51.0) **[deciso]** (Marco, 17/12/2026): con un ranger di conversione la cui quota **supera il 50%** (dal livello 6;
  a 50/50 resta fisico, come l’esplosione dei Colpi esplosivi, § 17 “Conversione e danni extra”) i colpi del guardiano prendono l’aspetto del tipo convertito, in tutte e due le grafiche.
  Atlante non cambia l’aspetto (il suo tipo è il fisico). Forme **[Claude] [da rivedere]**: fuoco = goccia di fiamma col cuore chiaro e due braci; elettrico = saetta
  a zig-zag che cambia forma; energy = pallino di plasma col centro bianco e la scia; force = sferetta scura col bordo viola e un anello che gira.
  Colpo caricato invariato; nel ventaglio e nei frammenti forme più piccole (×0,65). Con le combo Proiettili incendiari / gravitazionali il tipo convertito prende il posto
  del fisico nell’alternanza dei colori e ogni colpo ha la forma del suo colore **[Claude]**. Solo disegno: il danno non cambia.
  **Icone degli stati e barre a 1 px** (1.52.0) **[deciso]** (Marco, 17/12/2026): icone degli stati, simboli dei tipi delle combo e barre (vita dei nemici, boss finale,
  frenesia, cupola) sulla griglia di 1 px, stesse misure delle barre. Gli effetti della barriera erano già a 1 px (1.49-1.51). Disegni **[Claude] [da rivedere]**:
  icone ridisegnate a 14×14 (`STATUS_FINE`) con il lato in alto a sinistra più chiaro; distruzione con righe ondulate (una per pila) al posto delle righe dritte;
  tondo col bordo sottile del colore dello stato, un po’ più piccolo di prima; barre con tre toni a righe di 1 px, orlo chiaro alla fine del riempimento, tacche di 1 px.
  In HD-2D restavano a 2 px cielo, terreno e pulsanti (a 1 px dalla 1.53.0, sotto).
  **Cielo, terreno e pulsanti a 1 px** (1.53.0) **[deciso]** (Marco, 17/12/2026): il fondo (cielo, via lattea, stelle, pianeta ad anelli, luna, creste, piana),
  la piattaforma, lo zoccolo e i pulsanti sono a 1 px, stesse forme e misure: **tutta la grafica HD-2D è ora sulla griglia di 1 px**. Il fondo si scrive in un `ImageData`
  (`pixCanvas`), una volta sola. Scelte **[Claude] [da rivedere]**: retino più fine e un tono in più nei grumi della via lattea; stelle di 1 px con la croce per le più
  luminose e 260 stelline fioche in più; pianeta a 5 fasce nette (il retino a 1 px sembrava rumore) e anello a 4 righe; cresta chiara di 1 px sulle montagne;
  lastre della piattaforma con lo smusso e la fuga, rivetti 2×2; pulsanti con il bordo di 1 px del colore e uno più scuro dentro, due righe di luce e due d’ombra.
  **Ritocchi della 1.54.0** **[deciso]** (Marco, 17/12/2026):
  - a 1 px anche ranger (sfere a 5 toni, cubi 16×16 con faccia di sopra e fianco), segni delle carte (chain, level up, combo: griglia raddoppiata col contorno da 1 px),
    boss giganti (ammiraglia, nave madre, disco volante, prisma gigante, meteorite) e guscio del carapace; boss, mini-boss maggiori e nemici speciali lo erano già (1.48);
  - in HD-2D tolto il cerchio sul bordo della Sfera statica della Teslacoil e dell’area (`FX.zone`); nella classica restano;
  - **Firewheel Drone rifatto** in tutte e due le grafiche, disegni **[Claude] [da rivedere]**: ruota compatta (raggio 11 px, 7 le mini) con cerchione rovente
    e tre punti caldi che girano, sei raggi di metallo, mozzo acceso, otto lingue di fuoco; l’area non è più un cerchio con tre raggi ma due o tre sfere di fuoco
    con la coda che le girano sul bordo, su un velo appena visibile (la portata non cambia);
  - **scia di fuoco continua** (Marco: “effetto migliore continuativo”): muro di fiamme lungo tutto il percorso, una colonna di pixel da 1 per pixel di strada in HD-2D
    (una lingua ogni 5 px nella classica), altezza dall’età della scia e da un rumore che scorre, lingue staccate e faville; si interrompe tra punti lontani più di 40 px.
    Vale anche per le scie delle combo Droni incendiari e Fulmini di fuoco. **Da riprendere dopo il passaggio a WebGL** (fiamme sfumate, calore, luce più morbida);
  - pacchi regalo: anello del timer più visibile, fascia di 3 px col bordo scuro, tre toni nella parte piena, grigio-blu nella parte consumata **[Claude]**.
  Disegni **[Claude] [da rivedere]**:
  - navicella: disco di metallo con l’anello del tipo, cupola di vetro e tre luci che si accendono a turno (in HD-2D ondeggia);
  - cristallo-cometa: cristallo del tipo con un nucleo di roccia in alto, da cui esce la coda;
  - rocce: forma dai raggi del nemico come prima, ruotano con la luce fissa in alto a sinistra (in HD-2D 16 pose); asteroide con tre cristalli viola e una venatura,
    meteora più scura con le crepe di lava e la coda di fiamme, frammento con due filoni chiari;
  - nave aliena: stessa sagoma, scafo di metallo con bordo dorato, fianchi del tipo, dorso di metallo, cabina che pulsa, due motori con le fiamme, luci di posizione rossa e verde;
  - nave madre: scafo più lungo (punta più in basso), tre motori, due file di tre oblò per lato, seconda luce del tipo verso la punta, ali di metallo con la punta del tipo.

## 7. Salvataggio e PWA

- Menu → “Salvataggio · esporta o importa”: file JSON (sul telefono si apre la condivisione) o codice `FD1:…` (base64 del JSON).
  Import da file o codice incollato, con riepilogo e conferma prima di sostituire. Dati non validi rifiutati senza toccare i progressi. **[deciso]**
- Formato (versione 2, dalla 1.5.0): `{ game: "fortress-defense", version: 2, appVersion, exportedAt, progress: { cleared, seen, seals, claims, tree, loadout }, settings: { targeting } }`.
  `seals` = Sigilli da spendere; `claims` = premi riscossi (`s31` primo completamento Standard del 31, `s31p` premio della cupola al 100%, `e5`… Epica);
  `tree` = nodi comprati (`{ "sky:burn1": 1 }`); `loadout` = torrette equipaggiate. Un salvataggio della versione 1 si importa con Sigilli e albero vuoti;
  valori non validi (nodi sconosciuti, torrette equipaggiate senza sblocco, più di 4) vengono scartati. **[Claude]**
  Versione 4 (1.12.0): in più `majors` (Sigilli maggiori); un salvataggio senza `majors` (versioni 1-3) con almeno 40 livelli completati riceve le abilità d’ingresso della barriera, che dalla 1.12.0 costano 1 Sigillo.
  Versione 3 (1.10.0): in più `progress.gear` = `{ pcs: { "arma:2": n }, mods: { "arma:2:17": n }, eq: { arma: { r, m: [[effetto, rarità], …] } } }` (inventario e pezzi equipaggiati).
  Versione 5: in più `progress.gear.lock` = `{ "arma:2": n, "arma:2:17": n }` (quanti esemplari di ogni riga sono bloccati) e il blocco dei pezzi equipaggiati e dei Moduli installati;
  un salvataggio precedente si importa senza blocchi, e un numero di bloccati superiore a quelli posseduti viene ridotto. **[Claude]**
  Versione 7 (1.16.0): in più `progress.planet` = `{ lv: { fire: n, … }, frags: { alfa: n, … }, day: { d: "AAAA-MM-GG", n } }` (Protezione planetaria, § 17: livelli completati per tipo,
  frammenti dei ranger, partite del giorno); le versioni 1-6 si importano con la Protezione planetaria da zero; tipi, ranger e date non validi vengono scartati. **[Claude]**
  Versione 8 (1.17.0): in più `progress.planet.eq` (ranger equipaggiati, al massimo 2 e un solo ranger di conversione); la versione 7 si importa senza ranger equipaggiati. **[Claude]**
  Versione 9 (1.22.0): in più `progress.startCards` (Carta iniziale per entità, § 16); le versioni precedenti si importano senza carte scelte. **[Claude]**
  Versione 11 (1.43.0): in più `progress.r143` (Danno maggiorato del guardiano già rimborsato, § 16 “Torrette essenziali”); le versioni precedenti si importano
  con il nodo `player:std:dmg` azzerato e Sigilli e maggiori restituiti, con l’avviso nel menu. Lo stesso vale per i progressi locali senza `r143`. **[deciso]** (Marco, 10/12/2026)
  Versione 12 (1.44.0): in più `progress.r144` (nodi per tipo già rimborsati, § 16 “Ramo Tipi rivisto”); le versioni precedenti e i progressi locali senza `r144` si importano
  con i nodi `types:dmg:<tipo>` azzerati e Sigilli e maggiori restituiti con i costi di prima, con l’avviso nel menu. **[deciso]** (Marco, 11/12/2026)
  Le versioni 1 e 2 si importano con l’inventario vuoto; pezzi, Moduli e installazioni non validi (tipi o effetti sconosciuti, doppioni, più Moduli degli slot) vengono scartati. **[Claude]**
  Se il formato cambia: alzare `SAVE_VERSION` e gestire la migrazione in `parseSave`. Non esporta la partita in sospeso (§ 2). L’import accetta anche file con `aim` (versioni precedenti) e lo ignora; la versione del formato non cambia. **[Claude]**
- `localStorage`: `fortress-progress-v1` (livelli, nemici scoperti, Sigilli e albero, equipaggiamento; la chiave non cambia, i campi nuovi mancanti valgono zero), `fortress-proto-v1` (impostazioni).
  `fortress-run-v1`: partita in sospeso (§ 2); la chiave non cambia con i rinominamenti del gioco. Nella Protezione planetaria salva anche continente (`pt`), mini-boss sconfitti (`mb`)
  e scelte in coda (`pq`), e `wave` è la prima ondata non ripulita.
- PWA: `manifest.json`, `sw.js`, icone. Schermata iniziale (nome del gioco in alto, icona ingrandita sotto): all’avvio, se online, controlla se c’è un nuovo `sw.js` (attesa massima 3 s). Se c’è, mostra “Aggiornamento in corso…”, scarica, attiva e ricarica la pagina. A controllo concluso (nessun aggiornamento, offline, tempo scaduto o ricarico già fatto) compare la scritta “Start” e si entra nel gioco con un tocco. Il ricarico avviene solo in questa schermata, mai durante una partita. **[deciso]**
  Serve HTTPS. Ad ogni pubblicazione alzare `APP_VERSION` (in index.html) e la versione dentro `sw.js`. `sw.js` deve cambiare ad ogni pubblicazione, altrimenti il browser non rileva l’aggiornamento. Se cambia l’elenco dei file, aggiornare anche `ASSETS`.
- **Icona del gioco** **[deciso]** (Marco, 25/11/2026): quella attuale non è più coerente con la grafica. Nuova: un **meteorite gigante che scende dall’alto, minaccioso, verso la barriera**, senza il guardiano.
  Dettagli **[Claude] [da rivedere]**: meteorite grande in alto e tagliato dal bordo, in diagonale, con scia di fuoco e bordo anteriore arroventato (lo stesso disegno del Meteorite gigante, § 17); in basso l’arco della barriera con il lampo del primo contatto; stelle. Pochi elementi e contrasto forte, per leggersi a 48 px.
  Versione maskable: il soggetto sta nel cerchio centrale (80% del lato). File: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `icon-180.png` (stessi nomi, `ASSETS` invariato). Due varianti, classica e HD-2D; Marco sceglie.
  **Scelta** **[deciso]** (Marco, 25/11/2026): **variante HD-2D**, nei quattro PNG di `app/` dalla 1.25.2.
  **Anteprima (1.25.1)** · composizione **[Claude] [da rivedere]**: `tests/tools/icona.js` disegna con il codice del gioco (`drawSky`, `drawDomeFill`/`drawDomeEdge` con il bordo acceso
  del colpo, `drawEnemy` del Meteorite) un riquadro di 360 unità: Meteorite di raggio 120 ruotato di 0,6 rad (scia in alto a destra, tagliato dal bordo destro), accostato alla barriera nel punto più vicino
  al suo centro fino a toccarla, con un lampo radiale (bianco, crema, arancio) in quel punto; base della barriera appena sotto il bordo dell’icona. Maskable: soggetto ridotto all’80% attorno al centro, cielo fino ai bordi.
  Pagina: `docs/anteprima-icona.html` (quattro misure, maskable col ritaglio circolare e arrotondato, lettura a 48 px, icona attuale per confronto). Dopo la scelta: `node tests/tools/icona.js --usa classica` (o `hd2d`)
  scrive i quattro PNG; in quel momento si alza la versione.
- **Schermo sempre acceso**: finché il gioco è aperto in primo piano lo schermo non si spegne, anche in automatico senza tocchi (Screen Wake Lock, richiesto dopo il tocco su “Start”, rilasciato in secondo piano e richiesto di nuovo al ritorno; se il browser non lo supporta il gioco funziona lo stesso). **[deciso]** (il comportamento) · modalità **[Claude]**

## 8. Guardiano e torrette *(generato)*

### Guardiano

Physical. Spara da solo, cadenza alta senza ricarica, portata totale, tutti i proiettili di una salva sullo stesso bersaglio; mentre si tiene premuto spara in verticale e colpisce chi è nella sua colonna (anche il pacco regalo).
- **Standard** (max 3 pile): +1 perforazione (I colpi trapassano un nemico in più); Danno maggiorato (Danno +25%); +1 proiettile (+1 proiettile, danno −15%).
- **Chain · Frenesia** — lv1 Frenesia: Ogni 30 s: 8 s di fuoco ×1,8, danno ×1,35 · lv2 Carica rapida: Carica in 25 s invece di 30 · lv2 Frenesia furiosa: Cadenza in frenesia ×2 (da ×1,8) · lv3 Frenesia prolungata: La frenesia dura 12 s invece di 8
- **Chain · Colpi esplosivi** — lv1 Colpi esplosivi: 10% di esplosione ad area sul colpo · lv2 Più esplosioni: Probabilità di esplosione: dal 10% al 20% · lv3 Esplosioni potenziate: Esplosione al 30% e raggio +30%
- **Level up** — lv1 Ventaglio: 4 proiettili a ventaglio al 30% del danno · lv1 Colpo pesante: Danno +60%, lieve knockback · lv2 Perforazione II: +2 perforazione · lv2 Rimbalzo: I proiettili rimbalzano sui bordi · lv3 Cadenza maggiorata: Cadenza di fuoco base +20%
- id nel codice: pierce, dmg, proj, frenzy1, fill, fspd, fdur, boom1, boomP, boom3, fan, punch, pen2, ricochet, rate3
- **Combo** (contano come scelte del guardiano): Sky Guard (torretta lv2) → Proiettili incendiari: Proiettili: +20% di danno extra da fuoco · Laser (torretta lv2) → Laser rotante: 3%: laser rotante sul bersaglio per 3 s · Disruption Drone (chain Distruzione, guardiano lv2) → Colpi distruttivi: 10%: il colpo dà uno stack di distruzione · Aeroblast (chain Mine, guardiano lv2) → Posamine: 5%: una mina dove colpisce (max 5) · Thunderbolt (chain Fulmini ramificati, guardiano lv2) → Colpi ramificati: 5%: il colpo si ramifica come il fulmine · Beam (chain Raggio amplificato, guardiano lv2) → Mira amplificata: Stesso bersaglio: danno +50% in 2 s · Firewheel Drone (chain Mini-droni, guardiano lv2) → Mini-drone di scorta: 3%: genera un mini-drone (max 3) · Hive (torretta lv2) → Clone speculare: Clone specchiato al 50% del danno · Railgun (torretta lv2) → Proiettili frammentati: 10%: il proiettile si divide in 2 · Teslacoil (chain Sovraccarico, guardiano lv2) → Colpo caricato: Ogni 40 colpi: un colpo a danno doppio · Gravity Vortex Gun (torretta lv2) → Proiettili gravitazionali: Proiettili: +20% di danno extra force

### Sky Guard (`sky`)

Fire · Missili a ricerca casuale, lungo raggio. Portata 520 px, ricarica 3,0 s.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); +1 missile (+1 missile, danno −15%); Raggio d’impatto (Raggio d’impatto +30%).
- **Chain · Frammentazione** — lv1 Frammentazione: All’impatto: 3 mini-missili · lv2 Frammentazione II: I mini-missili diventano 6 · lv2 Mini-missili esplosivi: 50%: i mini-missili esplodono ad area · lv3 Frammentazione III: I mini-missili diventano 9
- **Chain · Missili incendiari** — lv1 Missili incendiari: I missili bruciano i colpiti per 3 s · lv2 Bruciatura intensa: Danno da bruciatura +60% · lv3 Combustione: Chi muore bruciato esplode al 60%
- **Level up** — lv1 Area infuocata: L’impatto brucia l’area per 5 s · lv1 Impatto devastante: Danno da impatto +80% · lv2 Scia incendiaria: I missili bruciano per 3 s chi attraversano · lv2 Doppio impatto: Dopo 0,5 s seconda esplosione al 60% · lv3 Salva potenziata: +2 missili per lancio
- id nel codice: dmg, msl, rad, split1, split2, splitB, split3, burn1, burn2, burn3, fire, impact, pass, again, plus2
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Disruption Drone (chain Teletrasporto) → Missili teletrasportanti: I missili possono teletrasportare i colpiti · + Aeroblast (chain Salva di schegge) → Missili a schegge: All’impatto: 5 mini-missili a schegge · + Teslacoil (chain Sovraccarico) → Missili sovraccarichi: Missili caricati: raggio e danno maggiori

### Laser (`laser`)

Energy · Raggi fissi che trapassano tutto. Portata 900 px, ricarica 5,0 s.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); +1 rimbalzo (Raggio principale: rimbalzo, danno −20%); Durata maggiorata (Durata dei raggi +30%).
- **Chain · Raggi multipli** — lv1 Raggi multipli: +2 mini-raggi fissi al 40% del danno · lv2 Raggi debilitanti: Raggi: i colpiti infliggono −35% per 2,5 s · lv2 Mini-raggi potenziati: Mini-raggi dal 40% al 70% del danno · lv3 Mini-raggi rimbalzanti: Anche i mini-raggi rimbalzano
- **Chain · Raggio spazzante** — lv1 Raggio spazzante: Un raggio spazza lo schermo in 3 s · lv2 Spazzata rallentante: La spazzata rallenta del 50% per 1,5 s · lv3 Doppia spazzata: Seconda spazzata in senso opposto
- **Level up** — lv1 Raggio largo: Larghezza dei raggi +100% · lv1 Raggio persistente: Durata dei raggi +70% · lv2 Sfruttare i debuff: +50% di danno a chi ha un debuff · lv2 Raggi penetranti: 30%: ignora le resistenze del nemico · lv3 Debuff prolungati: I debuff dei raggi durano +50%
- id nel codice: dmg, bounce, dur, multi1, multiW, multiD, multi3, sweep1, sweep2, sweep3, wide, longer, exploit, ignore, debuffdur
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Sky Guard (chain Missili incendiari) → Raggi incendiari: Il raggio principale brucia i colpiti · + Hive (chain Sciame) → Raggi a sciame: 10%: il colpito genera un drone dell’Hive · + Railgun (chain Proiettile esplosivo) → Raggi esplosivi: I colpiti dal laser esplodono al 35%

### Disruption Drone (`disr`)

Force · Due droni e un campo di forza largo. Portata 380 px, ricarica 8,0 s.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); Campo più alto (Altezza del campo +30%); Campo più duraturo (Durata del campo +30%).
- **Chain · Teletrasporto** — lv1 Teletrasporto: 5%: il colpito torna indietro di 90 px · lv2 Salto al bordo: 2,5%: teletrasporto al bordo superiore · lv3 Teletrasporto letale: Teletrasportato: −20% della vita attuale
- **Chain · Distruzione** — lv1 Distruzione: Stack: i nemici infliggono −10% danno · lv2 Scarica distruttiva: A stack massimo: scarica ×3 del danno · lv2 Distruzione estesa: Stack massimo da 3 a 5 · lv3 Doppia scarica: Una seconda scarica a stack massimo
- **Level up** — lv1 Ricarica rapida: Ricarica −15% · lv1 Esplosione finale: A fine durata esplode: danno ×3 · lv2 Campo destabilizzante: Nel campo: +25% danni dalle altre torri · lv2 Pulsazione rapida: Il campo colpisce ogni 0,6 s invece di 1 · lv3 Campo attrattivo: Danno +40%, attira verso il centro
- id nel codice: dmg, height, dur, tp1, tp2, tp3, dst1, dstB, dst5, dst3, reload, blast, amp, tick, grip
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Laser (chain Raggio spazzante) → Campo laser: I droni sono uniti da un laser orizzontale · + Beam (chain Raggio amplificato) → Campo amplificato: Il danno del campo sale fino al 200% · + Aeroblast (chain Salva di schegge) → Campo a schegge: I droni sparano schegge verso l’interno

### Aeroblast (`aero`)

Physical · Esplosioni con knockback, corto raggio. Portata 260 px, ricarica 2,6 s.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); +1 proiettile (+1 proiettile, danno −15%); Più rapido (Danno +10%, ricarica −10%).
- **Chain · Salva di schegge** — lv1 Salva di schegge: Dopo il colpo: 5 proiettili minori · lv2 Schegge d’urto: Le schegge spingono indietro di 10 px · lv3 Doppia salva: Le schegge partono due volte
- **Chain · Mine** — lv1 Mine: Ogni colpo rilascia una mina · lv2 Più mine: 2 mine per colpo · lv2 Mine d’urto: Le mine spingono indietro di 14 px · lv3 Mine potenziate: Le mine fanno +60% di danno
- **Level up** — lv1 Spinta maggiore: Knockback da 14 a 30 px · lv1 Esplosioni ampie: Raggio d’esplosione dei colpi +40% · lv2 Gittata estesa: Raggio d’azione +30% · lv2 Doppia esplosione: I colpi esplodono ancora dopo 1 s · lv3 Gittata massima: Raggio d’azione: altro +30%
- id nel codice: dmg, proj, fast, salvo1, salvoK, salvo2, mine1, mine2, mineK, mineD, knock, blast, reach, echo, reach2
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Laser (chain Raggi multipli) → Esplosioni a raggi: 10%: il colpo genera un laser rotante · + Gravity Vortex Gun (chain Buco nero statico) → Colpi singolari: 10%: il colpo lascia un buco nero statico · + Thunderbolt (chain Fulmini ramificati) → Colpi fulminanti: I colpiti attirano un fulmine ramificato

### Thunderbolt (`thunder`)

Electric · Sfere sulla barriera, fulmini ovunque. Portata 700 px, ricarica 1,6 s.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); +1 sfera (+1 sfera, danno −15%); Più rapido (Danno +10%, ricarica −10%).
- **Chain · Fulmini ramificati** — lv1 Fulmini ramificati: I fulmini si ramificano 4 volte · lv2 Ramificazione II: Fino a 6 ramificazioni · lv3 Ramificazioni debilitanti: Ramificazioni al 75%, indeboliscono 3 s
- **Chain · Fulmini paralizzanti** — lv1 Fulmini paralizzanti: 30%: il fulmine paralizza i colpiti · lv2 Paralisi prolungata: La paralisi dura 1,5 s invece di 1 · lv2 Scossa continua: Paralizzati: 25% del danno ogni 0,3 s · lv3 Paralisi totale: Ramificazioni paralizzanti, danno +30%
- **Level up** — lv1 Fulmini larghi: Larghezza dei fulmini +80% · lv1 Sfera sul campo: 30%: il fulmine crea una sfera per 4 s · lv2 Doppio fulmine: 50%: il fulmine colpisce ancora · lv2 Fulmini corrosivi: Fulmini: +25% danni subiti per 2,5 s · lv3 Sfere pungenti: Danni ogni 0,6 s entro 60 px dalle sfere
- id nel codice: dmg, sph, fast, fork1, fork2, forkW, para1, paraT, paraD, para3, wide, orb, twice, vuln, aura
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Firewheel Drone (chain Scia di fuoco) → Fulmini di fuoco: I fulmini lasciano una scia di fuoco · + Hive (chain Onda iniziale) → Fulmini d’urto: I fulmini respingono i nemici vicini · + Railgun (chain Proiettile esplosivo) → Fulmini esplosivi: I colpiti dai fulmini esplodono al 35%

### Beam (`beam`)

Energy · Raggio continuo su un bersaglio. Portata 380 px, ricarica 3,4 s.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); Durata estesa (Durata del raggio +30%); Ricarica ridotta (Ricarica −12%).
- **Chain · Raggio ramificato** — lv1 Raggio ramificato: Colpisce 2 bersagli in più · lv2 Attrazione: Ramificati attratti verso il primo · lv2 Ramificazione estesa: Colpisce un bersaglio in più · lv3 Base esplosiva: Ogni 0,5 s esplosione sul primo bersaglio
- **Chain · Raggio amplificato** — lv1 Raggio amplificato: Il danno sul bersaglio sale fino al 200% · lv2 Amplificazione continua: Cambiando bersaglio non si azzera · lv3 Amplificazione massima: Il danno sale fino al 400%
- **Level up** — lv1 Vulnerabilità: Bersagli: +25% danni subiti per 2 s · lv1 Ritmo accelerato: Danno del raggio +40% · lv2 Raggio vorace: Ogni uccisione lo allunga (fino a ×2) · lv2 Cacciatore di boss: +50% di danno a mini-boss e boss · lv3 Secondo laser: Genera un secondo laser
- id nel codice: dmg, dur, cd, fork1, pull, forkN, forkX, amp1, amp2, amp3, vuln, pace, feed, boss, second
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Sky Guard (chain Frammentazione) → Raggio frammentante: Ogni colpito dal raggio lancia mini-missili · + Railgun (chain Proiettile diviso) → Raggio diviso: Il raggio si ramifica ancora · + Thunderbolt (chain Fulmini ramificati) → Raggio fulminante: Ogni colpito attira un fulmine ramificato

### Firewheel Drone (`wheel`)

Fire · Drone lanciafiamme che rimbalza. Portata 380 px, ricarica 6,5 s.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); Durata estesa (Durata +30%); Fiamme più ampie (Raggio del lanciafiamme +30%).
- **Chain · Mini-droni** — lv1 Mini-droni: Genera 2 mini-droni rimbalzanti · lv2 Mini-droni incendiari: I mini-droni bruciano i nemici per 2 s · lv3 Mini-droni potenziati: Mini-droni: danno +60%
- **Chain · Scia di fuoco** — lv1 Scia di fuoco: Lascia una scia di 2 s che brucia · lv2 Scia combustibile: Nella scia: +30% danni da fuoco subiti · lv2 Fiamme intense: Bruciatura di questa torre +60% · lv3 Scia persistente: La scia dura 4 s invece di 2
- **Level up** — lv1 Scatto: Velocità ×1,8 quando non colpisce · lv1 Fiamme roventi: Danno del lanciafiamme +60% · lv2 Presidio: Resta fermo 2,5 s a fine durata · lv2 Fiamma crescente: Ogni colpito: danno +10% (fino a ×2) · lv3 Raffreddamento: Ogni colpito: ricarica −5% (fino a −50%)
- id nel codice: dmg, dur, rad, mini1, miniB, miniD, trail1, trailR, trailB, trail3, dash, heat, stay, stoke, cool
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Disruption Drone (chain Distruzione) → Droni distruttivi: Drone e mini-droni danno distruzione · + Gravity Vortex Gun (chain Buco nero statico) → Drone collassante: A fine durata lascia un buco nero statico · + Teslacoil (chain Sfera statica) → Drone elettrostatico: Colpendo genera sfere statiche (max 5)

### Hive (`hive`)

Force · Sciame di droni a ricerca. Portata 380 px, ricarica 7,0 s da quando l’ultimo drone è sparito.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); +1 drone (+1 drone, danno −15%); Più colpi (I droni sparano 2 volte in più).
- **Chain · Onda iniziale** — lv1 Onda iniziale: 1° colpo: onda d’urto in avanti al 90% · lv2 Onda ampia: L’onda arriva il 40% più lontano · lv2 Onda rallentante: L’onda rallenta del 50% per 2 s · lv3 Onda finale: Anche l’ultimo colpo è un’onda
- **Chain · Sciame** — lv1 Sciame: 35%: a fine vita lancia un nuovo drone · lv2 Sciame II: Il nuovo drone può essere di lv 2 · lv3 Sciame III: Il nuovo drone può essere di lv 3
- **Level up** — lv1 Evoluzione I: Dopo 3 colpi: +1 proiettile · lv1 Colpi di forza: I colpi spingono indietro di 8 px · lv2 Evoluzione II: Dopo altri 3 colpi: +2 proiettili (richiede Evoluzione I) · lv2 Droni kamikaze: Finiti i colpi, si lancia: esplosione ×2 · lv3 Resistenza: 30%: finiti i colpi, il drone ricarica
- id nel codice: dmg, drone, hits, wave1, waveR, wave2, wave3, seed1, seed2, seed3, evo1, push, evo2, kami, stay
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Firewheel Drone (chain Scia di fuoco) → Droni incendiari: I droni lasciano una scia di fuoco · + Beam (chain Raggio amplificato) → Droni a raggio: I droni sparano un raggio che si amplifica · + Teslacoil (chain Sfera statica) → Droni statici: Chi tocca i droni subisce la sfera statica

### Railgun (`rail`)

Physical · Colpi perforanti a cadenza media. Portata 380 px, ricarica 1,5 s.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); Ricarica ridotta (Ricarica −12%); +1 perforazione (Perfora un nemico in più).
- **Chain · Proiettile diviso** — lv1 Proiettile diviso: Dopo il 1° bersaglio si divide in 2 · lv2 Doppia divisione: Si divide ancora dopo il 2° · lv3 Slancio: +15% di danno per nemico attraversato
- **Chain · Proiettile esplosivo** — lv1 Proiettile esplosivo: Il primo impatto esplode al 50% del danno · lv2 Carica esplosiva: Esplosione +15% per perforazione rimasta · lv2 Deflagrazione: Raggio +10% per perforazione rimasta · lv3 Esplosioni a catena: Esplodono anche i successivi: 80%, 60%…
- **Level up** — lv1 Impatto: Danno +50%, knockback 14 px · lv1 Penetrazione: +2 perforazioni, knockback 28 px · lv2 Vulnerabilità fisica: Colpiti: +25% danni fisici per 3 s · lv2 Impatto stordente: Paralizza i colpiti per 0,8 s · lv3 Colpo critico: 30%: danno +50%
- id nel codice: dmg, cd, pierce, split1, split2, mass, boom1, boomD, boomR, boom3, punch, pen, vulnP, stun, crit
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Firewheel Drone (chain Mini-droni) → Proiettili a mini-droni: 10%: ogni colpito genera un mini-drone · + Hive (chain Sciame) → Proiettili a sciame: 10%: il colpito genera un drone dell’Hive · + Gravity Vortex Gun (chain Wormhole) → Proiettili a wormhole: 10%: wormhole dal 1° all’ultimo colpito

### Teslacoil (`tesla`)

Electric · Sfera elettrica che esplode al contatto. Portata 380 px, ricarica 2,2 s.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); Ricarica ridotta (Ricarica −12%); +1 rimbalzo (+1 rimbalzo, danno −15%).
- **Chain · Sfera statica** — lv1 Sfera statica: Resta attiva 2 s dopo l’esplosione · lv2 Sfera rallentante: La sfera rallenta del 50% · lv2 Sfera carica: Danno della sfera +60% · lv3 Sfera persistente: La sfera dura 3,5 s invece di 2
- **Chain · Sovraccarico** — lv1 Sovraccarico: Carica +0,5 s, raggio esplosione +30% · lv2 Carica potenziata: Carica +0,5 s: danno e raggio +60% · lv3 Carica massima: Carica +1 s: danno e raggio +120%
- **Level up** — lv1 Esplosione a catena: Colpisce 5 nemici vicini al 40% del danno · lv1 Esplosione ampia: Raggio dell’esplosione +40% · lv2 Ricarica rapida: Ricarica −20% · lv2 Esplosioni paralizzanti: 30%: l’esplosione paralizza i colpiti · lv3 Campo di carica: Mentre carica: 15 danni/s a chi è sopra
- id nel codice: dmg, cd, bounce, orb, orbSlow, orbD, orbDur, over1, over2, over3, chain, big, quick, stun, charge
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Laser (chain Raggi multipli) → Sfere a raggi: 10%: l’esplosione genera un laser rotante · + Disruption Drone (chain Teletrasporto) → Sfere teletrasportanti: L’esplosione può teletrasportare i colpiti · + Aeroblast (chain Mine) → Sfere minate: Ogni esplosione rilascia una mina

### Gravity Vortex Gun (`vortex`)

Force · Buco nero che attrae e danneggia. Portata 260 px, ricarica 5,5 s.
- **Standard** (max 3 pile): Danno maggiorato (Danno +25%); Percorso più lungo (Lunghezza percorsa +20%); Raggio maggiore (Raggio del buco nero +25%).
- **Chain · Wormhole** — lv1 Wormhole: Due varchi: si riemerge dal secondo · lv2 Varco ampio: Ingresso del wormhole +60% · lv2 Varchi stabili: I wormhole durano 6 s invece di 4 · lv3 Uscita rallentante: Uscita: rallentati del 50% per 2 s
- **Chain · Buco nero statico** — lv1 Buco nero statico: A fine percorso resta fermo 2 s e attrae · lv2 Statico prolungato: Il buco nero statico dura 3 s invece di 2 · lv3 Statico potente: Danno del buco nero statico +60%
- **Level up** — lv1 Attrazione forte: Attrazione +60% (da 80 a 128 px/s) · lv1 Buco nero iperdenso: Danno dei buchi neri +50% · lv2 Secondo buco nero: Genera un secondo buco nero · lv2 Buco nero lento: Velocità da 130 a 80 px/s: resta di più · lv3 Collasso crescente: Danno e attrazione fino a ×2 col percorso
- id nel codice: dmg, len, rad, wh1, wh2, whT, wh3, stat1, stat2, stat3, pull, power, twin, lazy, grow
- **Combo tra due torrette** (da principale al lv 2, contano come scelte di questa torretta): + Sky Guard (chain Missili incendiari) → Buco nero incendiario: Il buco nero brucia i nemici · + Beam (chain Raggio ramificato) → Buco nero ramificato: Il buco nero insegue altri 2 bersagli · + Thunderbolt (chain Fulmini paralizzanti) → Buco nero paralizzante: 30%: il buco nero paralizza i colpiti

## 9. Nemici e resistenze *(generato)*

### Nemici

- `drone` — navicella, Electric: vita 30, velocità 50, raggio 11, danno alla cupola 2
- `wisp` — cristallo-cometa, Energy: vita 22, velocità 60, raggio 9, danno alla cupola 1,5
- `brute` — asteroide, Force: vita 140, velocità 28, raggio 16, danno alla cupola 6
- `spitter` — meteora infuocata, Fire: vita 60, velocità 42, raggio 13, danno alla cupola 3
- `shell` — frammento roccioso, Physical: vita 60, velocità 34, raggio 14, danno alla cupola 4

### Resistenze (×0,5 resiste, ×1,5 debole) — segnaposto

- Nemico Force: resiste a Force, debole a Electric
- Nemico Energy: resiste a Energy, debole a Fire
- Nemico Electric: resiste a Electric, debole a Physical
- Nemico Fire: resiste a Fire, debole a Force
- Nemico Physical: resiste a Physical, debole a Energy

## 10. Valori scelti da Claude

Accettati: tutti tranne quelli segnati **[da rivedere]**.

- Sky Guard: 3 mini-missili al lv1 (dove la descrizione diceva “X”), bruciatura 3 s, area infuocata 5 s  **[Claude]**
- **Grafica del fuoco** (1.12.2) **[deciso]** (Marco): l’Area infuocata della Sky Guard è un disco di brace con lingue di fuoco che tremolano e scintille (prima un cerchio); anche la scia della Firewheel è fatta di lingue di fuoco e bagliore che si spengono. Solo disegno. **[Claude]** (aspetto)
- **Area infuocata, limite e livello** (1.12.4) **[deciso]** (Marco): le aree in fiamme si disegnano sotto i nemici e ogni Sky Guard ne ha al massimo tante a schermo
  quanti sono i missili della sua salva (2 + “+1 missile” + 2 con Salva potenziata); oltre, l’impatto non accende l’area (come le mine). Non misurato con i bot. **[Claude]** (non misurato)
- **Varchi del wormhole ovali** (1.12.4) **[deciso]** (Marco): ingresso e uscita sono ovali (altezza 0,42 della larghezza), come buchi nel pavimento e nel soffitto visti di sbieco,
  con il fondo scuro e anelli che scendono (salgono nell’uscita); disegnati sotto i nemici. L’ingresso cattura chi tocca l’ovale: stessa larghezza di prima,
  meno profondo lungo il cammino. **[Claude]** (aspetto, presa ovale)
- **Colori dei colpi del guardiano** (1.12.4) **[deciso]** (Marco): con Proiettili incendiari e/o Proiettili gravitazionali i colpi si alternano nei colori dei tipi attivi
  (fisico bianco, fuoco arancione, force viola), uno per colpo in ordine; il Clone speculare (che non ha queste combo) resta bianco, il Colpo caricato giallo. Solo disegno.
- Sky Guard (revisione 1): mini-missile esplosivo = area piena del missile principale (30 px, cresce con “Raggio d’impatto”) al 35% del danno;
  Missili incendiari = bruciatura 3 s a 6 al secondo su chi è colpito dall’impatto; Bruciatura intensa = +60% su tutte le bruciature della Sky Guard
  (anche area infuocata e scia); Combustione = esplosione di 40 px al 60% del danno del missile, solo per chi muore con una bruciatura **della Sky Guard**
  (scelta di Marco), può fare esplodere a catena altri bruciati; Doppio impatto = seconda esplosione dopo 0,5 s al 60%, senza mini-missili né area infuocata  **[da rivedere]**
- Laser: spazzata di **3 s** su 180° **[deciso]**; mini-raggi sfalsati di circa 10°, larghi il 60%, danno 40% del raggio principale (70% con la chain lv2),
  indebolimento 2,5 s dai raggi fissi (non dalla spazzata). I rimbalzi valgono solo per il raggio principale **[deciso]**; i mini-raggi li usano
  dal lv3 della chain e solo allora pagano il −20% per pila  **[da rivedere]**
- Laser (revisione 3, cambiata nella 1.25.3): un raggio che rimbalza non attraversa la cupola: quando, dopo un rimbalzo, la rientra, **rimbalza sul suo bordo** come sui bordi dello schermo (riflessione sulla normale dell’ellisse, come il Firewheel) e il rimbalzo conta tra quelli dei “+1 rimbalzo”; finiti i rimbalzi, il tratto che arriva alla cupola si ferma sul bordo. Il primo tratto, che parte da dentro la cupola, esce normalmente. Vale per il raggio principale e per i mini-raggi con la chain lv3. **[deciso]** (Marco, 26/11/2026: prima il raggio si fermava sulla cupola e non rimbalzava più, segnalato come bug) · tracciamento **[Claude]**
- Disruption Drone: campo 6 s, ricarica 8 s da quando finisce, danno 8 per colpo, colpo ogni 1 s (0,6 s con il lv3), altezza base ±16 px, arretramento 90 px  **[Claude]**
- Disruption Drone: teletrasporto lv3 = 20% della vita attuale; scarica = 3× danno del campo, seconda dopo 0,4 s, stack azzerati dopo la scarica  **[Claude]**
- Disruption Drone (revisione 1): Esplosione finale = 3× il danno di un colpo del campo su tutta la fascia; Campo attrattivo = danno +40% e a ogni colpo
  il nemico fa metà della strada verso la linea centrale del campo (anche verso il basso; non i boss)  **[da rivedere]**
- Aeroblast: schegge al 30% del danno, seconda salva dopo 0,5 s, mine di 25 s, doppia esplosione al 60% dopo 1 s  **[Claude]**
- **Mine** (Aeroblast, combo del guardiano, Barriera minata; 1.12.0) **[deciso]** (Marco): disegno grande il doppio e contatto a 16 px dal centro (prima 8), esplosione sempre di 34 px; **al massimo 25 mine a schermo** (oltre, la nuova non nasce). Nessuna nuova taratura per questo.
- Aeroblast (revisione 1): Esplosioni ampie = raggio 40 → 56 px; Gittata massima = altri +30% della portata base, che si somma a Gittata estesa (260 → 338 → 416 px)  **[da rivedere]**
- Thunderbolt: fulmine ogni 1,6 s, ramificazioni al 50%, sfera sul campo 30% per 4 s  **[Claude]**
- **Thunderbolt, grafica** **[deciso]** (Marco): quando parte il fulmine verticale, la sfera da cui esce si ferma e riprende subito la corsa sulla barriera, così sfera e fulmine sono una cosa sola.
  Durata del fermo **[Claude]**: quella del fulmine (0,18 s); con il Doppio fulmine fino al secondo (0,38 s). Nessun effetto sul danno; l’aura delle Sfere pungenti continua. Vale per entrambe le grafiche.
- Thunderbolt (revisione 1): paralisi della chain **30% per 1 s** (1,5 s al lv2) **[deciso]**; Scossa continua = un colpo ogni 0,3 s al 25% del danno del fulmine
  finché dura la paralisi; Ramificazioni debilitanti = ramificazioni al 75% invece del 50%; Paralisi totale = +30% di danno a fulmine e ramificazioni;
  Doppio fulmine = 50% di un secondo fulmine dopo 0,2 s nello stesso punto; Fulmini corrosivi = vulnerabilità 2,5 s a tutti i danni dal fulmine principale  **[da rivedere]**
- Beam: durata 1,8 s, ramificazioni entro 220 px  **[Claude]**
- Beam (revisione 1): Attrazione = le ramificazioni sono tirate verso il bersaglio principale da cui partono; Base esplosiva = esplosione di 40 px ogni 0,5 s
  sul bersaglio principale, al 50% del danno al secondo; Raggio amplificato = +70% al secondo sul solo bersaglio principale (al 200% in circa 1,4 s,
  al 400% in circa 4,3 s), si riparte da 100% a ogni attivazione; Raggio vorace = +25% della durata per uccisione del bersaglio principale, fino al doppio;
  Cacciatore di boss = +50% di danno a mini-boss e boss  **[da rivedere]**
- Firewheel: durata 5 s, 2 mini-droni, sosta 2,5 s, scia 2 s (4 s con la chain lv3 **[deciso]**)  **[Claude]**
- Firewheel (revisione 2): Scia combustibile = chi tocca la scia subisce +30% da tutti i danni da fuoco per 2 s; Fiamme intense = +60% sulle bruciature
  di questa torre (scia e mini-droni); Fiamme roventi = danno del lanciafiamme +60% (anche mini-droni); Fiamma crescente = +10% per ogni nemico diverso
  toccato dal drone, fino a ×2 (vale per ogni drone, si riparte a ogni lancio); Raffreddamento = −5% della ricarica successiva per ogni nemico diverso
  colpito dal lancio, fino a −50% (ricarica 6,5 s → 3,25 s)  **[Claude]**
- Hive: danno base del colpo **20** (12 fino alla 1.42.0) **[deciso]** (Marco, 10/12/2026, per compensare la ricarica da fine droni; misura in § 5); 3 droni base, 4 colpi base (+2 per pila), droni che sparano entro **62 px** (prima 125) **[deciso]** e si avvicinano fino a 45 px, onda 130 px circa ±35° (182 px con Onda ampia), evoluzione 1→2→4 proiettili. Sciame 35% = probabilità che a fine vita un drone ne lanci uno nuovo; resistenza 30% = probabilità che un drone, finiti i colpi, ne riceva altrettanti  **[Claude]**
- **Hive, evoluzioni** (1.12.2) **[deciso]** (Marco): dopo l’evoluzione al lv2 il drone spara ancora **almeno 2 colpi**, al lv3 **almeno 3** (se gliene restano di più, restano quelli). **Colpi visibili**: ogni proiettile vola in 0,14 s dal drone al nemico (il danno resta immediato), a ventaglio se sono più di uno; lv1 punto viola, lv2 rombo lilla più grande, lv3 stella rosa con alone **[Claude]** (aspetto).
- Hive (revisione 2): i droni **non hanno una durata**, restano finché non hanno sparato tutti i colpi **[deciso]** (spariscono comunque a fine ondata);
  Colpi di forza = knockback di 8 px per colpo; Droni kamikaze = finiti i colpi il drone vola verso il nemico più vicino (260 px/s, al massimo 3 s)
  ed esplode in un raggio di 40 px al doppio del danno di un colpo; con Resistenza si tira prima Resistenza  **[Claude]**
- **Hive, ricarica e bersagli** **[deciso]** (Marco, 06/12/2026):
  1. **Ricarica da quando finisce**: la ricarica (7,0 s) non parte al lancio ma quando è sparito l’ultimo drone lanciato dalla torretta; finché ce n’è uno vivo
     la torretta è occupata e non lancia di nuovo, come il Disruption Drone. Il drone è vivo anche durante il volo dei Droni kamikaze (al massimo 3 s) e durante i colpi extra di Resistenza.
  2. **Droni “bonus”**: i droni nati da Sciame (nuovo drone a fine vita) e quelli delle combo (Laser + Hive, Railgun + Hive) non tengono occupata la torretta; contano solo i droni del lancio.
  3. **Bersagli su tutto lo schermo**: per tutta l’ondata i droni si avvicinano a qualunque nemico vivo sullo schermo (non solo a quelli vicini al punto di lancio) e sparano entro 62 px;
     si fermano solo se in tutto lo schermo non c’è nessun nemico (che possono vedere: l’Hive non colpisce gli invisibili). La ricarica dipende solo dai droni vivi (punto 1).
  Nel codice: `busy(s, 1)` per ogni drone lanciato da `hiveFire` (`own`), `busy(s, -1)` una sola volta in `die()` (colpi finiti, kamikaze esploso, kamikaze senza bersagli);
  a fine ondata (campagna) `startWave` azzera `busy` e i droni.
- Railgun: perforazione base 3, divisione a ±20°, Slancio +15% per nemico  **[Claude]**
- Railgun (revisione 2): esplosione base 30 px al 50% del danno del colpo; Carica esplosiva = +15% di danno per ogni perforazione ancora disponibile
  al momento dell’impatto; Deflagrazione = +10% di raggio per perforazione disponibile; Esplosioni a catena: il k-esimo colpito esplode con probabilità
  100% − 20% × (k − 1) (80%, 60%, 40%, 20%, poi più nulla); vale anche per i proiettili divisi; Impatto stordente = paralisi 0,8 s;
  Colpo critico = 30% per ogni nemico colpito, danno del colpo ×1,5 (non dell’esplosione)  **[Claude]**
- Teslacoil: carica 0,7 s, sfera statica 2 s (3,5 s al lv3), esplosione a catena su 5 nemici al 40%  **[Claude]**
- Teslacoil (revisione 2): il “tempo di ricarica” della chain Sovraccarico è letto come la **carica** prima del tiro (0,7 → 1,2 → 1,7 → 2,7 s), durante la
  quale la sfera cresce sulla bobina; per ogni 0,5 s di carica in più: raggio +30% (dal lv1) e danno +30% (dal lv2), quindi al lv3 raggio ×2,2 e danno ×2,2.
  Sfera carica = danno della sfera ×1,6; Esplosione ampia = raggio +40%; Esplosioni paralizzanti = 30% per 1 s, come il Thunderbolt **[deciso]**.
  Proiettile disegnato come un fulmine globulare (alone tremolante e archi)  **[Claude]**
- Teslacoil (revisione 3): la Sfera statica è disegnata come il proiettile (fulmine globulare con alone tremolante e archi), alla dimensione della sua area, senza coprire i nemici; danno e area invariati. **[deciso]** (lo stile) · dettagli **[Claude]**
- Gravity Vortex Gun: wormhole 4 s (6 s con Varchi stabili)  **[Claude]**
- Gravity Vortex Gun (revisione 2): Buco nero iperdenso = danno +50%; Buco nero lento = avanza a 80 px/s invece di 130 (stesso percorso, più tempo sui nemici);
  Collasso crescente = danno e attrazione crescono con la strada fatta, fino a ×2 a fine percorso (e da fermo)  **[Claude]**
- Gravity Vortex Gun (revisione 3): Percorso più lungo = +20% per pila (prima +30%), base 253 px invariata (3 pile = 405 px, prima 480).
  Il potenziamento di questa carta dall’albero (§ 16) non allunga più il percorso: dà +2% di danno dei buchi neri per pila e per livello del nodo (max +30%).
  Il Vortex parte con nemici entro max(portata 260 px, percorso): comportamento invariato. **[deciso]** (Marco) · valori **[Claude] [da rivedere]** (da misurare con i bot)
- Laser (revisione 2): Raggi penetranti = a ogni attivazione, ogni nemico toccato ha il 30% di subire tutto il danno del laser senza resistenze
  (anche dalla spazzata); senza resistenza non cambia nulla  **[Claude]**
- Beam (revisione 2): Ramificazione estesa = 3 ramificazioni invece di 2  **[Claude]**
- Guardiano: intervallo 0,15 s e danno 7 per colpo (**3,5 dalla 1.43.0**, § 16 “Torrette essenziali”); ventaglio 4 proiettili al 30%, esplosioni al 70% raggio 30 (39 con la chain lv3; tolta “Esplosioni ampie”), rimbalzo sui bordi (sotto), colpo pesante ×1,6 con knockback 1,5 px per colpo (4,5 in frenesia)  **[da rivedere]**
- Combo del guardiano (Marco ha deciso effetti e condizioni; numeri e dettagli di Claude):
  Proiettili incendiari e Proiettili gravitazionali = ogni proiettile (anche del Ventaglio) fa in più il 20% del suo danno come fuoco / force, senza bruciatura (con un ranger di conversione non cambia, né vale sugli invisibili: § 17);
  Laser rotante = 3% per salva; segmento di 110 px centrato sul bersaglio colpito, che lo segue finché vive; 2 giri in 3 s; uno alla volta;
  danno, larghezza, Raggi debilitanti, Sfruttare i debuff, Debuff prolungati e Raggi penetranti come la torretta; con Raggi multipli 2 mini-raggi
  a ±60° (danno dei mini-raggi della torretta); niente rimbalzi né spazzata;
  Colpi distruttivi = 10% per salva, uno stack sul nemico colpito, con la scarica della torretta se c’è (danno della scarica = quello della torretta);
  Posamine = 5% per salva, mina della torretta (danno, Mine d’urto, Mine potenziate) dove colpisce il primo proiettile; al massimo 5 mine del guardiano insieme;
  Colpi ramificati = 5% per salva; dal nemico colpito partono le ramificazioni della torretta: 4 (6 con Ramificazione II) entro 130 px, stesso danno
  ed effetti (Ramificazioni debilitanti, Paralisi totale);
  Mira amplificata = +25% al secondo sullo stesso bersaglio, fino a +50% in 2 s, si azzera cambiando bersaglio (vale anche per il Ventaglio);
  Mini-drone di scorta = 3% per salva; mini-drone della torretta (durata, danno, Mini-droni incendiari e potenziati, Fiamme roventi) che parte dal guardiano;
  al massimo 3 insieme; non ferma la ricarica della torretta e non conta per Raffreddamento;
  Clone speculare (revisione 4) = specchia ogni salva del guardiano: posizione e direzione riflesse rispetto al centro, senza un bersaglio proprio e senza seguire l’impostazione del bersaglio,
  anche se da quel lato non ci sono nemici (premendo specchia allo stesso modo). Stessa cadenza e stessi proiettili, 50% del danno; replica Ventaglio, chain e level up del guardiano
  (perforazione, Rimbalzo, esplosioni, Colpo pesante con il suo knockback, frenesia), **non le combo** **[deciso]**; disegnato trasparente;
  Proiettili frammentati = 10% per proiettile (non Ventaglio), una volta per proiettile: due frammenti al 50% del danno verso i nemici più vicini
  non ancora colpiti (entro 200 px, altrimenti a ±20°), senza perforazione né rimbalzo;
  Colpo caricato = un proiettile in più ogni 40 salve, danno ×2 (×3 in tutto con Colpo pesante, scelta di Marco); eredita i “+1 rimbalzo” della
  Teslacoil (senza il −15%), di nemico in nemico (dalla 1.14.4 il Rimbalzo del guardiano è sui bordi e vale anche per lui); disegnato più grande e giallo  **[da rivedere]**;
  dalla 1.43.2 **ben visibile**, come un colpo d’energia caricato (Marco, 10/12/2026): grossa sfera di plasma giallo allungata nel verso del moto, nucleo bianco, alone che pulsa e coda di luce che si assottiglia
  (in HD-2D sfera a pixel che crepita, coda a pixel e luce forte) **[deciso]** · forma e misure **[Claude]**
- Tiro premendo (dalla 1.24.1 di nuovo in colonna, § 2): i proiettili partono in verticale e proseguono fino al bordo dello schermo, colpendo chi è nella colonna; il mirino diventa giallo quando nella colonna c’è qualcosa da colpire (nella revisione 4 agganciava un nemico entro 45 px). Ventaglio e combo come in automatico (il Ventaglio si apre attorno alla direzione della salva). Il Clone speculare specchia la salva. **[deciso]** · colore del mirino **[Claude]**
- **Braccio del cannone (1.43.3)** **[deciso]** (Marco, 10/12/2026): il braccio destro del guardiano, con il cannone, ruota sulla spalla verso il bersaglio
  e i colpi (anche Ventaglio, Colpo caricato e Clone, che specchia) partono dalla bocca del cannone dove punta il braccio. Premendo il braccio torna subito dritto (tiro in colonna);
  senza bersaglio torna piano dritto. La scelta del bersaglio non cambia (dal cannone a braccio dritto, `GUN`). Il braccio sinistro piegato segue la mano sull’attacco del cannone e passa davanti alla testa, in tutte e due le grafiche (in HD-2D dalla 1.43.4, prima passava dietro; deciso da Marco).
  Valori **[Claude]** fino alla 1.54 (dalla 1.55.0 vedi “Guardiano ridisegnato”): spalla a (6, −26) dal piede, bocca a 30 px lungo il braccio (a braccio dritto è `GUN`), al massimo ±70° dalla verticale, 14 rad/s (`ARM`);
  in HD-2D il braccio col cannone è ridisegnato a pixel a passi di 6°. Il braccio sinistro non si allunga: quando l’attacco del cannone è troppo lontano (verso destra, oltre circa 20° in HD-2D e 35° nella classica) la mano si ferma, col braccio teso verso di lui.
  Effetto sul bilanciamento: nessuno misurato (i colpi partono al più una ventina di px più in là e inseguono comunque il bersaglio).
- **Guardiano ridisegnato (1.55.0)** **[deciso]** (Marco, 17/12/2026), in tutte e due le grafiche con le stesse misure:
  - **di fronte quando è fermo, di profilo quando si sposta** (cammina o corre di lato, verso dove va); più basso: circa 48 px senza antenna (prima 60);
  - visiera col riflesso leggero e la riga accesa, pettorale chiaro col nucleo a rombo, pannelli e cuciture della tuta, spalline, ginocchiere e stivali; il braccio libero pende lungo il fianco col pugno chiuso (non tiene più il cannone);
  - **braccio del cannone in due pezzi** (non più rigido): dalla spalla (7, −30) il braccio di 8 px va al gomito, inclinato di metà della mira (a braccio dritto è verticale: la bocca resta a 7 px dal centro come prima, quindi la colonna del tiro premendo non cambia; il casco è spostato di 1 px a sinistra per non coprire la visiera);
    dal gomito il cannone di 15 px punta dove mira e i colpi partono dalla bocca (`ARM`, `armJoints`, `muzzle`); `GUN` è la bocca a braccio dritto, da cui si sceglie il bersaglio e si mira in colonna.
    Di profilo la spalla è quasi al centro (±1,5 px) e il gomito va in avanti (1,15 rad), così il cannone passa davanti alla visiera; la logica lo sa da `player.movedT`
    (0,15 s dopo l’ultimo spostamento) e `player.face`. Massimo ±70° e 14 rad/s come prima;
  - in frenesia la tuta resta blu: cambiano visiera (calda), strisce di casco, spalline e ginocchiere (arancioni) e luci;
  - animazioni (solo disegno): respiro (busto su di 1 px), rinculo dopo ogni colpo (cannone indietro di 2 px poi 1 px, 0,1 s in tutto, lampo più grande),
    passo sotto i 200 px/s e corsa sopra (falcata più lunga, busto inclinato, polvere dietro i piedi).
  Forme, colori, misure e tempi **[Claude] [da rivedere]**. Bilanciamento: nessun effetto misurato (la bocca a braccio dritto si abbassa di 3 px; livello 30, 30 partite per versione coi semi 100–129: 11 vinte col guardiano nuovo, 9 con quello di prima).
- **Rimbalzo del guardiano e del Clone (1.14.4)** **[deciso]** (Marco): come il raggio del Laser, un proiettile che tocca un bordo dello schermo (lati e alto) rimbalza indietro
  con la traiettoria riflessa (angolo di uscita uguale a quello di entrata, come `trace()`), senza limite di rimbalzi, e prosegue finché non esaurisce le perforazioni
  (con 0 perforazioni si ferma al primo nemico colpito). Dopo un rimbalzo smette di inseguire il bersaglio. Non vale per Ventaglio e frammenti.
  Prima (fino alla 1.14.3) il Rimbalzo cercava, finite le perforazioni, un altro nemico entro 180 px (una volta).
  Cupola (1.25.3, come il Laser **[deciso]** Marco): un proiettile che, dopo un rimbalzo, rientra nella cupola **rimbalza sul bordo** (riflessione sulla normale dell’ellisse) e smette di inseguire il bersaglio;
  quindi un colpo che rimbalza in alto e torna giù senza colpire nessuno risale, finché non esaurisce le perforazioni o la sua durata (6 s). Vale anche per il Colpo caricato.
  Disegno (1.43.1, **[deciso]** Marco): dopo il primo rimbalzo (sui bordi o sulla cupola) il proiettile è disegnato al **60% di opacità** (anche l’alone del Colpo caricato e, in HD-2D, la luce), per non affollare lo schermo; col Clone si somma alla sua trasparenza.
  Fino alla 1.25.2 (revisione 4) si fermava sul bordo e spariva al passaggio. La misura che segue è di allora: Misura leggera (60 partite per bot, random / smart): muro 20 30 / 43%, muro 50 58 / 50%.
- Guardiano (disegno, revisione 4): soldato futuristico visto di spalle, elmetto integrale con antenna e visore che si intravede ai lati, tuta spaziale con zaino; braccio destro alzato e teso che finisce in un cannone cibernetico con linea di energia (la bocca, `GUN` = 7 px a destra e 56 px sopra i piedi, è il punto da cui partono i colpi), braccio sinistro piegato con il gomito in fuori che afferra l’attacco del cannone. In frenesia la tuta diventa arancione. Il Clone speculare è lo stesso disegno specchiato e trasparente. Sotto i piedi livello e carte (“L2 1/3”, “★” al massimo), come per le torrette ma in bianco, una riga più in alto delle etichette delle torrette, e **segue il guardiano** (resta dentro lo schermo). **[deciso]** (la figura, descritta da Marco) · disegno, posizione e colore dell’etichetta **[Claude]**
- Combo del guardiano, nomi delle carte (Marco ha dato solo gli effetti): Proiettili incendiari, Laser rotante, Colpi distruttivi, Posamine,
  Colpi ramificati, Mira amplificata, Mini-drone di scorta, Clone speculare, Proiettili frammentati, Colpo caricato, Proiettili gravitazionali  **[da rivedere]**
- Combo del guardiano, letture di Claude: “torretta di lv2” = basta la torretta al livello 2, il guardiano può essere al livello 1;
  “scelta chain X” = la torretta ha la voce lv1 di quella chain  **[da rivedere]**
- **Combo tra due torrette** (principale + secondaria, chain richiesta). Effetti **[deciso]** (Marco); nomi delle carte **[Claude] [da rivedere]**.
  Dove non c’è un numero valgono quelli della chain della secondaria.
  1. Sky Guard + Disruption Drone (Teletrasporto) · *Missili teletrasportanti*: i missili possono teletrasportare i bersagli.
  2. Sky Guard + Aeroblast (Salva di schegge) · *Missili a schegge*: partono anche mini-missili che seguono la chain.
  3. Sky Guard + Teslacoil (Sovraccarico) · *Missili sovraccarichi*: missili caricati e potenziati; la carica allunga il ciclo di sparo (voluto).
  4. Firewheel Drone + Disruption Drone (Distruzione) · *Droni distruttivi*: drone e mini-droni causano distruzione.
  5. Firewheel Drone + Gravity Vortex Gun (Buco nero statico) · *Drone collassante*: a fine durata lascia un buco nero statico nella posizione finale; con mini-droni, probabilità che ne lascino uno anche loro.
  6. Firewheel Drone + Teslacoil (Sfera statica) · *Drone elettrostatico*: genera sfere statiche quando colpisce i nemici (max 5).
  7. Laser + Sky Guard (Missili incendiari) · *Raggi incendiari*: il laser principale e i suoi rimbalzi bruciano i colpiti.
  8. Laser + Hive (Sciame) · *Raggi a sciame*: i bersagli colpiti dal laser possono generare un drone.
  9. Laser + Railgun (Proiettile esplosivo) · *Raggi esplosivi*: tutti i bersagli colpiti dal laser esplodono; **dalla 1.59.0 al 35% del danno della Railgun (45% con Carica esplosiva, 55% con Esplosioni a catena; prima 50 / 65 / 80)** **[deciso]** (Marco, 21/12/2026: ridurre la potenza, anche della 30) · percentuali **[Claude] [da misurare]**; Deflagrazione +10% di raggio (percentuali del danno della Railgun, la secondaria).
  10. Beam + Sky Guard (Frammentazione) · *Raggio frammentante*: il raggio genera mini-missili che seguono la chain.
  11. Beam + Railgun (Proiettile diviso) · *Raggio diviso*: il raggio si ramifica ulteriormente (con più raggi, tutti); Slancio: più danno per ogni bersaglio già colpito dal raggio.
  12. Beam + Thunderbolt (Fulmini ramificati) · *Raggio fulminante*: ogni bersaglio colpito dal raggio attira un fulmine ramificato che parte dalla sfera più vicina (anche obliquo); colpisce 1 volta, 2 con Ramificazione II; Ramificazioni debilitanti indeboliscono.
  13. Disruption Drone + Laser (Raggio spazzante) · *Campo laser*: i droni a bordo schermo emettono un laser orizzontale che li collega; Spazzata rallentante rallenta ulteriormente; Doppia spazzata: danno doppio.
  14. Disruption Drone + Beam (Raggio amplificato) · *Campo amplificato*: il danno del campo cresce nel tempo fino al 200%; Amplificazione continua: tetto 300%; Amplificazione massima: 400%.
  15. Disruption Drone + Aeroblast (Salva di schegge) · *Campo a schegge*: i droni a bordo schermo sparano una salva di schegge verso l’interno.
  16. Hive + Firewheel Drone (Scia di fuoco) · *Droni incendiari*: i droni lasciano una scia di fuoco che segue la chain.
  17. Hive + Beam (Raggio amplificato) · *Droni a raggio*: i droni emettono un raggio che segue la chain, danno Force; danno di partenza = un colpo del drone (× numero di proiettili); i colpi del drone diventano i colpi del raggio (drone da 6 colpi = il raggio colpisce 6 volte); disegnato come raggio nel colore del livello del drone.
  18. Hive + Teslacoil (Sfera statica) · *Droni statici*: i nemici a contatto con i droni subiscono il danno di una sfera statica (scintille dai droni); danno nel tempo, maggiore con Sfera carica e ancora con Sfera persistente; Sfera rallentante rallenta chi è a contatto.
  19. Gravity Vortex Gun + Sky Guard (Missili incendiari) · *Buco nero incendiario*: il buco nero brucia, come la chain.
  20. Gravity Vortex Gun + Beam (Raggio ramificato) · *Buco nero ramificato*: dopo il suo bersaglio il buco nero ne colpisce altri, anche fuori traiettoria ma solo verso l'alto o ravvicinati, mai verso il basso; Attrazione: più potere attrattivo; Ramificazione estesa: un bersaglio in più; Base esplosiva: esplosioni sui colpiti.
  21. Gravity Vortex Gun + Thunderbolt (Fulmini paralizzanti) · *Buco nero paralizzante*: i nemici colpiti possono restare paralizzati; Paralisi prolungata e Scossa continua come la chain; Paralisi totale dà solo danno +30%.
  22. Aeroblast + Laser (Raggi multipli) · *Esplosioni a raggi*: i proiettili possono generare un laser rotante (come quello del guardiano) con 2 raggi che ereditano il danno dalla chain; Raggi debilitanti indeboliscono; Mini-raggi rimbalzanti aggiunge un raggio.
  23. Aeroblast + Gravity Vortex Gun (Buco nero statico) · *Colpi singolari*: genera buchi neri statici quando colpisce i nemici.
  24. Aeroblast + Thunderbolt (Fulmini ramificati) · *Colpi fulminanti*: come la 12, per i bersagli colpiti dai proiettili.
  25. Railgun + Firewheel Drone (Mini-droni) · *Proiettili a mini-droni*: i bersagli colpiti possono generare 1 mini-drone rimbalzante per nemico colpito.
  26. Railgun + Hive (Sciame) · *Proiettili a sciame*: i bersagli colpiti possono generare un drone.
  27. Railgun + Gravity Vortex Gun (Wormhole) · *Proiettili a wormhole*: possono aprire un wormhole sul primo nemico colpito e uno in uscita sull’ultimo.
  28. Thunderbolt + Firewheel Drone (Scia di fuoco) · *Fulmini di fuoco*: i fulmini lasciano una scia di fuoco.
  29. Thunderbolt + Hive (Onda iniziale) · *Fulmini d’urto*: i fulmini causano knockback; Onda ampia e Onda finale lo aumentano; Onda rallentante rallenta.
  30. Thunderbolt + Railgun (Proiettile esplosivo) · *Fulmini esplosivi*: tutti i nemici colpiti dai fulmini esplodono, valori come la 9 (35 / 45 / 55% dalla 1.59.0).
  31. Teslacoil + Laser (Raggi multipli) · *Sfere a raggi*: come la 22, con i proiettili elettrici.
  32. Teslacoil + Disruption Drone (Teletrasporto) · *Sfere teletrasportanti*: i proiettili elettrici possono teletrasportare.
  33. Teslacoil + Aeroblast (Mine) · *Sfere minate*: i proiettili elettrici generano una mina (scala con la chain; vale il tetto di 25 mine).
- **Combo tra due torrette, numeri provvisori** **[Claude] [provvisorio]** (da misurare con i bot): probabilità del 10% per bersaglio colpito nei n. 8 e 26, per colpo nei n. 22, 23 e 31, per proiettile nel n. 27 (serve almeno 2 nemici colpiti), 10% anche nel n. 25;
  25% per i mini-droni del n. 5. Rampa del n. 14: +70% al secondo, come il Beam. Nel n. 20: 2 bersagli in più (3 con Ramificazione estesa), “ravvicinati” = entro 130 px. Knockback del n. 29: raggio dell'onda dell’Hive
  (130 px, 182 con Onda ampia), Onda finale +30%. Le scie dei n. 16 e 28: al massimo 5 a schermo per combo.
- **Combo tra due torrette, letture di Claude nel codice** (1.15.0) **[Claude] [da rivedere]**:
  danno e tipo della secondaria per tutto ciò che la combo genera (esplosioni, bruciature, fulmini, schegge, mine, sfere, buchi neri, droni, scie); il proiettile della principale
  tiene il suo (n. 20 e 21: danno del buco nero). Tetto di 5 a schermo anche per le sfere statiche del n. 6. Nel codice: carte `K` nella lista `ups` della principale
  (livello 2, condizione = voce chain della secondaria), effetti con `kOn(s, id)`, che restituisce la secondaria.
  1 e 32: un tiro di teletrasporto per colpito dall’impatto del missile principale (non mini-missili né Doppio impatto) o dall’esplosione della sfera (anche dopo un rimbalzo).
  2: 5 mini-missili per impatto, danno delle schegge (30% dell’Aeroblast, fisico), Schegge d’urto 10 px, Doppia salva dopo 0,5 s.
  3: per ogni 0,5 s di carica in più della Teslacoil raggio +30% (×1,3 · ×1,6 · ×2,2) e, con Carica potenziata, danno +30%; la carica si aggiunge alla ricarica (3 s → 3,5 · 4 · 5 s); missili con alone elettrico.
  4 e 6: a ogni passaggio (quando il drone torna a toccare un nemico) 1 stack o 1 sfera statica (raggio dell’esplosione della Teslacoil); solo i droni lanciati dalla torretta,
  non i mini-droni del guardiano o del n. 25. 5: buco nero fermo con durata e danno della chain, raggio e attrazione della Vortex. 7 e 19: bruciatura della Sky Guard (3 s, 6/s, Bruciatura intensa, Combustione).
  8 e 26: drone di livello a caso fino a quello permesso da Sciame II / III, che non lancia altri droni.
  9 e 30: esplosione di 30 px (+10% con Deflagrazione, fisso perché non ci sono perforazioni); nel n. 9 per ogni raggio (principale e mini-raggi), una volta per bersaglio e per attivazione;
  nel n. 30 su chi è colpito dal fulmine e dalle ramificazioni.
  10: alla prima volta che il raggio tocca un bersaglio (per attivazione) partono da lui 3 / 6 / 9 mini-missili della Sky Guard (35%, Mini-missili esplosivi).
  11: una ramificazione in più da ogni bersaglio principale (anche senza Raggio ramificato); con Doppia divisione si divide ancora ogni primo ramificato; Slancio +15% per passo (×1,15 · ×1,3).
  12 e 24: il fulmine è una ramificazione del Thunderbolt (50%, 75% e indebolimento con Ramificazioni debilitanti, paralisi con Paralisi totale), uno per bersaglio a ogni attivazione (12)
  o a ogni colpo (24); il secondo colpo dopo 0,15 s; senza sfere parte dall’alto.
  13: laser largo come quello del Laser (8 px, 16 con Raggio largo), 18 danni al secondo come la spazzata (×2 con Doppia spazzata); “rallenta ulteriormente” letto come rallentamento
  di 1,5 s che resta anche fuori dal campo (il rallentamento non si somma). 14: la rampa parte quando i droni arrivano ai lati.
  15: una salva di 5 schegge per lato quando i droni arrivano ai lati (di nuovo dopo 0,5 s con Doppia salva), verso i nemici da quella parte.
  16: un punto di scia ogni 22 px di strada del drone. 17: amplificazione per drone (+70% al secondo tra un colpo e l’altro, tetto 200%, 400% con Amplificazione massima;
  Amplificazione continua: non si azzera cambiando bersaglio); le onde di Onda iniziale e Onda finale restano onde.
  18: contatto = entro 45 px dal drone (la distanza a cui si ferma) più il raggio del nemico; 12 danni al secondo, ×1,6 con Sfera carica, ×1,75 con Sfera persistente (rapporto 3,5 / 2 delle durate).
  20: il buco nero va verso il suo bersaglio; raggiunto, passa al più vicino entro 130 px non più in basso, altrimenti al più vicino più in alto; il percorso si allunga quanto serve;
  Attrazione = attrazione ×1,5; Base esplosiva = esplosione di 40 px al 50% del danno al secondo del Beam su ogni bersaglio raggiunto. 21: un tiro di paralisi per nemico e per buco nero.
  22 e 31: laser rotante di 110 px che segue il primo colpito, 2 raggi a croce (3 a 60° con Mini-raggi rimbalzanti) al danno dei mini-raggi; solo se il colpo prende qualcuno. 23: idem.
  25: mini-drone della Firewheel (durata, danno, Mini-droni incendiari e potenziati), che non ferma la torretta. 27: si decide a fine corsa del proiettile; varchi con durata, ingresso e uscita della chain.
  28: scia lungo tutto il fulmine verticale (un punto ogni 22 px), non sulle ramificazioni.
  29: “raggio dell’onda” letto come area: chi è entro 130 px (182 con Onda ampia) da un colpito è spinto indietro di 16 px come dall’onda dell’Hive (20,8 con Onda finale), una volta per fulmine. **[deciso]** (Marco: lettura confermata, non 130 px di spinta)
  33: mine dell’Aeroblast a ogni esplosione della sfera (2 con Più mine), anche senza colpiti.
- Stati: vulnerabilità +25% danno subito, indebolimento −35% danno inflitto, rallentamento −50%, paralisi = stop, bruciatura nel tempo  **[Claude]**
- Boss: resistenze scelte da Claude, variabili per boss (mini-boss spinte 40-80% e stati 25-55%; finale 85% e 60%); boss finale vita base 400 al livello 10, 2250 al 20, 1450 al 30, dal 40 con la formula del § 5, danno alla cupola 8; mini-boss vita 480, danno 9  **[da rivedere]**
- Cupola larga (revisione 3): il profilo di collisione ha raggio orizzontale 215 px (prima 172), altezza invariata. Vale per il contatto dei nemici (ai bordi ora si fermano a circa y 517 invece di 550), per il bordo su cui rimbalza il laser (fino alla 1.25.2 i raggi si fermavano lì) e per il punto in cui nascono le mine. **[Claude]** (da rivedere dopo la misura) Le sfere orbitanti del Thunderbolt seguono il profilo nuovo, ma solo nella parte visibile (da x≈12 a x≈348): l’arco su cui si muovono si accorcia, così non escono dallo schermo. **[deciso]** (seguire il profilo nuovo) · limite all’arco visibile **[Claude]**
- Firewheel Drone (revisione 3): il drone non attraversa la cupola. Parte da dentro (dalla torretta) ed esce; poi il bordo della cupola è un muro e rimbalza, come sui bordi dello schermo. **[deciso]** (il drone) · lo stesso per i mini-droni **[Claude]** (lettura)
- Cristalli (`wisp`): velocità base da 72 a 60 px/s (restano il nemico più veloce; a ondata 20 circa 77 px/s invece di 92). Vita, danno e numero invariati. **[deciso]** (la riduzione) · 60 **[Claude]** (da misurare con i bot)

Interpretazioni di Claude **confermate**: Disruption Drone lv3 “aumento intervallo del danneggiamento” = danneggia più spesso (ogni 0,6 s);
Gravity Vortex Gun, “75% dello schermo” = 75% dell’altezza (percorso 253 px → 480 px con 3 pile); Hive, un “colpo” è una raffica
(i proiettili per colpo non contano nel limite di 10 colpi); “knockdown” del guardiano = knockback.

## 11. Decisioni aperte

- **Combo tra due torrette**: definite in § 3 e § 10. Aperti: nomi delle carte, numeri provvisori (§ 10) e tipo di danno (proposta: della secondaria).
  Da misurare con i bot (carte offerte e prese per partita): con la condizione sulla chain della secondaria è probabile che escano meno di una volta a partita. **[da misurare]**
  Prima misura leggera (1.15.0, 10 partite per bot, random / smart; carte offerte dopo le ondate, prese anche dai mini-boss): livello 15 pool libero 0,3 / 0,1 offerte a partita
  (prese 0,2 / 0,1); livello 25 pool libero 0 / 0; livello 25 pool completo 0,1 / 0,3 (prese 0 / 0,1). Per confronto, combo del guardiano offerte 0,1-0,5 a partita.
  Conferma: escono molto meno di una volta a partita. Nessun valore cambiato; se vanno rese più frequenti, le leve sono il peso delle carte combo (0,4) e le condizioni. **(aperto)**
- **Chain alternativa dimezzata e rinnovo senza ripetute** (§ 3, § 15; 1.24.0) **[da misurare]**: chain offerte per offerta e prese per partita, prima e dopo (divise per fase della partita); combo offerte e prese;
  ripetute dopo il rinnovo (stima illustrativa di Claude, non misurata: 24–37% di almeno una ripetuta con pool di 26–44 carte). I bot non usano il rinnovo (senza Modulo 21 non ne hanno):
  nella misura è forzato. Prima misura leggera (`tests/tools/carte-stat.js`, 60 partite per livello, random + smart, stessi semi prima → dopo):
  pool libero (15 e 25) **nessuna differenza**: la lv1 alternativa non è mai sceglibile (l’altra chain è bloccata dall’albero). Pool completo, livello 25 / 30 (fasi ondate 1-6, 7-13, 14-20):
  chain per offerta 0,46 → 0,44 / 0,42 → 0,39 (al 25 per fase 0,33/0,48/0,62 → 0,35/0,46/0,52), di cui lv1 alternativa 0,07 → 0,04 / 0,06 → 0,04; chain prese per partita 4,87 → 4,50 / 4,27 → 3,80,
  lv1 alternativa prese 0,85 → 0,47 / 0,72 → 0,38; combo offerte per partita 0,67 → 0,70 / 0,60 → 0,68, prese 0,20 → 0,28 / 0,08 → 0,20 (poche, nel rumore); carte dei mini-boss chain 16,9% → 14,9% / 15,5% → 13,7%.
  Rinnovo forzato a ogni offerta: prima **54,8%** dei rinnovi con almeno una ripetuta al 15 (pool libero; 21,4% delle carte) e **41,3%** al 25 (pool completo; 15,8% delle carte), più della stima di Claude
  (pool piccoli a inizio partita); dopo **0%**. **(aperto)**: con il pool libero la regola non cambia nulla fino a quando l’albero sblocca la seconda chain.
- **Sigilli**: flusso e albero decisi in § 16. Aperti: costi e livelli massimi dei nodi, valori dei tetti, dettagli dei nodi della barriera (elenco in fondo al § 16). Valori della fase 2 tutti provvisori (§ 16); curva dal 31 tarata con l’albero atteso (§ 5): va rifatta quando arriva l’equipaggiamento. Letture di Claude nella fase 1 da confermare (§ 16): Sblocco permanente dopo tutti gli altri nodi, torrette equipaggiate e carte sbloccate valide in tutti i livelli. **Moduli** (§ 15): vedi sotto.
- **Ranger e Protezione planetaria** (§ 17): sblocco al livello 60 **[deciso]**. Aperti: danni, portate e valori intermedi dei supporti, valore F e sua crescita con la scala, difficoltà dei livelli, numero e valori dei nemici, X e Y delle abilità, formule dei boss per livello, punti vita e velocità dei boss, formula del kamikaze.
- **Pacco regalo** (§ 17): probabilità **60%** per livello e ricompense (frammenti, pezzi, Moduli, ◆, ✦) **[deciso]** (Marco, 26/11/2026); timer, vita e velocità sono **[Claude]**, accettati e da provare a mano.
  Resta **(aperto)** l’effetto sui muri del guardiano che insegue il pacco (mai misurato: i bot lo ignorano).
- **Boss finale**: abilità speciali o solo tanta vita? (ora solo tanta vita)
- **Mini-boss dal livello 11** (non dal 21): a tetto lv2 il budget è 28 su 39 necessari, quindi nessun surplus; da confermare.
- **Difficoltà dal livello 31**: ritarata nella 1.12.1 con albero, equipaggiamento e un po’ di Epica attesi (pendenza 1,2, scalino 3, fattori del boss per muro, § 5 e § 16):
  muri dal 40 al 200 in media al 59,3%, dentro la fascia 50-70% (§ 15, **[deciso]**). Nella 1.15.1 (rarità dei drop ridotte) media 50,9%, con 60, 80, 90, 140, 150 e 190 sotto il 50%: lasciati così in attesa dei ranger **[deciso]** (Marco; misura in § 16). Vita, danno, numero e velocità crescono tutti in modo lineare con `effD`: dal 30 al 200
  vita ×3,96, danno ×2,70, numero ×1,93, velocità ×1,40 (verificato con `effD`, pendenza 1,2 e scalino 3: effD 23 → 230; con la 1.11.0, effD 161: ×2,97, ×2,13, ×1,62, ×1,26; prima ×1,49, ×1,28, ×1,15). Senza equipaggiamento i muri dal 40 diventano quasi impossibili (40 17%, 100 3%): **va bene così** **[deciso]** (Marco, dopo la 1.11.0). Indicazione di Marco **[deciso]**: oltre il 30 i nemici devono diventare **sia più numerosi sia più forti di base**,
  con una curva di incremento; forma della curva da decidere con i bot e l’equipaggiamento.
- **Boss Physical**: con l’albero i muri con boss Physical (90, 140, 190) misurano 13-27%, quelli Electric 43-48%: il guardiano è Physical e il boss gli resiste
  (tabella delle resistenze segnaposto, § 6). Da rivedere con le resistenze vere.
- **Resistenze dei nemici normali**: la tabella attuale è un segnaposto di Claude.
- **Idee messe da parte**: Modulo con “+1 vita barriera per nemico ucciso” (rischio di rigenerazione quasi illimitata; da riprendere con un tetto per ondata o per partita).
- **Nomi** definitivi delle due famiglie di chip (provvisori: Sigilli e Moduli).
- **Moduli** (§ 15): valori X per rarità e regole di calcolo proposti da Claude, da confermare e poi misurare con i bot.
- **Equipaggiamento** (§ 15, costruito nella 1.10.0): aperti i valori provvisori (tabella delle rarità, colori), la schermata e le letture degli effetti di Claude (§ 15, “Costruito”), la misura con i bot dell’equipaggiamento atteso (muri al 50%).
- **Guardiano e torrette (grafica)**: il guardiano diventa una figura da personaggio con un’arma puntata verso l’alto, al posto della freccia (non coerente con il resto). Guardiano e torrette hanno parti mobili che seguono la direzione di sparo, invece di figure statiche. **[deciso]** Aperto: quali torrette hanno una direzione (Disruption Drone e Hive non ne hanno una chiara), posa a riposo, velocità di rotazione, parte mobile ruotata o con 8-16 posizioni disegnate. Rotazione solo grafica, senza effetti sul gioco. Si fa con gli sprite (passo 2). **(da decidere)** Stato (1.9.3): il guardiano ha la figura nuova, ancora statica (il cannone punta sempre in alto); parti mobili e torrette restano da decidere. **[Claude]**
- **Pendenza della difficoltà oltre il 200**: **0,8** **[deciso]** (Marco, 26/11/2026; nel codice dalla 1.25.5, `EFF_SLOPE_200`; misure con 1,2, 0,8 e 0,6 in § 16, “Campagna a 400 livelli”). Decisi il 27/11/2026 (§ 16, “Campagna a 400 livelli”): nessun tetto ai giganti, drop oltre il 180 (righe proposte da Claude, confermate), salvataggio e testi fino a 400, valute così.
  Resta **[aperto]**: `FINAL_BOSS_K` oltre il 200.
- **Nodi dell’albero oltre il livello 20** **[aperto]**: estendere i nodi da 20 livelli (per nodo: a 30 +55 ◆ e +2 ✦, a 40 +130 ◆ e +4 ✦, a 50 +225 ◆ e +6 ✦) e le carte standard
  da 5 a 10 livelli (+10 ◆ per nodo, nessun ✦; 22 nodi = +220 ◆) **[Claude]** (conti).
- **Riduzione del danno subito oltre il 65%** **[aperto]** (§ 16, “Tetti”).
- **Moduli ancestrali nuovi** **[aperto]** (§ 15, “Ancestrale+N”; Marco: “in un secondo momento”).
- **Supporti dopo il livello 10**: **[deciso]** (Marco, 26/11/2026; § 17, “Livello massimo 20”).
- **Barriera minata e cupola larga**: con la cupola larga 215 px il bordo esce dallo schermo, quindi le mine dell’abilità possono nascere fuori vista o in punti bassi ai lati. Proposta di Claude: le mine compaiono solo sulla parte visibile del bordo (x da 0 a 360). **(aperto)**
- **Crescita delle torrette per livello affrontato** **[deciso: resta +8%]** (Marco, 21/12/2026, dopo la misura della 1.59.0: “lascia così la crescita delle torrette”) (Marco, 21/12/2026): sotto l’80 in Standard e sotto il 30 in Epica il gioco sembra diventato molto facile; si valuta se la crescita di +8% per ondata (§ 16, “Torrette essenziali”) debba dipendere dal livello. **Obiettivo [deciso]**: vittorie dei bot tra il 50% e il 70% sui livelli non-muro sotto quelle soglie. Nessun valore cambiato. Misure in § 5 quando fatte.
  Misure della 1.59.0 nel § 5 (“Crescita delle torrette sotto l’80”): i bot sono già in media nella finestra; il candidato meno dannoso era 0,07 tra le difficoltà 40 e 79. Nessun cambio.

## 12. Contenuti mancanti (da definire con Marco)

Obiettivo § 3: per ogni torre e per il guardiano una chain da 1 lv1, 2 lv2, 1 lv3 e una da 1 lv1, 1 lv2, 1 lv3; 2 level up a lv1 e a lv2, almeno 1 a lv3.
**Complete tutte le torri e il guardiano** (revisioni 1 e 2; controllato da `tests/rev2.js`). Nessuna voce provvisoria rimasta.

- **Combo del guardiano**: tutte e 11 definite (`tests/combo.js`).
- **Combo tra due torrette**: tutte e 33 definite (§ 10). Costruite nella 1.15.0 con i test in `tests/combo.js`; numeri da misurare con i bot (§ 11).

## 13. Da costruire

Schermata degli sblocchi permanenti ·
ricompense e valute fuori dalla battaglia · livelli con un’identità propria (oggi i 50 livelli seguono la stessa regola di ondate) ·
difesa planetaria con aree da sbloccare · boss a tempo ·
altre impostazioni (il sonoro è al § 18) · bilanciamento tarato da un giocatore vero.

## 14. Strumenti di lavoro

- **Checklist di revisione** (artefatto su claude.ai, aggiornata da Claude Code a fine lavoro, dal 17/11/2026): https://claude.ai/artifact/MdJMokJ4LquiwS7M4BViSX
- **Modifiche dal lato codice**: `docs/CHANGELOG.md`, con le voci della checklist da aggiornare.
- **Catalogo grafico** (`docs/catalogo-grafico.html`): pagina unica con schermate, torrette, guardiano, nemici, proiettili, effetti e animazioni, disegnati dal codice stesso del gioco;
  serve anche da file da passare ad altre IA per migliorare la grafica. Si rigenera con `npm run catalog` (in automatico prima di `npm test`);
  un test fallisce se è indietro rispetto ai file del gioco. Ogni voce del CHANGELOG riporta se è stato rigenerato. **[deciso]**
  (percorso, comando e test **[Claude]**)
  Il disegno sta in `app/draw.js`, modulo condiviso dal gioco e dal catalogo **[Claude]**.
- **Catalogo sonoro** (`docs/catalogo-sonoro.html`, 1.25.1): un tasto per ogni evento del modulo audio e tre per la cupola (pesi 1, 2, 3), suonati con lo stesso `app/audio.js` del gioco;
  serve ad ascoltare i timbri dal computer (il giudizio finale resta sul telefono, § 18). Si apre direttamente nel browser dalla cartella del progetto **[Claude]**.
  Non è generato: carica `../app/audio.js`, quindi è sempre al passo; `tests/sonoro.js` controlla che ci sia un tasto per ogni evento. Per i tre eventi della prova dei campioni (§ 18) mostra anche i campioni **[Claude]**.
- **Anteprima dell’icona** (`docs/anteprima-icona.html`, generata da `node tests/tools/icona.js`, § 7) **[Claude]**.

## 15. Equipaggiamento e chip (costruito nella 1.10.0, da tarare)

- **Due famiglie di chip** (nomi provvisori **[da rivedere]**): **Sigilli**, che si spendono nell’albero dei potenziamenti permanenti (§ 16); **Moduli**, che si inseriscono negli slot dell’equipaggiamento. **[deciso]** (la distinzione; i nomi sono di Claude)
- **Equipaggiamento**: 6 pezzi (testa, armatura, guanti, stivali, arma, nucleo). Ogni pezzo dà una statistica base (tipicamente attacco del personaggio) e ha slot per i Moduli. Si trova come drop casuale a fine livello assieme ai chip. **[deciso]**
- **Statistica base per pezzo** **[deciso]** (divisa per ruolo, come i pool dei Moduli): **arma, guanti e testa** → danno del guardiano %; **armatura e stivali** → vita della barriera %;
  **nucleo** → danno di tutte le torrette %. Si somma agli altri bonus dello stesso tipo. Valori per rarità **[Claude] [provvisorio]** (da misurare con i bot):
  arma +6 / +10 / +15 / +21 / +28%; guanti e testa +4 / +7 / +11 / +15 / +20%; armatura e stivali +6 / +10 / +15 / +21 / +28% della vita base; nucleo +4 / +7 / +11 / +15 / +20%
  (comune → ancestrale). Valori accettati da Marco come punto di partenza. Con tutti i pezzi ancestrali: guardiano +68%, barriera +56%, torrette +20%, prima dei Moduli.
- **Statistiche in più per pezzo** (1.43.0, “Torrette essenziali”, § 16) **[deciso]** (Marco: ogni pezzo dà 2-3 statistiche di base; ripartizione proposta da Claude e accettata),
  rapporti **[Claude] [provvisorio]**, in proporzione al valore base del pezzo per rarità:
  **arma** → danno del guardiano e **danno delle torrette** (×1, stessi valori); **guanti** → danno del guardiano e **ricarica delle torrette** −(×0,75);
  **testa** → danno del guardiano e **durata degli stati** +(×1,4); **armatura e stivali** → vita della barriera e **danno subito** −(×0,35);
  **nucleo** → danno delle torrette con i **valori dell’Arma** (+6 / +10 / +15 / +21 / +28%, prima +4 / +7 / +11 / +15 / +20%) e **ricarica delle torrette** −(×0,5).
  Anche le statistiche in più crescono con l’ancestrale+N (+20% a passo). Tetto della ricarica delle torrette dall’equipaggiamento: **−50%**. Rapporti e tetto **[deciso]** (Marco, 10/12/2026).
  Con tutti i pezzi ancestrali: guardiano +68%, barriera +56% e danno subito −19,6%, torrette +56% e ricarica −29%, durata degli stati +28%, prima dei Moduli.
- **Drop** **[deciso]**: a **ogni vittoria dal livello 30** in poi (il 30 compreso), anche rigiocando un livello già completato, in Standard ed Epica.
  Quantità per vittoria **[deciso]**: **2 pezzi e da 2 a 3 Moduli** (il terzo al 50% **[Claude]**); in Epica un Modulo in più **[Claude]**.
  Tipo del pezzo e del Modulo a caso, con la stessa probabilità per i 6 tipi **[Claude]**.
- **Rarità dei drop** **[deciso]** (Marco: tabella “avara”, le rarità alte arrivano tardi e conta la fusione). Valori ridotti **[deciso]** (Marco, su proposta di Claude: l’epico usciva troppo spesso, circa uno a vittoria da D 100) · restano **[provvisorio]** fino alla misura con i bot sui muri. Le quantità per vittoria non cambiano.
  Stessa tabella per pezzi e Moduli; D è la difficoltà (in Epica D = livello + 30). Percentuali:

| D | Comune | Raro | Epico | Leggendario | Ancestrale |
|---|---|---|---|---|---|
| 30-59 | 83 | 16 | 1 | – | – |
| 60-99 | 60 | 30 | 9 | 1 | – |
| 100-139 | 42 | 39 | 14 | 4 | 1 |
| 140-179 | 30 | 38 | 20 | 9 | 3 |
| 180-219 | 22 | 36 | 24 | 14 | 4 |
| 220-259 | 16 | 33 | 27 | 18 | 6 |
| 260-299 | 11 | 30 | 29 | 22 | 8 |
| 300-339 | 7 | 27 | 30 | 26 | 10 |
| 340-379 | 4 | 24 | 30 | 30 | 12 |
| 380 e oltre | 2 | 21 | 30 | 33 | 14 |

  Righe dal 220 **[deciso]** (Marco, 27/11/2026, su proposta di Claude; campagna a 400, “mantenendo una progressione simile”): stesso passo di 40, comune −6/−5/−4/−3/−2, epico verso il 30%,
  leggendario +4 e ancestrale +2 a riga (dal 180 il passo dell’ancestrale era +1). Nel codice dalla 1.26.0 (`DROP_RARITY`). Da misurare (`equip-atteso.js --ancestrale`, curva oltre il 200); valgono anche per il pacco regalo.

- **Colori della rarità** **[deciso]**: ogni rarità ha il suo colore, pieno per pezzi e Moduli, tranne l’**ancestrale, iridescente** (sfumatura che cambia colore).
  Colori **[Claude] [da rivedere]**, scelti per non confondersi con quelli dei tipi di danno: comune grigio `#8e98a4`, raro verde `#46c86e`, epico blu `#3d7bff`,
  leggendario rosso `#ff4d6a`, ancestrale iridescente.
- **Obiettivo di bilanciamento** **[deciso]**: l’equipaggiamento deve essere **premiante** e aiutare a superare i muri: con l’equipaggiamento atteso
  i muri dal 40 in poi passano dal **30% circa al 50-70%** di vittorie dei bot (fascia accettata da Marco nella taratura 1.11.0, per non alzare troppo la difficoltà). Dalla 1.14.2 **[deciso]** conta solo la **soglia minima del 50%**: sopra il 70% va bene (Marco: “non deve essere un sistema punitivo”; chi fa farming e ha equipaggiamento alto prima del tempo deve sentirlo). Le misure con i bot controllano solo che i muri non scendano sotto il 50%, con campioni leggeri. La curva dal 31 (§ 5) quindi non va rialzata fino a riassorbire tutto l’equipaggiamento.
- **Inventario** **[deciso]**: **nessun limite** a pezzi e Moduli (servono per le fusioni); un oggetto si può scartare a mano, senza compenso.
- **Blocco** **[deciso]** (Marco): ogni pezzo e Modulo si blocca **per esemplare** con un lucchetto, per non scartarlo né fonderlo per sbaglio. Gli esemplari uguali restano raggruppati:
  bloccando uno di 5 guanti rari la riga si divide in 1 bloccato + 4; il lucchetto della riga da 4 ne blocca un altro (2 + 3). Il lucchetto di una riga bloccata sblocca un esemplare
  alla volta e lo rimette nella pila dei simili, se c’è. Un esemplare bloccato non si scarta e non entra nelle fusioni: le fusioni usano solo gli esemplari non bloccati.
  Installare, togliere ed equipaggiare restano possibili. Letture **[deciso]**: sui pezzi equipaggiati e sui Moduli installati il lucchetto si vede e si tocca allo stesso modo,
  e il blocco segue l’esemplare quando torna in inventario (cambio di pezzo, sostituzione di un Modulo, “Togli”); toccando una riga si usa l’esemplare di quella riga, bloccato o no.
- **Moduli installati** **[deciso]**: si tolgono **gratis e senza perdite**, tornano in inventario e si possono installare in un altro pezzo dello stesso tipo.
- **Rarità** di equip e Moduli: comune, raro, epico, leggendario, ancestrale. Slot per rarità dell’equip: **1, 2, 3, 4, 5**. **[deciso]** (bonus base per rarità: da definire); ancestrale+1, +5, +10: 6, 7, 8 (vedi Ancestrale+N)
- **Moduli**: stesse 5 rarità; il tipo indica in quale pezzo entrano (6 tipi). Ogni Modulo ha **un effetto**, preso dal pool del suo pezzo
  (catalogo e pool sotto); la rarità decide il valore X. **[deciso]**
- **Fusione**: si fondono sia gli equip sia i Moduli, **per tutte le rarità**, e il risultato è della rarità successiva. **[deciso]**
  - Equip: **5 pezzi uguali** (stesso tipo e rarità).
  - Moduli: **5 Moduli dello stesso pezzo e della stessa rarità**, anche con effetti diversi; l’effetto del risultato si **estrae a caso dal pool
    del pezzo**, con i pesi sotto.
- **Ancestrale+N** **[deciso]** (Marco, 26/11/2026): i pezzi ancestrali (non i Moduli) si fondono ancora. Un pezzo +N si ottiene da un pezzo +(N−1) dello stesso tipo più **N pezzi ancestrali base**
  dello stesso tipo, non bloccati: +1 = ancestrale + 1 ancestrale; +2 = +1 + 2 ancestrali; +3 = +2 + 3 ancestrali; fino a **+10**. Ancestrali base per un pezzo: +1 2 · +2 4 · +3 7 · +5 16 · +10 56
  (1 + N(N+1)/2). Solo per fusione, non esce dai drop.
  - **+20% a passo** **[deciso]** (Marco, 26/11/2026): ogni passo aggiunge il 20% del valore ancestrale base alla statistica base, in somma lineare: +10 = +200%, cioè ×3,0 il valore ancestrale.
    Verificato su `PIECES.base` (ancestrale: arma 28, guanti 20, testa 20, armatura 28, stivali 28, nucleo 20): **guardiano** 68% → +1 81,6% · +5 136% · +10 **204%**;
    **barriera** 56% → 67,2% · 112% · **168%**; **torrette** 20% → 24% · 40% · **60%** (set di 6 pezzi tutti allo stesso passo, prima dei Moduli).
  - **Gestione dell’oggetto** **[deciso]** (Marco, 27/11/2026): un pezzo ancestrale **equipaggiato non si toglie più** (né si sostituisce con un altro pezzo): si può solo **evolvere**
    nelle versioni “+” con il tasto **Fusione**, scegliendo gli altri ancestrali dello stesso tipo presenti in inventario (non bloccati). Così i pezzi +N esistono solo equipaggiati
    e non ci sono mai, per esempio, più elmi +1 in inventario. Nome: “**Arma ancestrale +3**”, colore iridescente con il numero. I Moduli installati si tolgono e si cambiano come sempre **[Claude]**.
  - **Costruito (1.29.0)**: `PLUS`, `plusOf`, `slotsOf`, `pieceBase`, `fusePlus`; il “+N” sta nel pezzo equipaggiato (`gear.eq.<pezzo>.p`), salvataggio **versione 10** (dalle precedenti nessun +N).
    Schermata **[Claude]**: titolo “Arma ancestrale +3”, tessera “Ancest. +3 4/6”, tasto “Fisso” al posto di “Togli”; in “Fondi” la riga degli ancestrali dice quanti ne servono
    (“4 ancestrali → equipaggiato +4”) e con due tocchi evolve; con più di 5 slot le righe dei Moduli si stringono. Un ancestrale già equipaggiato prima della 1.29.0 diventa fisso.
    I bot (`equip-atteso.js`, `curva.js`) non evolvono gli ancestrali: le calibrazioni non cambiano.
  - **Slot** **[deciso]** (Marco, 26/11/2026): un nuovo slot per Moduli a +1, +5 e +10 (6, 7 e 8 slot), che accettano Moduli di **ogni rarità** **[deciso]** (Marco, 26/11/2026, su proposta di Claude).
  - **Moduli ancestrali nuovi** **[aperto]** (Marco: “in un secondo momento”).
  - Stime **[Claude]** (tabella dei drop 180+, fusione ideale, da simulare): set di 6 pezzi ancestrale 37 vittorie · +1 74 · +2 150 · +3 260 · +5 600 · +10 2100.
  - **Misura** **[Claude]** (26/11/2026, `node tests/tools/equip-atteso.js --ancestrale 400`: drop veri, 2 pezzi a vittoria, fusione ideale appena possibile, mediane di 400 simulazioni), vittorie:

    | Difficoltà | Obiettivo | ancestrale | +1 | +2 | +3 | +5 | +10 |
    |---|---|---|---|---|---|---|---|
    | 100-139 | un pezzo | 140 | 239 | 461 | 790 | 1806 | 6178 |
    | 100-139 | set di 6 | 222 | 372 | 634 | 1023 | 2141 | 6836 |
    | 140-179 | un pezzo | 65 | 117 | 216 | 371 | 816 | 2839 |
    | 140-179 | set di 6 | 120 | 188 | 310 | 489 | 1013 | 3183 |
    | 180 e oltre | un pezzo | 45 | 80 | 158 | 274 | 609 | 2088 |
    | 180 e oltre | set di 6 | 88 | 139 | 233 | 363 | 746 | 2346 |

    La stima di 37 vittorie per il set ancestrale corrisponde a un pezzo solo (45 misurate): il set ne chiede circa 88, perché serve l’ultimo dei 6 tipi e la fusione va a gruppi di 5.
    Ai passi alti le due stime si avvicinano (+10: 2346 misurate contro 2100). Potenza: guardiano 68 / 81,6 / 95,2 / 108,8 / 136 / 204%, barriera 56 / 67,2 / 78,4 / 89,6 / 112 / 168%,
    torrette 20 / 24 / 28 / 32 / 40 / 60% (ancestrale, +1, +2, +3, +5, +10), slot 5 / 6 / 6 / 6 / 7 / 8.
- **Doppioni**: nello stesso pezzo non si installano due Moduli con lo stesso effetto, di qualsiasi rarità; su pezzi diversi gli effetti si sommano
  (probabilità con tetto 100%). **[deciso]** **Sostituzione** **[deciso]** (Marco): un Modulo con lo stesso effetto e rarità maggiore di quello installato lo sostituisce direttamente,
  anche con slot pieni; il vecchio torna in inventario, senza perdite. A rarità uguale o minore l’installazione è rifiutata, con messaggio. Nel codice dalla 1.14.0 (`installCheck`; prima c’era solo il rifiuto dei doppioni); test in `tests/v114.js`.
  Il primo tocco dice “Tocca di nuovo: sostituisce l’epico”, dopo la sostituzione “Il Modulo epico torna in inventario” **[Claude]**.

### Catalogo degli effetti dei Moduli **[deciso]** (valori X: tabella più sotto)

Gli effetti 4, 12 e 17 hanno una parte di danno che parte **negativa nel comune** e diventa **positiva dal leggendario**. Gli effetti 22 e 30
(esclusivi) partono da una probabilità bassa nel comune e arrivano al **100% nell’ancestrale**; il 29, che sta su due pezzi, si ferma al **50%**,
così per renderlo certo servono due Moduli ancestrali. **[deciso]**

| # | Effetto | Peso |
|---|---|---|
| 1 | Probabilità di critico +X% | 3 |
| 2 | Danno del guardiano +X% | 3 |
| 3 | +X% danni per ogni torre piazzata in battaglia | 2 |
| 4 | +1 proiettile del guardiano e −/+X% danni | 1 |
| 5 | +X% danni per ogni nemico vicino alla fortezza | 3 |
| 6 | +X% danni ai nemici con un debuff | 3 |
| 7 | Cadenza di fuoco −X% (intervallo più breve tra una salva e l’altra) | 2 |
| 8 | Le salve del guardiano allungano del X% la durata dei debuff (una sola volta per nemico con uno stato) | 2 |
| 9 | +X% danni per ogni Modulo installato | 2 |
| 10 | Riduzione del X% del danno subito dalla barriera a ogni colpo e contrattacco pari al X% del danno del guardiano per i primi X colpi nemici | 1 |
| 11 | Barriera +X vita e danno subito dalla barriera −X | 3 |
| 12 | Danni −/+X% e +X% danni per ogni carta scelta in battaglia | 2 |
| 13 | +X% danni ai nemici vicini alla barriera | 3 |
| 14 | Immunità per X s quando la vita della barriera scende sotto il 20% | 1 |
| 15 | Cooldown delle abilità della barriera −X% | 2 |
| 16 | Ripristina il X% della vita della fortezza per ogni mini-boss o boss ucciso | 2 |
| 17 | Penetrazione dei proiettili del guardiano +1 e −/+X% danni | 2 |
| 18 | +X% danni ai nemici con più del 70% di vita | 3 |
| 19 | Danno da esplosione del guardiano +X% | 3 |
| 20 | Danno aggiuntivo pari al X% della vita massima del bersaglio (al massimo il doppio del danno del guardiano) | 1 |
| 21 | X refresh delle scelte per battaglia | 1 |
| 22 | X% di probabilità di 4 carte tra cui scegliere invece di 3, a ogni ondata (la scelta resta una) | 1 |
| 23 | Danno force +X% (torrette force) | 3 |
| 24 | Danno physical +X% (torrette physical) | 3 |
| 25 | Danno elettrico +X% (torrette elettriche) | 3 |
| 26 | Danno fuoco +X% (torrette fuoco) | 3 |
| 27 | Danno energy +X% (torrette energy) | 3 |
| 28 | Tutti i danni delle torrette +X% | 1 |
| 29 | X% di probabilità che il guardiano parta dal livello 2 (si scelgono subito anche carte lv2; le lv1 restano) | 1 |
| 30 | X% di probabilità che tutte le torrette della battaglia partano dal livello 2 (come sopra) | 1 |

**Effetti rari** (1.12.0) **[deciso]** (Marco): gli effetti di peso 1 (4, 10, 14, 20, 21, 22, 28, 29, 30) escono insieme con il **5%** nel comune e il **30%** nell’ancestrale
(raro 11%, epico 18%, leggendario 24% **[Claude]**), nei drop e nelle fusioni; dentro il gruppo dei rari e in quello degli altri l’effetto si estrae con i pesi.

**Pesi** **[Claude]** (accettati da Marco): 3 = frequente, 2 = medio, 1 = raro (gli effetti più forti). La probabilità di un effetto è il suo peso diviso
la somma dei pesi del pool (somme: arma 23, guanti 22, stivali 22, armatura 20, testa 18, nucleo 17; in testa e nucleo gli effetti rari pesano di più, perché ne
contengono 4 su 9).

### Pool per pezzo **[deciso]** (la regola) · ripartizione **[Claude]** (accettata da Marco)

Ogni pezzo ha un pool di **9 effetti**: **1 esclusivo** e 8 condivisi con altri pezzi. Con 30 effetti: 6 esclusivi e 24 condivisi, ognuno in 2 pool.

| Pezzo | Esclusivo | Condivisi |
|---|---|---|
| Arma | 4 (+1 proiettile) | 1, 2, 7, 17, 18, 19, 23, 24 |
| Guanti | 20 (% vita massima) | 1, 6, 7, 8, 17, 19, 25, 26 |
| Testa | 22 (4 carte tra cui scegliere) | 2, 3, 9, 12, 18, 21, 27, 29 |
| Nucleo | 30 (torrette dal lv2) | 3, 9, 21, 23, 25, 27, 28, 29 |
| Armatura | 10 (riduzione danni e contrattacco) | 5, 11, 12, 13, 15, 16, 24, 28 |
| Stivali | 14 (immunità sotto il 20%) | 5, 6, 8, 11, 13, 15, 16, 26 |

Criterio: arma e guanti per l’attacco del guardiano, armatura e stivali per barriera e difesa, testa per le carte, nucleo per le torrette.
I 5 tipi di danno e “tutti i danni” sono distribuiti in modo che ogni tipo stia in 2 pezzi.

### Valori X per rarità **[Claude] [da rivedere]**

Valori di partenza, da misurare con i bot quando l’equipaggiamento esiste nel codice. Riferimenti usati: barriera 100 di vita, colpi nemici da
1,5 a 9 (mini-boss 9), guardiano 7 di danno ogni 0,15 s, carte “+1 proiettile” a −15%, repulsione ogni 14 s, fino a 4 torrette, 19-28 carte
per partita, al massimo 30 Moduli installati (6 pezzi ancestrali). Criterio: dal comune all’ancestrale il valore cresce circa di 5 volte,
e anche gli slot passano da 1 a 5, quindi un pezzo ancestrale pieno vale circa 25 comuni (la fusione ne chiede 625: per questo i drop devono
dare direttamente rarità alte).

| # | Effetto (in breve) | Comune | Raro | Epico | Leggendario | Ancestrale |
|---|---|---|---|---|---|---|
| 1 | Probabilità di critico | 3% | 5% | 8% | 11% | 15% |
| 2 | Danno del guardiano | +5% | +9% | +14% | +20% | +28% |
| 3 | Danni per torre piazzata (max 4) | +1,5% | +2,5% | +4% | +5,5% | +7% |
| 4 | +1 proiettile, danno del guardiano | −20% | −12% | −5% | +3% | +10% |
| 5 | Danni per nemico vicino alla fortezza (max 10) | +1% | +1,5% | +2% | +3% | +4% |
| 6 | Danni ai nemici con un debuff | +5% | +9% | +14% | +20% | +28% |
| 7 | Cadenza del guardiano | −3% | −5% | −8% | −11% | −15% |
| 8 | Durata dei debuff | +10% | +18% | +27% | +38% | +50% |
| 9 | Danni per Modulo installato | +0,3% | +0,5% | +0,7% | +0,9% | +1,2% |
| 10 | Riduzione danno per colpo / contrattacco / colpi | 5% / 50% / 3 | 8% / 100% / 4 | 12% / 150% / 5 | 16% / 200% / 6 | 20% / 300% / 8 |
| 11 | Vita barriera (% della base) / danno subito | +8% / −3% | +15% / −5% | +25% / −8% | +35% / −11% | +50% / −15% |
| 12 | Danni / per carta scelta | −10% / +0,4% | −6% / +0,6% | −3% / +0,8% | +2% / +1% | +5% / +1,2% |
| 13 | Danni ai nemici vicini alla barriera | +5% | +9% | +14% | +20% | +28% |
| 14 | Immunità sotto il 20% di vita | 1,5 s | 2 s | 3 s | 4 s | 5 s |
| 15 | Cooldown abilità della barriera | −5% | −9% | −13% | −18% | −25% |
| 16 | Vita ripristinata per mini-boss o boss | 2% | 3% | 5% | 7% | 10% |
| 17 | +1 penetrazione, danno del guardiano | −15% | −9% | −4% | +2% | +8% |
| 18 | Danni ai nemici sopra il 70% di vita | +6% | +11% | +16% | +23% | +32% |
| 19 | Danno da esplosione del guardiano | +8% | +14% | +22% | +30% | +40% |
| 20 | % della vita massima del bersaglio | 0,3% | 0,5% | 0,8% | 1,1% | 1,5% |
| 21 | Refresh delle scelte per battaglia | 1 | 1 | 2 | 2 | 3 |
| 22 | Probabilità di 4 carte | 10% | 25% | 45% | 70% | 100% |
| 23-27 | Danno di un tipo (torrette) | +12% | +22% | +34% | +48% | +64% |
| 28 | Tutti i danni delle torrette | +8% | +14% | +22% | +30% | +40% |
| 29 | Probabilità guardiano dal lv2 | 5% | 12% | 22% | 35% | 50% |
| 30 | Probabilità torrette dal lv2 | 10% | 25% | 45% | 70% | 100% |

Regole di calcolo **[Claude] [da rivedere]**:
- Tutti i “+X% danni” dei Moduli si **sommano in un solo bonus** (non si moltiplicano tra loro), poi moltiplicano il danno.
- Destinatari **[deciso]**: 2-9, 12, 13, 17-20 valgono **solo per il guardiano**; 23-28 solo per le torrette.
- Critico (1): danno ×1,5, come il Colpo critico della Railgun; vale per i proiettili del guardiano.
- Vicino alla fortezza (5) e alla barriera (13): entro 80 px dalla barriera. Il 5 conta al massimo 10 nemici.
- Cadenza (7): riduce l’intervallo tra le salve (0,15 s → 0,1275 s con un ancestrale). Sta su arma e guanti: al massimo −30% con due ancestrali.
- Durata dei debuff (8): un solo allungamento per nemico e per stato, alla prima salva che lo colpisce mentre ha lo stato.
- Riduzione per colpo (10): ogni colpo nemico alla barriera fa X% di danno in meno (si somma alla riduzione di albero, META e Modulo 11, con un **tetto del 50% sul totale**);
  i primi N colpi nemici ricevono il contrattacco, una volta per battaglia. I numeri del contrattacco sono ciano.
  **[deciso]** (Marco: riduzione permanente a ogni colpo, non un pool; tetto 50%) · percentuale al posto del valore fisso, stessi X, tetto condiviso, numeri ciano **[Claude]** (da misurare)
- Barriera (11): vita e riduzione in **percentuale**, così restano utili anche quando i nemici fanno più danno. Sta su armatura e stivali: con
  due ancestrali la vita raddoppia (100 → 200 oggi) e il danno subito scende del 30% (con il Modulo 10 ancestrale sull’armatura il massimo dell’equipaggiamento è −50%, dalla 1.14.2). Prima proposta (+5…+30 di vita, −0,1…−0,5 per colpo)
  scartata: al livello 50 un asteroide all’ondata 20 fa circa 15 di danno e −0,5 era quasi nulla.
- Immunità sotto il 20% (14): una volta per battaglia.
- Vita ripristinata (16): al massimo 4 volte per battaglia (3 mini-boss e il boss), quindi il tetto per partita è implicito.
- % della vita massima (20): un tiro per salva, sul primo nemico colpito; al massimo il doppio del danno del guardiano (14 oggi).
- Probabilità (22, 29, 30): si tira una volta a inizio battaglia (22 a ogni ondata); su pezzi diversi le probabilità si sommano fino al 100%.
- **Fusione di un equip con Moduli inseriti**: i Moduli tornano in inventario. **[deciso]**
- **Beneficiari**: equip e Moduli potenziano personaggio e barriera; le torrette beneficiano dei potenziamenti sbloccati con i Sigilli. Anche barriera e guardiano hanno un albero dei Sigilli (§ 16); i nodi “del tipo” valgono per torrette e supporti (dalla 1.44.0, § 16 “Ramo Tipi rivisto”). **[deciso]**
  Eccezione **[deciso]**: gli effetti dei Moduli 23-28 (danni delle torrette) e 30 (torrette dal lv2) valgono per le torrette.
- **Vincoli di design**: nessun effetto dà scelte o carte in più da prendere (il budget di scelte del § 4 resta valido); i bonus dello stesso tipo si sommano; gli effetti sulla vita della barriera hanno un tetto per partita; i bonus al danno sono in percentuale. **[Claude]** (accettati da Marco)
  Eccezione **[deciso]**: sono ammessi gli effetti che cambiano quali carte compaiono o da che livello si parte (21 refresh, 22 quattro carte
  tra cui scegliere, 29 e 30 partenza dal livello 2). Partire dal livello 2 non cambia il numero di potenziamenti (12 per entità) né il numero
  di level up: l’entità resta di lv2 fino al level up successivo, quindi ne ha due di lv2. Le carte di lv2 (level up lv2, combo che richiedono
  il lv2, voci chain lv2) possono comparire fin dalla prima scelta; dopo i primi tre potenziamenti il primo level up può essere sia di lv1 sia
  di lv2. Le regole delle chain restano valide: la voce lv2 si propone solo dopo aver scelto la voce lv1 della stessa chain.
- **Da misurare con i bot** (livelli oltre il 30, equipaggiamento nullo, medio e massimo): tabelle di drop per rarità e difficoltà, statistica base dei pezzi per rarità, bonus per rarità (valori X degli effetti), potenza totale dell’equipaggiamento completo, peso degli effetti 21, 22, 29 e 30 sul budget di scelte. Con fusione 5:1 un ancestrale vale 625 comuni: i drop devono dare direttamente rarità alte.

### Costruito (1.10.0) · scelte di Claude **[Claude] [da rivedere]** dove non indicato
- **Dati e regole** come sopra: 6 pezzi, 5 rarità, 30 effetti con pesi e pool, valori X, statistica base, drop (2 pezzi e 2-3 Moduli, Epica +1), tabella delle rarità,
  fusione 5:1 di pezzi e Moduli, doppioni, scarto, Moduli che si tolgono gratis. Nel codice: `RARITY`, `PIECES`, `MOD`, `DROP`, `DROP_RARITY`; inventario in `progress.gear`.
- **Drop**: a ogni vittoria con difficoltà almeno 30 e livello 30 completato, quindi dal primo completamento del 30 e in **tutti i livelli di Epica** (difficoltà ≥ 31).
  Tipo del pezzo e del Modulo a caso, 6 tipi con la stessa probabilità; l’effetto del Modulo si estrae dal pool con i pesi.
- **Inventario**: pezzi uguali (tipo e rarità) e Moduli uguali (pezzo, rarità, effetto) sono intercambiabili e si contano; solo il pezzo equipaggiato porta Moduli.
  **Cambiando pezzo** i Moduli passano al nuovo finché ci sono slot, gli altri tornano in inventario **[deciso]** (confermato da Marco); “Togli” rimette in inventario pezzo e Moduli.
- **Schermata** “Equipaggiamento” (menu, accanto all’albero, dal livello 30): i 6 pezzi in alto (bordo del colore della rarità, Moduli installati), il pezzo scelto con
  statistica e slot, sotto l’inventario di quel pezzo in due schede (Pezzi, Moduli per rarità) con tre modalità: **Equipaggia/Installa** (due tocchi: il primo seleziona e mostra cosa cambia, il secondo conferma; toccare altro annulla), **Fondi** (pezzi: due tocchi;
  Moduli: si scelgono 5 righe, anche diverse, poi “Fondi ora”), **Scarta** (due tocchi). Un Modulo installato si toglie con due tocchi.
  Lucchetti (1.14.0) **[Claude]**: un pulsante con il lucchetto a destra di ogni riga dell’inventario, di ogni Modulo installato e accanto a “Togli” per il pezzo equipaggiato;
  chiuso e giallo se bloccato. Le righe dei pezzi si stringono se le righe bloccate non ci stanno; al primo tocco di Equipaggia la riga dice cosa cambia
  (“Tocca di nuovo: danno del guardiano +15% → +21%”, più i Moduli che tornano in inventario). Sopra: totale di guardiano, barriera e torri.
- **Icone** (1.11.0) **[Claude]**: sagome dei 6 pezzi (cannone, guanto, elmetto, corazza, stivale, nucleo esagonale) e chip per i Moduli (con l’iniziale del pezzo), del colore della rarità; nei 6 riquadri, nelle righe dell’inventario, negli slot e nella vittoria.
- **Vittoria**: tasselli con gli oggetti presi, del colore della rarità. **Avviso del 30**: “cadono a ogni vittoria. Equipaggiali dal menu.”
- **Letture degli effetti**:
  - (1.43.0) I Moduli 23-28 valgono il doppio (prima +6/+11/+17/+24/+32% e +4/+7/+11/+15/+20%) **[deciso]** (Marco: Moduli più forti per le torrette, valori ×2 **[Claude] [provvisorio]**).
    I Moduli **3, 9 e 12** sono **generici** **[deciso]**: valgono anche per il danno delle torrette (3 e 12 a ogni colpo, come per il guardiano; la parte negativa di 12 anche).
  - Un solo bonus di danno del guardiano: statistica base di arma, guanti e testa + Moduli 2, 3, 4, 5, 6, 9, 12, 13, 17, 18 (i valori negativi di 4, 12 e 17 entrano qui);
    moltiplica il danno insieme agli altri bonus (carte, albero). 6, 13 e 18 si valutano sul nemico colpito, 3, 5 e 12 a ogni salva.
  - 1 critico: per ogni proiettile del guardiano che colpisce (anche ventaglio e clone), danno ×1,5. 3: torrette in campo in quel momento (max 4).
    5 e 13: nemici entro 80 px dal bordo della cupola (5: al massimo 10). 12: “carte scelte” = **tutte** le carte prese nella partita, anche quelle dei mini-boss **[deciso]** (Marco, 1.10.1).
  - 7: intervallo tra le salve × (1 − X). 8: alla prima salva che colpisce un nemico con uno stato (rallentamento, indebolimento, vulnerabilità, bruciatura, paralisi), una volta per stato.
  - 10: ogni colpo alla cupola è ridotto del X%; i primi N colpi nemici ricevono un contrattacco physical pari a X% del danno del guardiano (con i suoi bonus).
    Testo del Modulo (1.14.2) “Barriera: danno −X%, contrattacco Y% ×N” **[Claude]** (la forma del brief, “Danno alla barriera −X% · …”, supera i 46 caratteri dei testi dei Moduli).
    Numeri del contrattacco: ciano #7fe8ff, 16 px invece di 12, durata 1,2 s invece di 0,7 (stesso limite di 60 numeri).
  - 14: una volta per partita, quando la vita scende sotto il 20%. 16: anche il boss finale, al massimo 4 volte.
  - 19: esplosioni dei Colpi esplosivi del guardiano. 20: il primo proiettile di ogni salva, sul primo nemico che colpisce (senza probabilità), al massimo 2× il danno del colpo.
  - 21: pulsante “Rinnova le carte (n)” sotto le carte (o tasto R): nuove carte, stesso numero, **diverse da quelle appena offerte** **[deciso]** (Marco): se nel pool restano almeno n carte oltre a quelle appena viste, il nuovo sorteggio le esclude; altrimenti si prendono tutte le carte rimaste e si completa con quelle già viste, estratte a peso **[Claude]**. Il rinnovo si consuma come oggi, anche quando il pool è piccolo **(aperto)**. 22: a ogni ondata, 4 carte più basse; tasto 4.
  - 29 e 30: un tiro a inizio partita; 30 vale per le torrette equipaggiate e per quelle che arrivano dopo. Senza questi Moduli non si consuma nessun tiro casuale (le misure dei bot restano confrontabili).
  - Riduzione del danno (11) e del cooldown (15) si sommano all’albero, con i tetti del § 16 (danno 50% dalla 1.14.2, prima 40%; cooldown 60%). Massimo dall’equipaggiamento: danno −50% (Modulo 10 ancestrale −20% sull’armatura, Modulo 11 ancestrale −15% su armatura e stivali), cooldown −50% (Modulo 15 ancestrale −25% su armatura e stivali).
- **Salvataggio**: versione 3 (§ 7). **Taratura** (1.11.0): muri dal 40 al 200 in media al 59,8% con l’equipaggiamento atteso (numeri in § 16, “Taratura 1.11.0”).

## 16. Sigilli e albero dei potenziamenti (da costruire)

- **Valuta**: i Sigilli (◆) si spendono in tutte le sezioni dell’albero. **[deciso]**
- **Sigilli maggiori** (✦, dalla 1.12.0) **[deciso]** (Marco): seconda valuta, per ora solo dai boss in **Epica**: il **boss finale** e, con bassa probabilità, i **mini-boss** (e dal pacco regalo, 2%, Standard ed Epica: § 17, **[deciso]** (Marco, 26/11/2026)),
  ma mai più di 1 per livello dai mini-boss (a parte il boss finale). Valori **[Claude] [provvisorio]**: boss finale 1 a ogni vittoria su di lui (anche rigiocando),
  mini-boss 10% ciascuno; il maggiore si prende subito alla sconfitta del boss (anche se poi la partita è persa). Mostrato a schermo e nella vittoria.
- **Costi dalla 1.12.0** **[deciso]** (Marco; barriera dalla 1.14.0):
  - sblocco delle carte chain e level up (torrette e guardiano): costo uguale al **livello della carta** (lv1 1, lv2 2, lv3 3 Sigilli);
  - **carte standard potenziabili**: si sbloccano con i maggiori. Nodi da 20 livelli (Danno maggiorato di torrette e guardiano, sezione per tipo): **1 maggiore ai livelli 1, 6, 11, 16**
    (4 in tutto) più i Sigilli normali di sempre; nodi da 5 livelli delle torrette (e Durata degli stati): 1 maggiore allo sblocco; guardiano: **+1 proiettile, Ventaglio potenziato
    e Frenesia potenziata** 1 maggiore **a ogni livello** più i Sigilli normali;
  - **Sblocco permanente** delle torrette: **3 maggiori** (nessun Sigillo normale);
  - **Barriera** **[deciso]** (Marco): ogni nodo di potenziamento costa **1 maggiore allo sblocco**, tranne Vita %: Riduzione danno, Vita fissa, Riduzione cooldown, Ignorare un colpo,
    Più carte più danno. **Vita %** (20 livelli): 1 maggiore ai livelli **6, 11, 16**, il livello 1 no, perché è la radice dell’albero della barriera e senza questa eccezione
    nessun nodo sarebbe acquistabile prima del primo maggiore (Epica). Si pagano anche i Sigilli normali di sempre. Le abilità d’ingresso (Rigenerazione, Repulsiva, Ustionante)
    non sono gratis: **1 Sigillo**. Chi aveva già completato il 40 con un salvataggio precedente le tiene **[deciso]**.
  - **Carta iniziale** (1.22.0, guardiano e ogni torretta): **3 maggiori**, un livello. **Carta extra** (1.22.0, barriera): livello 1 **3 maggiori**, livelli 2-5 **1 maggiore + 1 Sigillo** ciascuno. **[deciso]** (Marco)
  - **Nodi del pacco regalo** (1.46.0, barriera, § 17 “Pacco regalo esteso”): costano **◆ e non ✦**, eccezione alla regola della barriera **[deciso]** (Marco, 14/12/2026); importi **[deciso]**: 90 ◆ in tutto.
  - Nodi già comprati con i costi vecchi restano. Totale di maggiori per l’albero intero: guardiano 16, ogni torretta 12, sezione per tipo 25, barriera 15 (188 in tutto; fino alla 1.21.0 13, 9, 25, 8: 145).
    Dalla 1.43.0 sezione per tipo 29 (192 in tutto); dalla 1.44.0 **23** (nodi per tipo a 10 livelli con 2 ✦, Addestramento 4 ✦): **186** in tutto (§ 16 “Ramo Tipi rivisto”).
- **Flusso** **[deciso]**: i Sigilli cadono dal **livello 31** (nessuno prima). Standard: **1** per livello; Epica: **2** per livello (2 al primo completamento e 2 al premio della cupola al 100%, 4 in tutto), dal livello 1 di Epica. **[deciso]** (Marco; prima 3 e 3, **[da misurare]**)
  Si riscuotono al primo completamento. Non si riottengono completando di nuovo il livello, tranne **una sola volta per livello e modalità**, completandolo con la
  **barriera al 100% a fine livello** (la vita si misura alla fine: contano anche cure e Backup). Ogni livello e modalità paga quindi al massimo due volte.
  Dalla 1.14.1 **[deciso]** (Marco): se il **primo completamento è già con la cupola al 100%**, i due premi si prendono **subito insieme**, senza rigiocare. Un solo premio ciascuno, della stessa entità.
- **Struttura** **[deciso]**: una schermata con tre sezioni: **Barriera**, **Guardiano**, **Torrette** (con una sezione condivisa per tipo). Regola dei livelli (proposta di Marco): un nodo non supera il livello del nodo da cui dipende.
- **Tetti** **[deciso]** il principio, valori **[Claude] [da rivedere]**: hanno un tetto sul totale (equip + albero) solo la **riduzione del cooldown delle abilità** e la **riduzione del danno subito**.
  Il tetto sta sopra il massimo dell’equipaggiamento (cooldown −50%, danno −50% dalla 1.14.2: Modulo 10 ancestrale −20% sull’armatura, Modulo 11 ancestrale −15% su armatura e stivali; prima −30%), così i nodi dell’albero servono anche a chi ha l’equip massimo. Nessuna abilità dura quanto il suo cooldown minimo. Gli altri bonus (danni di tipo, ecc.) non hanno tetto.
  Tetto sul totale della riduzione del danno subito: **50%** **[deciso]** (Marco; prima 40%, `TREE_CAP.red`). Il tetto del cooldown delle abilità resta com’è.
- **Cooldown delle abilità** **[deciso]** (Marco, 26/11/2026): la regola “nessuna abilità dura quanto il suo cooldown minimo” è confermata e il **tetto del cooldown resta 60%** (16 s su 40 s).
  Le abilità si scalano con equip, carte e Moduli, non con il tetto. Limite teorico della regola: sotto il 75% (Potenziante 10 s al livello 5).
- **Riduzione del danno subito oltre il 50%** **[deciso]** (Marco, 26/11/2026, su proposta di Claude): nuovo nodo della barriera che porta il **tetto sul totale dal 50% al 65%**, senza bonus propri; **un livello**, **15 ◆**,
  sbloccato dal **livello 200 di Standard completato**, **senza** richiedere Riduzione danno al 5; compare **ultimo nella lista** dei potenziamenti della barriera **[deciso]** (Marco, 27/11/2026). Massimo teorico con tutto al massimo: albero 15% (Riduzione danno, 5 livelli da 3%) + equipaggiamento 50% = 65% (META 0%);
  il danno subito passa da ×0,5 a ×0,35. Oltre il 65%: **[aperto]** (§ 11).

### Barriera
- **Spina** **[deciso]** (schema): Vita % → Riduzione danno. Da lì due rami.
  - **Potenziamenti avanzati**: Vita fissa · Riduzione cooldown abilità · torretta o guardiano con più carte (+cadenza) · ignorare un colpo (nodi 6 e 7 fusi: nemici normali e boss) · **Carta extra** (1.22.0, dopo tutti gli altri, vedi sotto) · **nodi del pacco regalo** (1.46.0, dal livello 60 completato, § 17 “Pacco regalo esteso”).
  - **Abilità** (fino a 3 equipaggiate dal livello 40; potenziabili nell’albero), in tre gruppi per ruolo, ognuno con un’abilità d’ingresso sempre sceglibile:
    - **Resistere**: Rigenerazione · Barriera di backup · Barriera impenetrabile
    - **Controllo**: Barriera repulsiva · Barriera congelante · Barriera riflettente
    - **Offesa**: Barriera ustionante · Barriera minata · Barriera potenziante
  - **Blocco fino al 40** **[deciso]** (Marco): la scheda Abilità resta bloccata finché non si è completato il livello 40; un overlay lo dice, con i livelli completati finora.
    Finché è bloccata non si comprano, potenziano né equipaggiano abilità. Nodi già comprati prima restano, senza rimborso automatico. Overlay e testo **[deciso]**. Testi **[Claude]**: lucchetto, “Abilità bloccate”, “Si sbloccano completando il livello 40”, “Livelli completati: N/40” (1.14.0).
- Le abilità con cooldown hanno un ciclo base di 40 s (Impenetrabile: minimo 20 s). I numeri per livello sono **[da rivedere]**.
- **Descrizione delle abilità** **[deciso]** (testo di Marco):
  1. **Rigenerazione** (rivista da Marco): rigenera X al secondo per Y secondi, al massimo Z volte; non si riattiva prima di 2·Y secondi dalla fine dell’effetto.
  2. **Barriera repulsiva**: ogni 40 s un’onda d’urto dà knockback ai nemici vicini alla barriera. L’onda è larga metà schermo e parte dal lato, sinistro o destro,
     dove ci sono più nemici; la potenza del knockback cresce con il livello.
  3. **Barriera riflettente**: ogni 40 s, per X secondi, la barriera riflette verso i nemici parte del danno che le stanno facendo; danno riflesso e durata crescono con il livello.
  4. **Barriera ustionante**: ogni 40 s, per X secondi, chi colpisce la barriera brucia; la durata cresce con il livello. L’intensità della bruciatura viene dalle statistiche
     delle torrette di fuoco, se in campo, altrimenti è un valore fisso.
  5. **Barriera minata**: ogni 40 s compaiono mine lungo il bordo della barriera; il numero cresce con il livello. Il danno delle mine viene dalle statistiche dell’Aeroblast,
     se in campo, altrimenti è fisso.
  6. **Barriera congelante**: ogni 40 s la barriera emette un gas refrigerante che indebolisce i nemici che lo toccano; potenza della riduzione ed estensione verticale del gas
     crescono con il livello.
  7. **Barriera di backup**: la prima volta che la vita si esaurisce compare una nuova barriera con il X% della vita originale; X cresce con il livello.
  8. **Barriera potenziante**: ogni 40 s una scarica di energia dà a torrette e guardiano +X% di danno per Y secondi; X e Y crescono con il livello; il bonus è cumulativo con gli altri.
  9. **Barriera impenetrabile**: ogni X secondi la barriera guadagna 1 immunità a un colpo; X scende con il livello, minimo 20 s.

### Torrette
- **Sezione condivisa per tipo** **[deciso]**: resistenza ignorata del tipo, durata degli status, danno di tutte le torrette, Danno maggiorato delle torrette (solo torrette; i nodi per tipo valgono anche per i supporti) e Addestramento dei supporti (dalla 1.44.0, “Ramo Tipi rivisto”). Il guardiano no (ha già il suo albero e l’equipaggiamento).
- **Nodi per ogni torretta (11)** **[deciso]** (erano 9: il level up lv1 è stato aggiunto nella 1.9.4, la Carta iniziale nella 1.22.0, Marco):
  - sblocco della chain da 3 voci (3 nodi, in sequenza);
  - sblocco di uno dei due lv2 dell’altra chain (1);
  - sblocco di un level up lv1 (1) e di un level up lv2 (1), come per il guardiano;
  - potenziamento delle 3 carte standard (3 nodi, con più livelli ciascuno): azzerano i malus e aumentano anche di molto i bonus, con l’obiettivo di restare efficaci fino a ~200 livelli di campagna;
  - **sblocco permanente della torretta** (1);
  - **Carta iniziale** (1, dalla 1.22.0, dopo tutti gli altri compreso lo Sblocco permanente; vedi sotto).
- **Sblocco permanente**: con il nodo acquistato la torretta si può equipaggiare prima dell’ondata 1, fino a 4. Dalla 1.10.1 le torrette equipaggiate **non consumano scelte** (prima le prime N scelte venivano saltate): le carte restano 19 (28 dal livello 11) in più delle torrette equipaggiate. Le torrette già equipaggiate non escono più come carte. **[deciso]**
- **Carte bloccate** (non disponibili fino all’acquisto, dal livello 1; i livelli 1-30 si giocano con il pool libero, vedi § 5) **[Claude] [da rivedere]**.
  Criterio: si blocca la carta che aggiunge una meccanica o il salto di potenza maggiore; restano libere quelle numeriche.
  Level up lv1 **[deciso]** (Marco, 1.9.4; elenco proposto da Claude e accettato): stesso criterio, e non si blocca mai un lv1 da cui dipende un level up successivo
  (Thunderbolt: Sfera sul campo serve a Sfere pungenti; Hive: Evoluzione I serve a Evoluzione II, che senza Evoluzione I non esce: regola del § 3). Restano liberi 1 level up per livello, come per il guardiano.
  Nel codice: tabella `TREE_LOCKS` (anche il guardiano) e sblocchi in `META.unlocked`, per ora a mano; controllo in `tests/rev2.js` (pool libero) e `tests/combo.js` (combo bloccate). **[Claude]**

| Torretta | Chain da 3 voci bloccata | lv2 bloccato dell’altra chain | Level up lv1 bloccato | Level up lv2 bloccato |
|---|---|---|---|---|
| Sky Guard | Missili incendiari | Mini-missili esplosivi | Area infuocata | Doppio impatto |
| Laser | Raggio spazzante | Raggi debilitanti | Raggio persistente | Sfruttare i debuff |
| Disruption Drone | Teletrasporto | Scarica distruttiva | Esplosione finale | Campo destabilizzante |
| Aeroblast | Salva di schegge | Mine d’urto | Esplosioni ampie | Doppia esplosione |
| Thunderbolt | Fulmini ramificati | Scossa continua | Fulmini larghi | Fulmini corrosivi |
| Beam | Raggio amplificato | Attrazione | Vulnerabilità | Raggio vorace |
| Firewheel Drone | Mini-droni | Scia combustibile | Fiamme roventi | Fiamma crescente |
| Hive | Sciame | Onda rallentante | Colpi di forza | Droni kamikaze |
| Railgun | Proiettile diviso | Deflagrazione | Impatto | Impatto stordente |
| Teslacoil | Sovraccarico | Sfera rallentante | Esplosione a catena | Esplosioni paralizzanti |
| Gravity Vortex Gun | Buco nero statico | Varchi stabili | Buco nero iperdenso | Secondo buco nero |

### Guardiano **[deciso]** (10 nodi dalla 1.12.0, 11 dalla 1.22.0 con la Carta iniziale)
- Sblocco della chain **Colpi esplosivi** (3 nodi, in sequenza); lv2 **Frenesia furiosa**; level up lv1 **Colpo pesante**; level up lv2 **Rimbalzo**.
- Potenziamenti: carta standard **Danno maggiorato**; riduzione del malus di **+1 proiettile**; **Ventaglio potenziato** (1.12.0, prima “ampliato”: non aggiunge proiettili, alza il danno dei secondari dal 30% all’**80%** del principale al livello 3; 47%, 63%, 80%); **Frenesia potenziata** (1.12.0, 3 livelli): danno in frenesia da ×1,35 a ×1,9, ×2,45, **×3** e carica **+2 s per livello** (32, 34, 36 s; con Carica rapida da 25). **[deciso]** (valori intermedi **[Claude]**)
- Restano libere: chain Frenesia (lv1, Carica rapida, lv3), Ventaglio, Perforazione II, Cadenza maggiorata, le tre carte standard.

### Fase 1 costruita (1.5.0)
- **Premi** come sopra. Fino alla 1.14.0 il premio della cupola al 100% si prendeva solo con un completamento **successivo** al primo; dalla 1.14.1 un primo completamento perfetto dà subito tutti e due i premi **[deciso]** (Marco).
- **Nodi** (generati da `TREE_LOCKS`): per ogni torretta 3 nodi della chain in sequenza, 1 per il lv2 dell’altra chain, 1 per il level up lv1, 1 per il level up lv2, e lo **Sblocco permanente** che richiede
  **tutti gli altri nodi della torretta** (lettura di “nodo finale” **[Claude] [da rivedere]**); guardiano: 3 nodi di Colpi esplosivi in sequenza, Frenesia furiosa, Colpo pesante, Rimbalzo.
  Ogni nodo di sblocco ha un solo livello.
- **Costi** (fino alla 1.11.0; dalla 1.12.0 vedi “Costi dalla 1.12.0” sopra): chain 1, 1, 2; altre carte 1; sblocco permanente 3. Una torretta completa costa 10 Sigilli, il guardiano 7, tutto l’albero di fase 1 117 (106 prima della 1.9.4).
  In Standard dal 31 al 50 si prendono al massimo 40 Sigilli (20 livelli × 2 premi), in Epica fino a 200 (50 livelli × 4).
- **Acquisto**: primo tocco sul nodo = selezione, secondo tocco = spesa (come “Abbandona”). 
  **Azzeramento per sezione** **[deciso]** (Marco): ogni sezione dell’albero (Guardiano, Torrette, Barriera) ha un pulsante che azzera i suoi nodi comprati e restituisce tutti i Sigilli
  e i maggiori spesi lì, per riassegnarli; due tocchi, come “Abbandona”. Letture **[Claude] [da confermare]**: Torrette comprende le 11 torrette e la sezione per tipo, e azzerandola
  tornano non equipaggiate le torrette dello Sblocco permanente; Barriera comprende potenziamenti e abilità, e azzerandola tornano non equipaggiate le abilità. I premi già riscossi
  (`claims`) non cambiano. Il rimborso si calcola dai costi attuali (per nodi comprati con costi vecchi può differire di qualche Sigillo). Non disponibile con una partita in sospeso (§ 2).
  Costruito nella 1.14.0: pulsante “Azzera” in alto a destra, vale per la sezione aperta e compare solo se c’è qualcosa da azzerare; al primo tocco diventa “Sicuro?” e la riga sotto il titolo
  mostra il rimborso (“Rimborso: X ◆ e Y ✦”) **[Claude]**.
- **Torrette equipaggiate**: si scelgono toccando lo Sblocco permanente già comprato (al massimo 4); valgono in **tutti i livelli e le modalità**, come le carte sbloccate
  (lettura **[Claude] [da rivedere]**). Ognuna occupa il primo slot libero (dalla 1.10.1 senza saltare scelte). `META.startTurrets` resta lo sblocco a mano per le prove.
- **Schermata**: menu → “Albero dei Sigilli” (si apre completando il 31; il pulsante mostra Sigilli ◆ e maggiori ✦): sezioni Guardiano, Torrette (griglia delle 11 torrette, nodi della torretta scelta), Barriera (solo l’elenco di ciò che arriverà).
  La schermata di vittoria mostra i Sigilli presi e, se resta, il premio della cupola al 100%.

### Fase 2 costruita (1.6.0) · valori **[Claude] [provvisorio]**
- **Nodi a livelli**: livello da 0 a max; il livello L costa 1 + ⌊(L − 1)/5⌋ Sigilli (1 per i livelli 1-5, 2 per i 6-10, 3 per gli 11-15, 4 per i 16-20):
  5 per un nodo da 5 livelli, 50 per uno da 20 (1.7.0; prima L Sigilli per il livello L). Regola dei livelli applicata: un nodo non supera
  il livello dei nodi da cui dipende (es. Riduzione danno al 2 solo con Vita % almeno al 2).
- **Carte standard delle torrette** (3 nodi per torretta: **Danno maggiorato fino al 20**, le altre fino al 5): con il nodo al livello L, per ogni pila della carta:
  bonus in % (danno, raggio, durata, altezza; per la Gravity Vortex Gun “Percorso più lungo” non è moltiplicato: il nodo dà +2% di danno dei buchi neri per pila e livello) ×(1 + 0,4·L), fino a ×3 al 5 e ×9 al 20 (Danno maggiorato da +25% a +75% per pila al 5, +225% al 20);
  ricarica (Ricarica ridotta, la parte “ricarica” di Più rapido) ×(1 + 0,2·L) (−12% → −24% per pila);
  bonus a numero (+1 perforazione della Railgun, Più colpi dell’Hive) ×(1 + 0,4·L) arrotondato (Railgun 1 → 3, Hive 2 → 6);
  malus (+1 missile, sfera, drone, proiettile, rimbalzo) −1/3 per livello: zero al 3, poi diventa bonus (−15% → +10% al 5; Laser −20% → +13,3%).
  Le carte con malus restano “+1” (il numero non cresce).
  **Testo della carta** (1.14.3): nella scelta delle carte, nelle ricompense dei mini-boss e nei potenziamenti presi la descrizione mostra il valore potenziato dal nodo
  (es. Danno maggiorato al 5: “Danno +75%”), uguale all’effetto applicato; il malus è arrotondato all’intero (“danno −13%”) per stare nei 260 px della carta. **[Claude]**
- **Guardiano**: Danno maggiorato come le torrette (20 livelli); +1 proiettile: solo riduzione del malus (3 livelli, zero al 3); Ventaglio ampliato: +1 proiettile secondario
  per livello (3 livelli, da 4 a 7, sempre entro ±0,6 rad). +1 perforazione resta senza nodo.
  Dalla 1.43.0 il Danno maggiorato del **guardiano** vale **0,1 per livello** invece di 0,4 (al 20: pila +75% invece di +225%); costi e livelli uguali (§ 16 “Torrette essenziali”).
- **Sezione condivisa “Tipi”** (solo torrette): nodi per tipo dalla 1.44.0 come in “Ramo Tipi rivisto” (sotto), danno di tutte le torrette +3% (**fino al 20**: +60%), **durata degli stati +6%** (fino al 5)
  (un solo nodo globale: la domanda “per tipo o globale” resta aperta). La durata vale per gli stati delle torrette (rallentamento, bruciatura, indebolimento, paralisi,
  vulnerabilità, distruzione, scia combustibile) e quindi anche per le combo del guardiano che usano gli effetti delle torrette.
- **Barriera** (5 livelli, Vita % fino al 20: +200%): Vita % +10% → Riduzione danno −3% → da qui Vita fissa +10, Riduzione cooldown abilità −5% (oggi vale solo per la repulsione segnaposto
  di `META`), Ignorare un colpo 2% per livello (normali e boss insieme, nodi 6 e 7 fusi). Vita della cupola = base × (1 + Vita %) + Vita fissa.
  **Tetti** sul totale: riduzione del danno **40%**, riduzione del cooldown **60%** (sopra i massimi dell’equipaggiamento, −30% e −50%).
  **Più carte, più danno** **[deciso]** (Marco, al posto di “più carte (+cadenza)”): la torretta o il guardiano con più carte scelte nella partita ha danno
  +5/10/15/20/25% (5 livelli, dopo Riduzione danno). Letture **[Claude] [da rivedere]**: “carte” = pile di potenziamenti prese (anche quelle dei mini-boss);
  a parità hanno il bonus tutti quelli in testa; con zero carte nessuno; si ricalcola a ogni carta presa.
- Costo dell’albero intero (1.7.0): sblocchi 117, carte standard 660 (torrette) + 56 (guardiano), Tipi 305, Barriera 75: 1213 Sigilli (1.9.4: +11 per i level up lv1). In Standard fino al 200
  se ne prendono al massimo 340 (circa 255 con metà dei premi della cupola), in Epica fino a 800 (200 livelli × 4): l’albero dura ben oltre il 200.
  **Dal codice (verificato 26/11/2026, `TREE`, costi e maggiori)**: **1292 ◆ e 188 ✦** (guardiano 70 / 16, 11 torrette 71 / 12 ciascuna, Tipi 305 / 25, barriera 79 / 15, abilità 57 / 0);
  con i nodi finali e il nodo del tetto al 65% (sotto e “Tetti”): **1907 ◆** (1292 + 600 + 15) e 188 ✦ **[Claude]** (conti, da verificare con `seals` quando i nodi saranno nel codice).
- **Misura con i bot** (1.6.0, prima della taratura, curva piena dal 31): livello 40 / 50 senza albero 3,0% / 0,5%; solo sblocchi 9,0% / 2,0%;
  nodi a livelli al 3 63,5% / 42,5%; albero pieno 88,0% / 72,0%.
- **Taratura 1.7.0** (`node tests/tools/curva.js`): i bot partono con l’**albero atteso**, cioè i Sigilli presi dal 31 al livello prima (1,5 per livello:
  il primo completamento e metà dei premi della cupola) spesi da una strategia semplice (prima nodi condivisi e danno, poi barriera, poi il resto).
  Risultati (pendenza 0,2, boss dal 40 con la formula del § 5): **muri dal 40 al 200 in media 32,6%** (200 partite ciascuno: 40 35,5% · 50 25,5% · 60 35,5% · 70 43,5% ·
  80 22,5% · 90 27,0% · 100 49,0% · 110 38,5% · 120 47,5% · 130 35,0% · 140 16,0% · 150 32,5% · 160 33,5% · 170 43,0% · 180 29,0% · 190 13,5% · 200 27,5%);
  livelli tra i muri (80-200 partite): 31 38,5% · 33 45,0% · 37 63,0% · 39 68,5% · 45 73,8% · 55 78,8% · 85 90,0% · 125 75,0% · 175 63,7% · 195 61,3%.
  Con 1 solo Sigillo per livello (nessun premio della cupola, 100 partite): 45 66% · 60 26% · 100 20% · 125 77% · 150 29% · 175 50% · 200 11%.
  Il 31 resta il livello più duro della sua decina (38,5%): non c’è uno sblocco come al 10 e al 20; l’equipaggiamento dovrebbe dare il respiro.
- **Taratura 1.8.0, con le abilità della barriera**: dal 40 completato i bot usano le tre abilità d’ingresso (Rigenerazione, Repulsiva, Ustionante) e ne comprano i livelli.
  Con il boss della 1.7.0 i muri dal 50 al 200 salivano al 39,5% di media (livelli intermedi 45 73% · 85 91% · 125 70,5% · 175 81% · 195 78%): coefficiente del boss
  da 1,1 a 1,3 (35,1%) e poi **1,5**: muri dal 50 al 200 in media **31,1%** (200 partite ciascuno: 50 26,0% · 60 30,5% · 70 34,0% · 80 18,0% · 90 16,5% · 100 41,5% ·
  110 35,5% · 120 41,5% · 130 33,0% · 140 17,0% · 150 34,5% · 160 42,5% · 170 47,0% · 180 36,5% · 190 18,0% · 200 25,5%); il 40 (senza abilità) 35,5%.
- **Mancano** (fase 3): abilità della barriera e i loro numeri; nodo “più carte”.
- **Taratura 1.12.1, con Sigilli maggiori e un po’ di Epica** (`EQUIP=1.5 node tests/tools/curva.js …`, `EPICA` = livelli di Epica per livello di Standard dal 50, default 0,5
  **[Claude] [provvisorio]**, accettato da Marco come “un po’ di Epica”): ogni livello di Epica dà 3 Sigilli (dalla modifica sui premi in Epica: 2 al primo completamento più metà del premio della cupola, 2 + 2 × 0,5 = 3, quindi la calibrazione resta valida con il 50% dei livelli di Epica chiusi al 100% **[Claude]** **[da misurare]**), i maggiori dei boss (≈ 0,27 dai mini-boss, 1 dal boss finale ogni 10)
  e un drop di Epica. Al 100 i bot hanno 175 Sigilli e 8 maggiori, al 200 475 e 27; spendono un maggiore come 5 Sigilli e saltano lo Sblocco permanente.
  Con la curva della 1.11.0 (e i costi della 1.12.0): media **81%** (110-180 tra 90 e 98%). Prove: pendenza 1,0 e scalino 3 → media 68%; **1,2 e scalino 3** → 56,8% (da 27,5 a 78).
  **Finale** (1,2, scalino 3, `FINAL_BOSS_K` del § 5; 200 partite per muro): 40 69,5 · 50 45,0 · 60 45,5 · 70 73,0 · 80 57,0 · 90 41,5 · 100 48,5 · 110 53,5 · 120 74,5 · 130 72,5 ·
  140 45,0 · 150 55,0 · 160 61,5 · 170 73,0 · 180 71,0 · 190 50,5 · 200 71,0: **media 59,3%**. Con le mine nuove (doppie, al massimo 25).
- **Taratura 1.11.0, con l’equipaggiamento atteso** (`EQUIP=1.5 node tests/tools/curva.js …`; equipaggiamento da `tests/tools/equip-atteso.js`: drop veri per 1,5 vittorie
  per livello dal 30, poi fusioni, pezzo più raro e Moduli migliori; al 40 guardiano +29%, al 100 +97%, al 200 +152%). Obiettivo **[deciso]**: muri dal 40 almeno al 50% (fino alla 1.14.1 era “tra il 50 e il 70%”; il tetto è stato tolto, vedi § 15).
  Con la curva della 1.8.0 i muri dal 40 al 200 erano al **93%** (40 82% · 100 99% · 170-200 98-100%). Prove (100 partite per muro, 40/70/100/140/200): pendenza 0,5 →
  71/67/87/45/82 · 0,8 → 73/59/76/16/45 · 1,2 → 60/33/51/4/4; pendenza 0,65 su tutti i muri: media 64%; 0,7 con tre boss corretti: 70,8%.
  **Finale** (pendenza 0,8, scalino 2, `FINAL_BOSS_K`; 200 partite per muro, 400 al 140 e al 150): 40 67,5 · 50 64,0 · 60 71,0 · 70 59,0 · 80 63,0 · 90 55,0 · 100 65,5 ·
  110 59,5 · 120 47,0 · 130 62,5 · 140 53,3 · 150 57,0 · 160 55,5 · 170 60,0 · 180 63,0 · 190 67,0 · 200 46,0: **media 59,8%**. Livelli intermedi: 35 77,5 · 45 93,5 · 75 98,0 ·
  125 84,5 · 175 99,5 (respiro tra i muri). **Senza equipaggiamento** (solo albero atteso): 40 17% · 100 3% · 200 0%: dal 40 l’equipaggiamento diventa necessario.
  Rumore circa ±7 punti per muro con 200 partite.

### Carta iniziale e Carta extra (1.22.0)
- **Carta iniziale** **[deciso]** (Marco): nel ramo del guardiano e per ogni torretta, **3 maggiori**, un solo livello; requisito: **tutti gli altri nodi** del guardiano o della torretta sbloccati
  (per le torrette anche lo **Sblocco permanente**). Permette di scegliere **una carta standard o chain** tra quelle disponibili per il guardiano o la torretta, con cui **iniziare la partita**;
  la carta si può cambiare tra una partita e l’altra. Vale anche per una torretta che **arriva dopo come carta** (non solo per quelle equipaggiate): la riceve quando entra in campo.
  **Occupa uno dei 3 posti del livello 1** (e quindi dei 12) senza costare una scelta del budget. Vale in **tutte le modalità** (campagna, Epica, Protezione planetaria).
- **Carta extra** **[deciso]** (Marco): nel ramo potenziamenti della barriera, livello 1 **3 maggiori**, ogni livello successivo **1 maggiore + 1 Sigillo**, **5 livelli**; requisito: **tutti gli altri potenziamenti
  della barriera** sbloccati. Al livello X si sceglie **una carta in più** alla fine di un’ondata, **esattamente X volte per livello giocato**, in ondate estratte a caso: a inizio livello
  si estraggono **X ondate diverse tra la 1 e la 19**; dopo ognuna, oltre alla scelta normale, una seconda scelta di carte. In **tutte le modalità**.
- **Letture e dettagli di Claude**, confermati da Marco dopo la 1.22.0 **[deciso]**:
  - carte ammesse come Carta iniziale: le **standard** e le **voci lv1 delle chain**, se non bloccate dall’albero (le voci lv2 e lv3 richiedono la torretta al livello 2 e 3, le combo e i level up no);
    una standard scelta conta come una pila (le altre 2 restano sceglibili); il valore mostrato è quello potenziato dall’albero;
  - nell’albero: comprata la Carta iniziale si apre subito una finestra con le carte; toccando di nuovo il nodo si cambia; toccando la carta già scelta si torna a “nessuna carta”;
    con una partita in sospeso non si cambia (come il resto dell’albero); “Azzera” della sezione toglie anche la carta scelta;
  - Carta extra: “sbloccati” = livello almeno 1; la **regola dei livelli non vale** (si arriva al 5 con gli altri nodi al livello 1); le ondate si estraggono con `Math.random` solo con il nodo comprato
    (senza il nodo le calibrazioni non cambiano); la scelta extra viene dopo quella normale, a fine ondata (la ricompensa del mini-boss arriva prima, alla sua sconfitta, dal 01/12/2026); titolo “Carta extra”; Modulo 22 (4 carte) e “Rinnova le carte”
    valgono come nella scelta normale; nella Protezione planetaria la scelta extra va in coda dopo quella dell’ondata ripulita;
  - partita in sospeso: salvate le ondate estratte (`xw`); la carta iniziale si riapplica da sola alla ripresa (non è tra le carte rigiocate);
  - salvataggio **versione 9**: `progress.startCards` = `{ player: "dmg", sky: "burn1" }`; le versioni precedenti si importano senza carte scelte; carte non valide (nodo non comprato, carta non standard né chain lv1) scartate;
  - bot (`curva.js`, `planet.js`): non comprano la Carta iniziale (non saprebbero sceglierla); la Carta extra sì. Nessuna misura nuova: i due nodi aggiungono solo potenza e arrivano tardi,
    quindi i muri non scendono sotto la soglia del 50% (§ 15).
- **Costruito nella 1.22.0**: `buildTree` (nodo `<entità>:start`), `TREE.barrier` (`barrier:extra`, `reqOne`), `startOptions`, `setStartCard`, `applyStart`, `extraRoll`; finestra `startPicker` in `draw.js`.

### Regole generali
- I Sigilli non danno scelte o carte in più: il budget di scelte (§ 4) resta valido. **[deciso]** Eccezione dalla 1.10.1: le torrette equipaggiate non consumano più scelte (§ 4).
  Eccezioni dalla 1.22.0 **[deciso]** (Marco): la **Carta iniziale** dà una carta dall’inizio della partita e la **Carta extra** da 1 a 5 scelte in più per livello (sotto).
  Eccezione dalla 1.46.0 **[deciso]** (Marco, 14/12/2026): il **pacco Carte** (§ 17) dà una scelta in più per ogni pacco Carte sconfitto.
- **Da misurare con i bot**: muri 10/20/30 con il pool libero; potenza richiesta fino a 200 livelli (con la formula attuale la vita base dei nemici è ×1,9 al 100 e ×3,2 al 200 rispetto al 30, ma la curva oltre il 30 cambierà);
  costi e livelli dei nodi; valori dei tetti; effetto sulle prime ondate delle torrette in anticipo; effetto dei maggiori sulla barriera: Vita % resta acquistabile fino al livello 5,
  ma Riduzione danno e gli altri 4 nodi richiedono un maggiore e arrivano dopo il primo (Epica); muri 40 e 50.
  **Misura 1.14.0** (`EQUIP=1.5 node tests/tools/curva.js 40,50 100`, 200 partite per muro, stessi semi): 40 **68,5% → 65,5%** · 50 **45,5% → 20,0%** (prima → dopo i maggiori della barriera; al 50 i bot hanno 28 Sigilli e 0 maggiori, quindi la barriera si ferma a Vita % 5).
  Il 50 scendeva sotto la fascia del 50-70% (§ 15). Prove (200 partite ciascuna, muro 50): Riduzione danno senza maggiore 24,0% (40: 75,5%); maggiore dal livello 2 di ogni nodo
  24,5% (40: 71,5%); solo nemici ×0,85 / ×0,75 32,0 / 35,0%; solo boss finale ×0,7 / ×0,55 29,5 / 38,5%; nemici ×0,8 + boss ×0,55 66,5%; **nemici ×0,85 + boss ×0,6 60,0%**.
  **Correzione [deciso]** (Marco, proposta di Claude): costi della barriera invariati, al muro 50 `WALL_ENEMY_HP` 0,85 e `FINAL_BOSS_K` 0,6 → **50 60,0%**, 40 invariato (65,5%).
  **Misura 1.14.2** (portata dal centro in basso, Vortex revisione 3, Modulo 10 in riduzione %, tetto 50%; `EQUIP=1.5 node tests/tools/curva.js L 100`, 100 partite per bot, random / smart, 1.14.1 → 1.14.2):
  40 **64 / 67 → 56 / 62** · 50 **52 / 68 → 55 / 55** · 100 **53 / 60 → 58 / 48**. Il 100 (smart) scendeva sotto la soglia minima del 50%:
  **correzione [deciso]** (Marco: “ritara il 100”), `FINAL_BOSS_K[100]` 0,75 → **0,65** → **58,3 / 53,3%** (60 partite per bot). Equipaggiamento con il Modulo 10 Epico (+12% riduzione, contrattacco 150% ×5):
  50 63 / 64 · 100 61 / 46; senza Modulo 10 e con il tetto al 40% gli stessi numeri del codice nuovo (il bot non ha il Modulo 10 e non arriva al tetto).
  Modulo 10 (60 partite, bot con il Modulo): al 50 riduzione totale media 17,0%, danno risparmiato 12,6%, 6,4 contrattacchi per partita; al 100 43,0%, 17,4%, 8,1.
  Muri 10/20/30 (`calib2.js`, 400 partite per bot, random / smart, 1.14.1 → 1.14.2): 10 **123 / 157 → 133 / 153** · 20 **105 / 158 → 117 / 144** · 30 **126 / 163 → 118 / 164**: intorno al 30-40%, invariati.
  Senza la regola “un level up per entità” stessi numeri, partita per partita: un’entità offre level up solo dopo 3 carte e di solito ne ha uno solo idoneo, quindi la regola scatta di rado.
  **Misura 1.15.1** (Sigilli in Epica 2 + 2 e tabella delle rarità ridotta; `EQUIP=1.5 node tests/tools/curva.js L 100`, 200 partite per muro, semi 1-100; `EPICA100` = quota dei livelli di Epica chiusi al 100%):
  1.15.0 rimisurata con gli stessi semi → 1.15.1 con quota 0,5 (tra parentesi quota 0 / quota 1): 40 58,0 → 57,5 · 50 56,5 → 52,0 · 60 41,5 → 36,0 (29,5 / 35,0) · 70 53,5 → 60,5 ·
  80 21,5 → 25,5 · 90 38,5 → 47,0 (36,5 / 48,0) · 100 57,0 → 53,0 (43,5 / 47,5) · 110 42,5 → 53,5 · 120 65,0 → 63,0 · 130 69,0 → 66,0 · 140 50,0 → 24,0 · 150 50,0 → 45,0 (36,0 / 45,0) ·
  160 65,0 → 51,0 · 170 77,0 → 65,5 · 180 80,5 → 64,5 · 190 51,5 → 48,0 · 200 70,0 → 54,0: **media 55,7% → 50,9%** (quota 0 48,9%, quota 1 51,8%). Il calo viene dalla tabella delle rarità
  (140, 150, 160-200); la quota pesa poco e dal 150 quota 0,5 e 1 danno gli stessi numeri (il limite sono i maggiori). Già la 1.15.0 era sotto il 50% al 60, 80, 90 e 110.
  Muri sotto la soglia: 60, 80, 90, 140, 150, 190. **[deciso]** (Marco): **per ora restano così**, nessuna ritaratura; da rivedere con i ranger in arrivo.
  **Misura 1.20.0** (nemici nuovi nella campagna dal 70, § 17 “Nemici nuovi nella campagna”; stessi semi e strumento della 1.15.1, 200 partite per muro):
  prima → con i nemici nuovi a vita piena → dopo la taratura (vita dei nemici nuovi ×0,7, giganti al 90, 130, 170, 190 ×0,75):
  70 60,5 → 29,0 → **54,5** · 80 25,5 → 15,5 → **21,5** · 90 47,0 → 38,0 → **52,0** · 100 53,0 → 37,0 → **58,0** · 110 53,5 → 49,5 → **55,5** · 120 63,0 → 57,5 → **69,0** ·
  130 66,0 → 56,0 → **56,0** · 140 24,0 → 17,5 → **31,0** · 150 45,0 → 42,0 → **51,0** · 160 51,0 → 50,5 → **53,5** · 170 65,5 → 38,5 → **57,5** · 180 64,5 → 59,0 → **69,5** ·
  190 48,0 → 36,0 → **55,0** · 200 54,0 → 50,0 → **63,5**: media dal 70 **51,5% → 53,4%**. Fuori dai muri: 75 64,0 → 68,0 · 105 83,5 → 86,5 · 145 70,5 → 61,5 (a vita piena).
  Senza gli speciali (prova): 70 50,0 · 100 54,0 · 140 22,0: il calo a vita piena veniva soprattutto dagli speciali. Restano sotto il 50% l’80 e il 140, già sotto prima (decisione della 1.15.1).
- **Risolti dal testo di Marco** (erano aperti): lato della Repulsiva (dove ci sono più nemici); Riflettente solo “parte” del danno (sotto il 100%); valore base di Ustionante
  e Minata (statistiche delle torrette, altrimenti fisso); Backup una sola volta per partita; Congelante usa l’indebolimento (niente stato nuovo per la velocità di attacco).
  Applicati da Claude nella fase 2, da confermare: nodi 6 e 7 fusi in “Ignorare un colpo”; un solo nodo globale per la durata degli stati.
- **Risposte di Marco** **[deciso]**:
  - Rigenerazione: nuova forma (sopra), con l’attesa di 2·Y secondi tra due attivazioni.
  - Ustionante: con torrette di fuoco in campo vale il valore maggiore; senza, valore fisso.
  - Minata: le mine ereditano i potenziamenti dell’Aeroblast, se in campo; minimo 4 mine, il massimo dipende dal tetto dell’abilità (per ora 5 livelli, si potrà alzare).
  - Congelante: indebolimento che cresce col livello, da un minimo di −25%; gas di 8 s, alto da 60 a 140 px.
  - Potenziante: il bonus **si somma** agli altri; X da +15% a +40%, Y da 6 a 10 s.
  - Impenetrabile: le immunità si accumulano, anche con quelle date da equipaggiamento o altri effetti; si vedono come un numero con uno scudo sulla vita della barriera.
  - Cooldown: partono sfalsati e si fermano durante la pausa e la scelta delle carte.
  - Equipaggiamento: **una abilità per gruppo**; ordine dello schema: Resistere Rigenerazione · Backup · Impenetrabile; Controllo Repulsiva · Congelante · Riflettente;
    Offesa Ustionante · Minata · Potenziante (la prima è l’abilità d’ingresso, sempre sceglibile).
  - Repulsiva: solo knockback.
  - Backup: se si attiva, il premio della cupola al 100% non si prende.
- **Letture e valori di Claude** **[Claude] [da rivedere]** (fase 3):
  - Rigenerazione scatta quando la vita scende sotto il 40% (soglia del testo originale); X in % della vita massima al secondo.
  - “Tetto dell’abilità 5” letto come 5 livelli: mine da 4 (livello 1) a 8 (livello 5).
  - Congelante da −25% (livello 1) a −45% (livello 5).
  - 5 livelli per ogni abilità; la prima di ogni gruppo al livello 1 senza spesa (dalla 1.12.0 costa 1 Sigillo), la seconda si sblocca con un nodo, la terza dopo la seconda.
  - Le abilità si equipaggiano dal livello 40 (completato).
  - Partenza sfalsata: la prima abilità con cooldown scatta a 10 s, la seconda a 20, la terza a 30. Le abilità con cooldown aspettano un nemico in campo
    (la Repulsiva un nemico vicino alla barriera) prima di scattare.
  - Costi: sblocco della seconda e della terza abilità di un gruppo 3 Sigilli; livelli 2-5 1 Sigillo ciascuno (come gli altri nodi). La terza non supera il livello della seconda,
    la seconda non supera quello della prima (regola dei livelli).
  - Valori per livello 1 → 5: Rigenerazione 2 → 4% della vita massima al secondo, per 5 → 7 s, 1 → 3 volte · Backup vita 20 → 60% · Impenetrabile un’immunità ogni 40 → 20 s ·
    Repulsiva spinta 50 → 130 px (solo i nemici vicini alla barriera, metà schermo) · Congelante −25 → −45%, gas 8 s alto 60 → 140 px · Riflettente 30 → 70% del danno per 4 → 8 s
    (danno force) · Ustionante 5 → 9 s, bruciatura di 3 s a 6 al secondo o al valore della torretta di fuoco più forte (Sky Guard: Missili incendiari; Firewheel: scia) ·
    Minata 4 → 8 mine sul bordo · Potenziante +15 → +40% per 6 → 10 s. Il nodo Riduzione cooldown e il suo tetto valgono per tutte; Impenetrabile non scende sotto i 20 s.
  - **Testi degli effetti** **[deciso]** (Marco): ogni descrizione che ha un valore, una durata o un cooldown lo riporta. Per le abilità della barriera il testo mostra il **cooldown effettivo**,
    cioè quello base (40 s) con le riduzioni di albero ed equipaggiamento già applicate (“ogni 34 s”). Le descrizioni possono occupare due righe in tutto l’albero e nella guida.
    L’attesa della Rigenerazione (2 × durata) non è ridotta dal nodo cooldown, e il testo mostra il valore reale. **[deciso]** (Marco). Testi delle abilità **[Claude]**:
    “sotto il 40%: 2%/s per 5 s, ×1 · attesa 10 s” · “una volta: la vita torna al 20%” · “scudo ogni 40 s” · “spinta 50 px · ogni 40 s” · “nemici −25% danno, 60 px, 8 s · ogni 40 s” ·
    “30% per 4 s · ogni 40 s” · “brucia 5 s · ogni 40 s” · “4 mine · ogni 40 s” · “+15% per 6 s · ogni 40 s” (livello 1, senza riduzioni). Fuori partita il cooldown si calcola
    dall’equipaggiamento attuale. Nell’albero la descrizione va su due righe solo se non sta in una (a capo prima di “→ livello successivo”). Le descrizioni delle carte senza numero
    sono elencate in `docs/proposte-testi.md`, **da approvare** (non applicate).
  - Il bonus della Potenziante si somma a quelli dell’albero (tipo, tutte le torrette, Più carte): per questo anche “Più carte, più danno” ora si somma invece di moltiplicare.
  - Fase 3 **costruita** nella 1.8.0 (vedi CHANGELOG); i vecchi segnaposto di rigenerazione e repulsione in `META` sono stati tolti (`META.domeAbilities` ora prende gli id delle nuove abilità).

### Nodi finali (specializzazione)
- **[deciso]** (Marco, 26/11/2026): il guardiano e ogni torretta (12 entità) hanno un nodo finale che alza il **danno base** con un **valore fisso** (non percentuale), sommato al danno base;
  poi si sommano ad esso tutti i bonus percentuali (effetto: moltiplica il danno). **Sblocco: livello 200 di Standard completato.** Costo in **◆**, non in ✦.
- **5 livelli**, ciascuno **+1/6 del danno base** dell’entità al livello 1 (totale 5/6, +83%: ×1,83 effettivo), **10 ◆ a livello**: 50 ◆ per entità, 600 ◆ in tutto **[deciso]** (Marco, 26/11/2026, su proposta di Claude).
- **Che cosa moltiplicano** **[deciso]** (Marco, 27/11/2026, su proposta di Claude): **tutti i danni dell’entità**, stati compresi (bruciature, scosse, scie…); nelle combo tra torrette quelli della principale;
  per il guardiano anche Clone, Ventaglio ed esplosioni dei Colpi esplosivi. I ranger no.
- **Posizione** **[deciso]** (Marco, 27/11/2026): richiedono **solo il livello 200 completato** (nessun altro nodo); ogni nodo compare **ultimo nella lista** del proprio ramo (guardiano, ogni torretta).
- Totali **[Claude]** (da verificare con `seals` quando i nodi saranno nel codice): albero intero 1907 ◆ (1292 + 600 + 15) e 188 ✦ (invariato).
- **Costruito (1.30.0)**: nodo “**Specializzazione**” (`<entità>:final`, ultimo di guardiano e 11 torrette; `FINAL`) e nodo “**Tetto della riduzione**” (`barrier:cap`, ultimo della barriera;
  `TREE_CAP.red200`, `capRed`), con `minLv` 200 (“Dal livello 200 completato”). Effetto: `damage()` moltiplica per 1 + livello/6 i danni con la sorgente dell’entità (guardiano “player”,
  torrette col loro id) e le bruciature lo prendono all’applicazione (Sky Guard, Firewheel); i ranger e la barriera no. Lettura **[Claude]**: nelle combo tra torrette vale la sorgente del danno,
  cioè la torretta che lo infligge. Nomi e testi **[Claude]**: “Specializzazione · danno base +16,7% … +83,3%”, “Tetto della riduzione · riduzione del danno subito fino al 65% (prima 50%)”.
  Totale verificato: **1907 ◆ e 188 ✦**. Misura (`EQUIP=1.5 node tests/tools/curva.js L 30`, 60 partite; i bot comprano anche la Specializzazione oltre il 200): 240 20,0 → **58,3%** ·
  300 71,7 → 78,3% · 340 20,0 → 35,0% · 400 23,3 → **55,0%** (1.26.0 → 1.30.0).
- **Avviso di sblocco al 200** **[deciso]** (Marco, 27/11/2026): al primo completamento del 200 di Standard, come gli avvisi dei livelli 10-50 (nodi finali e tetto al 65%), e testi sui nodi; **non** nella schermata iniziale. Testi **[Claude]**.

### Campagna a 400 livelli
- **Lunghezza** **[deciso]** (Marco, 26/11/2026): **400 livelli** (prima “almeno 200”; `CAMPAIGN.maxLevel`, nel codice dalla **1.26.0** con la tabella dei drop oltre il 180; nodi finali, nodo del 65% e avviso al 200 arrivano con il loro blocco). Decisioni del 27/11/2026 **[deciso]** (Marco): **nessun tetto** al livello delle abilità dei giganti (1 + ⌊(difficoltà − 70) ÷ 10⌋: 34 al 400);
  **tabella dei drop estesa oltre il 180** con una progressione simile (valori in § 15, proposti da Claude e confermati); salvataggio: `cleared` e `clearedEpic` validati fino a 400, formato invariato;
  testi che citano il 200 aggiornati; **valute a 400 vanno bene così** (✦ e ◆ sotto). Resta **[aperto]**: `FINAL_BOSS_K` per i muri oltre il 200 (oggi ×1: vedi § 5), da decidere con le misure.
- Dati **[Claude]** (pendenza 1,2 dal 30, rispetto al 200, da `effD` e `LV`): al 400 vita ×1,87, danno ×1,73, numero ×1,56, velocità ×1,33, combinato (vita × danno × numero) ×5,0; in Epica 400 (difficoltà 430) ×6,0.
  Con la pendenza **0,8 oltre il 200** (decisa: effD 390 al 400 invece di 470): al 400 vita ×1,58, danno ×1,49, numero ×1,37, velocità ×1,22, combinato ×3,2; in Epica 400 ×3,7 **[Claude]**.
- **◆ massimi** (cupola sempre al 100%): Standard 31-400 = 740, Epica 400 livelli = 1600, totale 2340; con l’albero a 1907 restano circa 433 ◆ **[Claude]**.
- **✦ attesi** in Epica a 400: circa 148 in un passaggio (40 boss finali + circa 108 dai mini-boss) più circa 8,5 dal pacco al 60% con tasso di presa 100%, contro 188 necessari:
  mancano circa 30, cioè circa 25 rigiocate di un boss **[Claude]**.
- **Muri oltre il 200** **[Claude]** (26/11/2026, `tests/tools/curva.js` con `MASSIMO` e `PENDENZA`, sostituzioni solo nella misura; 60 partite per punto, random + smart, semi 1-30):
  - **Tutto al massimo** (`MASSIMO=5` e `MASSIMO=10`: albero pieno, nodi finali ×1,83 su guardiano e torrette, tetto della riduzione al 65%, equipaggiamento ancestrale+5 / +10 con i Moduli
    ancestrali migliori in 7 / 8 slot, Atlante ed Epsilon “al 20”: supporto ×3,85 / 2,35, +50% al danno del guardiano): **100% delle vittorie** a 200, 250, 300, 350 e 400, con pendenza 1,2, 0,8 e 0,6
    (26 punti, 1560 partite). Al 400 il guardiano ha +411% dall’equipaggiamento; la vita del boss finale cresce poco oltre il 200 (7190 al 200, 9074 al 400). Con tutto al massimo la pendenza non decide nulla.
  - **Profilo atteso** (`EQUIP=1.5`, albero ed equipaggiamento attesi come nella taratura: niente ancestrale+N, nodi finali, nodo del 65% né ranger), per informare la pendenza oltre il 200:

    | Pendenza oltre il 200 | 250 | 300 | 350 | 400 |
    |---|---|---|---|---|
    | 1,2 (attuale) | 38,3% | 15,0% | 1,7% | 3,3% |
    | 0,8 | 50,0% | 40,0% | 21,7% | 15,0% |
    | 0,6 | 41,7% | 53,3% | 53,3% | 41,7% |

    Al 250 le differenze sono nel rumore (±7-10 punti con 60 partite). Con 1,2 i muri crollano dal 300 per il giocatore atteso; 0,6 resta vicino alla soglia del 50%. I bot non hanno
    ancestrale+N, nodi finali né ranger, che oltre il 200 alzano la potenza. Scelta: **0,8** **[deciso]** (Marco, 26/11/2026), nel codice dalla 1.25.5 (`EFF_SLOPE_200`).
- **Muri dal 210 al 400 nella 1.26.0** **[Claude]** (27/11/2026, `EQUIP=1.5 node tests/tools/curva.js L 30`: profilo atteso con la tabella dei drop nuova e la pendenza 0,8; 60 partite per muro, random + smart;
  i bot non hanno ancora ancestrale+N, nodi finali, nodo del 65% né ranger al 20): 210 35,0 · 220 53,3 · 230 33,3 · 240 20,0 · 250 46,7 · 260 73,3 · 270 31,7 · 280 50,0 · 290 45,0 ·
  300 71,7 · 310 45,0 · 320 70,0 · 330 35,0 · 340 20,0 · 350 51,7 · 360 41,7 · 370 26,7 · 380 43,3 · 390 26,7 · 400 23,3% (media **42,2%**; 13 muri su 20 sotto il 50%, i più duri 240, 340, 370, 390, 400).
  Con la tabella dei drop vecchia (misura del 26/11) erano 250 50,0 · 300 40,0 · 350 21,7 · 400 15,0%. Nessun valore ritarato: è la base per decidere `FINAL_BOSS_K` oltre il 200 **[aperto]**.
- **Misura delle valute** **[Claude]** (26/11/2026, `node tests/tools/pacco-stima.js`): ✦ in Epica a 400, un passaggio: 40 + 108,4 = **148,4**, mancano 39,6; con il pacco (Standard ed Epica)
  preso al 100% **156,9** (mancano 31,1, circa 25 rigiocate di un boss finale con i suoi mini-boss, 1,27 ✦ l’una), al 50% 152,7 (mancano 35,3, circa 28).
  ◆ con la cupola al 100% / 75% / 50% dei livelli: **2340 / 2047,5 / 1755** (Standard 740 / 647,5 / 555 + Epica 1600 / 1400 / 1200); col pacco preso al 100% +170, al 50% +85.
  Contro l’albero a 1907 ◆: margine +433 / +140,5 / **−152** (al 50% l’albero non si completa senza il pacco; col pacco al 100% +18).

### Torrette essenziali (1.43.0)

- **Problema** (10/12/2026): un amico (Standard 75, Epica 30) ha speso tutto sul guardiano e trova le torrette quasi inutili. Con l’albero atteso il guardiano faceva
  il 75-81% del danno e da solo, senza torrette, vinceva più spesso che con le torrette (80 95% contro 21%, 140 81% contro 25%).
- **Obiettivo** **[deciso]** (Marco): le torrette sono **essenziali**, non opzionali. Col guardiano da solo si superano **solo i livelli bassi, fino al 30**, con un po’ di fortuna e
  sempre col supporto delle torrette. Si abbassa il guardiano e si rafforzano equipaggiamento e Moduli per le torrette.
- **Soglie di livello** sull’albero (nodi bloccati fino al 100/140/180): misurate e **messe da parte** **[deciso]**: non risolvevano (guardiano da solo 97-100%).
- **Il pacchetto** **[deciso]** (Marco, “Sì, confermo”), valori **[Claude] [provvisorio]**:
  1. **Danno del guardiano 3,5** (prima 7).
  2. **Danno maggiorato del guardiano** (nodo dell’albero): **0,1 per livello** invece di 0,4 (al 20: pila +75% invece di +225%). Livelli, costi e testo invariati;
     **Rimborso automatico** **[deciso]** (Marco, 10/12/2026): nei progressi di prima della 1.43.0 il nodo torna a zero e restituisce Sigilli e maggiori spesi, una volta sola
     (al primo avvio o importando un salvataggio di versione ≤ 10), con un avviso nel menu (“Albero dei Sigilli · Danno maggiorato del guardiano”). La Carta iniziale del guardiano,
     che lo richiede, resta comprata. Segno `r143` nei progressi; salvataggio versione 11 (§ 7).
  3. **Danno maggiorato delle torrette** (sezione Tipi, nuovo nodo): 20 livelli, costi come il nodo di ogni torretta (1-4 ◆ e 1 ✦ ai livelli 1, 6, 11, 16) **[deciso]**,
     vale per **tutte** le torrette. I suoi livelli **si sommano** a quelli del nodo della torretta **[deciso]** (Marco, 10/12/2026: due nodi che fanno la stessa cosa
     non hanno senso se conta solo il più alto): carta Danno maggiorato +25% × (1 + 0,4 × (nodo della torretta + nodo condiviso)); con entrambi al 20, +425% per pila.
     Testo del nodo: “carta Danno maggiorato +10% per pila” a livello. Il guardiano no.
  4. **Moduli 3, 9 e 12 generici**: valgono anche per il danno delle torrette (§ 15).
  5. **Pezzi con 2 statistiche di base** e **Nucleo con i valori dell’Arma** (§ 15).
  6. **Moduli delle torrette 23-28 ×2** (§ 15).
  7. **Le torrette crescono**: **+8% di danno per ogni ondata in campo** (dall’ondata in cui entrano: le torrette di partenza e quelle equipaggiate dall’ondata 1),
     moltiplicato sul danno. Salvato nella partita in sospeso. Si vede nella pausa, scheda “Torri e potenziamenti”, accanto al livello: “crescita +40%” **[deciso]**.
  8. **Ritaratura** della campagna sugli obiettivi del § 5 (sotto).
- **Misure** (bot `curva.js`/`soglie.js`, albero ed equipaggiamento attesi con EQUIP=1,5, 120 partite per livello, semi 1-60 per bot): § 5, “Torrette essenziali”.
- **Punti aperti decisi** (Marco, 10/12/2026): statistiche in più dei pezzi e tetto della ricarica (§ 15) restano come proposti **[deciso]**; il guardiano da solo al 180 (58% dei bot)
  va bene così, perché con le torrette sono loro a fare il 63-75% del danno **[deciso]**; Protezione planetaria livello 1 (dal 27% al 20%) senza ritaratura **[deciso]**.

### Ramo Tipi rivisto
**[deciso]** (Marco, 11/12/2026, su proposta di Claude).
- **Nodi per tipo** (5): non danno più danno. **Resistenza ignorata +5% a livello, 10 livelli** (fino al 50%: contro un nemico del proprio tipo il ×0,5 diventa ×0,75).
  Le debolezze non cambiano. Valgono per **torrette e supporti**, **non** per i colpi del guardiano, compresa la quota convertita dai ranger.
  Costo per nodo: 15 ◆ e 2 ✦ (1 ✦ ai livelli 1 e 6).
- **Addestramento dei supporti** (nodo nuovo): +6% di danno a livello per Alfa, Omega, Sigma, Gamma ed Epsilon, 20 livelli (+120%); le conversioni no.
  50 ◆ e 4 ✦ (1 ✦ ai livelli 1, 6, 11, 16). Si compra dal livello **90** di Standard completato (1.44.1, Marco, 11/12/2026: al 60 si apre la Protezione planetaria,
  ma il primo ranger arriva settimane dopo; fino alla 1.44.0 dal 60).
- Invariati: Danno maggiorato delle torrette, Danno di tutte le torrette, Durata degli stati.
- **Rimborso automatico**: i livelli comprati nei nodi per tipo di prima tornano a zero e restituiscono i ◆ e ✦ spesi, una volta sola
  (al primo avvio o importando un salvataggio precedente), con un avviso nel menu.
- Totali: ramo Tipi 230 ◆ e 23 ✦ (prima 355 e 29); albero intero 1832 ◆ e 186 ✦ (verificati nel codice: `tests/v144.js`, `tests/nodi200.js`).
- Dettagli **[Claude] [da rivedere]**: conta il **tipo del danno** inflitto, anche quando viene da una combo o da uno stato (bruciature, anche della Barriera ustionante: **[deciso]**, Marco, 1.44.1);
  con nemici che resistono tra il 25% e il 60% (Protezione planetaria) si ignora la stessa quota della loro resistenza;
  se un altro effetto ignora tutta la resistenza vale quello, senza sommarsi.
- **Costruito (1.44.0)** · letture e testi **[Claude] [da rivedere]**:
  - id invariati (`types:dmg:<tipo>`), nome “**Resistenza Fire**” ecc., testo “ignorata al 25%: ×0,63 invece di ×0,5”; Addestramento `types:train`, ultimo della sezione,
    testo “danno dei supporti +36%”, bloccato con “Dal livello 90 completato” (fino alla 1.44.0 “Dal livello 60 completato (ranger)”); intestazione della sezione “Sezione condivisa · torrette e supporti”.
  - Nel codice (`damage()`, `TYPE_IGN` calcolato a inizio partita): valgono i danni con sorgente una torretta (anche nelle combo tra torrette, dove conta la torretta che infligge il danno),
    i supporti e tutte le bruciature, **comprese** quelle della Barriera ustionante **[deciso]** (Marco, 11/12/2026, 1.44.1; nella 1.44.0 erano escluse), la **Barriera riflettente** (danno force)
    e il **contrattacco** del Modulo 10 (danno physical) **[deciso]** (Marco, 11/12/2026, 1.44.2); non guardiano (conversione e combo del guardiano comprese) e sfere del Riflesso maggiore (danno tra nemici) **[deciso]** (Marco, 11/12/2026).
    Con un altro effetto che ignora una parte della resistenza (Atlante sul guardiano, Laser) vale la quota più alta, senza sommarsi.
  - Rimborso con i costi di allora (20 livelli possibili: 1-4 ◆ a livello, 1 ✦ ai livelli 1, 6, 11, 16); segno `r144` nei progressi, salvataggio **versione 12** (§ 7).
    Se il salvataggio è di prima della 1.43.0 i due avvisi (guardiano e Tipi) compaiono insieme nello stesso riquadro. Titolo dell’avviso “Ramo Tipi rivisto”.
- **Misure** (11/12/2026): § 5, “Ramo Tipi rivisto”.

### Conversione dei Sigilli
**[deciso]** (Marco, 11/12/2026).
- Si apre solo con l’**albero intero al massimo** (tutti i nodi di guardiano, torrette, sezione per tipo, barriera e abilità: 1832 ◆ e 186 ✦; dalla 1.46.0 con i nodi del pacco regalo 1922 ◆).
- **Regola dello sblocco** **[deciso]** (Marco, 14/12/2026): per aprire la Conversione **tutto** l’albero deve essere completato: non devono restare nodi in cui spendere Sigilli,
  compresi quelli del pacco regalo. Se in una versione futura si aggiungono nodi **dopo** che qualcuno ha completato l’albero, la Conversione **resta aperta**.
  Nel codice (1.46.1): al completamento l’elenco dei nodi di allora va nel salvataggio (`conv`, salvataggio versione 13); la scheda resta finché quei nodi sono al massimo.
  Chi l’aveva aperta prima della 1.46 (senza i nodi del pacco, arrivati dopo) la tiene. **[deciso]** (Marco, 14/12/2026): “Azzera” di una sezione la chiude ancora finché quei nodi non tornano al massimo.
- Due conversioni: **pezzo** o **Modulo**. Prezzo: **5 ◆ oppure 1 ✦** per conversione. Conversioni **libere** (nessun tetto).
- Esce sempre un oggetto **leggendario o ancestrale**: le probabilità sono quelle della tabella dei drop (§ 15) ristretta a queste due rarità
  (per esempio riga 180-219: leggendario 14, ancestrale 4 → 77,8% e 22,2%; riga 380 e oltre: 33 e 14 → 70,2% e 29,8%).
- Letture **[Claude] [da rivedere]**:
  - la riga della tabella è quella della **difficoltà più alta completata** (Standard o Epica, in Epica difficoltà = livello + 30);
  - il **tipo di pezzo** è a caso tra i 6, come nei drop; il Modulo prende un effetto dal pool del suo pezzo con i pesi, come nei drop;
  - l’oggetto va nell’inventario dell’equipaggiamento (non bloccato); con una partita in sospeso la conversione è bloccata, come l’albero;
  - schermata: quarta scheda “**Converti**” nell’albero dei Sigilli, visibile solo con l’albero completo; un tocco = una conversione; sotto, l’ultimo oggetto ottenuto.
    Se si azzera una sezione la scheda sparisce finché l’albero non torna completo.
- Salvataggio: nella 1.45 nessun cambio; dalla 1.46.1 il campo `conv` (versione 13, sopra).
- **Rullo da slot machine** (1.45.1, richiesta di Marco; aspetto **[Claude]**): l’oggetto si estrae e si salva al tocco, come prima; poi un rullo scorre per **1,6 s**
  tra 15 oggetti finti (pezzo a caso, leggendario o ancestrale con le stesse probabilità) rallentando, e si ferma sull’oggetto vero. Luci gialle che corrono
  intorno alla cornice durante il giro, poi del colore della rarità; lampo all’arrivo; “ANCESTRALE!” se è ancestrale. Un tocco durante il giro lo ferma subito, senza spendere.
  Nessun suono nuovo.

## 17. Ranger e Protezione planetaria (costruiti: 1.16.0-1.21.0)

### Ranger
- Sblocco al completamento del **livello 60** di Standard. **[deciso]**
- **Due ranger per tipo di danno, 10 in tutto** **[deciso]** (Marco): uno di **supporto** (stati o statistiche, effetti sotto, “Nomi e supporti”) e uno di **conversione**. Aiutanti equipaggiabili, **al massimo 2**, ai lati del guardiano, si muovono con lui **[ipotesi di Marco] [da confermare]**; quando il guardiano è vicino al bordo, il ranger che uscirebbe dallo schermo si sposta **davanti al guardiano** (in alternativa accanto al ranger del lato opposto) **[deciso]** (Marco; fattibile, verifica di Claude); **un solo ranger di conversione** alla volta, i supporti anche due insieme (quindi nessun tetto alla conversione) **[deciso]**.
- **Conversione** **[deciso]**: **10% per livello** del danno del guardiano nel proprio tipo (100% al livello 10), come **quota del danno di ogni colpo**. Contro i nemici invisibili conta solo la parte energy. **[deciso]** (approvato da Marco)
- **Conversione e danni extra** **[deciso]** (Marco, 26/11/2026):
  - I danni extra di **Proiettili incendiari** (fuoco) e **Proiettili gravitazionali** (force), il 20% del danno del proiettile, si **sommano** al colpo e **non passano dalla conversione**: restano nel loro tipo, calcolati sul colpo intero, qualunque sia il ranger di conversione (totale ×1,2).
  - **Contro i nemici invisibili** l'extra non si applica: vale solo la parte energy della conversione.
  - **Esplosione dei Colpi esplosivi**: segue il tipo con la **quota maggiore** del colpo. Se la quota convertita supera il 50% (conversione dal livello 6) è nel tipo del ranger; sotto il 50% è physical; **a pari quota (50/50, livello 5) vince physical**. Senza ranger di conversione o con Atlante è physical. Dalla 1.51.0 la stessa soglia decide l’**aspetto dei colpi** (§ 6). L'intera esplosione è in un solo tipo, 70% del danno del colpo come prima **[deciso]** (Marco, 26/11/2026, su lettura di Claude). Come tutti gli effetti ad area colpisce anche gli invisibili (“Nemici della Protezione planetaria”, speciale force).
- **Physical** **[deciso]**: ignora il X% della resistenza del nemico, X = 10% per livello (100% al livello 10: il ×0,5 diventa ×1,0); le debolezze non cambiano. Lo stesso coefficiente è la **probabilità che i proiettili del guardiano attraversino i gusci** dei nemici physical.
- **Frammenti**: ogni ranger ha i propri, esclusivi; raggiunta la soglia si sblocca e si può equipaggiare; con altri frammenti sale di livello (livello massimo 10 fino al 26/11/2026; ora **20**, vedi “Livello massimo 20” sotto). **[deciso]** I frammenti di ogni partita si dividono tra i due ranger del tipo in **proporzioni casuali**, senza scelta del giocatore; proporzione uniforme tra 0 e 100% a ogni partita, e se uno è al livello massimo vanno tutti all’altro. **[deciso]** (approvato da Marco)
- **Aspetto dei frammenti** **[deciso]** (Marco): etichetta con il **nome del ranger** e icona a forma di **pezzo di puzzle**.
- **Costo dei livelli** **[deciso]** (Marco): il numero è il **totale di frammenti per avere quel livello**, non il costo della singola salita. Livello 1 = soglia di sblocco T; livello 2 = 1,5 T in tutto; livello 3 = 2 T; livello 4 = 2,5 T… livello L = T × (1 + 0,5 × (L − 1)), livello 10 = 5,5 T. Ogni salita costa quindi 0,5 T. Con T = 20 F un ranger al 10 richiede 110 F in tutto (90 F oltre lo sblocco). Portare tutti e 10 i ranger al 10 con F costante richiede circa 18 mesi per il giocatore di riferimento **[Claude] [provvisorio]**; crescita di F con la scala e costi: **da misurare con i bot**.
- **Obiettivo** **[deciso]** (Marco): circa **4 mesi** per sbloccarli tutti. Soglia **[Claude] [provvisorio]**: T = 20 F per ranger (200 frammenti con F = 10 al livello 1), per un giocatore che gioca 5 giorni su 7, 2 partite al giorno sul tipo del giorno, con il 70% di ricompensa media: circa 3,6 mesi per un tipo medio e 4,0 per l’ultimo. Da misurare con i bot.
- **Livello massimo dei ranger 20** **[deciso]** (Marco, 26/11/2026) (era “10, per ora”). Costo in frammenti dalla formula esistente T × (1 + 0,5 × (L − 1)): livello 20 = 10,5 T = 2100 frammenti
  (livello 10 = 5,5 T = 1100); tutti e 10 al 20 richiedono 21.000 frammenti (11.000 al 10: circa ×1,9).
  - Dopo il livello 10 **sia i supporti sia le conversioni aumentano il danno** **[deciso]** (Marco, 26/11/2026). Valori **[deciso]** (Marco, 26/11/2026, su proposta di Claude): supporti, per i ranger il cui effetto infligge danno,
    **+15% di danno per livello** (lineare come oggi, circa ×3,85 al 20), ciclo fermo a 20 s; conversioni **+5% di danno del guardiano per livello** da 11 a 20 (+50% al 20), come bonus percentuale: si **somma** agli altri bonus percentuali del guardiano (equipaggiamento, albero), non è un moltiplicatore a parte **[deciso]** (Marco, 27/11/2026, su proposta di Claude).
  - Alfa Z (100%) e Omega (120°) sono già al limite al livello 10 e non cambiano. Ciò che non è danno, dal livello 11 al 20 **[deciso]** (Marco, 26/11/2026, sulle opzioni di Claude); ciclo fermo a 20 s:
    - **Alfa**: danno +15% per livello; **bruciatura da 3 a 5 s** (+0,2 s per livello); la **durata della fiammata resta 10 s**.
    - **Omega**: danno +15% per livello; **stato da 3 a 5 s** (+0,2 s per livello); **due stati diversi per onda dal livello 15**.
    - **Sigma**: danno +15% per livello; **paralisi da 50% a 100%** (+5% per livello; boss e mini-boss restano immuni); **bersagli fermi a 5**.
    - **Gamma**: danno **+7% per livello come oggi** (×2,33 al 20); **bolle al massimo 15**; **raggio dell’esplosione fermo a 40 px**.
      Una bolla in più ai livelli **12, 15 e 18** (13, 14, 15) **[deciso]** (Marco, 26/11/2026, su proposta di Claude).
    - **Epsilon**: il **danno sale ogni 2 livelli**, i **missili ai livelli 12, 15 e 18** (9 al 20), la **portata nei livelli rimanenti**.
      Danno ai livelli **dispari** (11, 13, 15, 17, 19), **+15% del valore base** ogni volta (×2,65 al 20); portata nei livelli senza danno né missile (**14, 16, 20**),
      **+39 px** ciascuno (494 px al 20) **[deciso]** (Marco, 26/11/2026).
    - **Conversioni** (Prometeo, Mnemosine, Ceo, Iperione e **anche Atlante**): **+5% di danno del guardiano per livello** dall’11 (+50% al 20), oltre alla conversione al 100%
      (per Atlante: resistenza ignorata e attraversamento dei gusci restano al 100%) **[deciso]** (Marco, 26/11/2026).

| Livello | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|
| Danno dei supporti (tranne Gamma ed Epsilon) | ×2,5 | ×2,65 | ×2,8 | ×2,95 | ×3,1 | ×3,25 | ×3,4 | ×3,55 | ×3,7 | ×3,85 |
| Alfa: fiammata (danni/s) | 10 | 10,6 | 11,2 | 11,8 | 12,4 | 13 | 13,6 | 14,2 | 14,8 | 15,4 |
| Alfa: bruciatura (s) | 3,2 | 3,4 | 3,6 | 3,8 | 4 | 4,2 | 4,4 | 4,6 | 4,8 | 5 |
| Omega: danno per onda | 50 | 53 | 56 | 59 | 62 | 65 | 68 | 71 | 74 | 77 |
| Omega: stato (s) | 3,2 | 3,4 | 3,6 | 3,8 | 4 | 4,2 | 4,4 | 4,6 | 4,8 | 5 |
| Omega: stati per onda | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 2 | 2 |
| Sigma: danno per bersaglio | 35 | 37,1 | 39,2 | 41,3 | 43,4 | 45,5 | 47,6 | 49,7 | 51,8 | 53,9 |
| Sigma: paralisi | 55% | 60% | 65% | 70% | 75% | 80% | 85% | 90% | 95% | 100% |
| Gamma: danno per bolla | 34 (×1,7) | 35,4 | 36,8 | 38,2 | 39,6 | 41 | 42,4 | 43,8 | 45,2 | 46,6 (×2,33) |
| Gamma: bolle | 12 | 13 | 13 | 13 | 14 | 14 | 14 | 15 | 15 | 15 |
| Epsilon: danno (×) | ×2,05 | ×2,05 | ×2,2 | ×2,2 | ×2,35 | ×2,35 | ×2,5 | ×2,5 | ×2,65 | ×2,65 |
| Epsilon: missili | 6 | 7 | 7 | 7 | 8 | 8 | 8 | 9 | 9 | 9 |
| Epsilon: portata (px) | 377 | 377 | 377 | 416 | 416 | 455 | 455 | 455 | 455 | 494 |
| Conversioni: danno del guardiano | +5% | +10% | +15% | +20% | +25% | +30% | +35% | +40% | +45% | +50% |

  Raffica di Epsilon (missili × danno, base 20): 228 al 10 → 477 al 20 (×2,1).
  - **Costruito (1.28.0)**: `RANGER.maxLv` = 20; `RV` con i valori dall’11 al 20 della tabella (Epsilon con funzioni al posto delle liste); `RV.convDmg` e `RG.pdmg`.
    Letture **[Claude]**: il +5% delle conversioni si somma al bonus dell’equipaggiamento del guardiano (`gearMul`, come i Moduli “Danno del guardiano”), mentre l’albero resta un fattore a parte;
    il bonus di completamento e M valgono anche sulle partite perse (M) e il ×2 del tipo del giorno si applica a tutto; i frammenti si arrotondano all’intero più vicino.
    **Arrotondamento dopo il ×2** del tipo del giorno **[deciso]** (Marco, 10/12/2026): si arrotonda il totale già raddoppiato (9,65 → 10, ma nel tipo del giorno 19,3 → 19, non 2 × 10).
    Era già così nel codice (`planetReward`); controllo in `tests/ranger20.js` con il giorno fissato (lunedì e giovedì).
    Schermata: nelle schede “Liv 16” senza “/20” (con i frammenti a 4 cifre le scritte si sovrapponevano); “max” al 20. Salvataggio invariato (il livello si ricava dai frammenti:
    chi aveva già più di 1100 frammenti su un ranger al 10 sale subito oltre il 10).
  - **Misura (1.28.0)** **[Claude]** (`EQUIP=1.5 RANGERS=atlante:L,epsilon:L node tests/tools/curva.js M 30`, 60 partite per muro): senza ranger / al 10 / al 20:
    240 20,0 / 70,0 / 73,3% · 340 20,0 / 43,3 / 56,7% · 400 23,3 / 28,3 / 35,0%. Tempi di sblocco con le regole nuove: “Ranger fino al 20” più sotto (misura del 26/11, stesse regole). Danni prima dei bonus di albero e Moduli.

### Nomi e supporti dei ranger
**[deciso]** (Marco). **Per tutti i supporti**: l’effetto si ripete ogni **X secondi**, da **40 s al livello 1 a 20 s al livello 10**; dove non è indicato altro,
i danni sono **del tipo del ranger** e **crescono con il livello**. **Corto raggio** = portata dell’Aeroblast senza potenziamenti, **260 px** **[deciso]** (Marco).
**Bonus** **[deciso]** (Marco): i supporti prendono i bonus dei Moduli e, nell’albero dei Sigilli, la **resistenza ignorata del loro tipo**, la **durata degli stati** e l’**Addestramento dei supporti**
(dalla 1.44.0, § 16 “Ramo Tipi rivisto”; prima il danno del nodo del loro tipo); non “di tutte le torrette”, perché i ranger non sono torrette. Dei Moduli contano **solo quelli per tipo di danno**, non il nucleo
né il Modulo 28 (danno delle torrette) **[deciso]** (Marco, su lettura di Claude). Danni di base **leggermente sotto le torrette non potenziate** **[deciso]** (Marco); il livello 10 può arrivare oltre il 200 della campagna.

| Tipo | Supporto | Conversione |
|---|---|---|
| Fire | Alfa | Prometeo |
| Force | Omega | Mnemosine |
| Electric | Sigma | Ceo |
| Energy | Gamma | Iperione |
| Physical | Epsilon | Atlante |

- **Aspetto** **[deciso]** (Marco): i ranger di **conversione** sono **sfere metalliche fluttuanti** del colore del loro tipo; quelli di **supporto** sono **cubi metallici fluttuanti**
  con la propria **lettera greca minuscola** (α Alfa, ω Omega, σ Sigma, γ Gamma, ε Epsilon) sul lato visibile, nel colore del tipo; il colore del cubo può essere diverso. Dalla 1.19.1 ogni cubo ha un metallo scuro di un colore suo (blu Alfa, verde Omega, viola Sigma, bordeaux Gamma, bronzo Epsilon) **[Claude] [da rivedere]** e la lettera è centrata sulla faccia davanti.
  Da disegnare in classica e HD-2D.
- I ranger di **conversione** hanno gli effetti già stabiliti (conversione). Il ranger physical che ignora la resistenza e fa attraversare i gusci è **Atlante** **[deciso]** (Marco).
- **Alfa** (fire): ogni X s una **fiammata a corto raggio** che dura Y s, con danni da fuoco e Z% di probabilità di **bruciatura**. Salendo di livello X cala, Y e Z crescono:
  da **Y = 4 s, Z = 10%** a **Y = 10 s, Z = 100%**; anche il danno cresce. La bruciatura si può riapplicare allo stesso bersaglio quando la precedente è finita.
  Grafica: fiammata. Si possono riusare le fiamme già disegnate (lingue di fuoco, brace e scintille dell’Area infuocata della Sky Guard, `FX.fireField`, e della scia del Firewheel,
  `FX.fireTrail`, in classica e HD-2D) adattandole alla forma della fiammata **[Claude]**.
- **Omega** (force): ogni X s un’**onda a corto raggio** che dà uno stato a caso tra **vulnerabilità, rallentamento e indebolimento**; salendo di livello crescono il danno
  e l’**ampiezza dell’onda**, da **20°** a **120°** al massimo. Grafica: l’onda del drone, con l’ampiezza rivista.
- **Sigma** (electric): ogni X s un **fulmine a ricerca a corto raggio** (dal primo bersaglio) con probabilità di **paralisi**: da **1 bersaglio e 5%** a **5 bersagli e 50%**;
  con meno nemici può colpire più volte lo stesso. Grafica: il fulmine, che curva per raggiungere i bersagli o rimbalza tra loro come una saetta.
- **Gamma** (energy): ogni X s **Y bolle di energia** a corto raggio che **esplodono quando un nemico le tocca** (come mine): **Y da 2 a 12**, raggio dell’esplosione sempre uguale,
  danno che cresce meno degli altri supporti (le bolle sono di più). Grafica nuova: **bolla di sapone** (non le mine).
- **Epsilon** (physical): ogni X s una **raffica di missili a ricerca** a corto raggio: **da 2 a 6 missili** (livello 10); ai livelli intermedi sale il numero, il danno o la portata
  (livelli sotto). Grafica: i mini-missili, nel colore physical.
- **Bolle di Gamma**: restano in campo **15 s** **[deciso]** (Marco: le mine durano 25 s, ma il ciclo arriva a 20 s).
- **Epsilon, livelli** **[deciso]** (Marco): lv2 danno · lv3 missile · lv4 portata · lv5 danno · lv6 missile · lv7 portata · lv8 danno · lv9 missile · lv10 portata e missile (6 in tutto).

**Valori proposti** **[Claude] [provvisorio]** (da misurare con i bot). Danni di base circa l’85% di una torretta non potenziata dello stesso genere;
crescita del danno **+15% del valore base per livello** (×2,35 al 10): dal 60 (difficoltà effettiva circa 69) al 200 (230) la vita dei nemici cresce di circa ×2,4,
quindi un ranger che sale con la campagna resta al passo, prima dei bonus di albero e Moduli. Valori a metà strada: interpolazione lineare tra livello 1 e 10, arrotondata.
- **Alfa**: fiammata 4 danni al secondo a chi ci sta dentro (Area infuocata della Sky Guard 5/s); bruciatura 3 s a 4 al secondo (come quella della Sky Guard, 3 s).
- **Omega**: 20 danni per onda (esplosione dell’Aeroblast 24); stato di 3 s.
- **Sigma**: 14 danni per bersaglio (fulmine del Thunderbolt 16); paralisi come quella del Thunderbolt.
- **Gamma**: 20 danni per esplosione (mina dell’Aeroblast 24), raggio fisso 40 px (esplosione dell’Aeroblast); il danno cresce di **+7%** per livello (×1,63 al 10) invece del 15%.
- **Epsilon**: 20 danni per missile (missile della Sky Guard 24); ai livelli “danno” +30% del valore base (×1,9 dal lv8: con 6 missili, al 10 la raffica vale circa ×11 come i 5 bersagli di Sigma a ×2,35), ai livelli “portata” +15% della portata base (260 → 299 → 338 → 377 px).

| Livello | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Ciclo X (tutti, s) | 40 | 37,8 | 35,6 | 33,3 | 31,1 | 28,9 | 26,7 | 24,4 | 22,2 | 20 |
| Danno (tutti tranne Gamma ed Epsilon) | ×1 | ×1,15 | ×1,3 | ×1,45 | ×1,6 | ×1,75 | ×1,9 | ×2,05 | ×2,2 | ×2,35 |
| Alfa: durata Y (s) | 4 | 4,7 | 5,3 | 6 | 6,7 | 7,3 | 8 | 8,7 | 9,3 | 10 |
| Alfa: bruciatura Z | 10% | 20% | 30% | 40% | 50% | 60% | 70% | 80% | 90% | 100% |
| Omega: ampiezza | 20° | 31° | 42° | 53° | 64° | 76° | 87° | 98° | 109° | 120° |
| Sigma: bersagli | 1 | 1 | 2 | 2 | 3 | 3 | 4 | 4 | 5 | 5 |
| Sigma: paralisi | 5% | 10% | 15% | 20% | 25% | 30% | 35% | 40% | 45% | 50% |
| Gamma: bolle | 2 | 3 | 4 | 5 | 6 | 8 | 9 | 10 | 11 | 12 |
| Gamma: danno | ×1 | ×1,07 | ×1,14 | ×1,21 | ×1,28 | ×1,35 | ×1,42 | ×1,49 | ×1,56 | ×1,63 |
| Epsilon: missili | 2 | 2 | 3 | 3 | 3 | 4 | 4 | 4 | 5 | 6 |
| Epsilon: danno | ×1 | ×1,3 | ×1,3 | ×1,3 | ×1,6 | ×1,6 | ×1,6 | ×1,9 | ×1,9 | ×1,9 |
| Epsilon: portata (px) | 260 | 260 | 260 | 299 | 299 | 299 | 338 | 338 | 338 | 377 |

Il corto raggio si misura **dal ranger** (non dal centro in basso come per le torrette dalla 1.14.2) **[deciso]** (Marco).

### Protezione planetaria
- Sezione del menu con **5 livelli**, che si apre completando il 60, **a griglia 2 + 2 + 1 centrato**: **Fire: Europa · Force: Africa · Electric: Asia · Energy: Americhe · Physical: Oceania** **[deciso]** (Marco). Ogni livello ha un’icona che ricorda il continente, il nome sotto e una riga descrittiva con **livello e tipo dei nemici** (es. “Livello 3 · nemici fire”). Ordine nella griglia (Europa, Africa / Asia, Americhe / Oceania), badge ×2 sul continente del giorno e partite rimaste del giorno **[deciso]** (approvati da Marco); icone da disegnare (classica e HD-2D).
- Ogni tipo ha la **propria scala di livelli**. **[deciso]**
- Livelli da **20 ondate non separate**: i nemici si accumulano; ogni ondata ha un **tempo stimato di completamento** e allo scadere parte la successiva, anche se i nemici della precedente non sono stati uccisi. Tempi da ricavare con i bot **[da misurare]**. **[deciso]**
- **Anticipare l’ondata** **[deciso]** (Marco, 01/12/2026): tasto sotto il cronometro “Ondata N tra X s” che fa partire subito l’ondata successiva, **anche con nemici vivi** (le ondate si sovrappongono come quando scade il tempo). **Cooldown di 5 s** prima di poterlo riusare. **Sparisce una volta comparso il boss** (le ondate 19 e 20 partono solo allo scadere del tempo; all’ondata 20 non c’è un’ondata dopo). Per non poter “guadagnare” ondate premendo in punto di morte, i frammenti si contano sulle **ondate ripulite** e non su quelle partite (vedi Ricompense).
  Aspetto **[deciso]** (Marco, 01/12/2026, su proposta di Claude): scritta “Anticipa”; tasto semitrasparente come quello della velocità, subito sotto il cronometro, con i secondi residui durante il cooldown (“Anticipa · 4 s”); non muove il guardiano; visibile solo a gioco in corso (non in pausa né nelle scelte). Il tasto sparisce quando il boss **entra in campo** (2 s dopo l’inizio dell’ondata 18): è questo il “comparso” della regola **[deciso]** (Marco, 01/12/2026, su proposta di Claude). L’ondata chiamata parte subito e il **tempo dell’ondata dopo riparte dalla chiamata** (`pw.next = waveTime + tempo`); i tempi delle ondate non cambiano **[deciso]** (Marco, 01/12/2026, su proposta di Claude). Il cooldown scorre in **tempo di gioco**: fermo in pausa e nelle scelte delle carte, più veloce a 1,5x e 2x **[deciso]** (Marco, 01/12/2026, su proposta di Claude). Il cooldown **parte alla pressione** del tasto, non quando l’ondata parte da sola **[deciso]** (Marco, 01/12/2026, su proposta di Claude). Il cooldown **non si salva** nella partita in sospeso: con “Continua” riparte da 0 **[deciso]** (Marco, 01/12/2026, su proposta di Claude).
- **Scelta delle carte**: quando tutti i nemici di un’ondata sono sconfitti; per un mini-boss (ondate 5, 10, 15) la schermata delle carte vinte compare subito alla sconfitta. Il gioco è in pausa (timer compreso) durante la schermata e le scelte vanno **in coda** se ne scatta più di una. **[deciso]**
- **Budget di scelte** invariato: **19 scelte + 9 carte dai 3 mini-boss**. **[deciso]** Il **boss conta sempre come ondata 20**, anche se compare all’ondata 18: le scelte delle ondate 18 e 19 non aspettano la sua morte. **[deciso]** (Marco)
- **Sistema più punitivo**, accettato da Marco (spirale: meno ondate completate, meno carte, meno potenza); da rivedere dopo le prove. **[deciso]**
- **Avanzamento**: completato un livello si sblocca il superiore, stesse regole e difficoltà maggiore. Livello completato = 20 ondate partite e tutti i nemici uccisi, mini-boss e boss compresi. **[deciso]** (approvato da Marco)
- **Rotazione**: tutti i tipi sempre sbloccati; il tipo del giorno dà un **bonus ×2 alle ricompense** (valore **[provvisorio]**): lunedì physical, martedì force, mercoledì energy, giovedì electric, venerdì fire; sabato e domenica un tipo a caso ciascuno (un solo tipo per giorno, seme legato alla data **[Claude]**). **[deciso]**
- **Ricompense**: frammenti **proporzionali a ondate ripulite e mini-boss sconfitti**, anche senza completare il livello. **[deciso]** Formula (approvata da Marco, valori **[provvisorio]**): F × (0,7 × ondate ripulite ÷ 20 + 0,3 × mini-boss sconfitti ÷ 3), ondata ripulita = tutti i suoi nemici sconfitti, anche se la successiva era già partita; in vittoria vale 20 **[deciso]** (Marco, 01/12/2026; prima contava l’ondata partita). Il conteggio è il numero di ondate ripulite, anche non consecutive **[deciso]** (Marco, 01/12/2026, su proposta di Claude).
- **Crescita dei frammenti** **[deciso]** (Marco, 26/11/2026, su proposta di Claude): moltiplicatore **M = 1 + 0,1 × numero di ranger arrivati al livello 10** (×1 finché nessuno è al 10, ×2 con tutti e 10 al 10), applicato a F (partita piena)
  e ai frammenti del pacco; non cambia i tempi di sblocco già misurati.
- **Bonus di completamento** **[deciso]** (Marco, 26/11/2026, su proposta di Claude): oggi il massimo (1,0 F) si ottiene anche morendo all’ondata 20 con 3 mini-boss; formula nuova:
  F × M × (0,7 × ondate ripulite ÷ 20 + 0,3 × mini-boss ÷ 3) + **0,5 × F × M** se il livello è completato (boss sconfitto).
- **Pacco regalo** (1.46.0) **[deciso]** (Marco, 14/12/2026): compare anche qui, ma solo **Soccorso** e **Carte**, fino a **3 comparse**, al massimo **2 dello stesso tipo**;
  stesse percentuali, stessi nodi e stesse ondate ammesse della campagna; il pacco resta per i suoi 12 s anche se parte l’ondata successiva; un pacco aspetta che il precedente sia uscito.
  Dettagli in “Pacco regalo esteso” (sotto).
- **Limite**: al massimo **2 partite al giorno** in questa modalità (2 sullo stesso livello e tipo, oppure 1 su due diversi). **[deciso]** Si conta alla partenza, anche se persa o abbandonata; “Continua” non conta due volte; giorno = data locale **[Claude]**.
- **Salvataggio** **[Claude]**: frammenti e livello dei ranger, livelli completati per tipo, data e partite del giorno; `SAVE_VERSION` +1; la partita sospesa (§ 2) salva anche lo stato della modalità. **Autosalvataggio** quando tutti i nemici di un’ondata sono sconfitti; “Continua” riprende dall’ondata successiva. **[deciso]** (Marco) Ripresa all’ondata 19 o 20 (ondata 18 ripulita con il boss ancora vivo): il **boss torna dall’alto**, con la vita piena, 2 s dopo la ripresa **[deciso]** (Marco, 01/12/2026; fino alla 1.41.0 non ricompariva e il livello si vinceva senza di lui). Stessa velocità di prima: partendo più tardi, alla fine dell’ondata 20 è più in alto di metà schermo **[deciso]** (Marco, 01/12/2026).

### Nemici della Protezione planetaria
- Il livello di un tipo è popolato **solo da nemici di quel tipo**, con **resistenza al proprio tipo diversa tra loro**, per **tutti i tipi** (es. fire 1 con resistenza al fuoco 25%, fire 2 con 35%). **[deciso]** (Marco) Tra i nemici nuovi alcuni resistono al proprio tipo più di quelli della campagna (50%) e altri meno, ma **sempre tra il 25% e il 60%**. **[deciso]** (Marco) Numero e valori: aperti (proposta di Claude: 4 per tipo, 3 normali e 1 speciale). La resistenza è propria di questi nemici, il segnaposto del § 6 non cambia per quelli della campagna **[Claude]**.
- **Un nemico speciale per tipo** **[deciso]** (Marco; X e Y aperti):
  - **fire**: kamikaze, se arriva alla cupola infligge danno in proporzione alla vita rimasta (formula aperta);
  - **force**: dopo aver subito X danni diventa **invisibile**; lo colpiscono solo torrette energy (Laser, Beam), Disruption Drone, Gravity Vortex Gun, **Firewheel Drone** ed effetti ad area (esplosioni, campi statici); **non** Thunderbolt e Hive. Una bruciatura già applicata continua a fare danno. **[deciso]** (Marco) Gli altri proiettili passano attraverso e non contano né come perforazione né per attivare effetti sul bersaglio; **guardiano e missili ricercanti non lo considerano come bersaglio**, a meno che il guardiano usi la conversione energy;
  - **electric**: dopo aver subito X danni fa **uno scatto verso il basso, una sola volta**;
  - **energy**: ogni X secondi è **immune ai danni** per Y secondi, **anche a quelli da stato**;
  - **physical**: alla morte lascia un **guscio invincibile** per Y secondi. Non conta come nemico per completare l’ondata, non si sposta con attrazione né teletrasporto, non è un bersaglio. **Blocca** i proiettili di guardiano, Sky Guard, Aeroblast, Railgun e Teslacoil (un colpo che esplode, come Sky Guard e Aeroblast, **esplode sul guscio** **[deciso]**, Marco); **non** blocca Laser, Disruption Drone, Thunderbolt, Beam, Firewheel Drone, Hive e Gravity Vortex Gun. Il ranger physical dà al guardiano una probabilità di attraversarlo (vedi sopra).

### Boss della Protezione planetaria
- Un boss per tipo, con abilità esclusive e **più lenti dei boss attuali**; **più grandi** degli attuali, il loro aspetto deve **incutere timore**, e si mostrano **a poco a poco** mentre scendono dall’alto **[deciso]** (Marco); compaiono in **tutti i livelli, dal livello 1, all’ondata 18**. La velocità è tale che **alla fine dell’ondata 20 il boss sia a metà schermo** (quota del **bordo inferiore** del boss, misurata dal basso; vale per tutte le quote dei boss, anche quelle della nave force) **[deciso]** (Marco); il calcolo con i tempi delle ondate è da misurare **[Claude]**. Le abilità scalano con il livello del proprio tipo:
  - **fire**: ammiraglia spaziale da guerra, lancia missili che intercettano i proiettili delle torrette (più frequenti al crescere del livello fire);
  - **force**: nave madre rettangolare con ali squadrate, lunga il 75% dello schermo; quando la punta raggiunge il **75%, 55% e 35%** di altezza rilascia 6 nemici alati (soglie **[deciso]**, Marco; prima 75%, 50% e 25%, troppo vicino alla cupola). Le ali della nave compaiono solo quando arriva al 75%, quindi il primo rilascio avviene in cima **[deciso]** (Marco) (di più al crescere del livello force);
  - **electric**: disco volante gigante, probabilità di ignorare il danno (effetto grafico di assorbimento), crescente con il livello electric; tetto 50% **[Claude]**;
  - **energy**: prisma gigante (50% dello schermo in larghezza, centrato, 60% in altezza), raggio verticale a distanza (25% dello schermo), sotto la barra della vita come gli altri boss giganti, più frequente al crescere del livello energy; **non scende oltre il 25% dell’altezza** (il bordo inferiore resta sopra il 25%, misurato dal basso), così non copre cupola e torrette. **[deciso]**
  - **physical**: meteorite gigante a tutta larghezza; a metà vita si divide in due meteore (circa metà schermo ciascuna) con la vita rimasta divisa tra loro; più scissioni al crescere del livello physical. Dalla 1.58.11 **[deciso]** (Marco) i due pezzi non sono alla stessa altezza (uno sale e l’altro scende di 0,3 raggi del pezzo diviso) e dalla seconda scissione si allontanano di più (0,85 raggi invece di 0,5); in HD-2D sono le metà, poi i quarti, del meteorite (§ 6).
- Aperti: punti vita (§ 5), velocità in px/s, formule per livello, tetti.
- Nota **[Claude]** (schermo 360 × 640): la cima della cupola è a y 489 al centro; con le soglie nuove il rilascio più basso (35% dal basso, y 416) avviene circa 73 px sopra la cupola (prima, al 25%, circa 9 px).
- **Bersaglio**: i boss giganti si possono colpire **appena si vedono** (una parte entrata nello schermo basta), non solo quando il centro è entrato come per i nemici di oggi. **[deciso]** (Marco)
- Nemici e boss nuovi sono **riutilizzabili nelle campagne**.

### Fase 1 costruita (1.16.0)
- **Costruito**: modalità `planet` (§ 4: sblocco al completamento del 60, avviso di sblocco); nel menu, dal 60, il pulsante “Protezione planetaria” (tipo del giorno e partite rimaste)
  al posto dell’elenco degli sblocchi; griglia dei continenti 2 + 2 + 1 con icona, nome, livello e tipo dei nemici, frammenti dei ranger del tipo e badge ×2; ogni tipo con la sua scala;
  tipo del giorno e ×2; limite di 2 partite al giorno (contate alla partenza; “Continua” non conta); ondate sovrapposte con il tempo per ondata; scelte quando un’ondata è ripulita,
  in coda e a gioco fermo; ricompensa del mini-boss subito; boss dall’ondata 18 che conta come ondata 20, con il bordo inferiore a metà schermo alla fine dell’ondata 20;
  autosalvataggio a ondata ripulita; frammenti alla fine (vittoria, sconfitta, abbandono; dalla 1.41.0 sulle ondate ripulite) divisi a caso tra i due ranger del tipo; salvataggio versione 7 (§ 7).
- **Segnaposto e valori della fase 1** **[Claude] [provvisorio]**:
  - **nemici**: le ondate della campagna (`waveSpec`) con al posto di ogni nemico quello della campagna del tipo del continente (fire meteora, force asteroide, electric navicella,
    energy cristallo-cometa, physical frammento roccioso), con la vita e il danno del nemico che sostituisce; mini-boss e boss del tipo del continente (nave aliena e nave madre della campagna);
  - **difficoltà**: livello L = difficoltà 55 + 5 × L (livello 1 = 60, come il muro che apre la modalità); vita del boss come un muro di pari difficoltà (formula del § 5 senza i fattori dei singoli muri);
  - **tempi delle ondate** (s, ondate 1-19): 8 · 11 · 18 · 21 · 23 · 18 · 20 · 23 · 22 · 22 · 22 · 24 · 25 · 24 · 21 · 25 · 27 · 26 · 24 (ondata 20: 24, solo per la velocità del boss):
    mediana del tempo di pulizia di ogni ondata, misurata con i bot con albero ed equipaggiamento attesi della campagna di pari difficoltà, ondate in sequenza
    (`SEQ=1 node tests/tools/planet.js 1,5 30`, 600 partite: 5 tipi, 2 livelli, 2 bot). Il tempo è il “tempo stimato di completamento” del **[deciso]**: un’ondata più lenta della mediana
    si sovrappone alla successiva;
  - **F = 10** (frammenti di una partita piena), costante: la crescita con la scala è da misurare; **×2** nel giorno del tipo;
  - in questa modalità **niente Sigilli, niente equipaggiamento e niente Sigilli maggiori** (non previsti dal § 17); i frammenti di una partita **abbandonata** valgono come una sconfitta
    a quell’ondata; con una partita sospesa, toccare un continente chiede “Sostituire la partita sospesa?” (secondo tocco); il livello giocato è sempre il primo non completato del tipo;
  - icone dei continenti: dalla 1.19.1 globi con i contorni geografici semplificati (proiezione ortografica centrata sul continente, `LANDS` in `draw.js`), mare scuro, ombra della sfera e atmosfera del tipo; in HD-2D globo a pixel con il retino.
- **Misura 1.16.0** (`node tests/tools/planet.js 1,5,10 30`, bot con albero ed equipaggiamento attesi della campagna di pari difficoltà, tempi delle ondate qui sopra;
  60 partite per tipo e livello: vittorie su 30 random / smart e, tra parentesi, ondata media raggiunta):

  | Livello (diff.) | Fire | Force | Electric | Energy | Physical |
  |---|---|---|---|---|---|
  | 1 (60) | 11 / 12 (14) | 23 / 21 (18) | 20 / 19 (18) | 4 / 7 (12) | 1 / 0 (5) |
  | 5 (80) | 19 / 13 (17) | 24 / 24 (19) | 24 / 21 (19) | 8 / 4 (14) | 1 / 0 (6) |
  | 10 (105) | 24 / 23 (19) | 29 / 24 (20) | 27 / 29 (20) | 24 / 14 (18) | 5 / 7 (12) |

  Forte differenza tra i tipi con i nemici segnaposto: **physical** quasi impossibile (il guardiano spara physical e il frammento roccioso gli resiste al 50%; muore
  all’ondata 5-6, circa 0,2 F di frammenti), energy duro (il cristallo-cometa è il nemico più veloce), force ed electric facili. Con le ondate in sequenza le vittorie sono simili:
  la differenza viene dai nemici, non dalla sovrapposizione. Nessun valore ritarato **[da decidere]** (Marco): la difficoltà per tipo dipende dai nemici nuovi (fase 3) e dai ranger
  (Atlante per il physical, fase 2).
- **Mancano** (fasi 2-4): ranger (frammenti solo accumulati: soglie, livelli e schermata nella fase 2), nemici nuovi e speciali, boss nuovi.

### Fase 2 costruita (1.17.0): ranger
- **Costruito**: livelli dai frammenti (soglia T, totale T × (1 + 0,5 × (L − 1)), massimo 10); frammenti tutti all’altro ranger del tipo quando uno è al 10; schermata **Ranger**
  (dal menu, sotto “Protezione planetaria”, e dalla griglia dei continenti): 10 schede con livello, frammenti verso il prossimo, “in campo”; tocco = scelta (sotto l’effetto al livello attuale),
  secondo tocco = equipaggia o toglie, con i messaggi “Servono 200 frammenti…”, “Al massimo 2 ranger…”, “Un solo ranger di conversione…”. In campo ai lati del guardiano (34 px),
  davanti a lui (46 px sopra) quando il lato esce dallo schermo; sfere e cubi con la lettera greca in classica e HD-2D. Conversione (quota del colpo del guardiano, l'esplosione dei Colpi esplosivi segue il tipo con la quota maggiore, vedi “Conversione e danni extra”, e
  Modulo 20), Atlante (quota di resistenza ignorata, debolezze invariate), i 5 supporti con la tabella dei livelli e i bonus decisi (Moduli e nodi Tipi del loro tipo, durata degli stati).
  Salvataggio versione 8 (§ 7).
- **Letture e valori di Claude** **[Claude] [da confermare]**:
  - i ranger equipaggiati valgono **in tutte le modalità** (campagna, Epica, Protezione planetaria);
  - **T = 200** frammenti (20 F); il primo effetto dei supporti arriva dopo 5 s, poi ogni X s, solo con un nemico a portata;
  - **Alfa**: getto dal ranger al nemico più vicino a portata (lo segue per Y s, largo circa 11°); la probabilità di bruciatura si tira una volta al secondo per nemico, bruciatura di 3 s;
  - **Omega**: onda lunga quanto la portata (260 px) verso il nemico più vicino; stato di 3 s;
  - **Sigma**: dal nemico più vicino salta al più vicino non ancora colpito entro 200 px; paralisi di 1 s (come il Thunderbolt);
  - **Gamma**: bolle in punti a caso a portata, sopra la cupola; esplodono quando un nemico le tocca;
  - **Epsilon**: un missile per bersaglio a portata (a turno se sono meno), colpo singolo;
  - nella conversione il numero a schermo è quello della quota più grande.
- **Misura con i bot 1.17.0** (`EQUIP=1.5 RANGERS=… node tests/tools/curva.js L 100`, 200 partite per muro, stessi semi della 1.15.1; senza ranger stessi numeri della 1.15.1, partita per partita):

  | Muro | senza ranger | Atlante 5 + Epsilon 5 | Mnemosine 5 + Sigma 5 | Atlante 10 + Epsilon 10 |
  |---|---|---|---|---|
  | 60 | 36,0 | 45,0 | 43,0 | 49,5 |
  | 80 | 25,5 | 30,0 | 19,5 | 31,5 |
  | 90 | 47,0 | 62,0 | 55,0 | 68,5 |
  | 140 | 24,0 | 40,0 | 38,5 | 53,5 |
  | 150 | 45,0 | 57,0 | 48,0 | 59,0 |
  | 190 | 48,0 | 67,0 | 57,5 | 67,0 |

  Atlante aiuta di più contro i boss physical (90, 140, 190). Con Atlante ed Epsilon al 5 restano sotto il 50% il 60, l’80 e il 140; al 10 il 60 e l’80. Nessun valore ritarato **[da decidere]** (Marco).
- **Tempi di sblocco** (`node tests/tools/ranger-tempi.js`: giocatore di riferimento, 5 giorni su 7, 2 partite al giorno sul tipo del giorno, F = 10, T = 200):
  con il 70% di ricompensa media per tutti i tipi **4,5 mesi** per sbloccarli tutti e 20 per portarli al 10 (in linea con la stima del § 17); con le quote misurate dai bot al livello 1
  (fire 0,69 · force 0,87 · electric 0,90 · energy 0,57 · physical 0,19) fire, force, electric ed energy si sbloccano in 2,9-4,3 mesi, ma i ranger physical in **10,9 mesi**
  (58 per il livello 10): il continente physical con i nemici segnaposto (§ 17, fase 1) allunga tutto **[da decidere]**.
- **Mancano**: nemici nuovi e speciali (fase 3), boss nuovi (fase 4); gli invisibili (solo la parte energy) e i gusci (attraversamento di Atlante) arrivano con i nemici della fase 3.

### Fase 3 costruita (1.18.0): nemici nuovi e speciali
- **Nemici** (proposta di Claude accettata da Marco come punto di partenza, valori **[Claude] [provvisorio]**): quattro per tipo, solo del tipo del continente, con la propria resistenza
  al proprio tipo (le altre resistenze e debolezze come la tabella del § 6 per quel tipo; i nemici della campagna non cambiano):

  | Taglia | Vita | Velocità | Raggio | Danno | Resistenza al proprio tipo | Aspetto |
  |---|---|---|---|---|---|---|
  | leggero | 36 | 60 | 10 | 1,5 | 25% | Dardo |
  | medio | 60 | 42 | 13 | 3 | 40% | Razzo (fino alla 1.19.0 “Gemma”) |
  | pesante | 132 | 28 | 16 | 6 | 60% | Artiglio (fino alla 1.19.0 “Corazzato”) |
  | speciale | 72 | 40 | 14 | 4 | 50% | Kamikaze (fire), Spettro (force), Saetta (electric), Prisma (energy), Carapace (physical) |

  Vita, danno e velocità crescono con la difficoltà e con l’ondata come nella campagna. Ondate: le stesse quantità della campagna, con il nemico del continente della stessa taglia
  (navicella e cristallo-cometa → leggero, meteora e frammento roccioso → medio, asteroide → pesante); gli speciali dall’ondata 3: 1, più uno ogni 5 ondate (2 dall’8, 3 dal 13, 4 dal 18), ogni 3 s.
  Scoperte e avvisi “Nuovo nemico” per aspetto e tipo. Nomi e aspetto **[Claude] [da rivedere]**; disegnati in classica e HD-2D (sprite a pixel dalle stesse sagome).
- **Speciali** (regole **[deciso]**, X e Y **[Claude] [provvisorio]**):
  - **fire, kamikaze**: alla cupola un solo colpo da danno × (1 + 4 × vita rimasta ÷ vita massima), poi muore (×5 a vita piena, ×1 quasi morto);
  - **force, invisibile** dopo aver perso il **30%** della vita: non è bersaglio di guardiano, missili e torrette che non lo vedono; i colpi gli passano attraverso. Lo colpiscono Laser, Beam,
    Disruption Drone, Gravity Vortex Gun, Firewheel Drone (bersagli scelti da loro) e gli effetti ad area (esplosioni, campi, bruciature già applicate); non l’onda dell’Hive. Con Iperione
    il guardiano lo vede e conta solo la parte energy. A schermo resta un riflesso trasparente, senza barra né stati.
    Torna **visibile e bersaglio di tutti** quando **tocca la barriera** o **subisce uno stato da una torretta che lo vede** (rallentamento, indebolimento, vulnerabilità, bruciatura,
    distruzione, anche dalle loro combo), e non ridiventa invisibile **[deciso]** (Marco, 1.18.1: gli invisibili erano troppo forti);
  - **electric, scatto**: dopo aver perso il **40%** della vita scende di **120 px in 0,3 s**, una volta (si ferma sulla cupola);
  - **energy, immunità**: ogni **6 s** è immune per **2 s** a tutti i danni, anche da stato (scudo esagonale); fase a caso all’uscita;
  - **physical, guscio** alla morte: **4 s**, invincibile, non è un nemico né un bersaglio, non conta per l’ondata; blocca i colpi di guardiano, Sky Guard, Aeroblast, Railgun e Teslacoil
    (missili, bombe e sfere esplodono sul guscio, il Railgun si ferma); con Atlante ogni colpo del guardiano ha la probabilità del livello × 10% di attraversarlo (una prova per guscio).
- **Misura 1.18.0** (`node tests/tools/planet.js 1,5,10 30`, come la fase 1; vittorie su 30 random / smart, tra parentesi l’ondata media; prima → dopo i nemici nuovi):

  | Livello | Fire | Force | Electric | Energy | Physical |
  |---|---|---|---|---|---|
  | 1 | 11 / 12 → 13 / 6 (12) | 23 / 21 → **0 / 0** (6) | 20 / 19 → 19 / 17 (18) | 4 / 7 → 9 / 8 (12) | 1 / 0 → 0 / 0 (4) |
  | 5 | 19 / 13 → 16 / 11 (16) | 24 / 24 → **0 / 0** (6) | 24 / 21 → 21 / 25 (19) | 8 / 4 → 8 / 11 (15) | 1 / 0 → 1 / 0 (5) |
  | 10 | 24 / 23 → 21 / 19 (18) | 29 / 24 → **0 / 0** (7) | 27 / 29 → 28 / 25 (20) | 24 / 14 → 21 / 15 (17) | 5 / 7 → 7 / 3 (9) |

  Il **force** diventa impossibile per i bot: gli invisibili arrivano alla cupola e quasi nessuna torretta li vede.
  **Con la regola della 1.18.1** (visibili alla barriera o con uno stato): force 6 / 2 (10) al livello 1, 12 / 9 (15) al 5, 19 / 16 (17) al 10, cioè 13%, 35%, 58%;
  tempi dei ranger con la quota force 0,42: tutti sbloccati sempre in 14,5 mesi per il physical (i due force in 6,5 mesi). Prove al livello 1 / 5 (20 partite per bot): senza invisibilità 23 / 30%,
  senza speciali 53 / 58%. Physical resta il più duro (guardiano physical e pesanti al 60%). **[da decidere]** (Marco): valori degli invisibili (soglia, durata o chi li vede) e difficoltà per tipo.
  Tempi dei ranger con queste quote (`tests/tools/ranger-tempi.js`, fire 0,58 · force 0,23 · electric 0,88 · energy 0,58 · physical 0,16): tutti sbloccati in 14,5 mesi (force 10,2, physical 14,5).
- **Mancano**: i boss nuovi (fase 4); nella fase 4 anche gli alati della nave madre force.

### Fase 4 costruita (1.19.0): boss giganti
- **Boss** (regole **[deciso]**, valori **[Claude] [provvisorio]**, nomi e aspetto **[Claude] [da rivedere]**), uno per continente, dall’ondata 18 (contano come ondata 20), più lenti e grandi,
  entrano dall’alto con il bordo inferiore a 0 e sono **bersagli appena si vedono** (bordo inferiore a 4 px); il bordo inferiore arriva a metà schermo alla fine dell’ondata 20,
  poi continuano a scendere fino alla cupola (il prisma si ferma). Disegnati sotto la barra in alto, che mostra il nome e la vita totale. Vita come il boss segnaposto della fase 1
  (muro di pari difficoltà); danno alla cupola 8, immuni alle spinte, stati al 40%.

  | Tipo | Boss | Sagoma (px) | Abilità e valori per livello L del continente |
  |---|---|---|---|
  | fire | Ammiraglia | 260 × 140 | ogni max(3, 8 − 0,5 (L − 1)) s, 2 + ⌊(L − 1)/4⌋ intercettori, solo se ci sono colpi di torretta in volo (missili, bombe, sfere, proiettili del Railgun): dalla 1.19.1 ognuno prenota un colpo diverso (il più vicino libero), mira al punto d’incontro e lo distrugge |
  | force | Nave madre | 120 × 270 (ali squadrate di 66 px per lato dal 75%) | quando la punta arriva al 75%, 55%, 35% di altezza **[deciso]** rilascia 6 + ⌊(L − 1)/3⌋ alati (vita 30, veloci, resistenza force 30%) |
  | electric | Disco volante | 300 × 110 | assorbe ogni colpo con probabilità 0,1 + 0,04 (L − 1), tetto 50% **[Claude]**; lampo bianco |
  | energy | Prisma gigante | 180 × 384 (50% × 60% dello schermo) **[deciso]** | si ferma con il bordo inferiore al 25% dal basso **[deciso]**; ogni max(3, 9 − 0,5 (L − 1)) s un raggio verticale di 160 px **[deciso]** (avviso 0,7 s): se arriva alla cupola danno × 2 |
  | physical | Meteorite | 360 (tutta la larghezza) | a metà vita si divide in due meteore di metà diametro con la vita rimasta; generazioni min(3, 1 + ⌊(L − 1)/5⌋) |

- **Grafica rivista (1.19.1)** (richieste di Marco **[deciso]**, disegni **[Claude] [da rivedere]**): sagome “a strati” (`FOE_LAYERS`, `GIANT_LAYERS` in `draw.js`: poligoni ed ellissi con un ruolo
  di colore: tipo, metallo, vetro), le stesse in classica e HD-2D (sprite a pixel con il bordo in rilievo). Il colore del tipo non copre più tutta la forma dei boss nuovi.
  - **Nave madre**: scafo d’acciaio a cuneo con ponte rialzato, strisce e prua del tipo; animati motori, torrette che seguono il guardiano, radar, luci della pista, hangar e lampeggiatori;
    dal 75% di altezza le ali escono da sotto lo scafo con i caccia agganciati (uno in meno per lato a ogni rilascio).
  - **Disco volante**: lente d’acciaio scuro, fascia orizzontale con le luci che scorrono (visibili davanti e dietro), cupola di vetro scuro, gradini e antenna sotto con il bagliore del tipo, scariche sul bordo.
  - **Prisma gigante**: anello di energia poco sopra il nucleo che pulsa, con tre luci che girano.
  - **Meteorite**: compare intero; scia di fuoco d’ingresso nell’atmosfera dietro, bordo davanti arroventato, leggero tremolio (solo disegno); anche i pezzi.
  - **Ammiraglia**: intercettori corretti (vedi tabella). Ridisegnata nella 1.23.2 (Marco: era sottotono rispetto agli altri boss) **[Claude] [da rivedere]**: stessa sagoma, ora incrociatore d’acciaio
    con ali a freccia (bordi e strisce del tipo), sovrastruttura chiara, ponte di comando con vetro scuro, finestre e radar, prua e linea centrale del tipo; tre motori con gondole, scia del tipo e fiamma;
    cinque torrette binate che seguono il guardiano, luci che corrono lungo le ali, luci di navigazione rossa e verde, baie dei missili che si accendono prima della salva, lampeggiatore di prua.
  - **Nemici**: Dardo con dorso, abitacolo, motore e luci; **Razzo** (al posto della Gemma) con punta, alette e fascia del tipo, oblò e fiamma; **Artiglio** (al posto del Corazzato) modulo
    d’assalto con cupola di vetro, anello del tipo con luci e tre artigli; Kamikaze con due alette; **Spettro** ala volante stealth con i bordi del tipo; **Saetta** freccia frastagliata verso il basso;
    **Prisma** come il Prisma gigante in miniatura (spigoli, nucleo, anello); il **guscio** del Carapace è ribaltato, con le zampe in alto.
- **Collisioni**: i giganti hanno una sagoma a rettangolo arrotondato (`def.box`, `edist`) per colpi, aree, laser (nove punti), portata e contatto con la cupola; il meteorite è un cerchio.
- **Misura 1.19.0** (`node tests/tools/planet.js 1,5,10 30`, come le fasi 1 e 3): quasi uguale alla 1.18.1 (es. livello 10: fire 21 / 18, force 16 / 13, electric 26 / 23,
  energy 18 / 12, physical 7 / 3): chi arriva all’ondata 18 di solito batte anche il boss. Physical sempre il più duro. Nessun valore ritarato.

### Nemici nuovi nella campagna (1.20.0)
- **Dalla difficoltà 70** (livello 70 in Standard, 40 in Epica) **[deciso]** (Marco): ogni nemico delle ondate è per **metà** il classico e per metà il nemico della
  Protezione planetaria della **stessa taglia e dello stesso tipo** (navicella → Dardo electric, cristallo-cometa → Dardo energy, meteora → Razzo fire, frammento roccioso → Razzo physical,
  asteroide → Artiglio force), estratto a caso nemico per nemico; gli **speciali** dall’ondata 3 come nei continenti (1, più uno ogni 5 ondate, ogni 3 s), di un tipo a caso.
- **Boss finale alternato** **[deciso]**: ai multipli di 10 gigante alle decine dispari (70, 90, 110…; Epica 40, 60…), nave madre alle pari; il gigante è del tipo che il livello
  avrebbe (`finalBossDef`), entra all’ondata 20 come il boss finale, con la stessa vita e velocità; barra in alto “BOSS FINALE · nome”. Mini-boss classici.
- **Valori [Claude] [provvisorio]**: livello delle abilità del gigante 1 + ⌊(difficoltà − 70) / 10⌋ (1 al 70, 14 al 200; nei continenti è il livello del continente);
  vita dei nemici nuovi e degli speciali nella campagna **×0,7** (`CAMP_NEW.hpK`), giganti al 90, 130, 170, 190 **×0,75** (`CAMP_NEW.giantK`): misura in § 5 (“Misura 1.20.0”).
- **Pausa**: la scheda “Nemici del livello” scorre col dito (dal 70 elenca 15 nemici); le scoperte dei nemici nuovi valgono per tipo, come nei continenti.

### Mini-boss maggiori (cinque abilità, ognuna in tutti i tipi)
- **Idea** **[deciso]** (Marco): come i boss giganti, anche i mini-boss hanno un’abilità. Cinque mini-boss "maggiori", e **ognuno esiste in tutti e cinque i tipi** (25 varianti): abilità e tipo sono indipendenti. Il tipo decide colore, resistenze e tipo di danno degli effetti del mini-boss; il tipo di ogni mini-boss segue la regola di oggi (`bossDef`: a rotazione nella campagna, quello del continente nella Protezione planetaria). Restano mini-boss a tutti gli effetti (ondate 5, 10, 15; 3 carte alla sconfitta; Sigillo maggiore 10% in Epica; immuni a paralisi, attrazione e teletrasporto; spinte e stati ridotti; Cacciatore di boss).
- **Dove e quando** **[deciso]** (Marco):
  - **Campagna** (stessa rampa in Standard ed Epica a pari difficoltà): dalla difficoltà **70** (Standard 70, Epica 40) **1 mini-boss nuovo, all’ondata 15**; dalla **85** (Epica 55) **2, alle ondate 10 e 15**; dalla **100** (Epica 70) **3, alle ondate 5, 10 e 15**. Gli altri restano nave aliena.
  - **Protezione planetaria**, per il livello L del continente: L 1-2 solo nave aliena; **L 3-4 un mini-boss nuovo**, **L 5-6 due**, **da L 7 tutti e tre**. Quali ondate sono nuove nei livelli 3-6: le più avanzate (L 3-4 la 15; L 5-6 la 10 e la 15), come nella campagna **[Claude] [da rivedere]**.
- **Quale maggiore esce** **[Claude] [da rivedere]**: scelta deterministica da livello e ondata; i mini-boss nuovi di un livello sono abilità diverse; nella Protezione planetaria il tipo è sempre quello del continente (si vedono tutte le abilità in quel tipo); nella campagna, con il tipo a rotazione, nel tempo escono tutte le 25 combinazioni (l’abbinamento abilità-tipo non deve essere fisso). La formula la sceglie Claude Code.
- **Valori comuni** **[Claude] [provvisorio]**: vita base 480 e danno 9 come la nave aliena; budget di scelte invariato.

  | Mini-boss | Aspetto **[deciso]** (Marco) | Abilità **[deciso]** (Marco) |
  |---|---|---|
  | Asteroide maggiore | asteroide più allungato che tondo, nel colore del tipo | **Scissione**: al 50% di vita si divide in 2, poi al nuovo 50% di ciascun pezzo in altri 2 (al massimo 4 pezzi) |
  | Cristallo maggiore | wisp grande, il colore segue la resistenza attiva; la resistenza iniziale è quella del suo tipo | **Resistenza variabile**: ogni 10% di vita persa prende la resistenza del tipo da cui ha subito più danni in quel lasso |
  | Artiglio maggiore | artiglio grande con cavi ondulanti verso i nemici | **Incremento**: rigenera fino a 4 nemici; ogni 2 s ripristina loro il danno al secondo del guardiano, con "+" per 1 s e bagliore, nel colore del tipo |
  | Prisma maggiore | prisma grande | **Invisibilità** (regole dello speciale force); attacca da lontano come il prisma gigante e si ferma prima della barriera; l’invisibilità finisce con uno stato subito o dopo 10 s |
  | Riflesso maggiore | gemma a specchio ovale con due anelli energetici incrociati a X, rotanti | **Deviazione danno**: devia il 50% del danno subito verso i nemici in campo, con sfere a parabola sul nemico con più vita |

- **Incremento** (regole **[deciso]**): sconfitto il mini-boss la rigenerazione si interrompe; se muore un bersaglio ne sceglie un altro; i bersagli sono al massimo 4 e mai doppi.
- **Invisibilità** (regole **[deciso]**): quelle dello speciale force (§ 17, Fase 3), ma finisce dopo 10 s invece che alla barriera.
- **Deviazione** (accompagnatori) **[deciso]** (Marco): il numero di nemici in più lo stabilisce Claude; resta invariato finché la difficoltà è stabile.
- **Letture** **[deciso]** (Marco, confermate):
  - Scissione: `splitRock` con 2 generazioni; pezzi con danno ×0,6 a ogni scissione; ricompensa, contatore dei mini-boss e Sigillo maggiore solo alla morte dell’ultimo pezzo.
  - Resistenza variabile: profilo del tipo T = resiste a T (×0,5), debole come il nemico di tipo T (×1,5); danni contati prima delle resistenze; parità o nessun danno: invariato; al massimo 9 cambi; il tipo del mini-boss decide solo il profilo iniziale. Nome nel gioco: "Adattamento" (il § 4 usa già "resistenza variabile" per spinte e stati).
  - Incremento: un solo timer da 2 s; quantità = `guardDps` del guardiano (come il pacco regalo, senza frenesia, Ventaglio e Clone); bersagli = nemici normali più vicini al mini-boss (esclusi boss, pacco, gusci); disegno a cavi ondulanti.
  - Invisibilità: si attiva una volta a −30% di vita; "stato subito" = qualsiasi stato applicato da una torretta che lo vede, anche ridotto da `statRes`; bordo inferiore a 25% dal basso; raggio di 160 px, avviso 0,7 s, danno ×2 alla cupola, frequenza come `BOSS_L.rayEvery` con lo stesso livello usato per i giganti; avviso del raggio visibile anche a boss invisibile.
  - Deviazione: dopo resistenze e moltiplicatori; il deviato si accumula e parte come una sfera ogni 0,4 s; senza nemici validi non devia; nessun nemico in più rispetto al mini-boss classico. Tipo e colore delle sfere: quelli del mini-boss **[Claude] [da rivedere]** (il bersaglio applica le sue resistenze).
- **Scoperte** **[Claude] [da rivedere]**: una per abilità e tipo (25 chiavi), come "tipo per tipo".
- **Risposte di Marco (20/11/2026)** **[deciso]**: **Scissione come oggi** — `splitRock` dà a ogni pezzo metà vita e metà vita massima, quindi il pezzo nasce al 50% della sua vita massima
  e si divide di nuovo al primo colpo: in pratica al 50% il mini-boss diventa subito 4 pezzi (vale anche per il Meteorite gigante, che resta com’era). **Deviazione**: il mini-boss subisce
  il 50% e l’altro 50% parte nelle sfere; senza nemici validi subisce il 100%. Accompagnatori della Deviazione: **nessuno** (lettura sopra).
- **Costruito (1.23.0)** · scelte **[Claude] [da rivedere]**:
  - **Quale maggiore**: con k = ondata ÷ 5, tipo (livello + k) mod 5 come oggi (`bossDef`) e abilità (livello + ⌊livello ÷ 5⌋ + k) mod 5 nell’ordine Scissione, Adattamento, Incremento,
    Invisibilità, Deviazione (`majorOf`, `miniDef` in `index.html`): nello stesso livello le abilità sono diverse; la differenza tra abilità e tipo cambia ogni 5 livelli, quindi in 25 livelli
    di fila (ondata 15) escono tutte le 25 combinazioni; nei continenti, con il tipo fisso, tutte le abilità nei livelli dal 3 al 7. Nella campagna “livello” è quello della modalità (in Epica il livello di Epica).
  - **Sagome** (`FOE_LAYERS` in `draw.js`, contorno dorato come la nave aliena; in HD-2D sprite dalle stesse sagome, dalla 1.48.0 senza l’alone dorato a pixel **[deciso]** Marco): Asteroide maggiore raggio 26, Cristallo 24
    (scia e nucleo chiaro; il corpo prende il colore della resistenza attiva, con un anello al cambio; barra e scheda della pausa restano del tipo di partenza), Artiglio 26 (l’Artiglio con le luci),
    Prisma 24 (con l’anello), Riflesso 24 (gemma d’argento con vetro e due anelli del tipo a X che ruotano, con una luce ciascuno).
  - **Scissione**: pezzi di raggio ×0,72 (il Meteorite gigante ×0,5 come prima); `grp` conta i pezzi vivi: ricompensa, contatore della Protezione planetaria, Sigillo maggiore, anello dorato
    e Modulo 16 solo all’ultimo pezzo. Per il Meteorite gigante cambia solo che anello e Modulo 16 non scattano più a ogni pezzo.
  - **Adattamento**: il profilo del tipo T è la riga `RESIST[T]` (la stessa tabella dei nemici di tipo T); una soglia per ogni 10% di vita persa (90%, 80% … 10%): a ogni soglia si confrontano
    i danni ricevuti dall’ultima, poi si azzerano; un solo colpo che passa più soglie le conta tutte (la seconda trova i danni azzerati: invariato). Contano tutti i danni, anche quelli degli stati.
  - **Incremento**: nella campagna rigenera il 25% del danno al secondo del guardiano (`MAJ.regenCamp`, 1.23.1, § 5), nei continenti il 100% della regola; bersagli tra i nemici entrati nello schermo; si rigenerano solo quelli feriti (fino alla vita massima), con “+” senza numero; cavi a 5 px di ampiezza nel colore del tipo.
  - **Invisibilità**: stessa soglia dello speciale force (`SPECIAL.invisAt`); primo raggio 3 s dopo l’ingresso, poi ogni `BOSS_L.rayEvery` (livello 1 + ⌊(difficoltà − 70) ÷ 10⌋ come i giganti
    nella campagna, il livello del continente nei continenti); raggio dal centro del prisma, nel colore del tipo, largo 6 px (il gigante 9). Raggio e avviso partono anche mentre è invisibile.
    Si ferma con il bordo inferiore a y 480, 9 px sopra la cima della cupola: non tocca mai la barriera, quindi fa danno solo con il raggio (danno 9 × 2 ogni 9 s al livello 1, contro 9 ogni 1,2 s della nave aliena alla cupola).
  - **Deviazione**: bersagli validi = tutti gli altri nemici in campo, anche i boss; la sfera vola 0,7 s, 70 px sopra la retta a metà volo; se il bersaglio muore in volo va al più forte rimasto;
    se quando parte la sfera non c’è più nessuno, il danno accumulato lo subisce il mini-boss. Le sfere non si deviano di nuovo (due Riflessi insieme).
  - **Scoperte**: chiave aspetto:tipo (`mrock:fire`, `mshard:…`, `mclaw:…`, `mprism:…`, `mirror:…`); tutte le scoperte possibili sono 67, sotto il tetto di 80: tetto e `SAVE_VERSION` invariati.
    Avviso “Nuovo mini-boss: nome” con tipo, debolezza e abilità; nella pausa una riga per ogni maggiore del livello (“Mini-boss maggiore sconosciuto” finché non scoperto); nella Guida una voce in “Altri effetti”.
- **Misurato (1.23.0)**: risultati in § 5 (“Misura 1.23.0”), con campioni più piccoli di quelli indicati qui. Indicazione di partenza: effetto di ogni maggiore rispetto alla nave aliena; Protezione planetaria `planet.js 1,3,5,7,10 30` (rampa 0 / 1 / 2 / 3 mini-boss nuovi); campagna `curva.js` alle difficoltà 70, 85, 100, 150 (Standard 70, 85, 100, 150; Epica 40, 55, 70, 120), per vedere l’effetto di ogni gradino della rampa; in particolare rigenerazione dell’electric, deviazione del physical, invisibilità dell’energy, Scissione sulla cupola.

### Pacco regalo (campagna e Epica)
- **Dove e quando** **[deciso]** (Marco): in Standard dal **livello 61**, in Epica dal **livello 31** (stessa difficoltà, 61); **non** nella Protezione planetaria
  (dalla 1.46.0 sì, solo Soccorso e Carte: “Pacco regalo esteso”, sotto, che vale dove cambia le regole di questa sezione).
  Una volta per livello, probabilità **60%** per livello (una volta per livello) **[deciso]** (Marco, 26/11/2026) (prima 25%; uguale in Standard ed Epica); l’ondata si estrae a caso tra la **3 e la 19, escluse 5, 10 e 15**.
  Si tira a inizio livello. Se il pacco è già stato risolto (preso o scaduto), non ricompare rigiocando l’ondata dopo “Continua”. **[Claude]**
- **Nemico speciale** **[deciso]** (Marco): non infligge danni e non arriva alla cupola; **fluttua tra il 25% e il 50% dell’altezza dello schermo** (misurata dal basso, y da 480 a 320),
  ha un **timer**. **Solo il guardiano in modalità manuale può colpirlo**: torrette, ranger e mira automatica non lo considerano bersaglio, e il “Bersaglio” (più vicino / vita più alta) lo ignora.
  Non conta nel contatore “Nemici” né per finire l’ondata, né per la frenesia (come il guscio). Se l’ondata finisce prima del timer, o scade il timer, **se ne va e il premio sfuma**. **[deciso]** (Marco)
- **Ricompensa** **[deciso]** (Marco, 26/11/2026): il pacco dà più di frammenti. Estrazione: **50% frammenti** · **20% pezzo di equipaggiamento** · **20% Modulo** · **8% Sigilli ◆** (5 ◆) · **2% Sigillo maggiore ✦** (1),
  in **Standard e in Epica**. Pezzi e Moduli **partono dalla rarità comune** e salgono con la **tabella dei drop del § 15 per la difficoltà del livello** (nessun minimo epico); tipo del pezzo a caso.
  Frammenti: 5 (Standard) o 10 (Epica) di un ranger non al massimo (20), × M (vedi “Crescita dei frammenti”), con l’etichetta col nome e il pezzo di puzzle.
  Se tutti i ranger sono al massimo la quota dei frammenti si redistribuisce sulle altre in proporzione (pezzo 40%, Modulo 40%, ◆ 16%, ✦ 4%) e il pacco **compare comunque**, anche in Standard
  (cambia la regola precedente “in Standard non compare più”) **[deciso]** (Marco, 26/11/2026, su proposta di Claude).
  Frammenti medi per livello giocato: 1,25 in Standard, 2,5 in Epica: valori della 1.21.0 (probabilità 25%, solo frammenti): da rimisurare.
- **Danni** **[deciso]** (Marco): i colpi del guardiano colpiscono **anche i nemici che trovano lungo la strada**; per raggiungere il pacco serve quindi una traiettoria libera
  oppure abbastanza perforazioni da superare i nemici in mezzo. **[Claude]** (lettura): lo ferisce solo il proiettile diretto del guardiano e del Clone, con resistenze neutre (×1);
  aree, raggi, fulmini, mine, schegge e stati lo attraversano senza contare come perforazione né attivare effetti; è immune a attrazione, spinta e teletrasporto.
  Dalla 1.24.1 il tiro premendo è in colonna (§ 2): il pacco si colpisce tenendo il guardiano sotto di lui, ovunque sia il dito in verticale. **[deciso]** (Marco)
- Equipaggiamento in Epica con tutti i ranger al 10: sostituito dalla Ricompensa del 26/11/2026 (sopra). Nella 1.21.0: pezzo o Modulo 50% / 50%, rarità limitata a epico o superiore **[Claude]**.
- **Valori** **[Claude]** (accettati da Marco come punto di partenza, da provare a mano): timer **12 s** (fermo in pausa e nella scelta delle carte, scorre con la velocità 1,5x / 2x come la logica);
  vita calcolata all’apparizione come **danno al secondo del guardiano × 5 s di fuoco**; movimento morbido, circa **50 px/s**, con cambi di direzione; entra dall’alto e, alla fine, esce verso l’alto.
- **Salvataggio** **[Claude]**: la partita sospesa (§ 2) salva l’ondata estratta e l’esito del pacco; “Continua” rigioca l’ondata dall’inizio e il pacco ricompare solo se non era già risolto.
  I frammenti si accreditano **subito** alla sconfitta del pacco, anche se il livello poi si perde; vanno in `progress.planet.frags` (nessun campo nuovo di progresso per i frammenti).
- **Grafica e avvisi** **[Claude] [da rivedere]**: pacco regalo con **eliche** (drone-corriere con nastro), colore diverso dai cinque tipi, anello del timer che si svuota; avviso “Nuovo nemico” al primo incontro
  e voce nella scheda “Nemici del livello” con il suggerimento “tieni premuto sotto il pacco” (nell’avviso “premendo sotto di lui”, 1.24.1). Disegno classico e HD-2D.
- **Da misurare con i bot** (fatto nella 1.46.0, “Misura 1.46.0” sotto): bot che sappia mirare il pacco; effetto sui muri (il guardiano non spara ai nemici mentre lo insegue); tempi di sblocco con `tests/tools/ranger-tempi.js`
  includendo il pacco (stima: +30% di frammenti per 3 livelli al giorno in Standard). Vita e timer li prova Marco a mano.
- **Costruito (1.27.0)**: probabilità 60% (`GIFT.chance`), premio a estrazione (`GIFT.prize`: 50 / 20 / 20 / 8 / 2; `giftReward`), pezzi e Moduli dalla tabella dei drop dal comune (`giftRarity`),
  frammenti × M (`fragM`: 1 + 0,1 × ranger al livello 10, con l’arrotondamento all’intero più vicino **[Claude]**: 5 × 1,1 = 5,5 → 6), il pacco compare anche con tutti i ranger al massimo.
  Tutte le estrazioni del premio con il generatore del pacco (anche l’effetto del Modulo: `rollModFx` accetta il generatore), quindi le calibrazioni a semi fissi non cambiano.
  Avviso del premio: “+5 Sigilli ◆” e “+1 Sigillo maggiore ✦”; nella scheda “Nemici del livello” il premio è “frammenti, equipaggiamento o Sigilli” **[Claude]**.
  Il maggiore del pacco non entra nel conto “dai boss” della vittoria. M vale per ora solo sul pacco; sulle partite della Protezione planetaria arriva con i ranger fino al 20.
- **Costruito (1.21.0)** · dettagli **[Claude] [da rivedere]**: il pacco non sta tra i nemici (`gift`, `GIFT` in `index.html`), quindi torrette, ranger, mira automatica, “Bersaglio”, missili, aree e stati
  non lo vedono per costruzione; lo colpiscono solo i proiettili sparati **mentre si preme** (guardiano, Colpo caricato e Clone; non il Ventaglio né i frammenti della combo Railgun), anche se non era il bersaglio,
  dopo i nemici lungo la strada (una perforazione per superarne uno, una per il pacco). Con la mira automatica i colpi gli passano attraverso, così la partita dei bot non cambia.
  Tiro e ondata con un generatore separato (`giftRand`), che non tocca `Math.random`: a parità di semi le calibrazioni danno gli stessi numeri (verificato con `curva.js`, sotto).
  Compare **3 s** dopo l’inizio della sua ondata, entra dall’alto a 140 px/s fino a un punto a caso della fascia, dove parte il timer; scaduto, esce verso l’alto alla stessa velocità.
  Vita: danno di una salva × proiettili ÷ intervallo, con carte, albero ed equipaggiamento del guardiano, senza frenesia, Ventaglio e Clone (base 7 ÷ 0,15 × 5 = 233).
  Sagoma: raggio 15 px; colore rosa `#ff5fa8` con nastro giallo. Nella scheda “Nemici del livello” c’è solo se il pacco è stato estratto per quel livello (con l’ondata e il premio).
  Scoperta: chiave `gift` in `progress.seen` (le scoperte accettano già chiavi nuove: nessun `SAVE_VERSION` nuovo; tetto delle scoperte salvate portato da 50 a 80).
  Avviso del premio per 3,5 s sotto l’avviso dei nemici. In Epica 31 un giocatore che non ha ancora completato il 60 di Standard riceve frammenti di ranger non ancora visibili:
  restano salvati per quando si aprono **[deciso]** (Marco, dopo la 1.21.0).
- **Misura 1.21.0** (bot che ignorano il pacco): `EQUIP=1.5 node tests/tools/curva.js 61,70,100 15` dà **gli stessi numeri** partita per partita sulla 1.20.0 e sulla 1.21.0,
  anche con il pacco forzato in ogni livello (probabilità 100%): 61 8/15 e 5/15, 70 12/15 e 5/15, 100 9/15 e 7/15 (random / smart). L’effetto sui muri di un giocatore che insegue il pacco
  resta da misurare con un bot che lo miri **[da misurare]**.
- **Il bot ignora il pacco**: per le stime si usa un **tasso di presa ipotizzato** (50% e 100%), che è un’ipotesi di misura e non una regola di gioco.
- **Stima delle ricompense** **[Claude]** (26/11/2026, `node tests/tools/pacco-stima.js`, campagna a 400 livelli giocata una volta: Standard 61-400 ed Epica 31-400, 710 livelli al 60%):
  presa 100%: **426 pacchi**, 85 pezzi, 85 Moduli, 170 ◆, 8,5 ✦ (4,4 in Epica), 1620 frammenti base (prima di M); presa 50%: 213 pacchi, 43 pezzi, 43 Moduli, 85 ◆, 4,3 ✦, 810 frammenti.
- **Ranger fino al 20** **[Claude]** (misura del 26/11/2026, `NUOVE=1 … node tests/tools/ranger-tempi.js 10 200 5 300`: livello massimo 20, M, bonus di completamento, pacco al 60% con il 50% di frammenti;
  quote e vittorie per tipo dai bot al livello 1, `planet.js 1 30`, 60 partite per tipo: fire 0,60 e 32% · force 0,43 e 13% · electric 0,86 e 57% · energy 0,55 e 22% · physical 0,16 e 0%).
  Mesi (mediane di 300 calendari) per tutti e 10 sbloccati / tutti al 10 / tutti al 20:

  | Pacco | Presa | Sbloccati | Tutti al 10 | Tutti al 20 | Frammenti dal pacco |
  |---|---|---|---|---|---|
  | nessuno (regole vecchie) | – | 14,7 | 77,4 | – | – |
  | 3 livelli di Standard al giorno (regole vecchie, 25%) | 100% | 9,3 | 32,5 | – | 15% |
  | nessuno | – | 13,8 | 47,9 | 82,2 | – |
  | 3 livelli di Standard al giorno | 100% | 8,8 | 27,8 | 35,4 | 15% |
  | 3 livelli di Standard al giorno | 50% | 10,8 | 33,3 | 45,7 | 8% |
  | 2 di Standard e 2 di Epica al giorno | 100% | 6,5 | 21,8 | 26,5 | 26% |
  | 2 di Standard e 2 di Epica al giorno | 50% | 9,0 | 27,9 | 35,6 | 15% |

  Il collo di bottiglia resta il **physical** (quota 0,16, nessuna vittoria al livello 1); dopo che tutti sono al 10, M = ×2 e il pacco vanno ai ranger ancora sotto il 20, quindi l’ultimo tratto è breve.
  Lo strumento senza `NUOVE` riproduce la misura della 1.21.0 (9,4 e 35,7 mesi con le vecchie quote e 3 livelli di Standard al giorno).
- **Tempi di sblocco con il pacco** — valori della 1.21.0 (probabilità 25%, solo frammenti): da rimisurare (misura del 26/11/2026 sotto, “Ranger fino al 20”) — (`PACCO=<livelli di Standard al giorno> PACCO_EPICA=<livelli di Epica al giorno> node tests/tools/ranger-tempi.js`, stessi giorni di gioco, pacco sempre preso;
  quote dei continenti della 1.18.0: fire 0,58 · force 0,23 · electric 0,88 · energy 0,58 · physical 0,16): tutti e 10 sbloccati **14,8 mesi senza pacco → 9,5 con 3 livelli di Standard al giorno
  → 7,3 con 2 di Standard e 2 di Epica (o 3 di Epica)**; tutti al 10: oltre 6 anni → 35,7 → 25,6 mesi. Il pacco va a un ranger qualsiasi non al 10, quindi aiuta soprattutto i tipi più lenti
  (physical da 14,8 a 9,5 mesi, force da 10,1 a 7,4) e poco i veloci (electric da 3,0 a 2,7). Con le quote della 1.16.0: 10,9 → 7,9 mesi. **[Claude]** (misura)

### Pacco regalo esteso (1.46.0)
Testo di Marco del 14/12/2026: dove cambia una regola della sezione “Pacco regalo” (sopra), vale questo. **[deciso]** = di Marco; **[Claude]** = proposte non ancora approvate, **provvisorie**.
- **Quantità e probabilità** **[deciso]**: fino a **3 pacchi per livello**. Primo pacco **60%**, fino al **90%** con il nodo dedicato. Secondo pacco (con il suo nodo): **30% se esce il primo**.
  Terzo (con il suo nodo): **30% se esce il secondo**. Invariato: Standard dal livello 61, Epica dal 31.
- **Tipi di pacco** **[deciso]**: disponibili in quest’ordine: **Frammenti ranger** (subito), **Arsenale**, **Sigilli**, **Soccorso**, **Carte**, ognuno con grafica dedicata.
  Frammenti, Arsenale e Sigilli danno **premi permanenti**, accreditati subito come oggi; Soccorso e Carte valgono **solo per la partita in corso**.
  Finché un tipo non è sbloccato il suo premio non esce: all’inizio il pacco dà **solo frammenti** (sostituisce l’estrazione 50 / 20 / 20 / 8 / 2 della 1.27.0).
- **Nodi nei potenziamenti della barriera**:
  - **[deciso]** disponibili dal **livello 60 completato**; **non** sono un requisito della Carta extra.
  - **[deciso]** Arsenale → Sigilli → Soccorso → Carte **in sequenza**, in **un solo nodo “Tipi di pacco” a 4 livelli** (livello 1 Arsenale, 2 Sigilli, 3 Soccorso, 4 Carte)
    (Marco, 14/12/2026); il **secondo pacco richiede Arsenale** (Tipi al livello 1), il **terzo Soccorso** (Tipi al livello 3).
  - **[deciso]** nodo della probabilità: **5 livelli da +6%** (66, 72, 78, 84, 90%). Secondo e Terzo pacco: 1 livello.
  - **[deciso]** costo in **◆ e non in ✦** (eccezione alla regola della barriera). Importi **[deciso]** (Marco, 14/12/2026): Pacco più probabile 2 / 3 / 4 / 5 / 6 ◆ (20) ·
    Tipi di pacco 4 / 8 / 12 / 16 ◆ (40) · Secondo pacco 10 ◆ · Terzo pacco 20 ◆: **90 ◆** in tutto.
  - **[deciso]** (Marco, 14/12/2026, risposte ai punti aperti della 1.46.0): nomi “Pacco più probabile”, “Tipi di pacco”, “Secondo pacco”, “Terzo pacco”; il Terzo pacco richiede anche il Secondo.
    I nodi del pacco **contano** per l’albero completo che apre la Conversione (§ 16 “Conversione dei Sigilli”, regola dalla 1.46.1) e nei totali: albero intero **1922 ◆ e 186 ✦**
    (1832 + 90). **[deciso]** (Marco, 14/12/2026): nella lista dopo la Carta extra e prima del Tetto della riduzione, che resta ultimo.
- **Scelta del tipo**:
  - **[deciso]** pesi: **Frammenti 35 · Arsenale 25 · Sigilli 10 · Soccorso 20 · Carte 10**, ridistribuiti tra i tipi sbloccati.
  - **[deciso]** in campagna **tipi diversi** nello stesso livello, in **ondate diverse** (dalla 3 alla 19, escluse 5, 10, 15), mai due pacchi insieme a schermo.
  - **[deciso]** (caso da chiarire, proposta accettata): con tutti i ranger al massimo e nessun altro tipo sbloccato, il pacco dà il contenuto di **Arsenale**.
  - **[deciso]** (Marco, 14/12/2026, risposte ai punti aperti della 1.46.0): con tutti i ranger al massimo il tipo Frammenti esce dai pesi (se non resta nessun tipo vale l’Arsenale, sopra); il numero di pacchi del livello non supera
    il numero di tipi disponibili (tipi diversi), quindi per esempio con i ranger al massimo e solo Arsenale sbloccato il secondo pacco non esce. Tiro, tipi e ondate (senza ripetizione)
    a inizio livello, tutto con il generatore del pacco (`giftRand`).
- **Contenuti**:
  - **Frammenti**: come oggi (5 in Standard, 10 in Epica, × M).
  - **[deciso]** **Arsenale**: 1 pezzo o 1 Modulo (50/50), rarità dalla tabella dei drop (dal comune, come nella 1.27.0).
  - **[deciso]** **Sigilli**: 5 ◆ (80%) oppure 1 ✦ (20%).
  - **[deciso]** **Soccorso**, un esito estratto: cura 5% (peso 25) · cura 10% (20) · cura 25% (12) · cura 50% (3) · **potenza +50% per 20 s** (40).
    La cura è sulla **vita massima** della barriera. Con la barriera piena esce solo la potenza. Il tempo della potenza scorre **solo con nemici a schermo** e **passa all’ondata dopo**.
  - **[deciso]** la potenza vale per **guardiano e torrette** e **si somma** agli altri bonus di danno (come la Barriera potenziante); **[deciso]** (Marco, 14/12/2026, risposte ai punti aperti della 1.46.0): vale anche per i **ranger di supporto**
    (si somma ai loro bonus; conta quando parte l’effetto del supporto).
  - **[deciso]** **Carte**: alla sconfitta del pacco (non a fine ondata) si sceglie **1 carta su 3**; valgono **Modulo 22** e “**Rinnova le carte**”, come nella Carta extra;
    eccezione al budget: una scelta in più per ogni pacco Carte sconfitto (§ 16 “Regole generali”).
  - **[deciso]** (Marco, 14/12/2026, risposte ai punti aperti della 1.46.0): “barriera piena” = vita al massimo nel momento della sconfitta del pacco; due potenze (solo nella Protezione, due Soccorso) non raddoppiano il bonus: la seconda
    aggiunge 20 s al tempo rimasto. **[deciso]** (Marco, 14/12/2026): “nemici a schermo” = almeno un nemico vivo entrato nello schermo (come la frenesia); indicatore “Potenza +50% · N s”
    sopra la barra della barriera; scelta delle Carte con il titolo “Pacco regalo · Carte”, la battaglia si ferma come per la ricompensa del mini-boss e riprende dopo la scelta.
- **Slot**:
  - **[deciso]** alla sconfitta di ogni pacco, **tranne Carte**, la partita si ferma e sulla schermata di battaglia gira un **rullo come quello di “Converti”**: **1,6 s**, un tocco lo salta, poi il premio si applica.
  - **[deciso]** riusa i suoni del rullo.
  - **[deciso]** (Marco, 14/12/2026): i premi permanenti si estraggono e si salvano alla sconfitta (come nella Conversione: chiudere l’app a metà giro non li perde); la cura e la potenza si applicano
    all’arrivo del rullo. Righe finte: frammenti di ranger a caso, pezzi e Moduli con la rarità del livello, 5 ◆ / 1 ✦, gli esiti di Soccorso. All’arrivo il rullo resta 0,8 s
    (un tocco lo chiude prima; 0,8 s **[deciso]** (Marco, 14/12/2026, risposte ai punti aperti della 1.46.0)), poi la battaglia riprende con l’avviso del premio. Peso 2 della rivelazione (il suono più ricco) per ancestrale, ✦ e cura 50%.
- **Protezione planetaria** **[deciso]**: solo Soccorso e Carte, fino a 3 comparse, al massimo 2 dello stesso tipo; stesse percentuali e stessi nodi della campagna;
  il pacco resta per i suoi 12 s anche se parte l’ondata successiva; stesse ondate ammesse della campagna; un pacco aspetta che il precedente sia uscito.
  **[deciso]** (Marco, 14/12/2026, risposte ai punti aperti della 1.46.0): senza il nodo Soccorso nella Protezione non compare nessun pacco; ondate diverse anche qui; con il livello vinto il pacco in volo se ne va; la scelta delle Carte
  va in testa alla coda delle scelte (come la ricompensa del mini-boss).
- **“Continua”** **[deciso]**: se si esce prima che il premio di Soccorso o Carte sia stato salvato, il pacco **ricompare**; i premi permanenti già accreditati non tornano, come oggi.
  **[deciso]** (Marco, 14/12/2026, risposte ai punti aperti della 1.46.0): il premio di Soccorso e Carte è salvato con l’autosalvataggio successivo (inizio dell’ondata dopo in campagna; ondata ripulita o carta presa nella Protezione),
  insieme alla vita della barriera, alla carta e al tempo di potenza rimasto. Nella Protezione un pacco non risolto di un’ondata già ripulita ricompare 3 s dopo la ripresa.
- **Grafica** **[deciso], da rivedere**: stesso drone-corriere a eliche, con **carico riconoscibile dalla sagoma** e non solo dal colore: Frammenti **tessera di puzzle** · Arsenale **cassa con chip** ·
  Sigilli **cofanetto a rombo** · Soccorso **capsula con scudo a cupola** · Carte **ventaglio di carte**. Classica e HD-2D.
  Colori **[deciso]** (Marco, 14/12/2026, risposte ai punti aperti della 1.46.0): Frammenti rosa `#ff5fa8` (quello di prima) · Arsenale azzurro acciaio `#8fb3ff` · Sigilli viola `#c9a2ff` · Soccorso verde `#3fe0a0` · Carte oro `#ffd166`.
  HD-2D **[deciso]** (Marco, 14/12/2026, risposte ai punti aperti della 1.46.0): Carte e Soccorso non si capivano; dalla 1.46.1 i carichi sono **meno pixellati** (griglia doppia 24 × 28, pixel da 1 invece di 2) per avere più dettaglio:
  croce bianca grande sulla capsula e cupola di vetro col riflesso; carta centrale chiara col seme rosso, dorsi ai lati **[Claude]** (disegno).
  Nella scheda “Nemici del livello” una riga per pacco, con ondata e tipo; la scoperta resta una sola (“Pacco regalo”).
- **Misure**: serve un bot che miri i pacchi: effetto sui muri della campagna e, nella Protezione, su ondate ripulite, mini-boss e frammenti. Aggiornare la stima delle ricompense
  (`pacco-stima.js`) e i tempi dei ranger. A semi fissi, le calibrazioni dei bot che ignorano i pacchi non devono cambiare. Risultati sotto, “Misura 1.46.0”.
- **Misura 1.46.0** **[Claude]** (14/12/2026, misura leggera):
  - **Bot che mira i pacchi** (`tests/bot.js`, `aimGifts`): con un pacco in campo il guardiano va sotto il pacco e tiene premuto, poi lascia. In `curva.js` e `planet.js`
    `PACCHI=1` compra anche i nodi del pacco con la stessa strategia di spesa e mira; `PACCHI=2` in più regala tutti i nodi del pacco (solo l’effetto della mira, con tutti i tipi).
    Il bot colpisce **tutti** i pacchi che vede (campagna: 326 su 326; Protezione: 46 su 46): con 12 s e vita = 5 s di fuoco del guardiano, chi lo insegue lo prende.
  - **Muri della campagna** (`EQUIP=1.5 curva.js 61,100,200 30`, 60 partite per livello tra bot casuale e “smart”; senza pacchi → `PACCHI=1` → `PACCHI=2`):
    61 **68% → 68% → 65%** · 100 **68% → 72% → 67%** · 200 **92% → 90% → 85%**. Tutto nel rumore (circa ±7 punti): inseguire il pacco non fa perdere i muri, e Soccorso e Carte
    non li spostano in modo misurabile. Nessun valore ritarato.
  - **Protezione planetaria** (`planet.js 3,10 10 1 fire,physical`, senza pacchi → `PACCHI=2`; con `PACCHI=1` i bot non comprano “Tipi di pacco” fino al 3 e nella Protezione non vedono pacchi):
    fire 3: vittorie 7/20 → 7/20, ondate ripulite (frammenti) 6,9 → 6,7, mini-boss 1,4 → 1,4 · physical 3: 0/20 → 1/20, frammenti 0,9 → 1,9, mini-boss 0,0 → 0,3 ·
    fire 10: 13/20 → 12/20, frammenti 11,3 → 10,3, mini-boss 2,4 → 2,1 · physical 10: 1/20 → 1/20, frammenti 2,1 → 1,9, mini-boss 0,25 → 0,2. Campioni piccoli: nel rumore;
    la potenza aiuta un po’ dove si perde presto (physical 3), inseguire il pacco costa un po’ dove si vince (fire 10).
  - **Semi fissi**: con i bot che ignorano i pacchi (`PACCHI` non impostato) `curva.js 61,100,200 8` e `planet.js 3 6 1 fire,physical` danno gli stessi risultati di prima della 1.46.0.
  - **Stima delle ricompense** (`pacco-stima.js`, 400 livelli: Standard 61-400 ed Epica 31-400, 710 livelli; pacco sempre preso): senza nodi 0,6 pacchi a livello, tutti frammenti
    (426 pacchi, 3240 frammenti base prima di M); con tutti i nodi **1,25 pacchi a livello** (888): frammenti 0,41 a livello (2202 frammenti base), pezzi 111, Moduli 111,
    **388 ◆** e **19,4 ✦** (10,1 in Epica), Soccorso 183, Carte 97. Rispetto alla 1.27 (426 pacchi: 1620 frammenti, 85 pezzi, 85 Moduli, 170 ◆, 8,5 ✦). I 90 ◆ dei nodi tornano in ◆
    dopo circa 165 livelli giocati (0,55 ◆ a livello).
  - **Tempi dei ranger** (`NUOVE=1 … ranger-tempi.js 10 200 5 300`, quote e vittorie della misura del 26/11/2026, `NODI=0|1`). Mesi per tutti e 10 sbloccati / tutti al 10 / tutti al 20:

    | Pacco | Presa | Sbloccati | Tutti al 10 | Tutti al 20 | Frammenti dal pacco |
    |---|---|---|---|---|---|
    | 3 livelli di Standard al giorno, regole 1.27 | 100% | 8,8 | 27,7 | 35,5 | 15% |
    | 3 livelli di Standard al giorno, senza nodi | 100% | 6,3 | 21,6 | 26,4 | 26% |
    | 3 livelli di Standard al giorno, tutti i nodi | 100% | 7,7 | 25,1 | 31,3 | 20% |
    | 3 livelli di Standard al giorno, senza nodi | 50% | 8,8 | 27,7 | 35,5 | 15% |
    | 3 livelli di Standard al giorno, tutti i nodi | 50% | 10,0 | 30,9 | 41,2 | 11% |
    | 2 di Standard e 2 di Epica, regole 1.27 | 100% | 6,3 | 21,7 | 26,5 | 26% |
    | 2 di Standard e 2 di Epica, senza nodi | 100% | 4,1 | 15,7 | 18,8 | 42% |
    | 2 di Standard e 2 di Epica, tutti i nodi | 100% | 5,3 | 19,1 | 22,9 | 33% |

    Il pacco di soli frammenti (senza nodi) dà ai ranger più della 1.27 (60% contro 30% a livello); sbloccando i tipi i frammenti scendono a 0,41 a livello
    (i ranger arrivano al 20 circa 4-5 mesi dopo che senza nodi), in cambio di pezzi, Moduli, Sigilli e aiuti in partita: è una scelta del giocatore.

## 18. Sonoro (costruito nella 1.25.0, da provare sul telefono)

- **Scelte** **[deciso]** (Marco, 23/11/2026): suoni **generati dal codice con Web Audio** (il gioco si usa quasi solo su Android); dal 27/11/2026 la regola “nessun file audio” è sospesa per una prova su tre eventi (vedi “Prova dei campioni”).
  **Un solo cursore del volume** per tutti i suoni, nelle impostazioni (`fortress-proto-v1`, campo `volume`). Il gioco non sa come nasce un suono:
  chiede un **evento** (“sparo del guardiano”, “esplosione grande”…) a un solo modulo audio, che decide timbro e mix. Così i suoni si cambiano dopo senza toccare la logica,
  e un domani si può passare ai file audio, per tutti gli eventi o solo per alcuni, cambiando solo quel modulo (nuovi file in `ASSETS` di `sw.js`, versione alzata).
- **Eventi** **[deciso]** (Marco: guardiano, torrette, esplosioni, kamikaze, pacco regalo, mini-boss, boss, colpo alla cupola, abilità dei nemici e dei boss giganti) · carattere e raggruppamenti **[Claude] [da rivedere]**:
  - **Guardiano**: sparo breve e secco, il più discreto (è il più frequente).
  - **Torrette** (le 11 del § 8): sparo di ogni torretta; timbro di famiglia per tipo di danno (force, energy, electric, fire, physical) con variazioni leggere tra le torrette dello stesso tipo.
  - **Esplosioni**: due taglie. Piccola (Colpi esplosivi del guardiano, mini-missili, esplosioni ad area minori); grande (impatto di Sky Guard e **kamikaze**, cioè l’esplosione dei Droni kamikaze dell’Hive e del nemico speciale fire). Le esplosioni a catena si raggruppano in un suono solo.
  - **Colpo alla cupola**: un unico suono, raggruppato (contatto di più nemici = un solo colpo sonoro per intervallo), con peso e volume legati al danno (leggero / medio / pesante: nemici normali, kamikaze, boss).
  - **Pacco regalo**: suono all’ingresso (avviso); suono a parte quando viene sconfitto e dà il premio **[Claude] [da rivedere]**.
  - **Mini-boss**: avviso breve all’ingresso, più discreto di quello del boss. Abilità dei maggiori, un suono per categoria: Scissione, Adattamento (cambio di resistenza), Incremento (rigenerazione dei nemici), Invisibilità (inizio e fine, più il raggio con il suo avviso), Deviazione (partenza delle sfere).
  - **Boss**: ingresso lungo e grave. Boss giganti, un suono per abilità: Ammiraglia (lancio degli intercettori e intercettazione del colpo), Nave madre (rilascio degli alati), Disco volante (assorbimento del colpo), Prisma gigante (avviso e raggio verticale), Meteorite (scissione).
- **Mix** **[Claude] [da rivedere]**: priorità, dalla più alta: boss e pacco → colpo alla cupola ed esplosioni grandi → torrette → guardiano; gli eventi che minacciano la cupola si sentono sempre sopra gli spari.
  Numero massimo di voci contemporanee per categoria (valori iniziali: guardiano 2, ogni torretta 1) e soglia minima tra due suoni uguali: valori da **provare a mano su Android**, a 2x e con molte esplosioni a catena, non da calcolare a tavolino.
- **Regole tecniche** **[Claude]**: `AudioContext` creato e sbloccato con il tocco su “Start” (già usato per lo schermo sempre acceso); sospeso in pausa, nella scelta delle carte e quando l’app va in secondo piano.
  Volume di partenza 70% (0 = muto). Le variazioni di intonazione usano un generatore proprio, **mai `Math.random`**, e l’audio non cambia nessun valore di gioco: calibrazioni e bot restano identici.
  Senza `AudioContext` (test in Node) il modulo non fa nulla e non dà errori. A 1,5x e 2x gli eventi seguono la logica, a intonazione invariata. Il volume non entra nell’esportazione del salvataggio (§ 7).
- **Costruito (1.25.0)** · scelte **[Claude] [da rivedere]**:
  - **Modulo**: `app/audio.js` (in `ASSETS` di `sw.js`), caricato prima del gioco; il gioco chiama solo `sfx(evento, peso)`. Nomi degli eventi: `guardiano`; `sparo.<torretta>` (11, `sparo.sky`…`sparo.vortex`);
    `esplosione.piccola`, `esplosione.grande`; `cupola` (peso 1 / 2 / 3); `pacco.arrivo`, `pacco.premio`; `miniboss.arrivo`, `boss.arrivo`; `maggiore.scissione`, `maggiore.adattamento`, `maggiore.incremento`,
    `maggiore.invisibile`, `maggiore.visibile`, `maggiore.raggio.avviso`, `maggiore.raggio`, `maggiore.deviazione`; `gigante.intercettori`, `gigante.intercetta`, `gigante.alati`, `gigante.assorbe`,
    `gigante.raggio.avviso`, `gigante.raggio`, `gigante.scissione` (34 in tutto). Ogni suono è una somma di strati (oscillatore o rumore filtrato, con glissando e inviluppo).
  - **Dove nascono**: torrette a ogni sparo riuscito (`runTurret0`: per Laser e Beam all’accensione del raggio, per Hive e Firewheel al lancio); guardiano a ogni salva (non a ogni proiettile).
    Esplosione grande: impatto del missile della Sky Guard, Droni kamikaze dell’Hive, kamikaze sulla cupola. Esplosione piccola: mini-missili e Doppio impatto della Sky Guard, Combustione, bombe e mine dell’Aeroblast,
    esplosioni del Railgun e dei Proiettili esplosivi, sfere della Teslacoil, Base esplosiva del Beam, Colpi esplosivi del guardiano (le bolle di Gamma dalla 1.25.1 hanno `bolla.scoppia`).
    Cupola: solo i colpi che tolgono vita (non quelli parati da scudo, immunità o “ignorato”); peso 3 per mini-boss e boss, 2 per il kamikaze, 1 per gli altri; il raggio del Prisma colpisce come boss.
    Invisibilità del maggiore: “fine” sia allo scadere dei 10 s sia quando uno stato lo rivela. Incremento: un suono per ciclo di cura, solo se cura qualcuno. Disco volante: un suono per lampo di assorbimento (già al massimo uno ogni 0,15 s).
  - **Timbri per famiglia**: fire = soffio di rumore che sale più un tonfo (Sky Guard con sibilo di lancio, Firewheel con un giro che sale); energy = dente di sega che scende e un fischio che sale
    (Beam più grave con una nota tenuta); electric = crepitio di rumore e ronzio grave (Thunderbolt con tuono, Teslacoil con carica che sale); force = colpo sordo che scende (Disruption più acuto,
    Hive con trilli dei droni, Vortex grave con un brontolio); physical = tonfo e schiocco (Aeroblast con soffio della bomba, Railgun secco e metallico). Guardiano: clic acuto di 45 ms.
    Cupola: suono vetroso (due sinusoidi) e un colpo: più grave, lungo e forte col peso. Pacco: due note che salgono (arrivo), arpeggio di quattro note (premio). Mini-boss: due impulsi gravi;
    boss: bordone grave di oltre 2 s con tre colpi. Raggio: tre bip di avviso (acuti per il maggiore, più gravi per il gigante), poi una scarica.
  - **Mix iniziale**: volumi per evento da 0,16 (guardiano) a 0,6 (scissione del meteorite); priorità 4 boss e pacco, 3 cupola, esplosioni grandi e abilità, 2 torrette ed esplosioni piccole, 1 guardiano.
    Voci: guardiano 2, ogni torretta 1, esplosioni piccole 3, grandi 2, cupola 1, pacco 1, boss e mini-boss 2, abilità 2, al massimo **14** in tutto (oltre, la nuova toglie la più vecchia di priorità più bassa, altrimenti rinuncia).
    Soglie: guardiano 55 ms, torrette 80 ms, esplosioni piccole 70 ms e grandi 110 ms, cupola 90 ms, abilità 150-400 ms. **Raggruppamenti**: esplosioni piccole in finestre di 50 ms, grandi 60 ms, cupola 90 ms:
    un suono solo con il peso più alto. Gli eventi di priorità 3-4 abbassano gli spari al 50% per 0,3 s. Intonazione: ±6% guardiano, ±4% torrette, ±5-8% esplosioni, fissa per avvisi e boss. Soglie e voci si contano in tempo reale.
  - **Volume**: curva quadratica (70% → guadagno 0,49); cursore accanto a “Grafica” nel menu principale (tocco o trascinamento, passi del 5%, si salva al rilascio, “Volume: muto” a 0);
    valori validi interi 0-100, altrimenti 70. Nessun suono di prova al tocco del cursore (l’interfaccia è fuori dal perimetro).
  - **Sospensione**: il contesto gira solo con lo stato “play” e la pagina in primo piano (controllato a ogni fotogramma e subito al cambio di app); fuori, i suoni chiesti sono ignorati (non si accodano).
    Un tocco qualsiasi sul gioco ripete lo sblocco, per i browser che lo chiedono di nuovo.
  - **Verifica**: con gli stessi semi della 1.24.1, `EQUIP=1.5 node tests/tools/curva.js 61,70,100 15` dà gli stessi numeri e `node tests/tools/planet.js 1,5,10 30` anche, ai livelli 1 e 5 (il 10 è stato fermato perché troppo lungo, d’accordo con Marco);
    `tests/sonoro.js` confronta partite intere con e senza audio (stessi esiti e stesse carte).
- **Revisione dei timbri** **[deciso]** (Marco, 25/11/2026, dopo le prove su Android: l’imbastitura funziona, non è invasiva né troppa, ma i timbri vanno migliorati) · rimedi **[Claude] [da rivedere]**:
  - **Guardiano**: troppo acuto e poco da arma → clic più basso e un po’ più lungo (80-90 ms) con un colpo grave brevissimo sotto (filtrato, volume basso: a 6-7 salve al secondo il grave si impasta); resta il più discreto.
  - **Ingressi di mini-boss e boss**: troppo corti, e il mini-boss suona come la notifica di un messaggio → suoni non melodici (nessuna nota riconoscibile, niente ritmo da “ding”): rombo di rumore filtrato in crescendo e un colpo profondo; circa 2 s il mini-boss e 4-5 s il boss (entra lento dall’alto). Volume e priorità invariati. Un suono per tutta la discesa (evento con durata) non è previsto.
  - **Esplosioni**: sembrano bolle che scoppiano (il seno che scende in 0,2 s) → attacco istantaneo, schiocco di rumore a banda larga, colpo grave che parte più in basso e dura di più, un po’ di saturazione; la grande con una coda di detriti. Il timbro attuale di `esplosione.piccola` passa al nuovo evento **`bolla.scoppia`**, usato dalle bolle di Gamma (che oggi usano `esplosione.piccola`): gli eventi diventano 35.
  - **Elettricità**: non ricorda il ronzio → tono grave quasi fisso con armoniche (circa 100-120 Hz), modulato in ampiezza, e pochi scoppiettii di rumore (5-10 ms) a istanti irregolari.
  - **Fuoco**: non ricorda il crepitio → “fwoomp” morbido (rumore basso, attacco lento) e tanti grani di rumore brevissimi (3-15 ms, banda 1,5-4 kHz) a istanti e volumi irregolari.
  - Istanti e volumi irregolari con il generatore proprio del modulo, mai `Math.random`. Gli ingredienti nuovi (modulazione d’ampiezza, grani, saturazione) sono nuovi strati del modulo; nessun valore di gioco cambia.
  - Strumento **[Claude]**: `docs/catalogo-sonoro.html` (come il catalogo grafico): un tasto per evento e tre per la cupola (pesi 1, 2, 3), con lo stesso `audio.js`; si ascolta dal computer, il giudizio finale resta sul telefono.
- **Costruito (1.25.1)** · valori e strati **[Claude] [da rivedere]** (volumi, priorità, voci, soglie e raggruppamenti degli eventi non cambiano; 35 eventi):
  - **Strati nuovi del modulo**: `am` = modulazione d’ampiezza (un oscillatore lento fa variare il volume tra 1 − profondità e 1); `sat` = saturazione (curva tanh, quantità 1,5-3); **grani** = tanti strati di rumore
    brevissimi a istanti, durate, frequenze e volumi presi dal generatore del modulo; ogni strato di rumore parte da un punto diverso del rumore (così i grani non sono tutti uguali).
    `make(peso, r)` riceve il generatore. Un suono la cui costruzione fallisce non ferma il gioco ed è contato in `stats.failed` (i test lo vogliono vuoto).
  - **Guardiano**: onda quadra 760 → 360 Hz in 85 ms (passabanda 1050 Hz), soffio di rumore 2600 → 1100 Hz in 50 ms, colpo grave sinusoidale 150 → 70 Hz in 35 ms passato a 320 Hz, volume dello strato 0,28; volume dell’evento 0,16 come prima.
  - **Mini-boss** (circa 2,2 s): rumore passabasso che si apre da 160 a 900 Hz crescendo per 1,5 s, sotto una sinusoide grave che scivola 52 → 38 Hz; a 1,5 s il colpo profondo
    (sinusoide 50 → 18 Hz e rumore 880 → 70 Hz, saturati). **Boss** (circa 4,6 s): rombo passabasso 110 → 750 Hz in crescendo per 3,5 s, fruscio passabanda 300 → 1600 Hz che sale, sottofondo 44 → 31 Hz
    modulato a 5 Hz; a 3,5 s il colpo profondo (74 → 26 Hz, più lungo). Nessuna nota tenuta né ritmo.
  - **Esplosione piccola**: schiocco di rumore passabasso 9000 → 2500 Hz in 50 ms, corpo di rumore 1500 → 180 Hz in 0,34 s saturato (2), colpo grave 78 → 30 Hz in 0,34 s saturato (1,5); attacco 1 ms.
    **Grande**: schiocco 11 → 3 kHz in 80 ms, corpo 2200 → 80 Hz in 1 s (saturazione 3), colpo 56 → 20 Hz in 0,95 s, rombo 380 → 160 Hz in 1,4 s e coda di 10 detriti (grani da 10-40 ms, 0,7-3 kHz, tra 0,15 e 1 s, sempre più piani).
    **`bolla.scoppia`**: il timbro della vecchia esplosione piccola (rumore 1800 → 280 Hz e seno 120 → 45 Hz in 0,2 s), stessi volume, voci, soglia e raggruppamento.
  - **Elettricità** (Thunderbolt e Teslacoil, intonazione ×1 e ×1,25): dente di sega 110 → 104 Hz passato a 1600 Hz e onda quadra 220 → 208 Hz, entrambi modulati a 32 Hz (profondità 0,7), per 0,24 s;
    da 2 a 4 scoppiettii di rumore passaalto (5-10 ms, 2,5-6 kHz) nei primi 0,2 s. Restano i tratti propri (tuono, carica che sale).
  - **Fuoco** (Sky Guard e Firewheel): “fwoomp” di rumore passabasso che si apre da 260 a 900 Hz in 0,3 s con attacco di 60 ms, una sinusoide morbida 95 → 70 Hz, e 12 grani di crepitio (3-15 ms, 1,5-4 kHz) nei primi 0,3 s. Restano i tratti propri.
  - Il carico cresce poco: al massimo 15 sorgenti per uno sparo di fuoco (con il tratto proprio) e 14 per l’esplosione grande, che durano pochi millisecondi; il limite di 14 voci conta gli eventi, non gli strati. Da controllare sul telefono a 2x con molte esplosioni.
- **Prova dei campioni** **[deciso]** (Marco, 27/11/2026, dopo le prove su Android: i suoni sono troppo finti, poco evocativi di ciò che rappresentano e poco coerenti tra loro; il sintetico resta come alternativa):
  - **Fonte**: pacchetti **Kenney “Sci-Fi Sounds”** e **“Interface Sounds”** (entrambi CC0); dall’Interface Sounds si usano solo i suoni che servono agli eventi della prova, non quelli dell’interfaccia di gioco (vedi sotto).
  - **Eventi della prova**: `guardiano`, `esplosione.grande`, `cupola` (pesi 1, 2, 3). Tutti gli altri eventi restano sintetici.
  - **Il sintetico resta selezionabile**: per ogni evento della prova la versione generata resta nel modulo e si può scegliere se suonare quella o i campioni.
  - Resta valido: il gioco emette solo eventi e non sa come nasce il suono; nessun valore di gioco cambia; mai `Math.random` nel modulo.
- **Prova dei campioni · realizzazione** **[Claude] [da rivedere]**:
  - **Scelta dei file** (candidati scelti da Claude dai dati dei file — durata, picco, volume, brillantezza —, non ancora ascoltati; Marco ha l’ultima parola dopo l’ascolto nel catalogo sonoro):
    `guardiano` ← click_002, 003 o 005 (Interface) per il clic, con impactMetal_004 (Sci-Fi) come colpo grave sotto, durata totale circa 80-90 ms; si scarta click_004 (troppo acuto);
    `esplosione.grande` ← explosionCrunch_000, 001, 004 con lowFrequency_explosion_001 sotto (Sci-Fi); si scarta explosionCrunch_002 (attacco di 233 ms);
    `cupola` ← glass_001, 002, 005 o 006 (Interface) per i pesi 1 e 2; peso 3 con impactMetal_001 (Sci-Fi) e glass_004 sopra; forceField (Sci-Fi) solo come possibile strato di fondo.
    2-3 varianti per evento, scelte ascoltando, non dal peso. Tutti convertiti in mono (dove stereo), con guadagno per file per portarli allo stesso volume medio (RMS originali da circa −7 a −29 dB). Elenco dei file usati e licenza CC0 in un file di crediti nel progetto.
  - **Formato e peso**: file brevi in OGG o MP3, silenzi di coda tagliati; solo i file della prova in `ASSETS` di `sw.js`.
  - **Caricamento**: i campioni si decodificano una volta sola, al primo sblocco dell’`AudioContext`, non a ogni suono; solo quelli della prova (l’intera libreria decodificata supererebbe i 30 MB). Se un file manca o non si decodifica, l’evento ricade sul sintetico e il caso è contato in `stats.failed`.
  - **Catena comune**: tutti i campioni passano da una stessa catena (EQ, compressore e un riverbero breve) prima del `master`, perché suonino nello stesso spazio; i sintetici restano dove sono.
  - **Scelta tra sintetico e campioni**: campo `suoni` (valori `"sintetici"` o `"campioni"`) in `fortress-proto-v1`, fuori dall’esportazione come `volume`; valore non valido = `"sintetici"`. Si cambia con un tasto accanto al cursore del volume nel menu principale. Il valore di partenza resta `"sintetici"` finché Marco non ha giudicato la prova (dalla 1.40.0 è `"campioni"`, vedi sotto “Campioni di partenza”).
  - **Catalogo sonoro**: mostra per i tre eventi un tasto per la versione sintetica e uno per ciascun campione, per il confronto dal computer (il giudizio resta sul telefono).
  - **Test**: `tests/sonoro.js` controlla che con `suoni: "sintetici"` gli eventi siano identici alla 1.25.1, che con `"campioni"` i tre eventi usino i file, che il ripiego funzioni se un file manca, e che le partite con e senza audio diano gli stessi esiti.
  - **Da misurare in Claude Code**: peso reale dei file in cache (stima mia: circa 260 KB per i candidati), memoria dei campioni decodificati (stima mia: circa 2 MB) e tempo di avvio sul telefono. Sono stime, non misure.
- **Costruito (1.31.0)** · valori **[Claude] [da rivedere]** (sul telefono resta tutto da provare):
  - **File**: 14, gli **originali Kenney non modificati** (OGG Vorbis, 44,1 kHz) in `app/suoni/`, crediti e licenza in `app/suoni/CREDITI.md`. Su questo computer non c’è un codificatore Vorbis o MP3,
    e i file sono già brevi, quasi tutti mono e senza code di silenzio da togliere (al massimo 30 ms): **mono, guadagno per file e tagli li fa il modulo** alla decodifica (somma dei canali in un buffer mono
    con il guadagno) e al suono (taglio con dissolvenza di 15 ms). RMS misurato sulla decodifica di Chromium (parte attiva): da −11,2 dB (click_005) a −21,2 dB (impactMetal_004); il modulo li porta a −18 dB (al massimo +6 dB).
  - **Varianti**: tutti i candidati, per sceglierli ascoltando: `guardiano` 3 (click_002, 003, 005 a 0,8 con impactMetal_004 a 0,55 tagliato a 85 ms); `esplosione.grande` 3 (explosionCrunch_000, 001, 004
    con lowFrequency_explosion_001 a 0,7, stereo sommato in mono); `cupola` pesi 1-2: 4 vetri (glass_001, 002, 005, 006; il peso cambia solo il volume, come nel sintetico), peso 3: impactMetal_001 con glass_004 sopra.
    forceField non è usato. Variante scelta a caso col generatore del modulo; l’intonazione varia come nel sintetico (±6% guardiano, ±5% esplosione, con la velocità di lettura).
  - **Volumi**: ogni evento è tarato per suonare **forte come il suo sintetico** (massimo RMS su 100 ms, rendering offline in Chromium, catena compresa; scarto entro 1,5 dB): volume dell’evento 0,09 guardiano,
    1,15 esplosione, 0,8 cupola; vetri 0,54 / 1,22 / 1,64 / 1,58; peso 3 metallo 0,48 e vetro 0,24. Priorità, voci, soglie e raggruppamenti sono quelli dell’evento.
  - **Catena comune**: passaalto 40 Hz, mensola degli acuti −3 dB da 7 kHz, compressore (soglia −16 dB, rapporto 3, attacco 3 ms, rilascio 150 ms), riverbero breve generato (0,35 s, decadimento 70 ms, volume 0,16).
    Due ingressi (bassa e alta priorità): in modo “campioni” gli eventi di priorità 3-4 abbassano anche il guardiano campionato, come gli spari sintetici.
  - **Caricamento**: alla prima volta che il contesto è sbloccato con “campioni” scelto (o al passaggio a “campioni” dopo lo sblocco), una volta sola. Finché un file non è pronto l’evento suona sintetico;
    un file mancante o non decodificabile è contato in `stats.failed` (`"suoni/<file>.ogg"`) e le sue varianti sono saltate; senza varianti pronte resta il sintetico. `stats.sampled` conta i suoni fatti con i file.
  - **Menu**: “Classica ⇄” (88 px), cursore del volume (84 px) e tasto “Sintetici” / “Campioni” (56 px) nella stessa riga; vale subito, senza ricaricare.
    Dalla 1.47.0 i tre comandi stanno nel popup “Opzioni” (§ 6): interruttore “Suoni campionati” (acceso = campioni) e barra del volume.
  - **Catalogo sonoro**: sezione “Prova dei campioni”: per guardiano, esplosione grande e cupola (pesi 1-3) un tasto “sintetico” e uno per variante (20 tasti). Il catalogo si apre dalla cartella (file://), dove
    il browser non lascia leggere i file: li prende da `docs/catalogo-sonoro-campioni.js` (base64, generato da `npm run catalog-sonoro`; un test lo vuole al passo con `app/suoni/`).
  - **Misure**: peso in cache **231,4 KB** (237 004 byte, 14 file); memoria dei campioni decodificati circa **1,4 MB** (7,5 s mono in virgola mobile a 48 kHz, la frequenza tipica di Android); decodifica di tutti
    i file **15-37 ms sul computer** (Chromium). **Sul telefono non misurato**: tempo di avvio e di decodifica da controllare.
- **Esito della prova sul telefono** **[deciso]** (Marco, 27/11/2026):
  - **Guardiano**: perfetto con i campioni, resta com’è.
  - **Esplosione grande**: si tengono solo i campioni 1 e 2 (explosionCrunch_000 e 001); il campione 3 (explosionCrunch_004) diventa il suono dei **kamikaze**.
  - **Cupola**: niente effetto vetro. La cupola è un **campo di forza**, non qualcosa di vetro: suoni da “impactMetal” o “click”.
- **Rivisto (1.31.1)** · scelte **[Claude] [da rivedere]**:
  - **Kamikaze**: `esplosione.grande` con **peso 2** (Droni kamikaze dell’Hive e nemico kamikaze sulla cupola, i due “kamikaze” del § 18); la Sky Guard resta a peso 1. Il raggruppamento tiene il peso più alto,
    quindi in una finestra con un kamikaze suona il suo campione. Il sintetico non guarda il peso: invariato.
  - **Cupola**: colpo **impactMetal** con sotto il ronzio del **campo di forza** (forceField_001, il più grave dei cinque: tutti salgono in 0,1-0,2 s e si spengono verso 0,6 s), a 0,35 del colpo.
    Pesi 1-2: tre varianti, impactMetal_002, 000 e 003, con il campo tagliato a 0,55 s (il peso cambia solo il volume); peso 3: impactMetal_001 (il più grave) con il campo intero.
    Il clic non l’ho usato: è già il suono del guardiano, e a 6-7 salve al secondo i colpi alla cupola si confonderebbero con gli spari. Tolti i 5 vetri (glass_001, 002, 004, 005, 006).
  - **Volumi**: tarati come nella 1.31.0 (forte come il sintetico, scarto entro 0,7 dB): varianti 0,41 / 0,39 / 0,31, peso 3 0,42.
  - **File**: 13, **272,4 KB** (278 948 byte).
- **Campioni per sette torrette** **[deciso]** (Marco, 27/11/2026, dopo la prova della 1.31.1): si passa ai campioni anche per gli spari di **Laser, Beam, Disruption Drone, Hive, Gravity Vortex Gun, Aeroblast e Railgun**.
  Restano sintetiche Sky Guard, Firewheel, Thunderbolt e Teslacoil (fuoco ed elettricità). Valgono le regole della prova: sintetico selezionabile con lo stesso tasto, nessun valore di gioco cambia.
- **Torrette con i campioni (1.32.0)** · scelte **[Claude] [da rivedere]** (non ascoltate: candidati dai dati dei file, Marco sceglie nel catalogo sonoro e sul telefono):
  - **Criterio**: timbro di famiglia per tipo di danno, come nel sintetico (§ 18, “Eventi”). Solo file brevi originali: i suoni “motore” del pacchetto (spaceEngine, thrusterFire, engineCircular, computerNoise)
    sono loop da 5 s e 100-200 KB l’uno, e qui non c’è un codificatore per tagliarli (Opus solo in CAF, che Chrome non legge; AAC aggiunge silenzio all’inizio).
  - **Laser** (energy): laserLarge_000, 001, 002. **Beam** (energy): laserLarge_003, 004 più gravi (×0,8) con sotto il ronzio di forceField_004 (×0,8, a 0,3, tagliato a 1,2 s), il raggio che resta acceso.
  - **Disruption Drone** (force): forceField_000, 002 tagliati a 0,8 s, il campo di forza largo (più acuti del forceField_001 della cupola, che ha anche il colpo metallico sopra).
  - **Hive** (force): tre laserSmall in fila a 70 ms l’uno dall’altro, lo sciame che parte (000, 001, 003 oppure 001, 002, 000).
  - **Gravity Vortex Gun** (force): rombo profondo lowFrequency_explosion_000 (sale in 0,2 s) tagliato a 1,2 s; seconda variante con sotto forceField_000 molto grave (×0,5).
  - **Aeroblast** (physical): colpo sordo di mortaio, lowFrequency_explosion_001 (0,5 s) con impactMetal_000 (0,25 s), oppure explosionCrunch_001 accelerato (×1,3, 0,35 s) con lowFrequency_explosion_001.
  - **Railgun** (physical): laserRetro_000, 001, 003 (scarica secca) con sotto impactMetal_004 tagliato a 0,15 s.
  - **Strumento nuovo del modulo**: intonazione per strato (`r`, velocità di lettura), oltre a quella dell’evento (±4% per le torrette).
  - **Volumi** tarati sul sintetico (entro 1,1 dB): volume dell’evento 0,043 Laser, 0,047 Beam, 0,11 Disruption, 0,15 Hive, 0,076 Vortex, 0,103 Aeroblast, 0,26 Railgun
    (Laser e Beam sintetici sono i più piani: anche i campioni lo restano). Voci, soglie e priorità quelle dell’evento; le ricariche (1,5-8 s) sono più lunghe dei campioni (al massimo 1,2 s).
  - **File**: 29 in tutto (16 nuovi), **563,0 KB** (576 559 byte); memoria dei campioni decodificati circa **3,5 MB** (19,3 s mono a 48 kHz); decodifica di tutti 21-32 ms sul computer. Sul telefono non misurato.
- **Esito della prova delle torrette sul telefono** **[deciso]** (Marco, 27/11/2026, sulla 1.32.0):
  - **Aeroblast** e **Railgun**: vanno bene, restano.
  - **Gravity Vortex Gun**: volume troppo basso e suono troppo breve.
  - **Hive**: il suono quando i droni partono va bene, ma anche i **colpi dei droni** devono suonare (i laserini quando sparano).
  - **Disruption Drone**: la partenza va bene, ma serve un **rumore di fondo finché il campo è attivo**.
  - **Laser e Beam**: troppo simili nel gioco (mentre i file laserLarge_000 e 003, ascoltati da soli, sono molto diversi).
  - **Laser, Beam e Disruption**: suono un po’ **meno forte**, ma **allungato o ripetuto fino all’esaurimento** del raggio o del campo.
- **Suoni continui (1.33.0)** · scelte **[Claude] [da rivedere]**:
  - **Perché Laser e Beam si confondevano**: il Beam suonava laserLarge_003 e 004 rallentati a 0,8, e così laserLarge_003 scendeva quasi all’altezza di laserLarge_000; in più erano i due spari più piani.
    Il Beam ora usa i file alla loro velocità; la differenza vera la fa il suono continuo.
  - **Suono continuo**: Laser, Beam e Disruption suonano finché la torretta è **occupata** (raggio o campo acceso: la stessa durata che ferma la ricarica) e si spengono con una dissolvenza di 0,15 s.
    Il gioco lo dice al modulo a ogni fotogramma (`SOUND.hold(torretta, acceso)`); in pausa, nelle carte, a fine ondata e passando a “Sintetici” si spengono. Solo con i campioni: il sintetico resta com’era.
    Si somma alla partenza, che resta (per Laser e Beam 3 dB più piano di prima).
  - **Nessun file nuovo**: il suono continuo ripete un tratto dei file che ci sono già (giunzione incrociata di 40 ms, senza scatti; per i laser il volume del tratto è reso costante).
    **Laser**: il laser chiaro che ondeggia (laserLarge_000 da 0,05 a 0,4 s), intorno a 1,7 kHz. **Beam**: più grave e pulsante, laserLarge_003 a 0,6 con il ronzio di forceField_004 a 1,5, pulsazione di 7 Hz, intorno a 730 Hz.
    **Disruption Drone**: ronzio di fondo grave e fermo del campo di forza (forceField_000 a 0,6, con un’onda lenta di 0,8 Hz), intorno a 110 Hz.
  - **Colpi dei droni dell’Hive**: evento nuovo `colpo.hive`, a ogni colpo di un drone (anche l’onda d’urto e il colpo del raggio delle combo), solo con i campioni (con “Sintetici” tace, come prima).
    Laserini laserSmall_000-003 più acuti (×1,25) tagliati a 0,12 s; al massimo 2 insieme, soglia 70 ms, priorità più bassa (1, come il guardiano).
  - **Gravity Vortex Gun**: il rombo lowFrequency_explosion_000 intero (2 s, prima tagliato a 1,2) con sotto il ronzio grave del campo di forza tenuto 2 s (forceField_000 a 0,5 o forceField_002 a 0,45),
    quanto il percorso del buco nero alla velocità di partenza (253 px a 130 px/s).
  - **Volumi** (massimo RMS su 100 ms, rendering offline in Chromium, catena compresa): partenza del Laser e del Beam 3 dB sotto il sintetico (volume 0,03 e 0,039); suono continuo circa 6 dB sotto la partenza
    per Laser e Beam (0,0225 e 0,0325) e 8 dB sotto per il Disruption (0,1); Vortex 5 dB sopra il sintetico (0,135), circa −21/−29 dB per 2 s invece di un colpo che cala in 1 s; colpi dei droni circa 10 dB sotto il lancio dell’Hive (0,115).
  - **File**: gli stessi 29 (563,0 KB); i tratti ripetuti si costruiscono una volta, alla prima accensione (pochi KB di memoria).
- **Ingressi e fiamme** **[deciso]** (Marco, 27/11/2026): **spaceEngine_000** per l’ingresso dei **boss**, **spaceEngine_003** per i **mini-boss**; il **rumore delle fiamme** da uno o più **thrusterFire**.
- **Ingressi e fiamme (1.34.0)** · scelte **[Claude] [da rivedere]**:
  - **Lettura**: “le fiamme” = le due torrette di fuoco ancora sintetiche, **Sky Guard** e **Firewheel Drone** (non le aree in fiamme della Sky Guard né le bruciature, che non hanno un suono).
  - **Ingressi**: come nel sintetico il motore cresce piano e alla fine arriva il colpo profondo. **Boss**: spaceEngine_000 (motore grave che pulsa ogni 1,75 s circa) che sale in 3,4 s, tenuto fino a 4,6 s e spento in 1 s;
    a 3,5 s il rombo lowFrequency_explosion_000 con un colpo metallico grave (impactMetal_001 a 0,6). **Mini-boss**: spaceEngine_003 (ronzio fermo intorno a 180 Hz) che sale in 1,4 s, 2 s in tutto; a 1,5 s lowFrequency_explosion_001.
  - **Fiamme**: un solo file, **thrusterFire_001** (il più scuro con il 003, fruscio intorno a 800 Hz; 200 KB l’uno: due file avrebbero pesato il doppio); le varianti partono da punti diversi del file (`off`, strumento nuovo del modulo).
    **Sky Guard**: fiammata di propulsore breve alla partenza dei missili (0,45 s, accelerata a 1,3; tre varianti). **Firewheel**: fiammata più lunga e grave al lancio (0,7 s, a 0,9; due varianti)
    e poi un **suono continuo** come quello del Laser (1.33.0), finché i droni girano (torretta occupata): fruscio di fiamma (thrusterFire_001 da 1 a 3 s, ripetuto) con un’onda di 3 Hz, come la ruota che passa.
  - **Volumi** (come nella 1.33.0): ingressi forti come il sintetico (boss 0,55, mini-boss 0,29; scarto entro 0,6 dB); Sky Guard e Firewheel forti come il sintetico (0,134 e 0,137); suono continuo della Firewheel circa 8 dB sotto il lancio (0,068).
  - **File**: 3 nuovi, usati interi (loop da 5 s: il modulo ne legge solo una parte); **32 file, 934,9 KB** (957 339 byte), +372 KB. Memoria dei campioni decodificati circa **6,4 MB** (+15 s mono a 48 kHz, +2,9 MB);
    decodifica dei tre file nuovi 24 ms sul computer. Sul telefono non misurato.
  - Restano sintetiche solo **Thunderbolt** e **Teslacoil** (elettricità) tra le torrette.
- **Aree in fiamme** **[deciso]** (Marco, 27/11/2026): le “fiamme” comprendono anche le **aree in fiamme della Sky Guard**; **nessun suono sulle bruciature**.
- **Aree in fiamme (1.35.0)** · scelte **[Claude] [da rivedere]**: un **suono continuo** di fuoco a terra finché sul campo c’è almeno un’area in fiamme della Sky Guard (uno solo, quante che siano le aree;
  il gioco chiama `SOUND.hold("fiamme", …)` a ogni fotogramma), spento con la dissolvenza di 0,15 s come gli altri suoni continui; solo con i campioni.
  Stesso file della Sky Guard, un altro tratto (thrusterFire_001 da 3 a 4,8 s), più grave (×0,7, intorno a 780 Hz) con un tremolio di 5 Hz; volume circa 10 dB sotto la partenza dei missili (0,055).
  Nessun file nuovo (32 file, 934,9 KB).
- **Pacco regalo con i campioni** **[deciso]** (Marco, 27/11/2026): **question_003** all’arrivo del pacco, **maximize_007** quando si ottiene il premio, **minimize_007** quando esce dallo schermo senza essere stato sconfitto.
- **Pacco regalo (1.36.0)** · scelte **[Claude] [da rivedere]**:
  - **Pacco perso**: evento nuovo `pacco.perso`, nel momento in cui il timer scade e il pacco comincia ad andarsene (compare “Il pacco se ne va”), non quando sparisce oltre il bordo in alto;
    non suona se il pacco sfuma perché l’ondata finisce prima (il sonoro si ferma con l’ondata). Solo con i campioni: con “Sintetici” resta muto, come prima.
  - **Volumi**: arrivo e premio forti come il sintetico (0,185 e 0,43), pacco perso 3 dB sotto il premio (0,18). Voci e soglie quelle degli altri eventi del pacco (categoria “pacco”, priorità 4).
  - **File**: 3 nuovi del pacchetto Interface Sounds (circa 8 KB l’uno): **35 file, 958,3 KB** (981 346 byte).
- **Elettricità con i campioni** **[deciso]** (Marco, 27/11/2026): campioni anche per **Thunderbolt** e **Teslacoil**; nei pacchetti non c’è un fulmine riconoscibile, forse per l’elettricità c’è un ronzio.
- **Thunderbolt e Teslacoil (1.37.0)** · scelte **[Claude] [da rivedere]**: il fulmine si compone con tre pezzi dei pacchetti.
  - **Crepitio**: scoppiettii brevissimi (glitch_003 e glitch_004 di Interface Sounds, 7-20 ms) a istanti irregolari nei primi 0,1 s, come i grani del sintetico.
  - **Thunderbolt**: crepitio e **tuono**, explosionCrunch_003 (schiocco secco e rombo basso) tagliato a 0,9 s; due varianti.
  - **Teslacoil**: crepitio e **ronzio elettrico**, forceField_003 (intorno a 175 Hz) pulsato a 32 Hz come il ronzio sintetico, 0,35 s; due varianti. Il ronzio poi **resta finché la bobina si carica**
    (0,7-2,7 s, torretta occupata: suono continuo come quello del Laser), circa 8 dB più piano della partenza.
  - **Volumi**: forti come il sintetico (Thunderbolt 0,068, Teslacoil 0,087; continuo 0,05).
  - **File**: 4 nuovi (glitch_003, glitch_004, explosionCrunch_003, forceField_003): **39 file, 1045,2 KB** (1 070 248 byte). Ora tutte le 11 torrette hanno i campioni.
- **Elettricità con i file di Marco** **[deciso]** (Marco, 27/11/2026): i suoni elettrici della 1.37.0 non piacciono; Marco porta quattro file (3pops, buzz, electricitysoundspreview, “Thunder, Very Close, Rain, 01”), tra cui l’effetto della bolla che esplode.
- **Thunderbolt, Teslacoil e bolle (1.38.0)** · scelte **[Claude] [da rivedere]**:
  - **Thunderbolt**: il **tuono vicino** (“Thunder, Very Close, Rain, 01”), dal colpo (1,18 s del file) per 1,4 s, meno della ricarica di 1,6 s, prima che resti solo la pioggia; due varianti (intonazione 1 e 0,85).
  - **Teslacoil**: il **ronzio elettrico** di buzz (0,35 s, da due punti del file) e lo stesso ronzio continuo finché la bobina si carica (il tratto pieno, 0,2-0,9 s, ripetuto).
  - **Bolle di Gamma** (`bolla.scoppia`): i **tre scoppi** di 3pops (a 0,6, 1,6 e 2,95 s del file), 0,35 s ciascuno, volumi pareggiati.
  - **Tolti** i pezzi Kenney della 1.37.0 (glitch_003, glitch_004, explosionCrunch_003, forceField_003).
  - **electricitysoundspreview non usato**: è una raccolta di 56 s di scariche diverse (677 KB, più della metà di tutti i suoni) e qui non si può tagliare senza un codificatore OGG.
  - **Volumi**: forti come il sintetico (Thunderbolt 0,034, Teslacoil 0,113, bolle 0,33; ronzio continuo 0,0385, circa 8 dB sotto la partenza).
  - **File**: nel gioco con un nome senza spazi (thunderVeryClose_01, buzz, pops3); **38 file, 1210,8 KB** (1 239 879 byte; il tuono pesa 166 KB per i suoi 12,8 s, quasi tutti di pioggia).
    **Fonte e licenza** (Marco, 27/11/2026): tutti e quattro i file vengono da **OpenGameArt** (opengameart.org), in licenza **CC0**; scritto in `app/suoni/CREDITI.md`.
- **Codificatore OGG** (27/11/2026): Marco ha installato vorbis-tools (`oggenc`) sul suo computer; ora i file si possono tagliare e ricodificare (prima solo interi, § 18 “Prova dei campioni · realizzazione”).
- **File tagliati e scariche del fulmine (1.39.0)** · scelte **[Claude] [da rivedere]**:
  - **Tagliati alla parte usata e ricodificati in mono** (oggenc, qualità 4): il tuono (solo il tuono, senza la pioggia: 166 → 17 KB), buzz (23 → 12 KB), 3pops (63 → 26 KB),
    spaceEngine_000 (primi 4,7 s: 106 → 60 KB) e spaceEngine_003 (primi 2,1 s: 66 → 20 KB). I suoni restano gli stessi (stessi tratti, stessi volumi).
  - **Thunderbolt**: il fulmine comincia con una **scarica** ritagliata dalla raccolta electricitysoundspreview, uno “zzt” crepitante (22,12-22,50 s) o uno schiocco con coda (25,53-26,20 s),
    forte quanto il tuono, che arriva 50 ms dopo (1,35 s). Volume 0,04, come il sintetico.
  - Gli altri file Kenney restano originali (già piccoli, o usati quasi interi come thrusterFire).
  - **File**: **40 file, 937,1 KB** (959 638 byte; prima 1210,8).
- **Campioni di partenza** **[deciso]** (Marco, 27/11/2026, dopo la prova della 1.39.0 sul telefono: “il fulmine ora va bene”): i campioni diventano il suono di partenza.
  - **Realizzato (1.40.0)**: campo `suoni` di partenza `"campioni"`; un valore assente o non valido vale `"campioni"`; chi aveva salvato `"sintetici"` (tasto nel menu) lo tiene.
    Il tasto “Campioni” / “Sintetici” accanto al cursore del volume resta, e i sintetici restano com’erano (traccia identica alla 1.25.1). Il modulo da solo (catalogo sonoro, test) parte ancora da `"sintetici"` finché il gioco non gli passa il campo.
- **Fuori dal perimetro** (non deciso): musica, morte dei nemici, frenesia, vittoria e sconfitta, sibilo di avvicinamento del kamikaze.
  - **Interfaccia (menu, carte, avvisi)** **[deciso]** (Marco, 27/11/2026): niente suoni di interfaccia, almeno per il momento; non entra nemmeno nella prova dei campioni.
- **Conversione dei Sigilli** (1.45.2) **[deciso]** (Marco, 11/12/2026: “rullo di tamburi” mentre il rullo gira e “ta dan!” alla rivelazione): prima eccezione alla regola
  “niente suoni di interfaccia”, solo per il rullo della scheda Converti (§ 16). Timbri e tempi **[Claude] [da rivedere]**, solo sintetici (nessun campione):
  - `converti.rullo`: un colpo di rullante (rumore a banda intorno ai 2 kHz e un tonfo breve); il gioco lo chiama ogni **55 ms** finché il rullo gira (circa 29 colpi in 1,6 s),
    in crescendo con tre gradini di volume (peso 1-3 dal momento del colpo). Un tocco che ferma il rullo ferma anche i colpi.
  - `converti.tadan`: “ta” breve (sol e do, 0,12 s) e “dan” lungo (accordo di do maggiore, 0,75 s) con ottoni finti (dente di sega filtrato) e un piatto; con un **ancestrale**
    (peso 2) uno scintillio acuto in più. Suona una volta all’arrivo.
  - Il sonoro, sospeso fuori dalla partita, resta acceso nella schermata dell’albero dal tocco fino a 1,2 s dopo l’arrivo (`convSound`). Eventi del modulo: 37 → **39**.
  - **Campioni (1.45.3)** **[deciso]** (Marco, 11/12/2026: “vorrei una qualità maggiore, come per i campioni”, file “drum roll please” CC0 portato da lui): con i campioni
    (il suono di partenza) il rullo è quello vero, `rulloTamburi` (0,25-4,95 s dell’originale), come **suono continuo** `converti` finché il rullo gira (entrata in crescendo di 1 s,
    uscita di 0,15 s), al posto dei colpi sintetici; la rivelazione `converti.tadan` è il colpo finale del file con il piatto, `rulloFinale` (5,03-6,70 s); con un ancestrale
    sopra c’è anche il “maximize” del pacco regalo **[Claude]**. Con “Sintetici” restano i suoni della 1.45.2. Crediti in `app/suoni/CREDITI.md`.
