<script>/* 99-talk-route.js */
// Setzt die Gesprächsstufen um (siehe 06-talk.js): Plätze aus STORY.talkAt, Szenenwahl nach Stufe, alte Inselplätze nach den Placements weg.
// ACHTUNG für Schreibende: Die Hüllen bieten chat_<id> und deck_<id>/shop_<id> auch AN LAND an (Tag 1 nach den Placements, deck_* an jedem Tag).
// Diese Hubs stammen von der Fähre: jede Zeile über Motor, Reling, Mitreisende oder die erste Begegnung an Bord braucht ABOARD(s)/FMET(id)
// (lokale Helfer in 31–37/33a), sonst eine Inselfassung.
(function () {
  const W = STORY.world, L = W.locations, SC = STORY.scenes, EP = STORY.epochs, epoch = STORY.epoch;
  const AMBIENT = /^(isle_|amb_|row_b|chat_row|bungalow_)/;            // Orts-/Inselszenen, die eine Stufen-Szene ersetzen darf
  const PRE = /^(isle_|row_b|chat_row)/;                                // Plätze von vor den Placements
  function talkScene(id, s) {
    let e = epoch(s); if (e === 'arrival') return null;
    if (SC['talk_' + id + '_' + e]) return 'talk_' + id + '_' + e;
    if (e === 'tod') e = STORY.baseEpoch(s);                           // ohne eigene tod-Szene: die Stufe dieses Tages
    if (e === 'arrival') return null;
    // zurückgreifen auf die jüngste frühere Stufe (tod zählt nicht als „früher“)
    for (let i = EP.indexOf(e); i > 0; i--) { const k = 'talk_' + id + '_' + EP[i]; if (EP[i] !== 'tod' && SC[k]) return k; }
    return null;
  }
  // Stufen-Szenen ersetzen die Orts-/Inselszenen samt deren Menü. Damit Fragerunde (chat_<id>) und Deckgespräch (deck_<id>/shop_<id>)
  // nicht verloren gehen, spielt die Karte eine Hülle talkw_<id>_<stufe>: erst die Stufen-Szene, dann – solange etwas offen ist – ein kurzes Menü.
  const wrapped = {};
  function wrapOf(id, sc) {
    if (!sc) return sc;
    if (wrapped[sc] !== undefined) return wrapped[sc] || sc;
    const chat = SC['chat_' + id] ? 'chat_' + id : null, deck = SC['shop_' + id] ? 'shop_' + id : (SC['deck_' + id] ? 'deck_' + id : null);
    // Geschenke (48-finds.js): „Give something.“, solange Rowan ein Trinket hat und der Figur heute noch nichts geschenkt hat
    const give = STORY.finds && STORY.finds.giveScene ? STORY.finds.giveScene(id) : null;
    // Herausfordern und Karten schenken (49-card-gifts.js): „Challenge … to a duel.“ ab den Placements, „Give … a card.“ ab Tag 1 abends
    const CG = STORY.cardGift || {}, DT = STORY.duelTalk || {};
    const duel = DT.duelScene ? DT.duelScene(id) : null, cgift = CG.giveScene ? CG.giveScene(id) : null;
    if (!chat && !deck && !give && !duel && !cgift) { wrapped[sc] = null; return sc; }
    const chatOpen = (s) => !!chat && s.day === 1 && !s.flags['chat_' + id + '_done'];   // die Fragerunden handeln von Fähre und Ankunft: nur an Tag 1
    const deckOpen = (s) => !!deck && !s.flags['deck_known_' + id] && !s.flags['shop_' + id + '_done'];
    const giveOpen = (s) => !!give && STORY.finds.canGive(s, id);
    const duelOpen = (s) => !!duel && DT.canDuel(s, id);
    const cgiftOpen = (s) => !!cgift && CG.canGive(s, id);
    // Kleine Geschenke (49c-small-gifts.js): nach der Stufen-Szene schenkt die Figur Rowan gelegentlich etwas (Münzen, Common-Karte, Trinket, Pack)
    const SG = STORY.smallGift || {}, sgift = SG.scene ? SG.scene(id) : null;
    const name = 'talkw_' + sc.slice(5);
    defineScene(name, { steps: [
      ...(sgift ? [{ run: (s) => SG.mark(s, id) }] : []),
      { scene: sc },
      ...(sgift ? [{ when: (s) => SG.due(s, id), scene: sgift }] : []),
      { when: (s) => !!s.flags['met_' + id] && (chatOpen(s) || deckOpen(s) || giveOpen(s) || duelOpen(s) || cgiftOpen(s)), choice: [
        { text: "\"Can I ask you something?\"", when: chatOpen, steps: [{ say: 'rowan', text: "\"Can I ask you something?\"" }, { scene: chat }] },
        { text: "\"Talk me through your deck, if you've got a minute.\"", when: deckOpen, steps: [{ say: 'rowan', text: "\"Talk me through your deck, if you've got a minute.\"" }, { scene: deck }] },
        { text: "Challenge [[" + id + "|them]] to a duel.", hint: "Duel", when: duelOpen, steps: [{ scene: duel }] },
        { text: "Give [[" + id + "|them]] a card.", hint: "Card", when: cgiftOpen, steps: [{ scene: cgift }] },
        { text: "Give something.", when: giveOpen, steps: [{ scene: give }] },
        { text: "\"See you around.\"", steps: [{ say: 'rowan', text: "\"See you around.\"" }] }
      ] }
    ] });
    wrapped[sc] = name; return name;
  }
  // Hüllen gleich beim Laden anlegen (damit check.js sie mitprüft): talk_<id>_<stufe>, Stufe aus der festen Liste
  for (const k of Object.keys(SC)) {
    if (k.indexOf('talk_') !== 0) continue;
    const ep = EP.find(e => k.endsWith('_' + e)); if (!ep) continue;
    const id = k.slice(5, k.length - ep.length - 1); if (id) wrapOf(id, k);
  }
  STORY.talkScene = talkScene;
  const cur = () => (typeof S !== 'undefined' && S) || null;
  // 1. Szenenwahl: Getter auf scene für alle Kartenfiguren mit Orts-/Inselszene
  for (const loc of Object.values(L)) for (const o of loc.objects || []) {
    if (!o.sprite || typeof o.scene !== 'string' || !AMBIENT.test(o.scene)) continue;
    const base = o.scene, pre = PRE.test(base);
    Object.defineProperty(o, 'scene', { configurable: true, enumerable: true, get() { const s = cur(); const t = s && talkScene(o.sprite, s); return t ? wrapOf(o.sprite, t) : base; } });
    // 2. Plätze von vor den Placements gelten nur bis dahin
    if (pre) { const w = o.when; o.when = (s) => (typeof w === 'function' ? w(s) : true) && epoch(s) === 'arrival'; }
  }
  // 3. Neue Plätze aus STORY.talkAt (wie add() in 90-people.js: vor dem Kennenlernen mit Bezeichnung, danach mit Namen)
  for (const t of STORY.talkAt || []) {
    if (!L[t.lid] || !t.id || !t.spot) continue;
    const id = t.id, name = (W.cast[id] && W.cast[id].name) || id, alias = (DATA.alias && DATA.alias[id]) || 'Somebody';
    const objs = (L[t.lid].objects = L[t.lid].objects || []), key = 'talk_' + id + '@' + t.lid + (t.tag ? '#' + t.tag : '#' + objs.length);
    const base = { sprite: id, spot: t.spot, free: t.free !== false };
    const sceneOf = { configurable: true, enumerable: true, get() { const s = cur(); const k = s && talkScene(id, s); return k ? wrapOf(id, k) : (t.scene || ('amb_' + id)); } };
    const a = Object.assign({}, base, { id: key, label: alias, when: (s) => !!t.when(s) && !(s.flags || {})['met_' + id] });
    const b = Object.assign({}, base, { id: key + '_m', label: name, when: (s) => !!t.when(s) && !!(s.flags || {})['met_' + id] });
    Object.defineProperty(a, 'scene', sceneOf); Object.defineProperty(b, 'scene', sceneOf);
    objs.push(a, b);
  }
})();
</script>
