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
  function talkScene(id, s, lid) {
    const pick = (e) => (lid && SC['talk_' + id + '_' + e + '@' + lid]) ? 'talk_' + id + '_' + e + '@' + lid : (SC['talk_' + id + '_' + e] ? 'talk_' + id + '_' + e : null);
    let e = epoch(s); if (e === 'arrival') return null;
    // Spielgestalter 14.12.2026: „Spreche ich Marit vor dem Unterricht nochmal an, bekomme ich Post-Unterricht-Dialoge um 8 Uhr morgens.“
    // Die Stufe „classes“ erzählt vom Unterricht (die Kurse dieses Tages sind gelaufen). An einem Werktag, an dem Unterricht 1 noch
    // nicht gespielt ist (Frühstück, freie Stunde), gilt noch die Stufe davor: Tag 3 „day2“, Tag 5 „club_fair“ (Tag 4 ist ohnehin „club_fair“/„tod“).
    if (e === 'classes' && STORY.weekday && STORY.weekday.plan && STORY.weekday.plan(s) && !(s.flags || {})['wd' + s.day + '_c1']) e = s.day === 5 ? 'club_fair' : 'day2';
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
  // die Ortsfassungen @<lid>) für Bekannte (met_<id>) gleich den Wiedersehensteil: Flags <szene>_seen und <szene>_a1 wie nach dem ersten
  // Gespräch, also Smalltalk und Tipps (SMALL/POOL, mit eigenen Bedingungen). Unbekannte hören den Hauptteil weiter (dort steckt das
  // Kennenlernen; offen: O-341), außer beim Personal aus 93-talk-g7.js, dessen Kennenlernen (HEAD) vor der _seen-Weiche steht.
  // Ausnahme: Madame Oru (ihre Lesung bleibt ohne _seen-Sperre wählbar).
  const WEEK2_LAST = 14, WEEK2_KEEP = new Set(['talk_oru_week2']);
  const MEET_FIRST = new Set(['odalys', 'hana', 'rox', 'camille', 'ashdown', 'santangel', 'blum', 'helical', 'vivienne', 'silas', 'selene', 'dex', 'mika', 'josie']);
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
    const old = week2Old(sc);
    if (!chat && !deck && !give && !duel && !cgift && !extra.length && !moods.length && !old) { wrapped[sc] = null; return sc; }
    const chatOpen = (s) => !!chat && s.day === 1 && !s.flags['chat_' + id + '_done'];   // die Fragerunden handeln von Fähre und Ankunft: nur an Tag 1
    const deckOpen = (s) => !!deck && !s.flags['deck_known_' + id] && !s.flags['shop_' + id + '_done'];
    const giveOpen = (s) => !!give && STORY.finds.canGive(s, id);
    const duelOpen = (s) => !!duel && DT.canDuel(s, id);
    const cgiftOpen = (s) => !!cgift && CG.canGive(s, id);
    // Kleine Geschenke (49c-small-gifts.js): nach der Stufen-Szene schenkt die Figur Rowan gelegentlich etwas (Münzen, Common-Karte, Trinket, Pack)
    const SG = STORY.smallGift || {}, sgift = SG.scene ? SG.scene(id) : null;
    const name = nm || ('talkw_' + sc.slice(5));
    defineScene(name, { steps: [
      ...(old ? [{ run: (s) => { const f = s.flags = s.flags || {}; if (s.day > WEEK2_LAST && (f['met_' + id] || MEET_FIRST.has(id))) { f[sc + '_seen'] = true; f[sc + '_a1'] = true; } } }] : []),
      ...(sgift ? [{ run: (s) => SG.mark(s, id) }] : []),
      // Die Weiche entscheidet einmal zu Beginn: Beendet die Stimmungsszene ihre eigene Bedingung (Quest-Stufe weiter, Flag gesetzt),
      // folgt sonst gleich danach noch die gewöhnliche Stufen-Szene (doppelter Gruß). Der erste Eintrag merkt sich die Wahl.
      ...moods.map((m, i) => ({ when: (s) => { if (i === 0) moodPick = moodOf(s); return moodPick === m; }, scene: m.scene })),
      { when: (s) => !(moods.length ? moodPick : moodOf(s)), scene: sc },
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
    const SET = {
      porch: (id, n) => (s) => n === 7
        ? (s.day % 2 ? '[[' + id + '|Somebody]] is out on the porch of bungalow 7, your porch, watching the row go quiet for the night.' : 'The porch lamp of bungalow 7 is on. [[' + id + '|Somebody]] has the top step, done with the day.')
        : (s.day % 2 ? '[[' + id + '|Somebody]] is out on the porch of bungalow ' + n + ', shoes off, watching the row go quiet for the night.' : 'The porch lamp of bungalow ' + n + ' is on. [[' + id + '|Somebody]] has the top step, done with the day.'),
      room: (id, n) => (s) => n === 7
        ? (s.day % 2 ? 'Back in your room the lamp is low and the fan is ticking. [[' + id + '|Somebody]] sits on the end of a bed, winding the day down.' : 'Your room, late: shoes kicked under the beds, the shutters half closed. [[' + id + '|Somebody]] is still up, but only just.')
        : (s.day % 2 ? 'Bungalow ' + n + ', lamps low and the fan ticking. [[' + id + '|Somebody]] sits on the end of a bed, winding the day down.' : 'In bungalow ' + n + ' somebody\'s alarm clock is already set. [[' + id + '|Somebody]] is still up, but only just.'),
      lobby: (id) => (s) => s.day % 2 ? 'The Rare Hall lobby has gone quiet for the night: the mail wall dark, a deck box forgotten on the low table in the corner. [[' + id + '|Somebody]] is still down here, in no hurry to go up.'
        : 'Late in the Rare Hall common room: the draft table packed away, the karaoke machine back under its cover. [[' + id + '|Somebody]] has the corner of a sofa.',
      terrace: (id) => (s) => s.day % 2 ? 'Up on the Tower terrace the pool is lit from below and the cabanas are mostly empty. [[' + id + '|Somebody]] is still out here, in no hurry to go in.'
        : 'Night on the Tower terrace: the marble bar shut, the water glowing. [[' + id + '|Somebody]] has a lounger near the rail.',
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
