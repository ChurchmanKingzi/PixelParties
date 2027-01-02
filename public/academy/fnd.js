// Friday Night Draft in der Sleeve & Binder (Karte town_north__2, hintere Tische). Jeden Freitag ab Tag 26 (Bibel AGENDA.26, EVENTS
// friday_draft_*), außer an den Sonderabenden (54 Night of Masks, 103 Winter Gala, 124 Island Open, 166 Cup-Eröffnung).
// Ablauf: Anmeldung an der Theke (150 SC Eintritt; Vorwarnung durch Dex' Plakat ab Tag 12, 55b-friday-draft.js) → Draft am Achtertisch (3 Booster à 16 aus Dex' Wochen-Cube, nimm eine, gib weiter;
// Richtung wechselt je Booster) → Deckbau (Vorschlag + Deck-Builder des Spiels nur mit dem Draft-Pool, Fähigkeiten frei) → drei
// Swiss-Runden im Pod (echtes Duell oder „schnell ausgespielt“) → Preise. Alles Gedraftete bleibt Rowan („keep what you pick“).
// Mitspieler: Figuren mit Stufe (strong/mid/weak, aus cast.CAST.<id>.duel.skill und Draft-Eigenheiten); sie draften mit Pick-Profilen
// und spielen Rowan mit einem gemessenen Deck ihrer Stufe aus dem Pool (fnd-data.js; Decks academy/data/decks/draft/fnd_*.txt, Sprüche
// der Figur über voice). Am ersten Abend (Tag 26) sitzen laut Bibel Nathan, Inya, Tomi, Kenji und drei Stadtleute am Tisch.
// Entscheidungen, die die Bibel offenlässt (Entwurf des Spielgestalters steht aus): 3 Booster wie in der Bibel (48 Picks), Eintritt in
// SC (Spielgestalter: 150, weil alle 48 Picks bleiben), alle Picks gehen in die Sammlung, Hausregel „Hero box“ (unter 3 Starthelden füllt
// Dex mit zufälligen, als Startheld erlaubten Heroes auf, ohne Tri Fecta; sie sind nur geliehen), ein Pod.
// Feste Szenen (55b-friday-draft.js): fd_sign vor der ersten Anmeldung an Tag 26, fd_rail/fd_rail_any (zusehen statt spielen), fd_walk
// (Heimweg mit Nathan nach dem ersten Abend). An Tag 26 verliert Nathan gegen Inya und Hob und gewinnt höchstens eine Runde (Bibel).
// Spielstand: S.fnd = { cur (laufender Abend), history: [{ day, record, prize }], seen: { deckId: Tag }, last: { Figur: deckId }, titles }.
// API: window.PPFnd = { open, state, isFnd }.
(function () {
  'use strict';
  if (window.PPFnd || typeof STORY === 'undefined') return;
  // Cosmic-Depths-Karten (Kampagnen-Bann, window.PPBanned aus cards-ui.js) fallen aus Cubes und Heldenkiste heraus.
  const BAN = (n) => (typeof window.PPBanned === 'function' ? window.PPBanned(n) : /Cosmic Depths|^Argos, the Eye|^Cosmic Ma(lfunction|nipulation)$/.test(n));
  let FDC = null;
  const FD = () => {
    const d = window.PPFndData; if (!d) return { cubes: {}, info: {}, box: [], abilities: [], pool: [] };
    if (!FDC || FDC.src !== d) { const cubes = {}; for (const k of Object.keys(d.cubes || {})) cubes[k] = d.cubes[k].filter(n => !BAN(n));
      FDC = { src: d, val: Object.assign({}, d, { cubes, box: (d.box || []).filter(n => !BAN(n)) }) }; }
    return FDC.val;
  };
  const R = () => window.PpRarities;
  const C = () => window.PPCards || {};
  const ENTRY = 150;
  const SKIP = { 54: 1, 103: 1, 124: 1, 166: 1 };
  const isFnd = (day) => day >= 26 && ((day - 1) % 7 + 7) % 7 === 4 && !SKIP[day];
  // Uhrzeiten (Minuten): vor der Ausgangssperre wie AGENDA.26, ab Tag 67 wie der Benefiz-Draft (AGENDA.159)
  const plan = (day) => day >= 67 ? { open: 1050, sign: 1080, draft: 1095, rounds: 1140, end: 1230 } : { open: 1080, sign: 1110, draft: 1140, rounds: 1205, end: 1275 };
  const cubeOf = (day) => day < 34 ? 'autumn' : day < 132 ? 'newset' : 'spring';
  const CUBE_NAME = { autumn: "Dex's Autumn Cube", newset: "Dex's Tidebreak Cube", spring: "Dex's Ashfall Crown Cube" };
  const SPOT = [6, 9], MAP = 'town_north__2';
  const PACK = 16, BOOSTERS = 3, SEATS = 8, PICKS_ALL = PACK * BOOSTERS;

  // ── Wer am Tisch sitzt, und wie stark ──
  const TIER = { kenji: 'strong', inya: 'strong', dex: 'strong', gus: 'strong', enzo: 'strong', constance: 'strong', priya: 'strong', fiona: 'strong',
    magnus: 'mid', rana: 'mid', gideon: 'mid', eberhart: 'mid', laszlo: 'mid', ravi: 'mid', hamish: 'mid', ola: 'mid', imogen: 'mid', wynn: 'mid',
    tomi: 'weak', livvie: 'weak', nathan: 'weak', hob: 'weak', tomasz: 'weak', tinka: 'weak', baylee: 'weak', victoria: 'weak' };
  // Stadtleute, die freitagabends frei sind (Hamish, Tinka, Gus, Enzo, László, Wynn und Ravi arbeiten dann laut Tagesplan, 94-town-0.js); László nur am ersten Abend (55b-friday-draft.js)
  const REGULARS = ['inya', 'kenji', 'tomi', 'nathan'];
  const TOWN = ['hob', 'tomasz', 'ola', 'imogen', 'constance'];
  const STUDENTS = ['rana', 'magnus', 'livvie', 'priya', 'gideon', 'eberhart', 'fiona', 'baylee', 'victoria'];
  const FIRST_NIGHT = ['nathan', 'inya', 'tomi', 'kenji', 'hob', 'ola', 'laszlo'];
  // Stadtleute stehen nicht in W.cast: Namen aus der Bibel (fnd-data.js people), und solange Rowan sie nicht kennt, eine Beschreibung
  const UNMET = { hob: 'An old fisherman with a glass eye', ola: 'A busker in patched overalls', laszlo: 'A man in a waistcoat and rings', gus: 'The man from the arcade',
    enzo: 'A man in sunglasses with gold teeth', tomasz: 'A huge man in a rubber apron', tinka: 'A woman with spiky bleached hair', imogen: 'A gray-haired woman with binoculars',
    hamish: 'A red-haired bartender', constance: 'A woman in a green headscarf', ravi: 'A barista in a Café Cantrip apron', wynn: 'A kid with taped glasses' };
  const exists = (id) => !!((W.cast && W.cast[id]) || (FD().people || {})[id]);

  // ── Zufall: alles aus Tag + Schlüssel, damit Neuladen denselben Abend ergibt ──
  const rng = (key) => { const r = R(); return r ? r.mulberry32(r.hash32(String(key))) : Math.random; };
  const gauss = (r) => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ── Karteninfo (fnd-data.js): [Typ, Bewertung, Schule, Zweitschule, Stufe, zieht, HP, Kosten, Maske, (Startfähigkeiten)] ──
  const inf = (n) => FD().info[n] || ['?', 0, 0, 0, 0, 0, 0, 0, 0];
  const isHero = (n) => inf(n)[0] === 'H';
  const firstName = (h) => String(h).split(',')[0].trim();
  const need = (n) => { const i = inf(n); return i[2] && i[4] > 0 ? { school: i[2], alt: i[3] || null, level: i[4] } : null; };
  const heroLv = (h) => { const o = {}; for (const a of (inf(h)[9] || [])) o[a] = (o[a] || 0) + 1; return o; };
  const rarOf = (day, n) => { const r = R(); if (!r || !r.rollDraftRarity) return 'common'; const v = r.rollDraftRarity(n, rng(day + ':rar:' + n), (x) => !!inf(x)[8]); return v === 'umbra' ? 'stained' : v; };   // keine Umbra in Kampagnen-Packs (Spielgestalter 6.12.2026)
  const rank = (r) => { const x = R(); return x && x.rank ? x.rank(r || 'common') : 0; };

  // ── Packs: 3 Runden × 8 Packs à 16; je Pack zwei Helden (wie cubeBuildPacks im Hauptspiel: Helden gleichmäßig) ──
  function packsOf(cur, round) {
    const r = rng(cur.day + ':packs'), cube = shuffle(FD().cubes[cur.cube] || [], r);
    const heroes = cube.filter(isHero), rest = cube.filter(n => !isHero(n));
    const all = [];
    for (let p = 0; p < SEATS * BOOSTERS; p++) all.push(shuffle(heroes.slice(p * 2, p * 2 + 2).concat(rest.slice(p * (PACK - 2), (p + 1) * (PACK - 2))), r));
    return all.slice(round * SEATS, (round + 1) * SEATS);
  }

  // ── Pick-Profile der Mitspieler (nachgebaut aus der Draft-Simulation; die Bots des Hauptspiels picken zufällig) ──
  const POL = { strong: { noise: 4, lane: 1, shiny: 0, big: 0, heroNeed: 1, body: 8, drawPen: 6 },
    mid: { noise: 10, lane: 0.45, shiny: 2, big: 0, heroNeed: 0.8, body: 4, drawPen: 3 },
    weak: { noise: 18, lane: 0, shiny: 14, big: 4, heroNeed: 0.6, body: 0, drawPen: 0 },
    // Tomi (Spielgestalter 9.12.2026): spielt sonst nie, beim Draft schon — aber er draftet für den Wiederverkauf: schnappt Rares,
    // statt ein starkes Deck zu bauen (kaum Linie, kaum Heroes nötig)
    resale: { noise: 12, lane: 0, shiny: 30, big: 2, heroNeed: 0.4, body: 0, drawPen: 0 } };
  const POLID = { tomi: 'resale' };
  function lanes(pool) {
    const w = {};
    for (const n of pool) {
      if (isHero(n)) { for (const a of (inf(n)[9] || [])) w[a] = (w[a] || 0) + 6; continue; }
      const nd = need(n); if (nd) w[nd.school] = (w[nd.school] || 0) + inf(n)[1];
    }
    return Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
  }
  function pickValue(n, pool, pol, rar, r, picks) {   // picks: Picks des ganzen Drafts (Standard 48; der Rallye-Draft hat weniger)
    const i = inf(n), pickNo = pool.length, PICKS = picks || PICKS_ALL;
    let v = i[1];
    const heroes = pool.filter(isHero).length, ln = pickNo >= 8 ? lanes(pool) : [];
    if (isHero(n)) {
      v += pol.lane * Object.keys(heroLv(n)).filter(a => ln.includes(a)).length * 10;
      if (heroes < 3) v += pol.heroNeed * (8 + 40 * pickNo / PICKS); else if (heroes >= 4) v -= 25 * pol.heroNeed;
      if (pool.some(x => isHero(x) && firstName(x) === firstName(n))) v -= 30 * pol.heroNeed;
      if (heroes < 3 && pickNo >= PICKS - 15) v += 60;
    } else {
      const nd = need(n);
      if (nd && ln.length) { const on = ln.includes(nd.school) || (nd.alt && ln.includes(nd.alt)), k = Math.min(1, (pickNo - 6) / 18); v += pol.lane * (on ? 12 * k : -10 * k); if (!on && nd.level >= 2) v -= pol.lane * 6; }
      if (i[0] === 'P' && pool.filter(x => inf(x)[0] === 'P').length < 4) v -= 6 * pol.lane;
      if (i[0] === 'C') v += pol.body + (pol.big ? pol.big * i[4] + i[6] / 60 * (pol.big / 4) : 0);
      if (i[5]) v -= pol.drawPen;
    }
    v += pol.shiny * rank(rar(n));
    return v + pol.noise * gauss(r);
  }

  // ── Deckbau (Vorschlag für Rowan, Profil „strong“ der Simulation) ──
  const ABIL = () => FD().abilities || [];
  function teamLevels(team) { const lv = {}; for (const h of team) for (const [a, k] of Object.entries(heroLv(h))) lv[a] = Math.max(lv[a] || 0, k); return lv; }
  function castFactor(n, lv, planned) {
    const nd = need(n); if (!nd) return 1;
    const of = (s) => (lv[s] || 0) + Math.min(2, Math.floor((planned[s] || 0) / 3));
    const gap = nd.level - Math.max(of(nd.school), nd.alt ? of(nd.alt) : 0);
    return gap <= 0 ? 1 : gap === 1 ? 0.55 : gap === 2 ? 0.2 : 0.02;
  }
  function planAbilities(cards, lv, k) {
    const w = {};
    for (const c of cards) { const nd = need(c); if (nd) w[nd.school] = (w[nd.school] || 0) + Math.max(0.6, nd.level - (lv[nd.school] || 0) + 0.6); }
    const tot = Object.values(w).reduce((a, b) => a + b, 0) || 1, out = {}, ent = Object.entries(w).sort((a, b) => b[1] - a[1]);
    let left = k;
    for (const [s, x] of ent) { const m = Math.min(left, Math.max(2, Math.round(k * x / tot))); if (m > 0) out[s] = m; left -= m; }
    if (left > 0 && ent.length) out[ent[0][0]] += left;
    if (!ent.length) out.Toughness = k;
    for (const a of Object.keys(out)) if (ABIL().indexOf(a) < 0) { const v = out[a]; delete out[a]; out.Toughness = (out.Toughness || 0) + v; }
    return out;
  }
  const buildVal = (n) => { const i = inf(n); let v = i[1]; if (i[0] === 'C') v += 10; if (i[0] === 'R') v -= 1.2 * i[7]; if (i[5]) v -= 10; return v; };
  function takeCapped(ranked, k) {
    const out = []; let art = 0, draw = 0;
    for (const x of ranked) { if (out.length >= k) break; const i = inf(x.n); if (i[0] === 'R' && art >= 6) continue; if (i[5] && draw >= 3) continue; out.push(x); if (i[0] === 'R') art++; if (i[5]) draw++; }
    return out;
  }
  // Chaos-Diamond und Pinta verlangen ein ganz eigenes Potion Deck (public/potion-deck-clauses.js): kein Vorschlag baut auf sie, und für Dex' Kiste zählen sie nicht als brauchbarer Hero
  const teamHero = (n) => isHero(n) && !(window.PotionDeckClauses && window.PotionDeckClauses.clauseOfHero && window.PotionDeckClauses.clauseOfHero(n));
  function heroChoices(cur) { const seen = new Set(); return cur.pool.concat(cur.box || []).filter(n => teamHero(n) && !seen.has(n) && seen.add(n)); }
  function suggest(cur) {
    const heroes = heroChoices(cur), cards = cur.pool.filter(n => !isHero(n)), mainC = cards.filter(n => inf(n)[0] !== 'P'), pots = cards.filter(n => inf(n)[0] === 'P');
    let best = null;
    for (let a = 0; a < heroes.length; a++) for (let b = a + 1; b < heroes.length; b++) for (let c = b + 1; c < heroes.length; c++) {
      const t = [heroes[a], heroes[b], heroes[c]];
      if (new Set(t.map(firstName)).size < 3) continue;
      const lv = teamLevels(t), pl = planAbilities(mainC, lv, 14);
      const sc = takeCapped(mainC.map(n => ({ n, v: buildVal(n) * castFactor(n, lv, pl) })).sort((x, y) => y.v - x.v), 46).reduce((s, x) => s + x.v, 0) + 2.5 * t.reduce((s, h) => s + inf(h)[1], 0);
      if (!best || sc > best.s) best = { s: sc, t };
    }
    const team = best ? best.t : heroes.slice(0, 3);
    const lv = teamLevels(team), pl = planAbilities(mainC, lv, 14);
    let main = takeCapped(mainC.map(n => ({ n, v: buildVal(n) * castFactor(n, lv, pl) })).filter(x => castFactor(x.n, lv, pl) >= 0.5).sort((x, y) => y.v - x.v), 46).map(x => x.n);
    if (main.length < 46) main = main.concat(mainC.filter(n => main.indexOf(n) < 0).sort((x, y) => buildVal(y) * castFactor(y, lv, pl) - buildVal(x) * castFactor(x, lv, pl)).slice(0, 46 - main.length));
    const ab = planAbilities(main, lv, 60 - main.length);
    const deck = { id: 'fnd' + cur.day, name: 'Friday Draft, Day ' + cur.day, heroes: team, main: {}, potions: {}, rar: { main: {}, potions: {}, heroes: team.map(h => ({ hero: cur.rar[h] || 'common' })) } };
    for (const n of main) { deck.main[n] = (deck.main[n] || 0) + 1; addRar(deck.rar.main, n, cur.rar[n]); }
    for (const [a, k] of Object.entries(ab)) deck.main[a] = (deck.main[a] || 0) + k;
    if (pots.length >= 5) for (const n of pots.slice(0, 15)) { deck.potions[n] = (deck.potions[n] || 0) + 1; addRar(deck.rar.potions, n, cur.rar[n]); }
    return deck;
  }
  const addRar = (m, n, r) => { m[n] = m[n] || {}; m[n][r || 'common'] = (m[n][r || 'common'] || 0) + 1; };
  // Was der Deck-Builder anbieten darf: der Pool (mit Draft-Rarity), Dex' Heldenkiste, Fähigkeiten frei
  function ownedFor(cur) {
    const o = {};
    for (const n of cur.pool) addRar(o, n, cur.rar[n]);
    for (const h of cur.box || []) addRar(o, h, 'common');
    for (const a of ABIL()) o[a] = { common: 30 };
    return o;
  }
  function problems(cur, d) {
    const out = [], sum = (x) => Object.values(x || {}).reduce((a, k) => a + k, 0);
    const avail = {}; for (const n of cur.pool.concat(cur.box || [])) avail[n] = (avail[n] || 0) + 1;
    const heroes = d.heroes || [];
    if (heroes.length !== 3) out.push('Needs exactly 3 Heroes (' + heroes.length + '/3).');
    else if (new Set(heroes.map(firstName)).size < 3) out.push('Your 3 Heroes need different names.');
    for (const h of heroes) if (!avail[h]) out.push(h + ' was not in your draft.');
    if (sum(d.main) !== 60) out.push('Main deck needs exactly 60 cards (' + sum(d.main) + '/60).');
    const pot = sum(d.potions); if (pot !== 0 && (pot < 5 || pot > 15)) out.push('Potion Deck must have 0 or 5–15 cards (' + pot + ').');
    for (const [n, k] of Object.entries(d.main || {})) {
      if (ABIL().indexOf(n) >= 0) continue;
      if (inf(n)[0] === 'P') out.push(n + ' belongs in the Potion Deck.');
      if (k > (avail[n] || 0)) out.push(n + ': you drafted ' + (avail[n] || 0) + '.');
    }
    for (const [n, k] of Object.entries(d.potions || {})) if (k > (avail[n] || 0)) out.push(n + ': you drafted ' + (avail[n] || 0) + '.');
    return out.length ? out : (window.PPCards && window.PPCards.rules && window.PPCards.rules(d, { drafted: true })) || [];   // dieselben Regeln prüft der Server
  }

  // ── Spielstand ──
  const st = () => { if (!S.fnd) S.fnd = { cur: null, history: [], seen: {}, last: {}, titles: 0 }; return S.fnd; };
  const label = (id) => {
    if (id === 'rowan') return 'You';
    const known = typeof met === 'function' && met(id), p = (FD().people || {})[id];
    if (W.cast && W.cast[id]) return known ? tagName(id) : aliasName(id);
    return known || !UNMET[id] ? (p ? p[0] : id) : UNMET[id];
  };
  const PN = () => (S.vars && S.vars.pn) || 'Dexter';

  function seat(day) {
    const r = rng(day + ':seats');
    let ids;
    if (day === 26) ids = FIRST_NIGHT.filter(exists);
    else {
      ids = REGULARS.filter(exists);
      ids = ids.concat(shuffle(TOWN.filter(exists), r).slice(0, 2 + Math.floor(r() * 2)));
      const fond = (id) => (S.affLog || []).filter(a => a && a.id === id).reduce((t, a) => t + (Number(a.n) || 0), 0) + (typeof met === 'function' && met(id) ? 5 : 0);
      ids = ids.concat(shuffle(STUDENTS.filter(exists), r).sort((a, b) => fond(b) - fond(a)).slice(0, 2));
      ids = ids.slice(0, 7);
    }
    while (ids.length < 7) { const pad = ['dex'].concat(TOWN).filter(x => exists(x) && ids.indexOf(x) < 0)[0]; if (!pad) break; ids.push(pad); }
    return shuffle(['rowan'].concat(ids), r);   // Dex' Würfelbeutel: Ringordnung am Tisch
  }
  // Gegnerdeck je Figur: ein gemessenes Deck ihrer Stufe aus dem Cube der Woche, nicht kürzlich gesehen, nicht ihr letztes
  function deckFor(cur, id, taken) {
    const F = st(), tier = TIER[id] || 'mid', r = rng(cur.day + ':deck:' + id);
    const all = FD().pool.filter(d => d.tier === tier && taken.indexOf(d.id) < 0);
    const tries = [(d) => d.cube === cur.cube && !(F.seen[d.id] >= cur.day - 42) && F.last[id] !== d.id,
      (d) => d.cube === cur.cube && !(F.seen[d.id] >= cur.day - 21) && F.last[id] !== d.id, (d) => d.cube === cur.cube, () => true];
    for (const ok of tries) { const c = all.filter(ok); if (c.length) return shuffle(c, r)[0].id; }
    return null;
  }

  // ── Ablauf ──
  function start() {
    const day = S.day, P = plan(day);
    mutate(s => {
      const F = st(); s.coins -= ENTRY;
      const cur = { day, cube: cubeOf(day), seats: seat(day), round: 0, pick: 0, pool: [], pools: [], rar: {}, stage: 'draft', talk: [] };
      cur.pools = cur.seats.map(() => []);
      cur.packs = packsOf(cur, 0);
      cur.decks = {}; const taken = [];
      for (const id of cur.seats) if (id !== 'rowan') { const d = deckFor(cur, id, taken); if (d) { cur.decks[id] = d; taken.push(d); } }
      F.cur = cur;
    });
    addTime(Math.max(0, P.draft - S.minutes));
    try { sfx('reveal', .35); } catch (e) {}
    draw();
  }
  const rarCached = (cur) => (n) => { if (!cur.rar[n]) cur.rar[n] = rarOf(cur.day, n); return cur.rar[n]; };

  // Tomi beim siebten Pick, einmal je Booster: liegt noch etwas Seltenes im Pack oder nicht
  const TOMI_RARE = ['Seventh pick and still a rare in there? This table is printing money.', 'Somebody passed me a rare at pick seven. Whoever it was, I love you. Commercially.',
    'That one goes for nine coins on a good day. And you PASSED it.', 'I\'m not saying anything. I\'m just going to take this one very quickly.'];
  const TOMI_PLAIN = ['I am not drafting, I am investing.', 'If anybody regrets a pick, I buy at half.', 'Is that a crease? Nobody breathe on the cards.',
    'Nothing over a coin in this one. Pass it on, let it be somebody else\'s problem.', 'You\'re all looking at the pictures. Look at the corners.', 'This one\'s for a customer. The customer is me, on Sunday.', 'Seven picks in and I\'m already up two coins. Ask me how. Don\'t ask me how.'];
  function pick(name) {
    const F = st(), cur = F.cur; if (!cur || cur.stage !== 'draft' || (cur.packs[cur.seats.indexOf('rowan')] || []).indexOf(name) < 0) return;
    const lines = [];
    mutate(() => {
      const rar = rarCached(cur);
      const chosen = cur.seats.map((id, s) => {
        if (s === cur.seats.indexOf('rowan')) return name;
        const pol = POL[POLID[id] || TIER[id] || 'mid'], r = rng(cur.day + ':' + cur.round + ':' + cur.pick + ':' + s);
        let best = null, bv = -Infinity;
        for (const n of cur.packs[s]) { const v = pickValue(n, cur.pools[s], pol, rar, r); if (v > bv) { bv = v; best = n; } }
        return best;
      });
      chosen.forEach((n, s) => { cur.packs[s].splice(cur.packs[s].indexOf(n), 1); cur.pools[s].push(n); rar(n); });
      cur.pool = cur.pools[cur.seats.indexOf('rowan')].slice();
      // Tischgespräch: Nathan ruft jede seltene Karte aus, Tomi schätzt Preise, Kenji schweigt
      cur.seats.forEach((id, s) => {
        const n = chosen[s], r = cur.rar[n] || 'common';
        if (id === 'nathan' && r !== 'common') lines.push([id, 'I GOT A ' + ((C().LABEL || {})[r] || r).toUpperCase() + '! ' + n + '! Is that good? It looks good.']);
        if (id === 'tomi' && cur.pick === 6) { const good = [n].concat(cur.packs[s]).some(x => ['common', 'uncommon'].indexOf(rar(x) || 'common') < 0), L = good ? TOMI_RARE : TOMI_PLAIN;
          lines.push([id, L[(Math.floor((cur.day - 5) / 7) * BOOSTERS + cur.round) % L.length]]); }
      });
      const dir = cur.round % 2 === 0 ? 1 : -1, next = new Array(SEATS);
      for (let s = 0; s < SEATS; s++) next[(s + dir + SEATS) % SEATS] = cur.packs[s];
      cur.packs = next; cur.pick++;
      if (cur.pick >= PACK) { cur.round++; cur.pick = 0; if (cur.round < BOOSTERS) cur.packs = packsOf(cur, cur.round); }
      cur.talk = lines.slice(-2);
      if (cur.round >= BOOSTERS) finishDraft(cur);
    });
    try { sfx('ui_click', .35); } catch (e) {}
    draw();
  }

  function finishDraft(cur) {
    cur.stage = 'build'; delete cur.packs;
    // Hausregel „Hero box“: unter 3 Starthelden mit verschiedenen Namen füllt Dex aus seiner Kiste auf
    const names = new Set(cur.pool.filter(teamHero).map(firstName));
    const r = rng(cur.day + ':box'); cur.box = [];
    for (const h of shuffle(FD().box || [], r)) { if (names.size >= 3) break; if (!names.has(firstName(h))) { names.add(firstName(h)); cur.box.push(h); } }
    // Keep what you pick: alles Gedraftete gehört ab jetzt Rowan
    S.owned = S.owned || {};
    for (const n of cur.pool) addRar(S.owned, n, cur.rar[n]);
    cur.deck = suggest(cur);
    // Die Mitspieler behalten ihre Pools nicht im Spielstand (nur Rowans Gegnerdecks zählen)
    delete cur.pools;
    cur.rec = cur.seats.map(() => 0); cur.met = []; cur.results = [];
  }

  async function editDeck() { await changeDeck(); draw(); }
  async function changeDeck() {
    const cur = st().cur; if (!cur || !io.editCustomDeck) return;
    const d = await io.editCustomDeck(cur.deck, ownedFor(cur));
    if (d) mutate(() => { cur.deck = { id: cur.deck.id, name: d.name || cur.deck.name, heroes: (d.heroes || []).slice(0, 3), main: d.main || {}, potions: d.potions || {}, rar: d.rar || null }; });
  }
  function register() {
    const cur = st().cur; if (!cur || problems(cur, cur.deck).length) return draw();
    mutate(() => { cur.stage = 'rounds'; cur.r = 0; });
    addTime(Math.max(0, plan(cur.day).rounds - S.minutes));
    draw();
  }

  // ── Swiss: Runde 1 gegenüber am Tisch, dann nach Bilanz, keine Wiederholung ──
  function pairings(cur) {
    if (cur.r === 0) return [0, 1, 2, 3].map(i => [i, i + 4]);
    const r = rng(cur.day + ':pair:' + cur.r), order = shuffle(cur.seats.map((_, i) => i), r).sort((a, b) => cur.rec[b] - cur.rec[a]);
    const played = (a, b) => cur.met.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    // Rücksprung: der Erste der Liste bekommt den nächsten noch nicht gespielten Gegner (gleiche Bilanz zuerst); geht es weiter unten
    // nicht auf, wird der nächste Kandidat versucht. Erst wenn gar nichts passt, sind Wiederholungen erlaubt.
    const solve = (left) => {
      if (!left.length) return [];
      const a = left[0];
      for (let j = 1; j < left.length; j++) {
        if (played(a, left[j])) continue;
        const rest = solve(left.slice(1, j).concat(left.slice(j + 1)));
        if (rest) return [[a, left[j]]].concat(rest);
      }
      return null;
    };
    const ok = solve(order);
    if (ok) return ok;
    const out = []; for (let i = 0; i < order.length; i += 2) out.push([order[i], order[i + 1]]);
    return out;
  }
  const ODDS = { strong: { strong: .5, mid: .72, weak: .74 }, mid: { strong: .28, mid: .5, weak: .67 }, weak: { strong: .26, mid: .33, weak: .5 } };
  const QUICK = { weak: .65, mid: .5, strong: .35 };   // Rowans Chance, wenn die Runde „schnell“ ausgespielt wird
  function oppNow(cur) { const me = cur.seats.indexOf('rowan'), p = pairings(cur).find(x => x.indexOf(me) >= 0); return p ? (p[0] === me ? p[1] : p[0]) : -1; }

  async function playRound(quick) {
    const cur = st().cur; if (!cur || cur.stage !== 'rounds' || busy) return;
    const me = cur.seats.indexOf('rowan'), o = oppNow(cur), id = cur.seats[o], tier = TIER[id] || 'mid';
    let won;
    if (quick) won = rng(cur.day + ':quick:' + cur.r)() < QUICK[tier];
    else {
      const ov = $('overlay'); ov.hidden = true; ov.innerHTML = '';
      const d = FD().pool.find(x => x.id === cur.decks[id]);
      won = await io.duel({ duel: 'fnd_' + cur.day + '_r' + (cur.r + 1), opponent: id, deckId: cur.decks[id], lines: duelLines(id), up: d ? d.up : null, opponentName: label(id), get deckOverride() { return cur.deck; }, drafted: true, arena: 'schreibtisch', checkDeck: () => problems(cur, cur.deck), fixDeck: changeDeck });
      if (io.duelError) return draw();   // nicht zustande gekommen: die Runde steht noch aus
    }
    const P = plan(cur.day), len = Math.floor((P.end - P.rounds) / 3);
    mutate(s => {
      const F = st();
      for (const [a, b] of pairings(cur)) {
        cur.met.push([a, b]);
        let aw;
        if (a === me) aw = won; else if (b === me) aw = !won;
        else if (cur.day === 26 && (cur.seats[a] === 'nathan' || cur.seats[b] === 'nathan')) {
          // Bibel fd_rounds: Nathan verliert gegen Inya und den Fischer und gewinnt eine Runde aus Versehen
          const n = cur.seats[a] === 'nathan' ? a : b, other = cur.seats[n === a ? b : a];
          const nw = other !== 'inya' && other !== 'hob' && cur.rec[n] === 0;
          aw = n === a ? nw : !nw;
        }
        else aw = rng(cur.day + ':sim:' + cur.r + ':' + a)() < ODDS[TIER[cur.seats[a]] || 'mid'][TIER[cur.seats[b]] || 'mid'];
        cur.rec[aw ? a : b]++;
      }
      cur.results.push({ opp: id, won: !!won, quick: !!quick });
      F.seen[cur.decks[id]] = cur.day; F.last[id] = cur.decks[id];
      cur.r++;
    });
    addTime(Math.max(0, P.rounds + cur.r * len - S.minutes));
    if (cur.r >= 3) return finish(false);
    draw({ say: [id, line(id, won)] });
  }

  // ── Preise (bei 150 SC Eintritt): 3–0 vier Booster + 50 SC, 2–1 zwei Booster + 15 SC, 1–2 ein Booster, 0–3 20 SC und ein Griff in Dex' Kiste.
  // Dazu (Spielgestalter): eine Karte aus Rowans aktuellem Haupt-Deck (S.deck.main) in besonderer Rarity — 3–0 Stained Rare, 2–1 Spectral,
  // 1–2 Storm Rare. Stained/Storm nur für Karten mit Motiv-Maske (wie überall); hat das Deck keine, eine Karte des Cubes mit Maske.
  const PRIZES = '3–0: four Booster Packs, 50 SC and a Stained Rare card from your deck · 2–1: two Booster Packs, 15 SC and a Spectral card from your deck · 1–2: one Booster Pack and a Storm Rare card from your deck · 0–3: 20 SC and a card from the junk box';
  const DECK_PRIZE = { 3: 'stained', 2: 'spectral', 1: 'storm' };
  async function deckPrize(cur, wins, dropped) {
    const rar = !dropped && DECK_PRIZE[wins]; if (!rar) return null;
    let mask = () => true; if (rar !== 'spectral' && C().maskFn) { try { mask = await C().maskFn(); } catch (e) {} }
    const r = rng(cur.day + ':deckprize');
    const main = Object.keys((S.deck && S.deck.main) || {}).filter(n => (S.deck.main[n] || 0) > 0 && mask(n)).sort();
    const pool = main.length ? main : (FD().cubes[cur.cube] || []).filter(n => !isHero(n) && mask(n));
    return pool.length ? { name: shuffle(pool, r)[0], rar } : null;
  }
  async function finish(dropped) {
    const cur = st().cur; if (!cur) return;
    const me = cur.seats.indexOf('rowan'), wins = cur.results.filter(x => x.won).length, rec = wins + '–' + (cur.results.length - wins);
    const bonus = await deckPrize(cur, wins, dropped);
    let prize = '';
    mutate(s => {
      const F = st(), items = s.items = s.items || {}, pk = () => (C().packItem && C().packFor) ? C().packItem(C().packFor('dex')) : 'Booster Pack';
      const packs = (n) => { for (let i = 0; i < n; i++) { const k = pk(); items[k] = (items[k] || 0) + 1; } };
      if (!dropped && wins === 3) { packs(4); s.coins += 50; F.titles = (F.titles || 0) + 1; prize = 'four Booster Packs and 50 SC'; }
      else if (!dropped && wins === 2) { packs(2); s.coins += 15; prize = 'two Booster Packs and 15 SC'; }
      else if (!dropped && wins === 1) { packs(1); prize = 'a Booster Pack'; }
      else if (!dropped) {
        const r = rng(cur.day + ':junk'), c = shuffle((FD().cubes[cur.cube] || []).filter(n => !isHero(n)), r)[0];
        s.coins += 20; prize = '20 SC';
        if (c) { s.owned = s.owned || {}; addRar(s.owned, c, 'uncommon'); prize = '20 SC and one Uncommon ' + c + ' out of the junk box'; }
      }
      if (bonus) {
        s.owned = s.owned || {}; addRar(s.owned, bonus.name, bonus.rar);
        s.collection = s.collection || {}; s.collection[bonus.name] = (s.collection[bonus.name] || 0) + 1;
        const lab = (C().LABEL || {})[bonus.rar] || ({ stained: 'Stained Rare', spectral: 'Spectral', storm: 'Storm Rare' })[bonus.rar];
        prize += ', and ' + (/^[AEIOU]/.test(lab) ? 'an ' : 'a ') + lab + ' ' + bonus.name + ' for your own deck';
        cur.bonus = bonus;
      }
      F.history.push({ day: cur.day, record: rec, prize: prize || null, dropped: dropped || undefined, top: cur.rec[me] === Math.max(...cur.rec) || undefined });
      s.flags['fnd_played_' + cur.day] = true;
      cur.stage = 'done'; cur.prize = prize; cur.record = rec;
    });
    try { sfx(wins >= 2 ? 'victory' : 'reveal', .35); } catch (e) {}
    draw();
  }
  // Ein Abend, der über Mitternacht offen blieb, gilt als abgebrochen
  function settle() { const F = st(), cur = F.cur; if (cur && cur.day !== S.day && cur.stage !== 'done') { if (cur.stage === 'rounds' || cur.stage === 'build') finish(true); else mutate(() => { cur.stage = 'done'; cur.record = '–'; }); } }

  // ── Sprüche (amerikanische Schreibweise; Rowans Sieg = true) ──
  const LINES = {
    dex: ["Good. You built the sixty that go round the card. Keep doing that.", "Second pick, you took the shiny one. I saw. Don't."],
    mika: ["Huh. You read the pass, not the cards. Most people never notice there's a pass.", "Sorry. The dogs were hungry."],
    tomi: ["Lost the game, kept the foil. Net positive. That's called business.", "I drafted for resale and still beat you. Don't feel bad. ...Feel a little bad."],
    kenji: ["Huh. Pick nine, you took the one that fits. I didn't log that. Run it back?", "Sixty-forty matchup. You were the forty. GG."],
    inya: ["Rude. Accurate, but rude. Same seat next Friday.", "Don't look at me like that. You passed me the bunny. That's on you."],
    nathan: ["You draft like an accountant. No offense. It works, which is the offensive part.", "I WON! Somebody write it down! That's a title, right? That's basically a title."],
    hob: ["Beat fair. It'll be a storm and a broken mast by the time I tell it.", "That's the tide for you. Out, out, out, and then it's in your boots."],
    tomasz: ["WRONG! ...No. Right! Well played! SOLD!", "GOING! GOING! GONE! Ha! Good game! Eat something!"],
    ola: ["That went by like a good chorus. I'd listen to it again.", "Oh. It ended on my note. Sorry. Not sorry."],
    laszlo: ["Something small, something interesting, and then you had me. Thank you, young sir.", "Double? No? Pity. You were due."],
    constance: ["Well played.", "You drop your stitches late. Sit straighter."],
    imogen: ["Clear win. I'll log it.", "You sailed into that with every flag up. Read the table."],
    victoria: ["You won. I have looked for the mistake, and it was mine, and it was early.", "I have won. You had stopped looking at the left side of the table."],
    gideon: ["You passed me nothing I needed, Mr. Vance. Was that skill, or manners?", "You showed me your deck in the second pack, Mr. Vance. One should not be so generous."],
    eberhart: ["Correctly played. The third turn especially.", "Your deck was sound. Your hands were in a hurry."],
    magnus: ["Forty-eight picks is a small sample. Noted, Vance. Well played.", "Sixty-one point two before the first card. You did better than the model, Vance. Not enough."],
  };
  const GENERIC = { strong: ["Clean. I'll remember that line.", "Draft's a long game. You'll get there."], mid: ["Fair. You had the better curve.", "Close one. My Heroes showed up tonight."], weak: ["I mostly took the pretty ones. Was that the problem?", "Wait, I won? With THIS pile?"] };
  const line = (id, won) => (LINES[id] || GENERIC[TIER[id] || 'mid'])[won ? 0 : 1];
  // Sprechblasen im Duell (die Figur spielt ein Draft-Deck, ihre üblichen Sprüche gehören zu ihrem eigenen Deck)
  const BARK = {
    nathan: { greeting: "Okay. OKAY. I have a plan. The plan is the shiny ones.", victory: "I WON! Somebody write it down!", defeat: "I took the shiny one. Was that wrong? Don't answer.", heroKilled: "Wait, that one was my favorite!" },
    inya: { greeting: "Same table, new cards. Don't get comfortable.", victory: "Don't look at me like that. You passed it to me.", defeat: "Rude. Accurate, but rude.", heroKilled: "Fine. I have two more." },
    kenji: { greeting: "GL HF.", victory: "Sixty-forty. GG.", defeat: "Huh. Run it back?", heroKilled: "Noted." },
    tomi: { greeting: "Quick game, I have cards to sell after.", victory: "Drafted for resale, still won. Business.", defeat: "Lost the game, kept the foil. Net positive.", heroKilled: "That one was worth money!" },
    dex: { greeting: "I'm just here to make eight. Don't make it weird.", victory: "You took the shiny one, second pick. I saw.", defeat: "Good. Keep doing that.", heroKilled: "Mm." },
    hob: { greeting: "Sit down, sit down. I've picked nothing but boats and trouble.", victory: "And in she comes, with a full net!", defeat: "Sunk. Lovely bit of sailing.", heroKilled: "Man overboard!" },
    tomasz: { greeting: "LOT ONE! ONE GAME OF CARDS! WHO'LL START ME?", victory: "SOLD! To ME!", defeat: "GONE! Fair price!", heroKilled: "WRONG! That was a GOOD one!" },
    ola: { greeting: "No setlist tonight. I'm sight-reading.", victory: "And that's the encore.", defeat: "Good set. Yours, I mean.", heroKilled: "There goes the bass line." },
    laszlo: { greeting: "A deck nobody has seen, not even me. Interesting.", victory: "You see? Something small.", defeat: "I should have stopped one card ago. I always should.", heroKilled: "I had a feeling about that one." },
    constance: { greeting: "Sit.", victory: "Finished.", defeat: "Good. That was good.", heroKilled: "Hm. Pull the thread and see." },
    imogen: { greeting: "Visibility good. Begin.", victory: "All ashore.", defeat: "Signal received. Well done.", heroKilled: "One down. Steady." },
    victoria: { greeting: "I have chosen these for their colors. It was not entirely a mistake.", victory: "I have finished now.", defeat: "That was accurate.", heroKilled: "I liked her blue." },
    gideon: { greeting: "Do sit, Mr. Vance. I have been looking forward to what you took.", victory: "How instructive.", defeat: "I shall remember that one.", heroKilled: "Expensive." },
    eberhart: { greeting: "Forty-eight cards, and one hour to know them. Begin.", victory: "It is done.", defeat: "Well earned.", heroKilled: "That was the correct target." },
    magnus: { greeting: "No data on this pile. Yours or mine. Calibrating.", victory: "Within the model.", defeat: "Congratulations. No, really.", heroKilled: "That was the noise." },
  };
  const BARK_TIER = {
    strong: { greeting: "Let's see what you drafted.", victory: "Clean. Good game.", defeat: "Well played. You read that pod right.", heroKilled: "Hm. Didn't see that one." },
    mid: { greeting: "Good luck. My deck's a bit of everything.", victory: "Ha! The curve came through.", defeat: "Fair. You had the better pile.", heroKilled: "There goes my plan A." },
    weak: { greeting: "I mostly picked the pretty ones. Is that allowed?", victory: "Wait, I won? Really?", defeat: "The pretty ones let me down.", heroKilled: "Oh no. Oh no no no." },
  };
  const duelLines = (id) => BARK[id] || BARK_TIER[TIER[id] || 'mid'];
  const MIKA_RULES = ["Ruling, table two, from her stool: \"No. Saying it louder doesn't make it resolve twice. Play on.\"",
    "A hand goes up at the next table. A long, sleepy sip of her mug. \"The Potion goes first. ...Yes, I'm sure. I'm always sure.\""];

  // ── Oberfläche ──
  const css = document.createElement('style');
  css.textContent = [
    '.fnd-top{display:flex;gap:10px;flex-wrap:wrap;align-items:baseline;font-size:17px;color:var(--dim)}.fnd-top b{color:var(--gold);font-weight:400}',
    '.fnd-talk{margin:6px 0;padding:4px 10px;background:var(--panel2);box-shadow:0 0 0 2px var(--edge);font-size:17px}.fnd-talk b{color:var(--gold);font-weight:400;font-family:var(--title);font-size:13px;margin-right:6px}',
    '.fnd-cols{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,1fr);gap:12px}@media(max-width:760px){.fnd-cols{grid-template-columns:1fr}}',
    '.fnd-mine{font-size:15px;line-height:1.25;color:var(--dim);max-height:430px;overflow-y:auto}.fnd-mine b{color:var(--text);font-weight:400}',
    '.fnd-table{width:100%;border-collapse:collapse;font-size:17px}.fnd-table td{padding:2px 6px;border-bottom:2px solid var(--edge)}.fnd-table tr.me td{color:var(--gold)}',
    '.fnd-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
  ].join('\n');
  document.head.appendChild(css);
  const talk = (id, t) => '<div class="fnd-talk"><b>' + esc(label(id).toUpperCase()) + '</b>' + esc(t) + '</div>';
  const close = () => { const o = $('overlay'); o.hidden = true; o.innerHTML = ''; };

  // Feste Szenen (55b-friday-draft.js) über die Laufzeit (_tail.html: runAction)
  async function scene(id) {
    if (busy || !STORY.scenes[id] || typeof runAction !== 'function') return false;
    close();
    await runAction({ scene: id });
    return true;
  }
  async function watch() {
    if (busy) return;
    const day = S.day, P = plan(day);
    mutate(s => { s.flags['fnd_watched_' + day] = true; });
    await scene(day === 26 ? 'fd_rail' : 'fd_rail_any');
    if (S.day === day && S.minutes < P.end) addTime(P.end - S.minutes);
    if (day === 26 && !S.flags.fd_walked) await scene('fd_walk');
  }
  async function open() {
    if (busy) return;
    const cur = st().cur;
    if (S.day === 26 && !S.flags.fd_sign_seen && !(cur && cur.day === S.day)) await scene('fd_sign');
    draw();
  }

  async function draw(opts) {
    const F = st(), cur = F.cur, o = $('overlay');
    if (C().load) { try { await C().load(); } catch (e) {} }
    o.hidden = false;
    if (!cur || cur.day !== S.day) return signup();
    if (cur.stage === 'draft') return drawDraft(cur, o);
    if (cur.stage === 'build') return drawBuild(cur, o);
    if (cur.stage === 'rounds') return drawRounds(cur, o, opts);
    return drawDone(cur, o);
  }
  function signup() {
    const o = $('overlay'), P = plan(S.day), late = S.minutes >= P.draft, poor = S.coins < ENTRY, played = !!S.flags['fnd_played_' + S.day];
    const hm = (m) => { const h = Math.floor(m / 60) % 24, mm = m % 60; return (h % 12 || 12) + ':' + String(mm).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
    let h = '<div><h2>Friday Night Draft</h2><div class="fnd-top"><span>' + esc(CUBE_NAME[cubeOf(S.day)]) + '</span><span>Entry <b>' + ENTRY + ' SC</b></span><span>Draft at <b>' + hm(P.draft) + '</b></span></div>';
    h += talk('dex', played ? "You've had your night. Same time next Friday." : poor ? "A hundred and fifty at the counter, and you're short. I did warn you. The rail's free, and nobody ever learned less from watching." : "Eight to a pod, three boosters each, keep what you pick. Go three and oh, and you walk out with four packs from me on top.");
    h += '<div class="note">Take a card, pass the rest: 48 picks, and every one of them is yours to keep. Build a deck from what you drafted (Abilities are free), then play three rounds in the pod.<br>Prizes: ' + esc(PRIZES) + '.</div>';
    const rail = !played && !late && !S.flags['fnd_watched_' + S.day];
    h += '<div class="fnd-row">' + (played || late ? '' : '<button id="fndGo"' + (poor ? ' disabled' : '') + '>' + (poor ? 'Not enough coins (' + ENTRY + ' SC)' : 'Pay ' + ENTRY + ' SC and sit down') + '</button>') + (rail ? '<button id="fndRail">Watch from the rail (free)</button>' : '') + '<button id="ovok">Step away</button></div></div>';
    o.hidden = false; o.innerHTML = h;
    $('ovok').onclick = close;
    const g = $('fndGo'); if (g) g.onclick = () => { if (!busy && S.coins >= ENTRY) start(); };
    const w = $('fndRail'); if (w) w.onclick = watch;
  }
  let sel = null;
  function drawDraft(cur, o) {
    const pack = cur.packs[cur.seats.indexOf('rowan')] || [], rar = rarCached(cur);
    const left = cur.seats[(cur.seats.indexOf('rowan') - (cur.round % 2 === 0 ? 1 : -1) + SEATS) % SEATS];
    let h = '<div><h2>The draft</h2><div class="fnd-top"><span>Booster <b>' + (cur.round + 1) + '/' + BOOSTERS + '</b></span><span>Pick <b>' + (cur.pick + 1) + '/' + PACK + '</b></span>' +
      '<span>Passing ' + (cur.round % 2 === 0 ? 'left' : 'right') + '; this pack came from ' + esc(label(left)) + '</span></div>';
    for (const [id, t] of cur.talk || []) h += talk(id, t);
    h += '<div class="fnd-cols"><div><div class="ppc-grid" id="fndPack"></div><div class="ppc-detail" id="fndDet" hidden></div><div class="fnd-row"><button id="fndPick" disabled>Take it</button><button id="ovok">Step away (the table waits)</button></div></div>' +
      '<div class="fnd-mine" id="fndMine"></div></div></div>';
    o.innerHTML = h; $('ovok').onclick = close;
    const grid = $('fndPack'), det = $('fndDet'), btn = $('fndPick');
    sel = null;
    for (const n of pack) {
      const T = { H: 'Hero', C: 'Creature', S: 'Spell', A: 'Attack', R: 'Artifact', P: 'Potion' }[inf(n)[0]] || '';
      const tile = C().cardTile ? C().cardTile(n, esc(T) + (rar(n) !== 'common' ? ' · ' + esc((C().LABEL || {})[rar(n)] || rar(n)) : ''), rar(n), () => {
        sel = n; btn.disabled = false; btn.textContent = 'Take ' + n; if (C().showDetail) C().showDetail(det, n);
        for (const x of grid.children) x.style.outline = x === tile ? '2px solid var(--gold)' : '';
      }) : null;
      if (tile) { tile.ondblclick = () => pick(n); grid.append(tile); }
    }
    btn.onclick = () => { if (sel) pick(sel); };
    // Eigene Picks nach Typ
    const by = {}; for (const n of cur.pool) { const t = inf(n)[0]; (by[t] = by[t] || []).push(n); }
    const NAMES = { H: 'Heroes', C: 'Creatures', S: 'Spells', A: 'Attacks', R: 'Artifacts', P: 'Potions' };
    $('fndMine').innerHTML = '<b>Your picks (' + cur.pool.length + ')</b>' + Object.keys(NAMES).filter(t => by[t]).map(t => '<br><b>' + NAMES[t] + ' ' + by[t].length + '</b><br>' + by[t].map(esc).join('<br>')).join('');
  }
  function drawBuild(cur, o) {
    const pr = problems(cur, cur.deck), sum = (x) => Object.values(x || {}).reduce((a, k) => a + k, 0);
    let h = '<div><h2>Deckbuilding</h2><div class="fnd-top"><span>' + cur.pool.length + ' cards drafted</span><span>Twenty minutes on the clock</span></div>';
    h += talk('mika', "Sixty in the main, three Heroes. Abilities are on the house. ...I'm awake. Go.");
    if ((cur.box || []).length) h += talk('dex', 'Short on Heroes? Hero box. Take ' + cur.box.map(firstName).join(' and ') + '. House rule.');
    h += '<p>Heroes: <b>' + (cur.deck.heroes || []).map(esc).join(', ') + '</b><br>Main deck ' + sum(cur.deck.main) + '/60 · Potion Deck ' + sum(cur.deck.potions) + '</p>';
    h += pr.length ? '<div class="ppc-bad">' + pr.slice(0, 4).map(esc).join('<br>') + '</div>' : '<div class="ppc-ok">Legal. Every card you drafted is yours to keep, whatever happens tonight.</div>';
    h += '<div class="fnd-row"><button id="fndEdit">Edit the deck</button><button id="fndReg"' + (pr.length ? ' disabled' : '') + '>Register and play</button><button id="ovok">Step away</button></div></div>';
    o.innerHTML = h; $('ovok').onclick = close; $('fndEdit').onclick = editDeck; $('fndReg').onclick = register;
  }
  function standings(cur) {
    const me = cur.seats.indexOf('rowan');
    return '<table class="fnd-table">' + cur.seats.map((id, i) => [i, id]).sort((a, b) => cur.rec[b[0]] - cur.rec[a[0]]).map(([i, id]) =>
      '<tr' + (i === me ? ' class="me"' : '') + '><td>' + esc(label(id)) + '</td><td>' + cur.rec[i] + '–' + (cur.r - cur.rec[i]) + '</td></tr>').join('') + '</table>';
  }
  function drawRounds(cur, o, opts) {
    const id = cur.seats[oppNow(cur)];
    let h = '<div><h2>Round ' + (cur.r + 1) + ' of 3</h2>';
    if (opts && opts.say) { const last = cur.results[cur.results.length - 1]; h += '<p>' + (last.won ? 'You won' : 'You lost') + ' against ' + esc(label(last.opp)) + '.</p>' + talk(opts.say[0], opts.say[1]); }
    // Bibel fd_rounds: Mika entscheidet am ersten Abend zweimal, ohne aufzustehen
    if (cur.day === 26 && opts && opts.say && MIKA_RULES[cur.r - 1]) h += talk('mika', MIKA_RULES[cur.r - 1]);
    h += '<p>Next: <b>' + esc(label(id)) + '</b> (' + cur.rec[oppNow(cur)] + '–' + (cur.r - cur.rec[oppNow(cur)]) + ').</p>' + standings(cur);
    h += '<div class="note">Play the duel with your draft deck, or play it quickly and let the cards fall where they fall.</div>';
    h += '<div class="fnd-row"><button id="fndDuel">Play it out</button><button id="fndQuick">Play it quickly</button><button id="fndDrop">Drop from the event</button><button id="ovok">Step away</button></div></div>';
    o.innerHTML = h; $('ovok').onclick = close;
    $('fndDuel').onclick = () => playRound(false); $('fndQuick').onclick = () => playRound(true);
    $('fndDrop').onclick = () => finish(true);
  }
  function drawDone(cur, o) {
    const last = cur.results[cur.results.length - 1];
    let h = '<div><h2>Friday Night Draft</h2><p>Your record: <b>' + esc(cur.record || '–') + '</b>.</p>';
    if (last) h += talk(last.opp, line(last.opp, last.won));
    if (cur.rec) h += standings(cur);
    h += cur.prize ? talk('dex', 'Here: ' + cur.prize + '.' + (cur.prize.indexOf('four Booster') >= 0 ? ' Open them at home, not on my counter.' : '')) : '';
    if (cur.bonus) h += '<div class="ppc-grid" id="fndBonus"></div>';
    const walk = cur.day === 26 && !S.flags.fd_walked && STORY.scenes.fd_walk;
    h += '<div class="note">Everything you drafted is in your collection.</div><div class="fnd-row">' + (walk ? '<button id="fndWalk">Walk home with ' + esc(label('nathan')) + '</button>' : '<button id="ovok">Done</button>') + '</div></div>';
    o.innerHTML = h;
    if (walk) $('fndWalk').onclick = () => scene('fd_walk'); else $('ovok').onclick = close;
    const bx = $('fndBonus'); if (bx && C().cardTile) { const t = C().cardTile(cur.bonus.name, (C().LABEL || {})[cur.bonus.rar] || cur.bonus.rar, cur.bonus.rar, () => {}); if (t) bx.append(t); }
  }

  // ── Stelle im Laden (hintere Tische) ──
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    if (typeof S === 'undefined' || !S) return [];
    if (S.names && S.names.mika === 'Mika') S.names.mika = 'Mika Tanabe';   // ältere Spielstände: Mika heißt überall Mika Tanabe
    settle();
    const cur = st().cur, P = plan(S.day);
    const live = cur && cur.day === S.day && cur.stage !== 'done';
    if (!live && !(isFnd(S.day) && S.minutes >= P.open && S.minutes < P.draft && !S.flags['fnd_played_' + S.day])) return [];
    return [{ id: 'fnd:table', label: live ? 'Friday Night Draft (your seat)' : 'Friday Night Draft: sign up', map: MAP, tx: SPOT[0], ty: SPOT[1], lid: 'card_shop', act: () => open() }];
  });

  // core: Bausteine für andere Drafts mit demselben Cube, denselben Pick-Profilen und demselben Deckbau (Town Rally, Station „draft“,
  // 97a-rally-shop.js). cur-Objekte dort: { day, pool, box, rar } wie hier; rarOf(Schlüssel, Karte) würfelt wie die Packs hier.
  const core = { data: FD, inf, isHero, teamHero, firstName, rng, shuffle, POL, TIER, pickValue, rarOf, cubeOf, suggest, problems, ownedFor, addRar, abilities: ABIL };
  window.PPFnd = { open: () => open(), state: st, isFnd, plan, core, suggest: (c) => suggest(c || st().cur), problems: (d) => problems(st().cur, d || st().cur.deck) };
})();
