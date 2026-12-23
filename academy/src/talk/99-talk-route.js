<script>/* 99-talk-route.js */
// Setzt die Gesprächsstufen um (siehe 06-talk.js): Plätze aus STORY.talkAt, Szenenwahl nach Stufe, alte Inselplätze nach den Placements weg.
// ACHTUNG für Schreibende: Die Hüllen bieten chat_<id> und deck_<id>/shop_<id> auch AN LAND an (Tag 1 nach den Placements, deck_* an jedem Tag).
// Diese Hubs stammen von der Fähre: jede Zeile über Motor, Reling, Mitreisende oder die erste Begegnung an Bord braucht ABOARD(s)/FMET(id)
// (lokale Helfer in 31–37/33a), sonst eine Inselfassung.
(function () {
  const W = STORY.world, L = W.locations, SC = STORY.scenes, EP = STORY.epochs, epoch = STORY.epoch;
  const AMBIENT = /^(isle_|amb_|row_b|chat_row|bungalow_)/;            // Orts-/Inselszenen, die eine Stufen-Szene ersetzen darf
  const PRE = /^(isle_|row_b|chat_row)/;                                // Plätze von vor den Placements
  // ORTSGEBUNDENE GESPRÄCHE (Autor: „NPCs sollen immer, wenn sie an neuen Orten/in neuen Szenen sind, neue Dialoge haben“):
  // talk_<id>_<stufe>@<lid> ist die Fassung derselben Stufe für einen weiteren Ort (lid = Ort der Geschichte, an dem die Figur steht).
  // Sie hat Vorrang vor talk_<id>_<stufe>; die Grundfassung gehört an ihren Heimatort (STORY.talkHome, sonst der erste Platz der Stufe).
  // Aufbau wie die Grundfassung (OPEN(id, "<stufe>@<lid>") … CLOSE(id, "<stufe>@<lid>"), eigenes _seen-Flag, Kennenlernen inklusive).
  // Prüfen, wo eine Figur an einem fremden Ort noch die Grundfassung spricht: node tools/talkplaces.js [tag…]
  // Werktag, dessen Unterricht 1 noch nicht gespielt ist; tueLate: Mittwochmorgen (Tag 3), die Figur hat eine eigene Unterrichts-Stufe
  const beforeClass = (s) => !!(STORY.weekday && STORY.weekday.plan && STORY.weekday.plan(s)) && !(s.flags || {})['wd' + s.day + '_c1'];
  const tueLate = (id, s) => s.day === 3 && beforeClass(s) && !!SC['talk_' + id + '_classes'];
  function talkScene(id, s, lid) {
    const pick = (e) => (lid && SC['talk_' + id + '_' + e + '@' + lid]) ? 'talk_' + id + '_' + e + '@' + lid : (SC['talk_' + id + '_' + e] ? 'talk_' + id + '_' + e : null);
    let e = epoch(s); if (e === 'arrival') return null;
    // Spielgestalter 14.12.2026: „Spreche ich Marit vor dem Unterricht nochmal an, bekomme ich Post-Unterricht-Dialoge um 8 Uhr morgens.“
    // Die Stufe „classes“ erzählt vom Unterricht (die Kurse dieses Tages sind gelaufen). An einem Werktag, an dem Unterricht 1 noch
    // nicht gespielt ist (Frühstück, freie Stunde), gilt noch die Stufe davor: Tag 3 „day2“, Tag 5 „club_fair“ (Tag 4 ist ohnehin „club_fair“/„tod“).
    // An Tag 3 (Mittwoch) erzählt der Hauptteil von „day2“ aber vom Dienstag (Tafel, Orientation, Tour), die Ortsfassungen dazu von einer
    // bestimmten Uhrzeit: Dann spielt immer die Grundfassung, und die Hülle (wrapOf, tueLate) springt gleich in ihren Wiedersehens-Teil
    // (Vorrat mit eigenen Bedingungen; Fremde stellen sich vorher vor). Ausnahme Cati am Pier: Der Postsack der Mittwochsfähre steht in
    // „classes“ und spielt genau jetzt (nach dem Unterricht ist sie dort nicht mehr). Figuren ohne eigene Stufe „classes“ (Stadt):
    // „day2“ ist ihre Alltagsfassung, für sie ändert sich nichts.
    if (e === 'classes' && beforeClass(s)) {
      if (s.day === 5) e = 'club_fair';
      else if (!(id === 'cati' && lid === 'ferry_dock')) { if (tueLate(id, s) && SC['talk_' + id + '_day2']) return 'talk_' + id + '_day2'; e = 'day2'; }
    }
    let k = pick(e); if (k) return k;
    if (e === 'tod') e = STORY.baseEpoch(s);                           // ohne eigene tod-Szene: die Stufe dieses Tages
    if (e === 'arrival') return null;
    // zurückgreifen auf die jüngste frühere Stufe (tod zählt nicht als „früher“)
    for (let i = EP.indexOf(e); i > 0; i--) { if (EP[i] !== 'tod' && (k = pick(EP[i]))) return k; }
    return null;
  }
  // Stufen-Szenen ersetzen die Orts-/Inselszenen samt deren Menü. Damit Fragerunde (chat_<id>) und Deckgespräch (deck_<id>/shop_<id>)
  // nicht verloren gehen, spielt die Karte eine Hülle talkw_<id>_<stufe>: erst die Stufen-Szene, dann – solange etwas offen ist – ein kurzes Menü.
  const wrapped = {};
  // Begrüßungsrunde der zweiten Woche (O-329): week2 ist die letzte Stufe und gilt sonst bis zum Ende des Jahres, ihr Hauptteil erzählt aber
  // vom ersten gedruckten Blatt, der Premiere, Kessler, Geburtstagen der Woche … Ab Tag 15 (nach Woche zwei) spielt talk_<id>_week2 (auch
  // die Ortsfassungen @<lid>) gleich den Wiedersehensteil: Flags <szene>_seen und <szene>_a1 wie nach dem ersten Gespräch, also Smalltalk
  // und Tipps (SMALL/POOL, mit eigenen Bedingungen). Kennt Rowan die Figur noch nicht, stellt sie sich zuerst vor: Die Bausteine aller
  // Gesprächsdateien (IN/HERE in g1, OPEN in g3, TALK in g4–g6, HEAD in g7) springen erst nach dem Kennenlernen nach „again“ (O-341).
  // Ausnahme: Madame Oru (ihre Lesung bleibt ohne _seen-Sperre wählbar).
  const WEEK2_LAST = 14, WEEK2_KEEP = new Set(['talk_oru_week2']);
  const week2Old = (sc) => /^talk_[a-z]+_week2(@|$)/.test(sc) && !WEEK2_KEEP.has(sc);
  function wrapOf(id, sc, nm) {
    if (!sc) return sc;
    if (wrapped[sc] !== undefined) return wrapped[sc] || sc;
    const chat = SC['chat_' + id] ? 'chat_' + id : null, deck = SC['shop_' + id] ? 'shop_' + id : (SC['deck_' + id] ? 'deck_' + id : null);
    // Geschenke (48-finds.js): „Give something.“, solange Rowan ein Trinket hat und der Figur heute noch nichts geschenkt hat
    const give = STORY.finds && STORY.finds.giveScene ? STORY.finds.giveScene(id) : null;
    // Herausfordern und Karten schenken (49-card-gifts.js): „Challenge … to a duel.“ ab den Placements, „Give … a card.“ ab Tag 1 abends
    const CG = STORY.cardGift || {}, DT = STORY.duelTalk || {};
    const duel = DT.duelScene ? DT.duelScene(id) : null, cgift = CG.giveScene ? CG.giveScene(id) : null;
    // Zusatz-Optionen anderer Dateien (STORY.talkExtra: Liste von Funktionen (id) → [Auswahl-Optionen { text, hint, when, steps }]),
    // z. B. Post bei Cati (96-mail.js), Rezepte bei Rafa (95-recipes.js), Tausch und Tauschkette (96-trade.js, 96-chain.js)
    const extra = [].concat(...(STORY.talkExtra || []).map(f => { try { return f(id) || []; } catch (e) { return []; } }));
    const extraOpen = (s) => extra.some(o => { try { return !o.when || !!o.when(s); } catch (e) { return false; } });
    // Stimmungs-Weiche (STORY.talkMood, Liste { id, when(s), scene }): Solange when(s) gilt, spielt die Hülle statt der Stufen-Szene
    // diese Szene (z. B. eine Figur nach einem Streit, die nicht wie sonst fröhlich grüßen soll); das Menü danach bleibt. Der erste
    // passende Eintrag gewinnt. Einträge müssen vor dieser Datei stehen (Quest-Dateien 71-q-*.js).
    const moods = (STORY.talkMood || []).filter(m => m && m.id === id && m.scene);
    const moodOf = (s) => moods.find(m => { try { return !!m.when(s); } catch (e) { return false; } }) || null;
    let moodPick = null;
    const old = week2Old(sc), tue = sc === 'talk_' + id + '_day2' && !!SC['talk_' + id + '_classes'];
    if (!chat && !deck && !give && !duel && !cgift && !extra.length && !moods.length && !old && !tue) { wrapped[sc] = null; return sc; }
    const chatOpen = (s) => !!chat && s.day === 1 && !s.flags['chat_' + id + '_done'];   // die Fragerunden handeln von Fähre und Ankunft: nur an Tag 1
    const deckOpen = (s) => !!deck && !s.flags['deck_known_' + id] && !s.flags['shop_' + id + '_done'];
    const giveOpen = (s) => !!give && STORY.finds.canGive(s, id);
    const duelOpen = (s) => !!duel && DT.canDuel(s, id);
    const cgiftOpen = (s) => !!cgift && CG.canGive(s, id);
    // Kleine Geschenke (49c-small-gifts.js): nach der Stufen-Szene schenkt die Figur Rowan gelegentlich etwas (Münzen, Common-Karte, Trinket, Pack)
    const SG = STORY.smallGift || {}, sgift = SG.scene ? SG.scene(id) : null;
    const name = nm || ('talkw_' + sc.slice(5));
    defineScene(name, { steps: [
      ...(old ? [{ run: (s) => { const f = s.flags = s.flags || {}; if (s.day > WEEK2_LAST) { f[sc + '_seen'] = true; f[sc + '_a1'] = true; } } }] : []),
      // Mittwochmorgen (tueLate): die Flags „schon gesprochen“ gelten nur für dieses eine Gespräch, danach gehen sie wieder weg
      ...(tue ? [{ run: (s) => { const f = s.flags = s.flags || {}, v = s.vars = s.vars || {}; v.talk_tue = tueLate(id, s) ? [sc + '_seen', sc + '_a1'].filter(k => !f[k]) : []; for (const k of v.talk_tue) f[k] = true; } }] : []),
      ...(sgift ? [{ run: (s) => SG.mark(s, id) }] : []),
      // Die Weiche entscheidet einmal zu Beginn: Beendet die Stimmungsszene ihre eigene Bedingung (Quest-Stufe weiter, Flag gesetzt),
      // folgt sonst gleich danach noch die gewöhnliche Stufen-Szene (doppelter Gruß). Der erste Eintrag merkt sich die Wahl.
      ...moods.map((m, i) => ({ when: (s) => { if (i === 0) moodPick = moodOf(s); return moodPick === m; }, scene: m.scene })),
      { when: (s) => !(moods.length ? moodPick : moodOf(s)), scene: sc },
      ...(tue ? [{ run: (s) => { for (const k of (s.vars || {}).talk_tue || []) delete s.flags[k]; if (s.vars) delete s.vars.talk_tue; } }] : []),
      ...(sgift ? [{ when: (s) => SG.due(s, id), scene: sgift }] : []),
      { when: (s) => !!s.flags['met_' + id] && (chatOpen(s) || deckOpen(s) || giveOpen(s) || duelOpen(s) || cgiftOpen(s) || extraOpen(s)), choice: [
        ...extra,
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
    const at = k.indexOf('@'), kk = at < 0 ? k : k.slice(0, at);     // Ortsfassung talk_<id>_<stufe>@<lid>
    const ep = EP.find(e => kk.endsWith('_' + e)); if (!ep) continue;
    const id = kk.slice(5, kk.length - ep.length - 1); if (id) wrapOf(id, k);
  }
  STORY.talkScene = talkScene;
  const cur = () => (typeof S !== 'undefined' && S) || null;
  // 1. Szenenwahl: Getter auf scene für alle Kartenfiguren mit Orts-/Inselszene
  for (const [lid, loc] of Object.entries(L)) for (const o of loc.objects || []) {
    if (!o.sprite || typeof o.scene !== 'string' || !AMBIENT.test(o.scene)) continue;
    const base = o.scene, pre = PRE.test(base);
    Object.defineProperty(o, 'scene', { configurable: true, enumerable: true, get() { const s = cur(); const t = s && talkScene(o.sprite, s, lid); return t ? wrapOf(o.sprite, t) : base; } });
    // 2. Plätze von vor den Placements gelten nur bis dahin
    if (pre) { const w = o.when; o.when = (s) => (typeof w === 'function' ? w(s) : true) && epoch(s) === 'arrival'; }
  }
  // Bühnenplätze aus STORY.stageAt (06-talk.js) erst hier anhängen: früh geladene Dateien (71-q-*) würden sonst die laufenden Nummern
  // verschieben, nach denen 93-talk-g1.js seine Plätze kennzeichnet (tag „g1_“ + STORY.talkAt.length)
  if (Array.isArray(STORY.stageAt)) { STORY.talkAt = STORY.talkAt || []; for (const t of STORY.stageAt.splice(0)) if (t) STORY.talkAt.push(Object.assign(t, { stage: true })); }
  // Abendregel (91-ambient.js, STORY.evening): ab der Aufbruchszeit der Figur weichen ihre Plätze aus STORY.talkAt (außer im eigenen
  // Wohnbereich, bei Abendereignissen und an Abendorten). Eingewickelt wird t.when selbst, damit auch WHERE-Abfragen der
  // Gesprächsdateien (93-talk-g4.js) die Figur nicht mehr dort sehen.
  const EVE = STORY.evening || null;
  // 93-talk-g6.js fragt Plätze über die eigene Tabelle ab (WHERE/AT6 für Zeilen je Ort): dort dieselbe Regel in die Zusatzbedingung
  const G6 = STORY.talkG6;
  if (EVE && G6 && Array.isArray(G6.SCHED)) for (const r of G6.SCHED) {
    if (!Array.isArray(r) || r._eve) continue;
    const c = r[5]; r._eve = true; r[5] = (s) => (!c || !!c(s)) && !EVE.off(r[0], r[2], s);
  }
  if (EVE) for (const t of STORY.talkAt || []) {
    if (!t || typeof t.when !== 'function' || t._eve || t.stage) continue;
    const w = t.when; t._eve = true; t.when = (s) => !!w(s) && !EVE.off(t.id, t.lid, s);
  }
  // Wohnsitze (95-homes.js): erst jetzt, da auch die Figuren aus 96-*.js ihren Wohnsitz eingetragen haben, die Abend- und
  // Heimplätze anlegen (Zeilen mit own: true spielen ihre eigene Szene t.scene statt der Stufen-Szene)
  if (STORY.homes && STORY.homes.finish) STORY.homes.finish({ wrapOf, talkScene });
  // 3. Neue Plätze aus STORY.talkAt (wie add() in 90-people.js: vor dem Kennenlernen mit Bezeichnung, danach mit Namen)
  for (const t of STORY.talkAt || []) {
    if (!L[t.lid] || !t.id || !t.spot) continue;
    const id = t.id, name = (W.cast[id] && W.cast[id].name) || id, alias = (DATA.alias && DATA.alias[id]) || 'Somebody';
    // stage: true (Bühnenplatz einer Szene, z. B. Quest-Termine): Kennung ohne „talk_“, damit Tagesplan, Gesprächsplätze und Wohnsitze
    // der Figur weichen (sie prüfen andere Plätze nur ohne dieses Präfix); die Abendregel gilt dafür nicht (eigenes Ende im when)
    const objs = (L[t.lid].objects = L[t.lid].objects || []), key = (t.stage ? 'stage_' : 'talk_') + id + '@' + t.lid + (t.tag ? '#' + t.tag : '#' + objs.length);
    const base = { sprite: id, spot: t.spot, free: t.free !== false, walk: t.walk || undefined };   // walk: gehende Figur (engine.js strollTick; Tagespläne 91s-schedule.js)
    // dscene (Tagesplan, 91s-schedule.js): die einmalige Tages-Szene des Abschnitts, solange sie nicht gespielt ist; danach (oder ohne sie) die Stufen-Szene des Tages
    const sceneOf = { configurable: true, enumerable: true, get() { const s = cur();
      if (t.dscene && SC[t.dscene] && s && !(s.scenesDone || {})[t.dscene]) return wrapOf(id, t.dscene, 'talkw_' + t.dscene);
      // Abendabschnitt, Tages-Szene schon gespielt: Ortssatz plus Wiedersehens-Teil der Stufen-Szene (eve_<id>_<stufe>, Abendregel), nicht deren Hauptteil
      if (t.dscene && t.eve && s) { const e = 'eve_' + id + '_' + STORY.epoch(s); if (SC[e]) return wrapOf(id, e, 'talkw_' + e); }
      const k = s && (!t.own || t.dscene) && talkScene(id, s, t.lid); return k ? wrapOf(id, k) : (t.scene || ('amb_' + id)); } };
    const a = Object.assign({}, base, { id: key, label: alias, when: (s) => !!t.when(s) && !(s.flags || {})['met_' + id] });
    const b = Object.assign({}, base, { id: key + '_m', label: name, when: (s) => !!t.when(s) && !!(s.flags || {})['met_' + id] });
    Object.defineProperty(a, 'scene', sceneOf); Object.defineProperty(b, 'scene', sceneOf);
    objs.push(a, b);
  }
  if (EVE) evening(EVE);

  // ── 4. Abends nach Hause (Abendregel, 91-ambient.js) ──
  // Heim-Figuren: Commons auf der Veranda des eigenen Bungalows, später am eigenen Bett (ab 23:00 schlafend), Rare Hall in der Lobby
  // (bis 22:00), Spectral Tower auf der Terrasse, Freya 19:30–22:00 an der Feuerstelle. Sie weichen, solange dieselbe Figur anderswo
  // steht (Geschichtsszene, Ereignis, eigener Platz im Wohnbereich). Ansprechen: eve_<id>_<stufe> = ein Satz zum Ort und zur Uhrzeit,
  // dann dieselbe Stufen-Szene ab ihrem Wiedersehens-Teil (Sprungmarke small bzw. again: Smalltalk-Pool der Figur). Den Hauptteil
  // der Stufe überspringt sie, weil dessen Erzählzeilen fast immer den Tagesplatz beschreiben (Bericht: ortsgebundene Szenen); er
  // bleibt für das nächste Treffen am Tag offen (das _seen-Flag wird hier nicht gesetzt). Fremde: eine kurze Zeile, Schlafende: „schläft“.
  function evening(E) {
    // Freya (41-freya-evenings.js): ihr Verandaplatz aus 90-people.js (freya_evening) gilt erst ab 22:00, „wicked by ten“
    for (const o of (L.commons_beach && L.commons_beach.objects) || []) if (o.sprite === 'freya' && o.scene === 'freya_evening' && typeof o.when === 'function') {
      const w = o.when; o.when = (s) => !!w(s) && s.minutes >= 1320;
    }
    // Abendsatz = Schablone des Ortes („@“ = der Bungalow) + ein eigener Halbsatz der Figur („%“ = ihr Name als Verweis). Beides wechselt mit
    // dem Tag und ist je Figur versetzt (Reihenfolge in EVE.HOME: Nachbarn derselben Veranda haben nie dieselbe Schablone). Neue Figur:
    // Eintrag in EVE_OWN: [[Veranda/Lobby/Terrasse …], [Zimmer …]]; ohne Eintrag gilt EVE_ANY. Wetter und Mond nicht erwähnen (Ort und Uhrzeit genügen).
    const EVE_SET = {
      porch: [
        "The porch lamp of @ is on, and the moths have found it.",
        "The row is going quiet, one lamp at a time. At @ the porch light still burns.",
        "Sand on the boards, shoes in a heap by the door: the porch of @, after hours.",
        "Three porches down somebody's radio is playing low, and the porch of @ gets it for free.",
        "You can hear the water from the porch of @, which means the row has finally stopped shouting.",
        "The door of @ is propped open with a shoe, and the light falls out across the porch.",
        "Supper is over and the dishes are done; on the porch of @ nobody is in any hurry.",
        "Somebody has forgotten a towel on the porch rail of @, and nobody is admitting to it."],
      room: [
        "Lamps low, the fan ticking: @, late.",
        "In @ somebody's alarm clock is already set.",
        "Shoes kicked under the beds, the shutters half closed. It's nearly bedtime in @.",
        "One lamp is still on in @, turned to the wall.",
        "It smells of toothpaste and damp towels in @.",
        "The floorboards of @ tick as they cool."],
      lobby: [
        "The Rare Hall lobby has gone quiet for the night, the mail wall dark, a deck box forgotten on the low table in the corner.",
        "Late in the Rare Hall common room: the big table cleared, the karaoke machine back under its cover.",
        "Somebody has burned toast in the Rare Hall kitchenette and opened a window about it.",
        "The screen in the Rare Hall common room is talking to itself with the sound down.",
        "The Rare Hall elevator hums somewhere overhead, thinks about coming down, and doesn't.",
        "There's a new insult on the floor-league whiteboard in the Rare Hall common room, in green.",
        "The front desk of Rare Hall is down to one lamp and the sign-in book.",
        "Rare Hall smells of popcorn and carpet shampoo; upstairs a door closes, and then another."],
      terrace: [
        "Up on the Tower terrace the pool is lit from below and the cabanas are mostly empty.",
        "Late on the Tower terrace: the marble bar wiped down, the water glowing.",
        "The Tower terrace has thinned out to a few low voices and the sound of the pool going over its edge.",
        "Far below the Tower terrace the surf is working at the cliff, and up here nobody raises a voice over it.",
        "The silent attendant is collecting glasses along the Tower terrace, one at a time, without a clink.",
        "Wet footprints lead from the terrace pool to the rail, and no further.",
        "The cabana curtains on the Tower terrace have been tied back for the night.",
        "The light from the pool crawls up and down the white wall of the Tower."]
    };
    const EVE_OWN = {
      freya: [["% has her boots up on the rail and a glass balanced on one knee.", "% leans in the doorway, looking at the dark as if it owed her something small."], ["% sits on the end of her bed, unlacing one boot, in no hurry about the other.", "% lies on top of the blanket with one arm behind her head, wide awake."]],
      hedda: [["% is painting the last letter of a banner along the rail, tongue between her teeth.", "% has a stack of leaflets on her knees and is folding them, in threes, without looking."], ["% is brushing paint out from under her nails and losing.", "% sits cross-legged on her bed, adding up a column of birds."]],
      trixie: [["% crouches under the eaves, saying good night to something very small.", "% has a jam jar in both hands, open, and is telling whatever was in it that it's free to go."], ["% is drawing something with six legs and giving it a hat.", "% kneels up on her bed at the shutters, watching a moth decide."]],
      inya: [["% sits against the wall with her notebook on her knees and half a radish in her mouth.", "% has laid out a hand of cards on the boards and is losing patience with it."], ["% is fiddling with a tiny radio, trying to get it quieter without getting it off.", "% has sixty cards spread over her blanket and nowhere left to lie down."]],
      livvie: [["% has somebody else's jacket on her lap and is sewing the button back on.", "% is drawing something small and exact on the back of a receipt."], ["% sits on her bed, sorting coins into two piles and moving one of them back.", "% is folding tomorrow's clothes, in the order she'll need them."]],
      rana: [["% sits with her back to the row and two decks in front of her, playing both sides.", "% has a black coffee going cold beside her and a list with most of it crossed out."], ["% is sleeving cards by feel, quick as a dealer, glaring at nothing.", "% sits against the headboard with her scarf still on."]],
      maisie: [["% is at her workbench with a screwdriver behind each ear, talking kindly to something with its back off.", "% holds a lens up to the lamp, breathes on it, wipes it, and holds it up again."], ["% sits on the floor by her bed, sorting screws into an old cookie tin.", "% has fallen half asleep over a circuit board and is still soldering in her head."]],
      fiona: [["% sits very straight beside a candle, knitting something black at great speed.", "% stands at the rail in her black lace, looking out as if she were expecting a ship."], ["% is lighting one candle from another, with ceremony, and then blowing out the first.", "% winds black wool around the bedpost, and looks almost ordinary doing it."]],
      leona: [["% has moved a chair under the lamp and is reading, one finger holding a page further back.", "% sits in the corner where the light just reaches, turning a page about once a minute."], ["% reads on her side with the book tilted to the lamp, eleven pages from the end.", "% closes her book on a strip of paper as you look in, and squares it with the edge of the shelf."]],
      viktor: [["% has a sketchbook against his knee and is drawing the sea, though there's hardly any left to see.", "% sits on the rail with a coil of rope over his shoulder, as if he might still go somewhere."], ["% lies on top of the covers with his boots on.", "% has a map unrolled on the floor and is rubbing out a path."]],
      tomi: [["% is counting coins into short stacks by the light of the door, lips moving.", "% has three notebooks open around him and a pencil in his teeth."], ["% is tucking his binder under his pillow, like a man who has met people.", "% sits on his bed, writing down one last number and shaking his head at it."]],
      ed: [["% is trying to throw a loop of rope over the bottom post, and missing, and cheering.", "% sits with his hat over his eyes and his boots crossed, telling the ceiling about tomorrow."], ["% is in bed with his hat on.", "% stands on his mattress in his socks, squinting at the map on the wall."]],
      sammy: [["% stands just outside the lamplight with his collar up, and moves back into it because he can't see his notebook.", "% has his coat wrapped around him and is trying out a sentence under his breath."], ["% is hanging his coat on its hook, carefully, by the shoulders.", "% sits in bed with a small notebook, crossing out an adjective."]],
      tobias: [["% leans on the post with a mug in his hand, watching who comes and who goes.", "% is unwinding the wraps from his knuckles, slowly, one hand and then the other."], ["% sits on the end of his bed, mending the strap of a bag with a bootlace.", "% lies back with his hands behind his head, listening to the row."]],
      dmitri: [["% is in his chair under a blanket, the thermos at his foot, looking as if the day had just begun.", "% is cutting a card out of white board with nail scissors, and he's in no danger of finishing early."], ["% sits on his bed, fully dressed, screwing the cup back onto his thermos.", "% is writing a time on the back of a blank card, to the minute."]],
      nathan: [["% is eating something out of a bag, with commentary.", "% lies flat on his back on the boards with his feet up on the rail, humming very loudly."], ["% is eating crackers in a bed. It may even be his.", "% is looking for his other sock out loud."]],
      baylee: [["% has a loose board up and is putting it back level, as quietly as a man that size can.", "% sits on the edge of the boards with his elbows on his knees, looking out at where the water is."], ["% sits on the side of his bed in his socks, looking at a drawing of a very large lizard.", "% is setting out his boots, side by side, for the morning."]],
      eberhart: [["% stands with his back straight against the wall, one heel in his hand, counting under his breath.", "% sits at the end of a sofa with the hall cat beside him, both looking straight ahead."]],
      mikoto: [["% has a list on his knee and is ticking off everything that didn't happen.", "% is holding a mug of hot milk in both hands and jumping every time the pipes knock."]],
      teobalt: [["% is straightening the picture frames, one after another, with a fingertip.", "% has a rota spread over the low table and three highlighters lined up beside it."]],
      junho: [["% is sorting the hall's cube back into its box, and taking one card out again to look at it.", "% has two versions of the same card side by side and is frowning at the better one."]],
      cas: [["% is quietly calling the last lap of a race between two crumbs on the low table.", "% sits on the arm of a sofa, turning a little clip-on microphone over in his fingers."]],
      rafa: [["% is wiping down the kitchenette as if it were a real one, a dishcloth over his shoulder.", "% is leaning on the counter by the kettle, chewing something and thinking about it."]],
      marit: [["% is on her feet with one arm out, whispering a speech to an empty sofa.", "% has her feet tucked under her and a script on her lap, doing all the voices without a sound."]],
      eloise: [["% has blue paint to the wrists and is looking at the lamp as if it had said something.", "% is curled in the corner of a sofa, drawing the window instead of looking out of it."]],
      noor: [["% has a glass of tea and a very small book, and is agreeing with neither.", "% sits at the low table, copying something out in a neat, upright hand."]],
      sunny: [["% is upside down on a sofa with her feet on the backrest and her hair still wet.", "% is stretching one shoulder against the door frame and chatting to whoever passes."]],
      pippa: [["% has her camera in pieces on a cloth and is blowing dust off the smallest one.", "% is holding a strip of negatives up to the lamp and smiling at one of them."]],
      victoria: [["% sits exactly in the middle of a sofa, hands folded, looking at the carpet with interest.", "% is retying a ribbon in front of the dark window, for the second time, until both ends agree."]],
      priya: [["% is gluing a feather onto an arrow, and doesn't breathe until it holds.", "% sits with her forearms on her knees and her cards face down in front of her, thinking a turn through."]],
      ophelia: [["% is mending the leg of a chair that belongs to nobody.", "% leans by the stairs with her arms folded, looking up them now and then."]],
      bex: [["% has a laptop on her knees and one side of her headphones on, laughing at something nobody else can hear.", "% is lying along a whole sofa with a cold mug on her stomach, off the air at last."]],
      imara: [["% is running a pen down a column of figures, and goes back to the top.", "% is squaring a stack of receipts, corner to corner, before she lets herself lean back."]],
      pilar: [["% has her shoes off and her clipboard face down, which is as close as she comes to stopping.", "% is drafting something cheerful for the noticeboard and does not look cheerful doing it."]],
      zeynep: [["% has a backgammon board open and is playing her left hand against her right.", "% is rubbing stamp ink off one thumb, without much hope."]],
      shirin: [["% is dealing index cards into colors on the low table, like a very kind game of solitaire.", "% has a small, old book of poems open and shuts it when she sees you look."]],
      felix: [["% is sketching somebody asleep on the other sofa, slowly, so as not to wake them.", "% sits sideways in an armchair, looking at the room as though he were about to change the walls."]],
      lucas: [["% is putting the chairs back, two at a time, and won't be helped.", "% sits by the lamp with a mug of tea, putting a fresh bandage on his thumb."]],
      tariq: [["% is reading a paperback with cotton gloves on.", "% is putting the hall's bookshelf in an order that only he is going to notice."]],
      gani: [["% is coiling somebody's extension cord, over, under, over, under.", "% is looking up at the one flickering bulb in the room, and counting."]],
      brant: [["% is leaning on the mail wall so that everybody has to go around him.", "% has a sofa to himself, arms along the back, waiting for somebody to laugh."]],
      kenji: [["% has a game running on his screen and a second one, apparently, in his head.", "% is shuffling a deck without looking at it, an empty can balanced on each knee."]],
      georgie: [["% has a workbook on her knees and a dragon propped up beside it to check the answers.", "% sits well back from the edge, telling Ember something in a very low voice."]],
      jessica: [["% is at a small table with a pot of tea, two cups and an unhurried look at the second one.", "% has taken off one earring and is considering it in the light from the pool."]],
      anni: [["% is making her round of the cabanas, checking each one against a list.", "% stands beside the pool rules, reading them, and nods at the end."]],
      ashton: [["% is writing a letter by hand, and laughing at his own second paragraph.", "% lies on a lounger with a rose on his chest, like a knight on a tomb."]],
      gideon: [["% sits a little apart with his gloves on, turned so that he can see the door.", "% is setting out a solitaire, very neatly, and listening to the next table."]],
      magnus: [["% is walking the length of the pool and back with his tablet, muttering a percentage.", "% has a graph open, tilted so that nobody can see it and everybody can see there is one."]],
      freddie: [["% hangs over the rail on her stomach with one foot off the ground, looking for fins.", "% is dripping on the marble with a pencil in her teeth, drawing something with a great many arms."]],
      willas: [["% has his sleeves rolled up and is fixing a lounger nobody asked him to fix.", "% sits on the pool's edge with his pants rolled up and a mug of tea, out of place and past caring."]],
      octavia: [["% is signing papers against her knee, one after another, without sitting down.", "% stands at the rail with a glass of water and, for once, nothing in the other hand."]],
      dom: [["% has a pocket chess set out and is waiting for himself to move.", "% is reading a printout with a ruler under the line."]],
      sebastian: [["% is listening to two people at once and agreeing with both.", "% sits with one ankle on the other knee, polishing a small brass stamp with his handkerchief."]],
      baraka: [["% is asleep in a deck chair with a western open on his chest, or very nearly asleep.", "% stands by the shallow end, trailing one foot in the water, watching nobody in particular."]]
    };
    const EVE_ANY = [["% is still out here, done with the day."], ["% is still up, but only just."]];
    const IDS = [...Object.keys(E.HOME.C), ...Object.keys(E.HOME.R), ...Object.keys(E.HOME.T)];
    const eveText = (ph, id, n) => (s) => {
      const k = Math.max(0, IDS.indexOf(id)), d = s.day || 1, P = EVE_SET[ph], own = (EVE_OWN[id] || EVE_ANY)[ph === 'room' ? 1 : 0] || EVE_ANY[0];
      const at = n === 7 ? (ph === 'room' ? 'your room' : 'your own bungalow') : 'bungalow ' + n;
      return P[(k + d * (P.length === 8 ? 3 : 5)) % P.length].replace('@', at) + ' ' + own[(k + d + Math.floor(d / P.length)) % own.length].replace('%', '[[' + id + '|Somebody]]');
    };
    const SET = {
      porch: (id, n) => eveText('porch', id, n), room: (id, n) => eveText('room', id, n),
      lobby: (id, n) => eveText('lobby', id, n), terrace: (id, n) => eveText('terrace', id, n),
      pit: () => (s) => s.day === 5 ? 'Freya stands at the edge of the bonfire crowd with a glass in her hand, the heat on one side of her face.'
        : 'Down at the bonfire pit the ash is cold. Freya sits on a log with her boots off and her feet in the sand, watching the cove go dark.'
    };
    const OUTSIDE = (s) => typeof CMAP !== 'undefined' && !!CMAP && !!CMAP.A && !CMAP.A.inside;
    const ids = [...Object.keys(E.HOME.C), ...Object.keys(E.HOME.R), ...Object.keys(E.HOME.T).filter(id => E.HOME.T[id])];
    const hasSprite = (id) => Object.values(L).some(l => (l.objects || []).some(o => o.sprite === id && !o._eve));
    const OTH = {};
    const othersOf = (id) => OTH[id] || (OTH[id] = [].concat(...Object.values(L).map(l => (l.objects || []).filter(o => o.sprite === id && !o._eve))));
    const shown = (o, s) => { try { return typeof o.when === 'function' ? !!o.when(s) : cmpCond(s, o.when); } catch (e) { return false; } };
    defineScene('eve_unmet', { steps: [{ think: "Too late in the day to be introducing myself to anybody. Tomorrow." }] });
    defineScene('eve_unmet_room', { steps: [{ think: "I don't know whose room this is, and it's far too late to ask." }] });
    for (const id of ids) {
      if (!hasSprite(id)) continue;
      const n = E.num(id), ph0 = E.HOME.C[id] ? ['porch', 'room', 'sleep'].concat(id === 'freya' ? ['pit'] : []) : E.HOME.R[id] ? ['lobby'] : ['terrace'];
      defineScene('eve_sleep_' + id, { steps: [{ think: "Asleep. I leave [[" + id + "|them]] be." }] });
      // eve_<id>_<stufe>: Satz zu Ort und Uhrzeit, dann die Stufen-Szene ab small bzw. again
      for (const ep of EP) {
        const k = 'talk_' + id + '_' + ep, st = SC[k] && SC[k].steps; if (!st) continue;
        const entry = st.some(x => x && x.label === 'small') ? 'small' : st.some(x => x && x.label === 'again') ? 'again' : null; if (!entry) continue;
        const set = (s) => { const ph = E.phase(id, s) || ph0[0]; return (SET[ph] || SET[ph0[0]])(id, n)(s); };
        defineScene('eve_' + id + '_' + ep, { steps: [{ bg: '@view', when: OUTSIDE }, { text: set }, { jump: entry }, ...st] });
        wrapOf(id, 'eve_' + id + '_' + ep, 'talkw_eve_' + id + '_' + ep);
      }
      const homeScene = (s) => {
        let k = talkScene(id, s);
        if (k && SC['eve_' + k.slice(5)]) k = 'eve_' + k.slice(5);
        else { k = null; for (let i = EP.indexOf(STORY.baseEpoch(s)); i > 0; i--) if (EP[i] !== 'tod' && SC['eve_' + id + '_' + EP[i]]) { k = 'eve_' + id + '_' + EP[i]; break; } }
        return k ? wrapOf(id, k, 'talkw_' + k) : null;
      };
      const name = (W.cast[id] && W.cast[id].name) || id, alias = (DATA.alias && DATA.alias[id]) || 'Somebody';
      for (const ph of ph0) {
        const sp = E.spot(id, ph); if (!sp) continue;
        const objs = (L[sp[1]].objects = L[sp[1]].objects || []), key = 'eve_' + id + '_' + ph;
        const on = (s) => E.phase(id, s) === ph && !othersOf(id).some(o => shown(o, s));
        const base = { sprite: id, spot: sp[0], free: true, _amb: true, _eve: true };
        const scn = { configurable: true, enumerable: true, get() { const s = cur();
          if (!s || ph === 'sleep') return 'eve_sleep_' + id;
          if (!(s.flags || {})['met_' + id]) return ph === 'room' ? 'eve_unmet_room' : 'eve_unmet';
          return homeScene(s) || (ph === 'room' ? 'eve_unmet_room' : 'eve_unmet'); } };
        const a = Object.assign({}, base, { id: key, label: alias, when: (s) => on(s) && !(s.flags || {})['met_' + id] });
        const b = Object.assign({}, base, { id: key + '_m', label: name, when: (s) => on(s) && !!(s.flags || {})['met_' + id] });
        Object.defineProperty(a, 'scene', scn); Object.defineProperty(b, 'scene', scn);
        objs.push(a, b);
      }
    }
  }
})();
</script>
