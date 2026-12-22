// Getränke mit Wirkung (Café Cantrip, The Mulligan; Gegenstände in sprites-items.js, kind 'drink').
// Regeln des Autors: Es wirkt immer nur EIN Getränk, und nur das ERSTE des Tages (spätere schmecken, tun aber nichts); Schlaf
// beendet die Wirkung. Getrunken wird im Pockets-Fenster (Reiter Bag, Knopf „Drink“).
// Spielstand: S.drink = { id, day, at, wild (über Wild Card gewählt), spent (verbraucht) }, S.drinkDay = Tag des ersten Getränks.
// Wirkungen:
//   coffee            eine Stunde länger wach: das Tagesende rückt von 23:30 auf 00:30 (dayEndDue, pp_late_sleep)
//   iced_tea          kühl an heißen Nachmittagen: an klaren Tagen 12–17 Uhr draußen kostet Gehen keine Extra-Zeit (Flag für
//                     Szenen: DRINK(s, 'iced_tea')); bis jetzt nur Text und Abfrage, die Hitze selbst kommt mit späteren Szenen
//   the_mulligan      im nächsten Duell bis zu zwei zusätzliche Mulligans (Server: campaign.drinkFx.mulligans)
//   top_deck          im nächsten Duell vor dem ersten eigenen Zug die oberste Karte des Decks sehen (drinkFx.peek)
//   lucky_seven       der nächste Booster: jede Karte eine Seltenheit höher, höchstens Storm (Storm nur mit Motiv-Maske)
//   double_or_nothing für den Tag „Make that double!“ bei Wetten (05-helpers.js, WAGER_TALK; DOUBLE_TAKES je Figur)
//   last_call         eine Nacht eine Stunde über die Sperrstunde hinaus, ohne dass es jemand merkt (wie coffee, dazu
//                     PPDrinks.unnoticed(s) für Szenen, die Rowan nachts erwischen würden)
//   wild_card         wirkt wie eines der anderen Hausgetränke, zufällig; Rowan erfährt nicht, welches
//   poker_face        für den Tag: einmal in Truth or Dare „Pass“ sagen, ohne dass es jemandem auffällt
//   first_round       Rowan beginnt seine nächsten ZWEI Duelle (drinkFx.first; Server academyFirstPlayer, geht auch vor foe.first der
//                     Ziel-Duelle, z. B. Dunstans Durchhalten in der Rallye). Spielgestalter: „Guaranteed to go first/second for 2 duels“.
//   chaser            Rowan ist in seinen nächsten ZWEI Duellen Zweiter (drinkFx.second). Beide zählen S.drink.left herunter.
// API: window.PPDrinks = { drink(name), active(), is(id), spend(), duelFx(), unnoticed(s), luckySeven(pack, hasMask), note(), isDrink(name) }.
// Läuft nach _tail.html, cards-ui.js und trinkets-ui.js (nutzt S, W, STORY, mutate, sfx, esc, dayEndDue).
(function () {
  'use strict';
  if (window.PPDrinks || typeof STORY === 'undefined') return;
  const ITEMS = () => (window.PPSPR && window.PPSPR.items) || {};
  const idByName = (name) => { const it = ITEMS(); return Object.keys(it).find(k => it[k].name === name && it[k].kind === 'drink') || null; };
  const HOUSE = ['the_mulligan', 'lucky_seven', 'double_or_nothing', 'top_deck', 'last_call', 'poker_face', 'first_round', 'chaser'];
  const TWO = { first_round: 'first', chaser: 'second' };   // Anzug für zwei Duelle
  const LATE = { coffee: 60, last_call: 60 };   // Minuten über 23:30 hinaus
  const active = (s) => { s = s || S; return s && s.drink && !s.drink.spent ? s.drink : null; };
  const is = (id, s) => { const d = active(s); return !!(d && d.id === id); };

  // Was beim Trinken zu lesen ist (amerikanische Schreibweise)
  const SAY = {
    coffee: 'Strong and bitter. The tiredness steps back a pace and waits.',
    iced_tea: 'Cold enough to make your teeth ache. The afternoon feels a size smaller.',
    the_mulligan: 'It tastes of ginger and second chances. Your hands feel like they could shuffle anything into shape.',
    lucky_seven: 'Sweet, fizzy, and faintly of cherries. Somewhere a slot machine you cannot see pays out.',
    double_or_nothing: 'Two layers that refuse to mix. You feel like raising the stakes on something.',
    top_deck: 'Clear, cold, and minty. For a second the world feels one card more readable.',
    last_call: 'It tastes like the hour after midnight. Nobody is going to count heads tonight. Not yours, anyway.',
    wild_card: 'No label, and no color you could put a name to. It tastes of something. You could not say what.',
    poker_face: 'Smooth and completely forgettable. Your face feels very, very calm.',
    first_round: 'Bright and sharp, like an alarm clock you were glad to hear. You feel like sitting down at the table before anyone else does.',
    chaser: 'Sweet, dark, and patient. You feel like letting the other side show their hand first.',
  };
  const LATER = 'You drink it. It is good, but whatever these drinks do, they only do it once a day. Nothing happens.';

  function drink(name) {
    if (!S) return false;
    const id = idByName(name); if (!id || !((S.items || {})[name] > 0)) return false;
    const first = S.drinkDay !== S.day && !active();
    mutate(s => {
      s.items[name]--; if (!s.items[name]) delete s.items[name];
      if (first) {
        const eff = id === 'wild_card' ? HOUSE[Math.floor(Math.random() * HOUSE.length)] : id;
        s.drink = { id: eff, day: s.day, at: s.minutes, wild: id === 'wild_card' || undefined };
        s.drinkDay = s.day;
      }
    });
    try { sfx(first ? 'reveal' : 'ui_click', first ? .35 : .3); } catch (e) {}
    return { first, text: first ? SAY[id] : LATER };
  }
  const spend = () => { if (active()) mutate(s => { s.drink.spent = true; }); };

  // ── Schlaf beendet die Wirkung: erster Schritt der Szene „sleep“ ──
  try {
    const sl = STORY.scenes && STORY.scenes.sleep;
    if (sl && Array.isArray(sl.steps) && !sl.__drinks) { sl.steps.unshift({ run: (s) => { delete s.drink; } }); sl.__drinks = true; }
  } catch (e) {}

  // ── Länger wach (coffee, last_call) ──
  const extra = (s) => { const d = active(s); return d ? (LATE[d.id] || 0) : 0; };
  // Seit Runde 7 (Essen) sammelt _tail.html alle Quellen in window.ppLateSources (dayEndDue und pp_late_sleep); der alte Weg bleibt als Rückfall.
  if (Array.isArray(window.ppLateSources)) window.ppLateSources.push((s) => extra(s));
  else try {
    const base = dayEndDue;
    // eslint-disable-next-line no-global-assign
    dayEndDue = function () { if (extra(S) && S.minutes >= 1380) return false; return base(); };   // ab 23:00 übernimmt pp_late_sleep nach Mitternacht
    const late = (W.events || []).find(e => e && e.id === 'pp_late_sleep');
    if (late && typeof late.when === 'function') { const w = late.when; late.when = (s) => w(s) && !(extra(s) && s.minutes < extra(s) - 30); }
  } catch (e) {}
  const unnoticed = (s) => is('last_call', s);

  // ── Poker Face: Rowans „Pass“ in Truth or Dare, einmal, ohne dass es auffällt ──
  // Jede Antwort Rowans, die mit "Pass beginnt: Ist Poker Face bereit, ersetzt eine Erzählzeile die Reaktionen der Runde; Flags
  // und Wissen der Antwort bleiben erhalten (nur say/text-Schritte und Zuneigung werden übersprungen).
  function pokerFace() {
    const seen = new Set();
    const walk = (o) => {
      if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
      if (Array.isArray(o.choice)) for (const opt of o.choice) {
        if (opt && typeof opt.text === 'string' && /^"Pass\b/.test(opt.text) && Array.isArray(opt.steps) && !opt.__pf) {
          opt.__pf = true;
          const quiet = (st) => !!st && (typeof st.say === 'string' || (typeof st.text === 'string' && !st.choice) || (st._h && /^aff/i.test(String(st._h[0]))));
          const old = opt.steps.map(st => quiet(st) ? Object.assign({}, st, { when: st.when ? (s) => !s.vars._pf && (typeof st.when === 'function' ? st.when(s) : cmpCond(s, st.when)) : (s) => !s.vars._pf }) : st);
          opt.steps = [{ run: (s) => { s.vars._pf = is('poker_face', s) ? 1 : 0; if (s.vars._pf) s.drink.spent = true; } },
            { say: 'rowan', text: opt.text, when: (s) => !!s.vars._pf },
            { text: 'You say it so evenly, with such a perfectly bored face, that the bottle is already spinning again before anyone thinks to object.', when: (s) => !!s.vars._pf }]
            .concat(old, [{ run: (s) => { delete s.vars._pf; } }]);
        }
      }
      for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === 'object') walk(v); }
    };
    for (const [id, sc] of Object.entries(STORY.scenes || {})) if (/^tod_/.test(id)) walk(sc);
  }
  try { pokerFace(); } catch (e) { console.warn('poker face', e); }

  // ── Duelle: Wirkung für das nächste Duell (game-bridge.js schickt sie mit, danach verbraucht) ──
  function duelFx() {
    const d = active(); if (!d) return null;
    if (d.id === 'the_mulligan') { spend(); return { mulligans: 2 }; }
    if (d.id === 'top_deck') { spend(); return { peek: true }; }
    if (TWO[d.id]) { const left = (d.left == null ? 2 : d.left) - 1; mutate(s => { if (left <= 0) s.drink.spent = true; else s.drink.left = left; }); return { [TWO[d.id]]: true }; }
    return null;
  }
  // ── Lucky Seven: nächster Booster ──
  function luckySeven(pack, hasMask) {
    if (!is('lucky_seven') || !Array.isArray(pack)) return pack;
    const R = window.PpRarities || null, ORDER = (R && R.ORDER) || ['common', 'uncommon', 'rare', 'prismatic', 'super', 'storm', 'spectral', 'stained', 'umbra'];
    const cap = ORDER.indexOf('storm');
    const out = pack.map(c => { const i = ORDER.indexOf(c.rarity); if (i < 0 || i >= cap) return c; let r = ORDER[i + 1];
      if (r === 'storm' && hasMask && !hasMask(c.name)) r = c.rarity; return Object.assign({}, c, { rarity: r }); });
    spend(); return out;
  }

  // ── Anzeige im Pockets-Fenster (Reiter Bag, trinkets-ui.js): Knopf „Drink“ je Getränk und die laufende Wirkung ──
  const NAME = (id) => { const it = ITEMS()[id]; return it ? it.name : id; };
  const note = () => { const d = active(); return d ? ('Active drink: ' + (d.wild ? 'a Wild Card (who knows what it does)' : NAME(d.id) + (TWO[d.id] ? ' (' + (d.left == null ? 2 : d.left) + ' duel' + ((d.left == null ? 2 : d.left) === 1 ? '' : 's') + ' left)' : '')) + '. It wears off when you sleep.') : (S && S.drinkDay === S.day ? 'You have had your drink for today. Anything else is just thirst.' : 'No drink in effect. The first one of the day is the one that counts.'); };
  const isDrink = (name) => !!idByName(name);

  window.PPDrinks = { drink, active: () => active(), is: (id) => is(id), spend, duelFx, unnoticed, luckySeven, note, isDrink, HOUSE };
})();
