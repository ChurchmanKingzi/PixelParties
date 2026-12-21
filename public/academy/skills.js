// ═══ GESCHLOSSENES MODUL: Skills (Figuren-Quests) ═══
// Spielgestalter (academy/writing/QUESTS.md, „Rahmen“ und „Überblick Skills“): Am Ende ihrer Quest gibt eine Figur Rowan einen Skill. Er ist
// kein Gegenstand und Rowan weiß nicht, dass er ihn hat; die Geschichte zeigt nur das Andenken, den Rat oder die Geste. Es ist immer
// genau EIN Skill ausgerüstet. Er gilt nur in Duellen nach den normalen Regeln (nicht im Friday Night Draft, in der Rallye, im Skill
// Test, in Rätseln, in Ziel-Duellen und beim Deck-Tausch: game-bridge.js schickt ihn dort nicht mit). Getränk und Skill wirken zusammen.
// Kein Skill braucht einen Knopf im Duell: Alles löst von selbst aus; wo ein Skill eine Wahl braucht (Teobalts Karte), trifft Rowan sie
// hier beim Ausrüsten. Die Wirkungen rechnet der Server (server.js academySkill, academy-skills.js im Wurzelverzeichnis).
//
// Schnittstelle (Szenen und andere Dateien benutzen nur diese):
//   STORY.skills.grant(s, id)    Skill der Figur id geben (Quest-Ende); der erste wird gleich ausgerüstet. Als Schritt: { run: (s) => STORY.skills.grant(s, "ed") }
//   STORY.skills.has(s, id)      hat Rowan ihn?
//   STORY.skills.equipped(s)     id des ausgerüsteten Skills oder null
//   STORY.skills.equip(id)       ausrüsten (nur einer)
//   STORY.skills.duelFx()        was game-bridge.js beim Duellstart als skillFx mitschickt: { id, card? } oder null
//   STORY.skills.scout(deckId, name)  Scouting Report: Vorschau der fünf häufigsten Gegnerkarten, Antwort Kartenname oder null (game-bridge.js)
//   STORY.skills.list()          alle Skills: [{ id, name, kind, rule, keepsake }]
//   STORY.skills.open()          Pockets › Skill öffnen
// Spielstand (nur hier geschrieben): S.skills = { have: { id: Tag }, on: id | null, pick: { teobalt: Kartenname } }.
// Anzeige: Pockets › Skill (Reiter neben den Sleeves, trinkets-ui.js PPPocketsExtra); erscheint, sobald Rowan einen Skill hat.
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof STORY === 'undefined' || STORY.skills) return;
  // kind: A Spielbeginn, B Dauerwirkung, C einmal je Partie (bzw. Zug); keepsake = was Rowan in der Geschichte bekommt
  const SKILLS = [
    ['anni', 'Good Dog', 'B', 'Creatures you summon get +10 HP.', 'Anni’s red-pen warning'],
    ['ashton', 'Read the Replays', 'A', 'After your opponent keeps their opening hand, look at the top 5 cards of their deck and put them back on top or at the bottom in any order.', 'Ashton’s silver knife'],
    ['baylee', 'Plant Your Feet', 'B', 'The first Creature you summon each game gets +100 HP.', 'Baylee’s advice'],
    ['branden', 'Too Much', 'B', 'Burn on your opponent’s targets deals 10 more damage each tick.', 'Branden’s turn sheet'],
    ['cas', 'Commentary Box', 'B', 'You can see your opponent’s hand.', 'Cas’s lapel mic'],
    ['dmitri', 'Waking Hour', 'B', 'Whenever a Stun or Freeze ends on one of your Heroes, draw a card.', 'Dmitri’s thermos'],
    ['eberhart', 'On the Beat', 'B', 'Equipment costs up to 5 Gold less, but never less than half its printed cost (rounded up).', 'Eberhart’s training plan'],
    ['ed', 'Dare Ya', 'A', 'Start every game with 6 Gold.', 'Ed’s knife'],
    ['eloise', 'Only a Painting', 'C', 'The first time your last standing Hero would be defeated, it survives with 1 HP.', 'Eloise’s portrait'],
    ['fiona', 'The Wheel Turns', 'C', 'Once per turn: after you discard one or more cards, draw 1 card.', 'Fiona’s sweater'],
    ['freddie', 'Well Swum', 'B', 'Whenever one of your Heroes is defeated, draw 2 cards.', 'Freddie’s drawing'],
    ['freya', 'Cold Open', 'B', 'The first Freeze you inflict each game lasts one turn longer.', 'Freya’s tin cup'],
    ['georgie', 'Hatchling', 'B', 'Whenever one of your Creatures dies during your own turn, draw a card.', 'Georgie’s dragon drawing'],
    ['gideon', 'Adjourned', 'C', 'Your opponent skips their fifth turn.', 'Gideon’s left glove'],
    ['hedda', 'Deep Roots', 'A', 'Your Heroes start with +60 HP.', 'Hedda’s banner'],
    ['inya', 'Hop Wide', 'C', 'The first time you summon a level 1 or lower Creature, a second copy from your deck is summoned with it (if there is one and room).', 'Inya’s bunny charm'],
    ['jessica', 'Old Money', 'B', 'Artifacts cost 2 Gold less (minimum 0).', 'Jessica’s brooch'],
    ['junho', 'Hotfix', 'C', 'Once per game: if you draw a card you already have a copy of in hand, it is shuffled back into your deck and you draw again.', 'Junho’s note'],
    ['leona', 'Borrowed Brilliance', 'A', 'At the start of your first turn, look at the top 5 cards of your opponent’s deck and add 1 of them to your hand. Your opponent puts the rest back on top in any order.', 'Leona’s case report'],
    ['livvie', 'Earned', 'B', 'Gain 3 more Gold in each of your Resource Phases.', 'Livvie’s receipt'],
    ['magnus', 'Scouting Report', 'A', 'Before the game, see the 5 most common cards in your opponent’s deck and choose one of them: half its copies (rounded down) are milled.', 'Magnus’s playbill'],
    ['maisie', 'Overdraft', 'B', 'If you have 0 Gold or less at the start of your Resource Phase, gain 6 Gold. At the end of your turn, any Gold you have left drops to 0.', 'Maisie’s fuse'],
    ['marit', 'Encore', 'C', 'The first of your Creatures to be defeated each game returns to its Support Zone with half its max HP.', 'Marit’s kiss'],
    ['mikoto', 'Rehearsed', 'A', 'You get a second mulligan each game.', 'Mikoto’s list'],
    ['nathan', 'Straight In', 'C', 'The first Creature you draw each game (not in your opening hand) is summoned at once without an Action, if possible.', 'Nathan’s notebook'],
    ['noor', 'Called Turn', 'C', 'At the start of your eighth turn, every target your opponent controls takes 100 damage.', 'Noor’s ruling'],
    ['pippa', 'Split', 'C', 'Once per game: when one of your Creatures survives damage, you may place a copy of it from your hand or deck into its Hero’s Support Zone.', 'Pippa’s photo'],
    ['rafa', 'Mise en Place', 'A', 'Your opening hand has 2 more cards.', 'Rafa’s recipe'],
    ['rana', 'Match Point', 'B', 'Your opponent’s last remaining Hero takes 50% more damage.', 'Rana’s second-place chip'],
    ['sammy', 'Denied', 'C', 'Negate the first Spell your opponent casts each game.', 'Sammy’s invitation'],
    ['sunny', 'Head Start', 'A', 'You go first in every duel, unless the duel says otherwise.', 'Sunny’s stopwatch'],
    ['teobalt', 'On the List', 'C', 'Choose a card of your deck. If it is still in your deck at the start of your second turn, it goes to your hand.', 'Teobalt’s duty roster'],
    ['tobias', 'Light Fingers', 'C', 'At the start of your second turn, take a random card from your opponent’s hand.', 'Enzo’s key'],
    ['tomi', 'Toll', 'B', 'Your opponent gains 2 less Gold in each of their Resource Phases.', 'Tomi’s IOU'],
    ['trixie', 'Chain Reaction', 'B', 'Whenever one of your Creatures is defeated, a random enemy Hero takes 50 damage.', 'Lantern, the butterfly'],
    ['victoria', 'All the Pretty Things', 'B', 'At the end of your turn, draw 2 cards if you played cards of at least four different card types this turn.', 'Victoria’s ribbon'],
    ['viktor', 'Shifting Sands', 'B', 'In each of your Resource Phases, before your draw, look at the top 2 cards of your deck and put each on top or at the bottom.', 'Viktor’s contour study'],
  ].map(([id, name, kind, rule, keepsake]) => ({ id, name, kind, rule, keepsake }));
  const BY = {}; for (const k of SKILLS) BY[k.id] = k;
  const PICK = { teobalt: 'card' };   // Skills mit einer Wahl im Menü

  const st = (s) => (s && s.skills && s.skills.have) ? s.skills : { have: {}, on: null, pick: {} };
  const has = (s, id) => !!st(s).have[id];
  const equipped = (s) => { const x = st(s); return x.on && x.have[x.on] && BY[x.on] ? x.on : null; };
  const init = (s) => { if (!s.skills || !s.skills.have) s.skills = { have: {}, on: null, pick: {} }; if (!s.skills.pick) s.skills.pick = {}; return s.skills; };
  const grant = (s, id) => { if (!s || !BY[id]) return false; const x = init(s); if (x.have[id]) return false; x.have[id] = s.day || 1; if (!x.on || !x.have[x.on]) x.on = id; return true; };
  const equip = (id) => { if (typeof S === 'undefined' || !S || !BY[id] || !has(S, id)) return false; mutate(s => { init(s).on = id; }); return true; };
  // Teobalts Karte: eine Karte des gespielten Decks (S.deck.main); fehlt sie dort inzwischen, gilt der Skill ohne Karte (nichts passiert)
  const deckCards = () => { try { return Object.keys((S && S.deck && S.deck.main) || {}).sort(); } catch (e) { return []; } };
  const duelFx = () => {
    if (typeof S === 'undefined' || !S) return null;
    const id = equipped(S); if (!id) return null;
    const fx = { id };
    if (PICK[id] === 'card') { const c = st(S).pick[id]; if (c && deckCards().indexOf(c) >= 0) fx.card = c; }
    return fx;
  };

  // ── Scouting Report (Magnus): Vorschau vor der Partie ──
  // Die fünf häufigsten Karten im Main Deck des Gegners (bei Gleichstand alphabetisch, dieselbe Rechnung wie academy-skills.js magnusTop);
  // Rowan darf eine wählen (die Hälfte ihrer Kopien wird vor der Anfangshand gemillt) oder nur ansehen. Antwort: Kartenname oder null.
  const topFive = (main) => Object.keys(main).sort((a, b) => (main[b] - main[a]) || (a < b ? -1 : a > b ? 1 : 0)).slice(0, 5);
  const mainOf = async (deckId) => {
    try {
      const r = await fetch('/campaign/decks/academy_' + String(deckId).toLowerCase().replace(/[^a-z0-9_]/g, '') + '.txt', { cache: 'no-store' }); if (!r.ok) return null;
      const main = {}; let sec = '';
      for (const l0 of (await r.text()).split(/\r?\n/)) { const l = l0.trim(); if (!l) continue;
        if (/^==/.test(l)) { sec = /MAIN/.test(l) ? 'm' : ''; continue; }
        const m = /^(\d+)x\s+(.+)$/.exec(l); if (m && sec === 'm') main[m[2]] = (main[m[2]] || 0) + Number(m[1]); }
      return main;
    } catch (e) { return null; }
  };
  const scout = (deckId, foeName) => new Promise(async (res) => {
    const main = await mainOf(deckId); if (!main) { res(null); return; }
    const top = topFive(main); if (!top.length) { res(null); return; }
    const o = $('overlay'); o.hidden = false;
    try { sfx('ui_prompt_open', .35); } catch (e) {}
    o.innerHTML = '<div><h2>Scouting Report</h2><div class="note">Magnus’s playbill, scribbled over. The five cards ' + esc(foeName || 'your opponent') + ' plays most. Pick one and half its copies leave the deck before the duel, or just look.</div><div id="ppkScout"></div><p><button id="ppkLook">Just look</button></p></div>';
    const box = $('ppkScout');
    const done = (v) => { o.hidden = true; o.innerHTML = ''; try { sfx('ui_click', .35); } catch (e) {} res(v); };
    top.forEach((n) => {
      const row = document.createElement('div'); row.className = 'ppc-row'; row.style.cssText = 'display:flex;gap:10px;align-items:center';
      const art = document.createElement('div'); try { if (window.PPCards && window.PPCards.artInto) window.PPCards.artInto(art, n); } catch (e) {} row.append(art);
      const t = document.createElement('span'); t.className = 'nm'; t.style.flex = '1 1 auto';
      const k = main[n], gone = Math.floor(k / 2);
      t.innerHTML = '<b>' + esc(n) + '</b> · ' + k + (k === 1 ? ' copy' : ' copies') + '<br><small>' + (gone ? gone + ' would be milled' : 'only one, nothing to mill') + '</small>';
      row.append(t);
      const b = document.createElement('button'); b.textContent = 'Mill ' + gone; b.style.whiteSpace = 'nowrap'; b.style.flex = '0 0 auto'; b.disabled = !gone;
      b.onclick = () => done(n); row.append(b); box.append(row);
    });
    $('ppkLook').onclick = () => done(null);
  });

  // ── Pockets › Skill ──
  // Kartenwahl (Teobalt, O-290): kein natives <select>, sondern eine aufklappbare Reihe Pixel-Knöpfe im Stil der Pockets-Reiter
  // (.pk-tab aus trinkets-ui.js, Ring statt Schatten, gewählte Karte gold). Zu, sobald eine Karte gewählt ist; „Change“ klappt auf.
  let pickOpen = null;   // id des Skills, dessen Kartenliste offen ist
  // Ring je Knopf als Inline-Stil: „.ppc-row button“ (cards-ui.js) nimmt Knöpfen in Zeilen sonst den Rahmen
  const RING = (on) => ' style="box-shadow:0 0 0 2px var(--' + (on ? 'gold' : 'edge') + ')"';
  const pickHtml = (k, x) => {
    const cards = deckCards(), cur = x.pick[k.id] || null, gone = cur && cards.indexOf(cur) < 0, open = pickOpen === k.id || !cur;
    let h = '<div style="margin:4px 0 2px">Card: ' + (cur ? '<b style="color:var(--gold);font-weight:400">' + esc(cur) + '</b>' + (gone ? ' <span style="color:var(--dim)">(not in your deck now)</span>' : '') : '<span style="color:var(--dim)">none chosen</span>')
      + (cur ? ' <button class="pk-tab"' + RING(false) + ' data-skopen="' + k.id + '">' + (open ? 'Done' : 'Change') + '</button>' : '') + '</div>';
    if (open) {
      h += cards.length
        ? '<div class="pk-tabs" style="margin:4px 0 2px">' + cards.map((n, i) => '<button class="pk-tab' + (cur === n ? ' on' : '') + '"' + RING(cur === n) + ' data-skpick="' + k.id + '" data-ci="' + i + '">' + esc(n) + '</button>').join('')
          + (cur ? '<button class="pk-tab"' + RING(false) + ' data-skpick="' + k.id + '" data-ci="-1">No card</button>' : '') + '</div>'
        : '<div class="note">Your deck is empty.</div>';
    }
    return h;
  };
  const html = () => {
    const x = st(S), own = SKILLS.filter(k => x.have[k.id]), on = equipped(S);
    let h = '<div class="note">One at a time. It only counts in a proper duel.</div>';
    for (const k of own) {
      const sel = k.id === on;
      h += '<div class="ppc-row" style="display:block;padding:6px 8px;margin:6px 0;box-shadow:0 0 0 2px ' + (sel ? 'var(--gold)' : 'var(--edge)') + '">'
        + '<b>' + esc(k.keepsake.charAt(0).toUpperCase() + k.keepsake.slice(1)) + '</b> — ' + esc(k.name)
        + '<br><span>' + esc(k.rule) + '</span>'
        + (PICK[k.id] === 'card' ? pickHtml(k, x) : '<br>')   // die Kartenwahl ist ein Block und bricht die Zeile selbst
        + (sel ? '<span style="color:var(--gold)">Equipped</span>' : '<button data-skon="' + k.id + '">Equip</button>') + '</div>';
    }
    return h;
  };
  const bind = (o, redraw) => {
    o.querySelectorAll('[data-skon]').forEach(b => { b.onclick = () => { if (equip(b.dataset.skon)) { try { sfx('ui_click', .35); } catch (e) {} } redraw(); }; });
    o.querySelectorAll('[data-skopen]').forEach(b => { b.onclick = () => { pickOpen = pickOpen === b.dataset.skopen ? null : b.dataset.skopen; try { sfx('ui_click', .3); } catch (e) {} redraw(); }; });
    o.querySelectorAll('[data-skpick]').forEach(b => { b.onclick = () => {
      const id = b.dataset.skpick, v = deckCards()[Number(b.dataset.ci)] || null;   // Index statt Name im Attribut (Namen mit Anführungszeichen)
      mutate(s => { const p = init(s).pick; if (v) p[id] = v; else delete p[id]; });
      pickOpen = v ? null : id; try { sfx('ui_click', .35); } catch (e) {} redraw(); }; });
  };
  (window.PPPocketsExtra = window.PPPocketsExtra || []).push({ id: 'skill', label: 'Skill', after: 'sleeves',
    show: () => typeof S !== 'undefined' && !!S && Object.keys(st(S).have).length > 0,
    count: () => null, html, bind });

  // Testhilfe im Flags-Fenster: alle Skills geben
  try {
    const base = $('bDebug').onclick;
    $('bDebug').onclick = () => { base(); const p = $('pbody'); if (!p) return; const b = document.createElement('p');
      b.innerHTML = 'Skills: <button id="ppkT1">Test: grant all skills</button> <button id="ppkT2">Test: take all skills</button>'; p.append(b);
      $('ppkT1').onclick = () => mutate(s => { for (const k of SKILLS) grant(s, k.id); });
      $('ppkT2').onclick = () => mutate(s => { delete s.skills; }); };
  } catch (e) {}
  STORY.skills = { grant, has, equipped, equip, duelFx, scout, list: () => SKILLS.map(k => Object.assign({}, k)), open: () => { if (window.PPPockets) window.PPPockets.open('skill'); } };
})();
