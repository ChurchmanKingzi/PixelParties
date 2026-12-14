// Essen aus der Tasche (Runde 7, Spielgestalter 6.12.2026): Card Bread und die Snacks aus Bram de Wits Bäckerei (Gegenstände in
// sprites-items.js mit snack: true; die Bacon Roll ist das Geschenk g2_bacon_roll und hat ihren Knopf im Reiter Gifts).
// Regeln wie bei den Getränken (drinks.js), ohne Überschneidung mit ihnen: Es wirkt nur der ERSTE Snack des Tages, Schlaf beendet die
// Wirkung. Card Bread ist kein Snack-Buff: Beim Essen kommt eine Karte heraus (Tabelle BREAD, STORY.reward), mit einer Early Bird
// Pretzel im Bauch zwei.
// Spielstand: S.snack = { id, day, at, spent }, S.snackDay = Tag des ersten Snacks; S.ice (Xavis Eis, 96-food.js) endet ebenfalls im Schlaf.
// Wirkungen und Szenenteil: 96-food.js (STORY.food). Hier außerdem die Laufzeit-Haken von _tail.html:
//   window.ppLateSources  (Tagesende später: Eis mit Vanille/Honig/Feige/Sahne)
//   window.ppWalkMinutes  (Minze-Eis: Randübergänge eine Minute kürzer, die ersten acht am Tag)
//   window.ppAffBonus     (Eis: die erste Person einer Gruppe, die Rowan heute wohlgesinnt wird, +1)
// API: window.PPSnacks = { eat(name) → { first, text }, isSnack(name), note() }.
// Läuft nach _tail.html, cards-ui.js, trinkets-ui.js und drinks.js (nutzt S, STORY, mutate, sfx, io).
(function () {
  'use strict';
  if (window.PPSnacks || typeof STORY === 'undefined') return;
  const FD = () => STORY.food || null;
  const LATER = 'Delicious. But whatever the bakery puts in these, it only works once a day. Nothing else happens.';

  function eat(name) {
    const F = FD(); if (!S || !F || !((S.items || {})[name] > 0) || !F.isSnack(name)) return null;
    // Card Bread: die Karte steckt im Brot (Wachspapier); kein Tages-Snack
    if (name === 'Card Bread') {
      let got = [];
      mutate(s => {
        s.items[name]--; if (!s.items[name]) delete s.items[name];
        got = F.breadCards(s) || [];
        for (const [c, n, rar] of got) {
          s.collection[c] = (s.collection[c] || 0) + n;
          s.owned = s.owned || {}; const o = (s.owned[c] = s.owned[c] || {}); o[rar] = (o[rar] || 0) + n;
          s.cardFrom = s.cardFrom || {}; const a = (s.cardFrom.bram = s.cardFrom.bram || []), k = c + '|' + rar; if (a.indexOf(k) < 0) a.push(k);
        }
        s.vars.fd_bread_eaten = (s.vars.fd_bread_eaten || 0) + 1;
      });
      try { if (got.length && io && io.revealCards) io.revealCards(got); } catch (e) {}
      try { sfx('reveal', .35); } catch (e) {}
      const two = got.length > 1;
      return { first: true, text: 'Warm, a little sour, and halfway through your teeth meet wax paper. ' + (two ? 'Two cards, folded together, still smelling of the oven: ' : 'Inside, folded neat, still smelling of the oven: ') + got.map(g => g[0]).join(' and ') + '.' };
    }
    const id = F.SNACK[name];
    const first = S.snackDay !== S.day && !(S.snack && !S.snack.spent);
    mutate(s => {
      s.items[name]--; if (!s.items[name]) delete s.items[name];
      if (first) { s.snack = { id, day: s.day, at: s.minutes }; s.snackDay = s.day; }
    });
    try { sfx(first ? 'reveal' : 'ui_click', first ? .35 : .3); } catch (e) {}
    return { first, text: first ? F.SNACK_SAY[id] : LATER };
  }
  const isSnack = (name) => { const F = FD(); return !!(F && F.isSnack && F.isSnack(name)); };
  const note = () => { const F = FD(); return F && F.note && S ? F.note(S) : ''; };

  // ── Schlaf beendet Snack und Eis: erster Schritt der Szene „sleep“ (45-days.js) ──
  try {
    const sl = STORY.scenes && STORY.scenes.sleep;
    if (sl && Array.isArray(sl.steps) && !sl.__snacks) { sl.steps.unshift({ run: (s) => { delete s.snack; delete s.ice; } }); sl.__snacks = true; }
  } catch (e) {}

  // ── Haken in _tail.html ──
  if (Array.isArray(window.ppLateSources)) window.ppLateSources.push((s) => { const F = FD(); return F && F.late ? F.late(s) : 0; });
  const prevWalk = window.ppWalkMinutes;
  window.ppWalkMinutes = (s, m0) => {
    let m = typeof prevWalk === 'function' ? prevWalk(s, m0) : m0;
    const F = FD(); if (F && F.walk) { const r = F.walk(s, m); if (r !== m) { s.vars = s.vars || {}; s.vars.fd_mint_saved = (s.vars.fd_mint_saved || 0) + (m - r); } m = r; }
    return m;
  };
  const prevAff = window.ppAffBonus;
  window.ppAffBonus = (s, id) => {
    const a = typeof prevAff === 'function' ? prevAff(s, id) : null;
    const F = FD(), b = F && F.affBonus ? F.affBonus(s, id) : null;
    if (a && b) return { n: (a.n || 0) + (b.n || 0), why: [a.why, b.why].filter(Boolean).join(' · ') };
    return b || a || null;
  };

  window.PPSnacks = { eat, isSnack, note };
})();
